// Works out what each choice leads to, using the real rules on a copy of the table.
import { KEYS, PROJECTS, PROJECT_KEYS, CARDS, has, anyHas, keep, next, pickPlayer, swap, give, build, buildable, skip, finish, endTurn, canBuild, again, costOf } from '../docs/game.js';
import { encode, judge } from './brain.js';

const out = new Float64Array(4);
// The copy has no decks, so a bot can't plan with cards that nobody has seen.
export const copy = g => ({ ...g, ...(g.ed === 2 && { rows: { low: [...g.rows.low], high: [...g.rows.high], marks: [...g.rows.marks] }, decks: { low: [], high: [], marks: [] } }), dice: g.dice && [...g.dice], queue: [...g.queue], supply: { ...g.supply }, seats: g.seats.map(s => ({ ...s, cards: { ...s.cards }, projects: [...s.projects] })) });

// The chance that `me` wins once this turn is over.
export function value(W, g, me) {
  if (g.phase === 'over') return g.winner === me ? 1 : 0;
  if (g.ed === 2) return after(W, g, me);
  const mover = again(g) ? g.turn : (g.turn + 1) % g.seats.length;
  judge(W, encode(g, mover), out);
  return out[me];
}

// Second edition: plays the end of the turn, with whatever a new landmark or an empty purchase pays.
function after(W, g, me, key) {
  const c = copy(g), id = c.seats[c.turn].id;
  if (key) build(c, id, key); else if (c.phase === 'build') skip(c, id); else finish(c);
  if (c.phase === 'built') finish(c);
  if (c.phase === 'bonus') endTurn(c);
  if (c.phase === 'over') return c.winner === me ? 1 : 0;
  judge(W, encode(c, c.turn), out);
  return out[me];
}

// Every purchase open to the player, and buying nothing (null), with the chance to win after each.
export function purchases(W, g) {
  const s = g.seats[g.turn], list = [{ key: null, v: value(W, g, g.turn) }];
  if (g.ed === 2) return [...list, ...buildable(g).filter(k => canBuild(g, k)).map(key => ({ key, v: after(W, g, g.turn, key) }))];
  for (const key of [...PROJECT_KEYS, ...KEYS]) {
    if (!canBuild(g, key)) continue;
    const project = PROJECTS[key], cost = (project ?? CARDS[key]).cost;
    s.credits -= cost;
    if (project) s.projects.push(key); else { s.cards[key] = (s.cards[key] ?? 0) + 1; g.supply[key]--; }
    list.push({ key, v: !g.goal && s.projects.length === PROJECT_KEYS.length ? 1 : value(W, g, g.turn) });
    if (project) s.projects.pop(); else { if (!--s.cards[key]) delete s.cards[key]; g.supply[key]++; }
    s.credits += cost;
  }
  return list;
}
export const best = list => list.reduce((a, b) => (b.v > a.v ? b : a));

const cheapest = s => Object.keys(s.cards).reduce((a, b) => (costOf({}, b, s) < costOf({}, a, s) ? b : a));
// Plays a roll out up to the purchase. The richest player pays the beacon, and docks do nothing.
function settle(g) {
  const me = g.seats[g.turn];
  g.phase = 'choice';
  keep(g, me.id);
  while (g.phase !== 'build' && g.phase !== 'over') {
    if (g.phase === 'beacon') pickPlayer(g, me.id, g.seats.filter(s => s !== me).reduce((a, b) => (b.credits > a.credits ? b : a)).id);
    else if (g.phase === 'dock') swap(g, me.id);
    else if (g.phase === 'give') give(g, me.id, cheapest(me));
    else next(g);
  }
  return g;
}
// deep: also looks for the best purchase after the roll, instead of only counting the credits.
export function rolled(W, g, dice, deep) {
  const c = copy(g);
  c.dice = dice;
  settle(c);
  return c.phase === 'over' ? (c.winner === g.turn ? 1 : 0) : deep ? best(purchases(W, c)).v : value(W, c, g.turn);
}
// Chance to win when rolling n dice. A player who may roll again keeps only the better half.
export function rolling(W, g, n, deep) {
  const results = [], echo = g.ed === 2 ? ['canyon', 'shrine', 'movers'].some(k => anyHas(g, k)) : has(g.seats[g.turn], 'echo'); // doubles matter
  if (n === 1) for (let a = 1; a <= 6; a++) results.push([1 / 6, rolled(W, g, [a], deep)]);
  else for (let t = 2; t <= 12; t++) {
    const ways = 6 - Math.abs(7 - t), low = Math.max(1, t - 6), even = t % 2 === 0;
    if (!echo || !even) results.push([ways / 36, rolled(W, g, t === 2 ? [1, 1] : [low, t - low], deep)]);
    else {
      results.push([1 / 36, rolled(W, g, [t / 2, t / 2], deep)]);
      if (ways > 1) results.push([(ways - 1) / 36, rolled(W, g, [low, t - low], deep)]);
    }
  }
  const mean = results.reduce((a, [p, v]) => a + p * v, 0);
  return has(g.seats[g.turn], 'gravity') && !g.rerolled ? results.reduce((a, [p, v]) => a + p * Math.max(v, mean), 0) : mean;
}
