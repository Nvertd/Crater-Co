// The rules, with no interface and no timers. The room decides when each step plays.
export const MIN_PLAYERS = 2, MAX_PLAYERS = 4;
export const START_CREDITS = 3;
export const GOAL_MIN = 10, GOAL_MAX = 500, GOAL_DEFAULT = 50; // credits to win, when the room plays for credits

// when: 'all' pays on anyone's roll, 'own' only on your own roll,
//       'guest' takes from whoever rolled, 'hub' is an own-roll special, one of each per player.
// kind: what other buildings count. per: pays for each building of that kind.
const FIRST = {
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
// The second edition: two decks of buildings, of which only five kinds each are on offer at a time.
const SECOND = {
  noodle:   { on: [1],      cost: 2, when: 'guest', kind: 'lounge', pay: 3 },
  moss2:    { on: [1, 2],   cost: 1, when: 'all',   kind: 'garden', pay: 1 },
  vine:     { on: [2],      cost: 1, when: 'all',   kind: 'fruit',  pay: 2 },
  hatch2:   { on: [2, 3],   cost: 1, when: 'own',   kind: 'shop',   pay: 2 },
  tea2:     { on: [3],      cost: 1, when: 'guest', kind: 'lounge', pay: 2 },
  bloom:    { on: [4],      cost: 2, when: 'all',   kind: 'flower', pay: 2 },
  locker2:  { on: [4],      cost: 1, when: 'own',   kind: 'shop',   pay: 3 },
  quarry2:  { on: [5],      cost: 3, when: 'all',   kind: 'dig',    pay: 2 },
  florist:  { on: [6],      cost: 1, when: 'own',   kind: 'plant',  pay: 3, per: 'flower', copies: 3 },
  dock2:    { on: [6],      cost: 3, when: 'hub',   kind: 'hub',    pay: 0, copies: 3 },
  algae:    { on: [7],      cost: 2, when: 'all',   kind: 'garden', pay: 3 },
  party2:   { on: [7],      cost: 3, when: 'hub',   kind: 'hub',    pay: 3, copies: 3 },
  grill:    { on: [8],      cost: 1, when: 'guest', kind: 'lounge', pay: 2 },
  foundry2: { on: [8],      cost: 4, when: 'own',   kind: 'plant',  pay: 4, per: 'dig', copies: 3 },
  vault:    { on: [8, 9],   cost: 3, when: 'hub',   kind: 'hub',    pay: 0, copies: 3 },
  juice:    { on: [9],      cost: 3, when: 'own',   kind: 'plant',  pay: 3, per: 'fruit', copies: 3 },
  diner2:   { on: [9, 10],  cost: 2, when: 'guest', kind: 'lounge', pay: 2 },
  glow2:    { on: [10],     cost: 1, when: 'all',   kind: 'fruit',  pay: 3 },
  pantry:   { on: [10, 11], cost: 2, when: 'own',   kind: 'plant',  pay: 2, per: 'lounge', copies: 3 },
  drill2:   { on: [11, 12], cost: 4, when: 'all',   kind: 'dig',    pay: 6 },
};
export const CARDS = { ...FIRST, ...SECOND };
export const KEYS = Object.keys(FIRST), KEYS2 = Object.keys(SECOND);
export const cardsOf = g => (g.ed === 2 ? KEYS2 : KEYS);
// Finish all four to win.
export const PROJECTS = {
  thruster: { cost: 4 },  // roll one or two dice
  neon:     { cost: 10 }, // each shop and lounge earns 1 more
  echo:     { cost: 16 }, // doubles give another turn
  gravity:  { cost: 22 }, // roll again once per turn
};
export const PROJECT_KEYS = Object.keys(PROJECTS);
const COPIES = 6, COPIES2 = 5;
// The second edition's landmarks: one of each, for whoever builds it first. The cost is for a player's
// first, second and third. all: works for every player from then on. now: happens once, when built.
const LOW = [10, 14, 22], HIGH = [12, 16, 22];
export const LANDMARKS = {
  bank:    { costs: [10, 10, 10] },            // own landmarks cost 2 less; only for the last player without one
  market:  { costs: LOW, all: true, boosts: 'garden' },
  mall:    { costs: LOW, all: true, boosts: 'shop' },
  smelter: { costs: HIGH, all: true, boosts: 'dig' },
  brewery: { costs: HIGH, all: true, boosts: 'lounge' },
  scope:   { costs: LOW, all: true },          // the rocket costs 5 less
  lab:     { costs: LOW, all: true },          // rolling 12 earns 8
  movers:  { costs: LOW, all: true },          // doubles: give a building to the player before
  port:    { costs: HIGH, all: true },         // building nothing earns 5
  canyon:  { costs: HIGH, all: true },         // doubles: another turn
  shelter: { costs: HIGH, all: true },         // two dice and no credits: earns 3
  shrine:  { costs: HIGH, all: true },         // doubles: take 2 from each
  bistro:  { costs: LOW, now: true },          // take 2 from each
  press:   { costs: LOW, now: true },          // take 1 from each for every shop they own
  studio:  { costs: HIGH, now: true },         // take 1 from each for every lounge they own
  relic:   { costs: HIGH, now: true },         // take half from everyone with more than 10
  archive: { costs: HIGH, now: true },         // take 3 from each for every landmark they own
  commons: { costs: HIGH, now: true },         // everyone ends up with the same
  relay:   { costs: HIGH, now: true },         // another turn
  rocket:  { costs: [45, 38, 25], now: true }, // wins
};
export const LANDMARK_KEYS = Object.keys(LANDMARKS);
export const LANDMARKS_TO_WIN = 3, OFFER = 5, OPENING = 3, START_CREDITS2 = 5;
export const isMark = key => Object.hasOwn(LANDMARKS, key);

// goal: credits needed to win, or null when finishing all four projects wins.
// pick(n) returns a random whole number below n. It shuffles the second edition's decks.
export function newGame(ids, start = 0, no = 1, goal = null, ed = 1, pick = n => Math.floor(Math.random() * n)) {
  if (ed === 2) return newGame2(ids, start, no, goal, pick);
  return {
    no, goal, turn: start, phase: 'roll', dice: null, rerolled: false, now: null, queue: [], bought: null, winner: null, round: 0,
    seats: ids.map(id => ({ id, credits: START_CREDITS, cards: { moss: 1, hatch: 1 }, projects: [] })),
    supply: Object.fromEntries(KEYS.map(k => [k, CARDS[k].when === 'hub' ? ids.length : COPIES])),
  };
}
// Everyone starts with credits only, then builds three times in turn order before the first roll.
function newGame2(ids, start, no, goal, pick) {
  const shuffled = list => { for (let i = list.length - 1; i > 0; i--) { const j = pick(i + 1); [list[i], list[j]] = [list[j], list[i]]; } return list; };
  const deck = high => shuffled(KEYS2.filter(k => (CARDS[k].on[0] > 6) === high).flatMap(k => Array(CARDS[k].copies ?? COPIES2).fill(k)));
  const g = {
    no, goal, ed: 2, setup: ids.length * OPENING, turn: start, phase: 'build', dice: null, rerolled: false, now: null, queue: [], bought: null, winner: null, round: 0,
    seats: ids.map(id => ({ id, credits: START_CREDITS2, cards: {}, projects: [] })),
    supply: Object.fromEntries([...KEYS2, ...LANDMARK_KEYS].map(k => [k, 0])),
    rows: { low: [], high: [], marks: [] },
    // Playing for credits leaves out the landmark that wins at once and the one that makes it cheaper.
    decks: { low: deck(false), high: deck(true), marks: shuffled(LANDMARK_KEYS.filter(k => !goal || (k !== 'rocket' && k !== 'scope'))) },
  };
  refill(g);
  return g;
}
// Turns cards over until each row offers five different ones. Copies pile up on their first card.
function refill(g) {
  for (const [name, row] of Object.entries(g.rows)) for (;;) {
    const sold = row.findIndex(k => !g.supply[k]), free = sold >= 0 ? sold : row.length;
    if (free === OFFER || !g.decks[name].length) break;
    const k = g.decks[name].pop();
    if (g.supply[k]++) continue;
    const old = row.indexOf(k); // it may have sold out a moment ago
    row[old >= 0 ? old : free] = k;
  }
}
const active = (g, id) => g.phase !== 'over' && g.seats[g.turn].id === id;
export const has = (s, p) => s.projects.includes(p);
export const count = (s, kind) => Object.keys(s.cards).reduce((n, k) => n + (CARDS[k].kind === kind ? s.cards[k] : 0), 0);
export const anyHas = (g, p) => g.seats.some(s => has(s, p));
export const twoDice = (g, s) => g.ed === 2 || has(s, 'thruster');
export const total = g => g.dice[0] + (g.dice[1] ?? 0);

// What anything costs a player: whoever's turn it is, unless told otherwise.
export function costOf(g, key, s = g.seats[g.turn]) {
  if (Object.hasOwn(PROJECTS, key)) return PROJECTS[key].cost;
  if (!isMark(key)) return CARDS[key].cost;
  return LANDMARKS[key].costs[Math.min(s.projects.length, 2)] - (has(s, 'bank') ? 2 : 0) - (key === 'rocket' && anyHas(g, 'scope') ? 5 : 0);
}
const BOOSTS = Object.fromEntries(LANDMARK_KEYS.filter(k => LANDMARKS[k].boosts).map(k => [LANDMARKS[k].boosts, k]));
// What one copy of a card earns its owner.
export function earns(s, key, g) {
  const c = CARDS[key], extra = (g?.ed === 2 ? BOOSTS[c.kind] && anyHas(g, BOOSTS[c.kind]) : has(s, 'neon') && (c.kind === 'shop' || c.kind === 'lounge')) ? 1 : 0;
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
  } else if (g.phase !== 'roll' || (n !== 1 && !(n === 2 && twoDice(g, s)))) return false;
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
  const hit = (s, whens) => cardsOf(g).filter(k => s.cards[k] && CARDS[k].on.includes(n) && whens.includes(CARDS[k].when));
  for (let i = 1; i < size; i++) {
    const at = (me - i + size) % size, cards = hit(g.seats[at], ['guest']);
    if (cards.length) q.push({ t: 'guest', to: at, cards });
  }
  for (let i = 0; i < size; i++) {
    const at = (me + i) % size, cards = hit(g.seats[at], at === me ? ['all', 'own'] : ['all']);
    if (cards.some(k => earns(g.seats[at], k, g) > 0)) q.push({ t: 'bank', to: at, cards });
  }
  for (const k of hit(g.seats[me], ['hub'])) for (let i = 0; i < (k === 'dock2' ? g.seats[me].cards[k] : 1); i++) q.push({ t: k, to: me, cards: [k] });
  g.got = false; // whether the roller received anything
  if (g.ed === 2) {
    const doubles = g.dice[0] === g.dice[1], add = (k, yes) => { if (yes && anyHas(g, k)) q.push({ t: k, to: me, cards: [], by: k }); };
    add('lab', n === 12); add('shrine', doubles); add('shelter', g.dice.length === 2); add('movers', doubles);
    q.push({ t: 'aid', to: me, cards: [] });
  }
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
// Takes from every other player. most(seat) says how much.
const collect = (g, most) => g.seats.flatMap((o, i) => (i === g.turn ? [] : [[i, g.turn, take(o, g.seats[g.turn], most(o))]])).filter(m => m[2]);
const half = o => (o.credits > 10 ? Math.floor(o.credits / 2) : 0);
const win = g => {
  g.queue = [];
  g.phase = 'over';
  g.winner = reached(g);
};
// Plays the next result, or opens the build step when none are left.
export function next(g) {
  if (g.now?.moves.some(m => m[1] === g.turn && m[2])) g.got = true;
  g.now = null;
  if (reached(g) >= 0) return win(g);
  const me = g.seats[g.turn];
  while (g.queue.length) {
    const e = g.queue.shift(), s = g.seats[e.to];
    const sum = e.cards.reduce((a, k) => a + s.cards[k] * earns(s, k, g), 0);
    if (e.t === 'guest') {
      g.now = { ...e, moves: [[g.turn, e.to, take(me, s, sum)]] };
    } else if (e.t === 'bank') {
      s.credits += sum;
      g.now = { ...e, moves: [[null, e.to, sum]] };
    } else if (e.t === 'lab' || e.t === 'shelter' || e.t === 'aid') {
      if ((e.t === 'shelter' && g.got) || (e.t === 'aid' && me.credits)) continue;
      const n = { lab: 8, shelter: 3, aid: 1 }[e.t];
      me.credits += n;
      g.now = { ...e, moves: [[null, g.turn, n]] };
    } else if (e.t === 'movers') {
      if (!Object.keys(me.cards).length) continue;
      g.phase = 'give';
      return;
    } else if (e.t === 'party' || e.t === 'party2' || e.t === 'shrine' || e.t === 'vault') {
      const copies = me.cards[e.t] ?? 1, moves = e.t === 'vault'
        ? collect(g, o => { let n = 0; for (let i = 0; i < copies; i++) n += half({ credits: o.credits - n }); return n; })
        : collect(g, () => (e.t === 'shrine' ? 2 : CARDS[e.t].pay * copies));
      if (!moves.length) continue;
      g.now = { ...e, moves };
    } else if (e.t === 'beacon') {
      const rich = g.seats.map((_, i) => i).filter(i => i !== g.turn && g.seats[i].credits);
      if (!rich.length) continue;
      if (rich.length === 1) return charge(g, rich[0]);
      g.phase = 'beacon';
      return;
    } else {
      const free = s => Object.keys(s.cards).some(k => swappable(g, s, k));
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
// Moving hubs is allowed only in the second edition.
export const movable = (g, k) => g.ed === 2 || CARDS[k].when !== 'hub';
const swappable = (g, s, k) => Object.hasOwn(CARDS, k) && movable(g, k) && s.cards[k] > 0;
const move = (a, b, k) => { if (!--a.cards[k]) delete a.cards[k]; b.cards[k] = (b.cards[k] ?? 0) + 1; };
// give and get are card keys. Without them the player keeps what they have.
export function swap(g, id, who, give, get) {
  if (!active(g, id) || g.phase !== 'dock') return false;
  if (give == null) { next(g); return true; }
  const me = g.seats[g.turn], i = g.seats.findIndex(s => s.id === who), o = g.seats[i];
  if (!o || o === me || !swappable(g, me, give) || !swappable(g, o, get)) return false;
  move(me, o, give);
  move(o, me, get);
  g.now = { t: 'dock', to: g.turn, from: i, cards: [get], give, get, moves: [] };
  g.phase = 'income';
  return true;
}

// Second edition, after doubles: a building goes to the player before.
export function give(g, id, key) {
  if (!active(g, id) || g.phase !== 'give' || !swappable(g, g.seats[g.turn], key)) return false;
  const to = (g.turn - 1 + g.seats.length) % g.seats.length;
  move(g.seats[g.turn], g.seats[to], key);
  g.now = { t: 'give', to, from: g.turn, cards: [key], give: key, moves: [], by: 'movers' };
  g.phase = 'income';
  return true;
}

export function canBuild(g, key) {
  const s = g.seats[g.turn];
  if (isMark(key)) return !g.setup && g.supply[key] > 0 && s.credits >= costOf(g, key) && (key !== 'bank' || g.seats.every(o => (o === s) === !o.projects.length));
  if (Object.hasOwn(PROJECTS, key)) return !has(s, key) && s.credits >= PROJECTS[key].cost;
  if (!Object.hasOwn(CARDS, key)) return false;
  return g.supply[key] > 0 && s.credits >= CARDS[key].cost && (g.ed === 2 || !(CARDS[key].when === 'hub' && s.cards[key]));
}
export const buildable = g => (g.ed === 2 ? [...KEYS2, ...LANDMARK_KEYS] : [...KEYS, ...PROJECT_KEYS]);
export const canBuildAny = g => buildable(g).some(k => canBuild(g, k));
export const again = g => !!g.relay || (!!g.dice && g.dice.length === 2 && g.dice[0] === g.dice[1] && (g.ed === 2 ? anyHas(g, 'canyon') : has(g.seats[g.turn], 'echo')));
const enough = (g, s) => (g.ed === 2 ? has(s, 'rocket') || s.projects.length >= LANDMARKS_TO_WIN : s.projects.length === PROJECT_KEYS.length);
export function build(g, id, key) {
  if (!active(g, id) || g.phase !== 'build' || !canBuild(g, key)) return false;
  const s = g.seats[g.turn];
  s.credits -= costOf(g, key);
  if (!Object.hasOwn(CARDS, key)) {
    s.projects.push(key);
    if (isMark(key)) g.supply[key]--;
    if (key === 'relay') g.relay = true;
  } else {
    s.cards[key] = (s.cards[key] ?? 0) + 1;
    g.supply[key]--;
  }
  g.bought = { by: g.turn, key };
  if (!g.goal && enough(g, s)) {
    g.phase = 'over';
    g.winner = g.turn;
  } else g.phase = 'built';
  return true;
}
export function skip(g, id) {
  if (!active(g, id) || g.phase !== 'build') return false;
  finish(g);
  return true;
}
// After building or passing: the second edition may still have something to pay out.
export function finish(g) {
  const s = g.seats[g.turn], key = g.bought?.key, counts = k => o => count(o, k), pay = (moves, by) => {
    if (!moves.length) return false;
    g.now = { t: by === 'commons' ? 'commons' : by === 'port' ? 'bank' : 'party', to: g.turn, cards: [], moves, by };
    g.phase = 'bonus';
    return true;
  };
  const most = { bistro: () => 2, press: counts('shop'), studio: counts('lounge'), relic: half, archive: o => 3 * o.projects.length }[key];
  if (most && pay(collect(g, most), key)) return;
  if (key === 'commons' && pay(even(g), key)) return;
  if (!key && !g.setup && g.ed === 2 && anyHas(g, 'port')) {
    s.credits += 5;
    pay([[null, g.turn, 5]], 'port');
    return;
  }
  endTurn(g);
}
// Shares all credits out equally, rounded up. The bank adds what is missing.
function even(g) {
  const goal = Math.ceil(g.seats.reduce((a, s) => a + s.credits, 0) / g.seats.length), moves = [];
  g.seats.forEach((s, to) => {
    g.seats.forEach((o, from) => {
      const n = Math.min(o.credits - goal, goal - s.credits);
      if (n > 0) moves.push([from, to, take(o, s, n)]);
    });
  });
  g.seats.forEach((s, to) => { if (s.credits < goal) { moves.push([null, to, goal - s.credits]); s.credits = goal; } });
  return moves;
}
export function endTurn(g) {
  if (reached(g) >= 0) { g.now = null; return win(g); }
  if (g.ed === 2) refill(g);
  if (g.setup) {
    g.setup--;
    g.turn = (g.turn + 1) % g.seats.length;
    g.phase = g.setup ? 'build' : 'roll';
    g.bought = null;
    return;
  }
  g.extra = g.relay ? 'relay' : again(g); // the reason is shown
  if (!g.extra) g.turn = (g.turn + 1) % g.seats.length;
  g.phase = 'roll';
  g.dice = g.now = g.bought = null;
  g.rerolled = g.relay = false;
}

// What a roll would change for one player, played out with the real rules on a copy.
// Where a beacon lets the roller choose who pays, it is played for and against them.
function outcome(g, at, roller, n, spare) {
  const c = structuredClone({ ...g, goal: null, decks: null, queue: [], now: null, turn: roller, dice: n > 6 ? [6, n - 6] : [n] });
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
  const reach = (i, n) => n <= 6 || twoDice(g, g.seats[i]), others = g.seats.map((_, i) => i).filter(i => i !== at);
  return Array.from({ length: 12 }, (_, k) => {
    const n = k + 1, able = others.filter(i => reach(i, n));
    const all = (able.length ? able : others).flatMap(i => [outcome(g, at, i, n, true), outcome(g, at, i, n, false)]);
    return { n, own: outcome(g, at, at, n), ownCan: reach(at, n), low: Math.min(...all), high: Math.max(...all), othersCan: able.length > 0 };
  });
}
