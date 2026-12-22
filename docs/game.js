// The rules, with no interface and no timers. The room decides when each step plays.
export const MIN_PLAYERS = 2, MAX_PLAYERS = 4;
export const START_CREDITS = 3;
export const GOAL_MIN = 10, GOAL_MAX = 500, GOAL_DEFAULT = 50; // credits to win, when the room plays for credits

// when: 'all' pays on anyone's roll, 'own' only on your own roll,
//       'guest' takes from whoever rolled, 'hub' is an own-roll special, one of each per player.
// kind: what other buildings count. per: pays for each building of that kind.
export const CARDS = {
  moss:    { on: [1],      cost: 1, when: 'all',   kind: 'garden', pay: 1 },
  kennel:  { on: [2],      cost: 1, when: 'all',   kind: 'bot',    pay: 1 },
  hatch:   { on: [2, 3],   cost: 1, when: 'own',   kind: 'shop',   pay: 1 },
  tea:     { on: [3],      cost: 2, when: 'guest', kind: 'lounge', pay: 1 },
  locker:  { on: [4],      cost: 2, when: 'own',   kind: 'shop',   pay: 3 },
  quarry:  { on: [5],      cost: 3, when: 'all',   kind: 'dig',    pay: 1 },
  party:   { on: [6],      cost: 6, when: 'hub',   kind: 'hub',    pay: 2 },
  beacon:  { on: [6],      cost: 7, when: 'hub',   kind: 'hub',    pay: 5 },
  dock:    { on: [6],      cost: 8, when: 'hub',   kind: 'hub',    pay: 0 },
  works:   { on: [7],      cost: 5, when: 'own',   kind: 'plant',  pay: 3, per: 'bot' },
  foundry: { on: [8],      cost: 3, when: 'own',   kind: 'plant',  pay: 3, per: 'dig' },
  drill:   { on: [9],      cost: 6, when: 'all',   kind: 'dig',    pay: 5 },
  diner:   { on: [9, 10],  cost: 3, when: 'guest', kind: 'lounge', pay: 2 },
  glow:    { on: [10],     cost: 3, when: 'all',   kind: 'garden', pay: 3 },
  soup:    { on: [11, 12], cost: 2, when: 'own',   kind: 'plant',  pay: 2, per: 'garden' },
};
export const KEYS = Object.keys(CARDS);
// Finish all four to win.
export const PROJECTS = {
  thruster: { cost: 4 },  // roll one or two dice
  neon:     { cost: 10 }, // each shop and lounge earns 1 more
  echo:     { cost: 16 }, // doubles give another turn
  gravity:  { cost: 22 }, // roll again once per turn
};
export const PROJECT_KEYS = Object.keys(PROJECTS);
const COPIES = 6;

// goal: credits needed to win, or null when finishing all four projects wins.
export function newGame(ids, start = 0, no = 1, goal = null) {
  return {
    no, goal, turn: start, phase: 'roll', dice: null, rerolled: false, now: null, queue: [], bought: null, winner: null, round: 0,
    seats: ids.map(id => ({ id, credits: START_CREDITS, cards: { moss: 1, hatch: 1 }, projects: [] })),
    supply: Object.fromEntries(KEYS.map(k => [k, CARDS[k].when === 'hub' ? ids.length : COPIES])),
  };
}
const active = (g, id) => g.phase !== 'over' && g.seats[g.turn].id === id;
export const has = (s, p) => s.projects.includes(p);
export const count = (s, kind) => KEYS.reduce((n, k) => n + (CARDS[k].kind === kind ? s.cards[k] ?? 0 : 0), 0);
export const total = g => g.dice[0] + (g.dice[1] ?? 0);

// What one copy of a card earns its owner.
export function earns(s, key) {
  const c = CARDS[key], extra = has(s, 'neon') && (c.kind === 'shop' || c.kind === 'lounge') ? 1 : 0;
  return (c.per ? c.pay * count(s, c.per) : c.pay) + extra;
}

// die() returns 1 to 6. Rolling again keeps the number of dice.
export function roll(g, id, n, die) {
  if (!active(g, id)) return false;
  const s = g.seats[g.turn];
  if (g.phase === 'choice') {
    if (g.rerolled) return false;
    n = g.dice.length;
    g.rerolled = true;
  } else if (g.phase !== 'roll' || (n !== 1 && !(n === 2 && has(s, 'thruster')))) return false;
  g.dice = Array.from({ length: n }, die);
  g.phase = 'rolling';
  g.round++;
  return true;
}
// The dice have come to rest.
export function landed(g) {
  if (g.phase !== 'rolling') return;
  if (has(g.seats[g.turn], 'gravity') && !g.rerolled) g.phase = 'choice';
  else payday(g);
}
export function keep(g, id) {
  if (!active(g, id) || g.phase !== 'choice') return false;
  payday(g);
  return true;
}

// Lines up everything the roll sets off: lounges first, starting with the player
// before the roller, then the bank, then hubs.
function payday(g) {
  const n = total(g), size = g.seats.length, me = g.turn, q = g.queue = [];
  const hit = (s, whens) => KEYS.filter(k => s.cards[k] && CARDS[k].on.includes(n) && whens.includes(CARDS[k].when));
  for (let i = 1; i < size; i++) {
    const at = (me - i + size) % size, cards = hit(g.seats[at], ['guest']);
    if (cards.length) q.push({ t: 'guest', to: at, cards });
  }
  for (let i = 0; i < size; i++) {
    const at = (me + i) % size, cards = hit(g.seats[at], at === me ? ['all', 'own'] : ['all']);
    if (cards.some(k => earns(g.seats[at], k) > 0)) q.push({ t: 'bank', to: at, cards });
  }
  for (const k of hit(g.seats[me], ['hub'])) q.push({ t: k, to: me, cards: [k] });
  next(g);
}
const take = (from, to, most) => {
  const n = Math.min(from.credits, most);
  from.credits -= n;
  to.credits += n;
  return n;
};
// Who has reached the credits goal. Only one player gains at a time, so there is never a tie.
export const reached = g => (g.goal ? g.seats.findIndex(s => s.credits >= g.goal) : -1);
// Plays the next result, or opens the build step when none are left.
export function next(g) {
  g.now = null;
  if (reached(g) >= 0) {
    g.queue = [];
    g.phase = 'over';
    g.winner = reached(g);
    return;
  }
  const me = g.seats[g.turn];
  while (g.queue.length) {
    const e = g.queue.shift(), s = g.seats[e.to];
    const sum = e.cards.reduce((a, k) => a + s.cards[k] * earns(s, k), 0);
    if (e.t === 'guest') {
      g.now = { ...e, moves: [[g.turn, e.to, take(me, s, sum)]] };
    } else if (e.t === 'bank') {
      s.credits += sum;
      g.now = { ...e, moves: [[null, e.to, sum]] };
    } else if (e.t === 'party') {
      const moves = g.seats.flatMap((o, i) => (o === me ? [] : [[i, g.turn, take(o, me, CARDS.party.pay)]])).filter(m => m[2]);
      if (!moves.length) continue;
      g.now = { ...e, moves };
    } else if (e.t === 'beacon') {
      const rich = g.seats.map((_, i) => i).filter(i => i !== g.turn && g.seats[i].credits);
      if (!rich.length) continue;
      if (rich.length === 1) return charge(g, rich[0]);
      g.phase = 'beacon';
      return;
    } else {
      const free = s => Object.keys(s.cards).some(k => swappable(s, k));
      if (!free(me) || !g.seats.some(o => o !== me && free(o))) continue;
      g.phase = 'dock';
      return;
    }
    g.phase = 'income';
    return;
  }
  g.phase = 'build';
}
function charge(g, i) {
  g.now = { t: 'beacon', to: g.turn, cards: ['beacon'], moves: [[i, g.turn, take(g.seats[i], g.seats[g.turn], CARDS.beacon.pay)]] };
  g.phase = 'income';
}
export function pickPlayer(g, id, who) {
  const i = g.seats.findIndex(s => s.id === who);
  if (!active(g, id) || g.phase !== 'beacon' || i < 0 || i === g.turn || !g.seats[i].credits) return false;
  charge(g, i);
  return true;
}
const swappable = (s, k) => Object.hasOwn(CARDS, k) && CARDS[k].when !== 'hub' && s.cards[k] > 0;
// give and get are card keys. Without them the player keeps what they have.
export function swap(g, id, who, give, get) {
  if (!active(g, id) || g.phase !== 'dock') return false;
  if (give == null) { next(g); return true; }
  const me = g.seats[g.turn], i = g.seats.findIndex(s => s.id === who), o = g.seats[i];
  if (!o || o === me || !swappable(me, give) || !swappable(o, get)) return false;
  const move = (a, b, k) => { if (!--a.cards[k]) delete a.cards[k]; b.cards[k] = (b.cards[k] ?? 0) + 1; };
  move(me, o, give);
  move(o, me, get);
  g.now = { t: 'dock', to: g.turn, from: i, cards: [get], give, get, moves: [] };
  g.phase = 'income';
  return true;
}

export function canBuild(g, key) {
  const s = g.seats[g.turn];
  if (Object.hasOwn(PROJECTS, key)) return !has(s, key) && s.credits >= PROJECTS[key].cost;
  if (!Object.hasOwn(CARDS, key)) return false;
  return g.supply[key] > 0 && s.credits >= CARDS[key].cost && !(CARDS[key].when === 'hub' && s.cards[key]);
}
export const canBuildAny = g => [...KEYS, ...PROJECT_KEYS].some(k => canBuild(g, k));
export const again = g => !!g.dice && g.dice.length === 2 && g.dice[0] === g.dice[1] && has(g.seats[g.turn], 'echo');
export function build(g, id, key) {
  if (!active(g, id) || g.phase !== 'build' || !canBuild(g, key)) return false;
  const s = g.seats[g.turn];
  if (Object.hasOwn(PROJECTS, key)) {
    s.credits -= PROJECTS[key].cost;
    s.projects.push(key);
  } else {
    s.credits -= CARDS[key].cost;
    s.cards[key] = (s.cards[key] ?? 0) + 1;
    g.supply[key]--;
  }
  g.bought = { by: g.turn, key };
  if (!g.goal && s.projects.length === PROJECT_KEYS.length) {
    g.phase = 'over';
    g.winner = g.turn;
  } else g.phase = 'built';
  return true;
}
export function skip(g, id) {
  if (!active(g, id) || g.phase !== 'build') return false;
  endTurn(g);
  return true;
}
export function endTurn(g) {
  g.extra = again(g);
  if (!g.extra) g.turn = (g.turn + 1) % g.seats.length;
  g.phase = 'roll';
  g.dice = g.now = g.bought = null;
  g.rerolled = false;
}

// What a roll would change for one player, played out with the real rules on a copy.
// Where a beacon lets the roller choose who pays, it is played for and against them.
function outcome(g, at, roller, n, spare) {
  const c = structuredClone({ ...g, goal: null, queue: [], now: null, turn: roller, dice: n > 6 ? [6, n - 6] : [n] });
  payday(c);
  while (c.phase !== 'build') {
    if (c.phase === 'beacon') {
      const rich = c.seats.map((_, i) => i).filter(i => i !== roller && c.seats[i].credits).sort((a, b) => c.seats[b].credits - c.seats[a].credits);
      charge(c, roller === at ? rich[0] : !spare && rich.includes(at) ? at : rich.find(i => i !== at));
    } else next(c); // a swap changes no credits
  }
  return c.seats[at].credits - g.seats[at].credits;
}
// For each total from 1 to 12: what the player gains or loses on their own roll, and the
// lowest and highest when someone else rolls it. can: whether anyone could roll it now.
export function forecast(g, at) {
  const reach = (i, n) => n <= 6 || has(g.seats[i], 'thruster'), others = g.seats.map((_, i) => i).filter(i => i !== at);
  return Array.from({ length: 12 }, (_, k) => {
    const n = k + 1, able = others.filter(i => reach(i, n));
    const all = (able.length ? able : others).flatMap(i => [outcome(g, at, i, n, true), outcome(g, at, i, n, false)]);
    return { n, own: outcome(g, at, at, n), ownCan: reach(at, n), low: Math.min(...all), high: Math.max(...all), othersCan: able.length > 0 };
  });
}
