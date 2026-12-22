// Chooses a bot's moves. Level 5 plays the best it knows. Lower levels make the mistakes people make:
//   sight    how much it plans towards winning, instead of grabbing what pays soon and always buying something
//   odds     rough math: a fixed idea, new each game, that some buildings are better than they are
//   recent   overvalues buildings whose numbers came up lately
//   slip     how far from the best a choice may be when several look good; worse when a rival is close to winning
//   habit    how strongly its personality shows (see STYLES)
//   grudge   how often the beacon goes to whoever took credits from it last, instead of the best target
// A purchase that wins the game is never missed, and no level sees hidden results.
import { CARDS, KEYS, PROJECT_KEYS, count, has, pickPlayer, swap } from '../docs/game.js';
import { copy, purchases, rolled, rolling, value } from './plan.js';
import { PROJECTS_MODE, CREDITS_MODE } from './weights.js';

export const LEVELS = {
  1: { sight: .1, odds: .5, recent: .3, slip: .55, habit: .45, grudge: .8 },
  2: { sight: .35, odds: .35, recent: .2, slip: .35, habit: .4, grudge: .6 },
  3: { sight: .65, odds: .2, recent: .1, slip: .2, habit: .3, grudge: .4 },
  4: { sight: .9, odds: .08, recent: .04, slip: .08, habit: .15, grudge: .15 },
  5: { sight: 1, odds: 0, recent: 0, slip: 0, habit: 0, grudge: 0 },
};
// Personalities. Each gives a purchase (null for none) a liking from -1 to 1.
// dice: liking for two dice over one. again: liking for rolling again over keeping.
export const STYLES = {
  // Wants the big payouts now and puts off projects.
  greedy: { dice: .6, again: .6, likes: key => (key === null ? -1 : !CARDS[key] ? -.5 : CARDS[key].pay >= 3 || CARDS[key].per ? 1 : 0) },
  // Wants steady income on every roll, saves up, and finishes projects early.
  cautious: { dice: -.6, again: -.6, likes: key => (key === null ? .3 : !CARDS[key] ? .6 : CARDS[key].when === 'all' ? .8 : CARDS[key].when === 'hub' ? -.6 : -.2) },
  // Wants to take credits from the others, above all from whoever took some first.
  vengeful: { dice: 0, again: 0, likes: key => (CARDS[key]?.when === 'guest' || key === 'beacon' ? 1 : key === 'party' || key === 'dock' ? .6 : 0) },
};
const gauss = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());
const logit = v => Math.log(Math.max(v, 1e-6) / Math.max(1 - v, 1e-6));
const top = list => list.reduce((a, b) => (b.score > a.score ? b : a));

// What a bot carries through one game.
export const newMind = style => ({ style, grudge: null, taste: Object.fromEntries(KEYS.map(k => [k, +gauss().toFixed(2)])) });

// What a beginner sees in a building: credits per round, with no thought for the end of the game.
function tempting(g, key) {
  const s = g.seats[g.turn], c = CARDS[key], two = has(s, 'thruster'), n = g.seats.length;
  if (key === null) return -.4;
  if (!c) return .5 + (key === 'thruster' ? .1 : 0);
  if (g.goal && s.credits > g.goal * .6) return -1;
  if (!two && Math.min(...c.on) > 6) return -.8;
  const often = c.on.reduce((a, x) => a + (two ? (6 - Math.abs(7 - x)) / 36 : 1 / 6), 0), turns = c.when === 'all' ? n : c.when === 'guest' ? n - 1 : 1;
  return often * turns * (key === 'dock' ? 2 : key === 'party' ? 2 * (n - 1) : c.per ? c.pay * count(s, c.per) : c.pay) - c.cost * .03;
}
// A rival one project, or a few credits, from winning makes everyone sloppier.
const pressed = g => g.seats.some((s, i) => i !== g.turn && (g.goal ? s.credits > g.goal * .8 : s.projects.length === PROJECT_KEYS.length - 1));

// Returns { move, ms }: a message like a player would send, and how long to seem to think.
// mind comes from newMind; rolls holds the latest totals.
export function think(g, level, mind = newMind(), rolls = []) {
  const L = LEVELS[level], W = g.goal ? CREDITS_MODE : PROJECTS_MODE, me = g.seats[g.turn], deep = level >= 4, style = STYLES[mind.style], habit = style ? L.habit : 0;
  const slip = L.slip * (pressed(g) ? 1.4 : 1), noise = (much = 1) => (slip ? gauss() * slip * much : 0);
  // Quick when one choice stands out, slower when it is close.
  const pace = list => {
    const [a, b] = list.map(x => x.score).sort((x, y) => y - x);
    return 600 + Math.random() * 400 + (list.length > 1 ? 1100 * Math.exp(-4 * (a - b)) : 0);
  };
  const choose = list => { const x = top(list); return { move: x.move, ms: Math.round(pace(list)) }; };
  switch (g.phase) {
    case 'roll': {
      const one = { move: { t: 'roll', n: 1 }, score: 0 };
      if (!has(me, 'thruster')) return { move: one.move, ms: 500 + Math.round(Math.random() * 400) };
      one.score = logit(rolling(W, g, 1, deep)) + noise(.5);
      const x = choose([one, { move: { t: 'roll', n: 2 }, score: logit(rolling(W, g, 2, deep)) + habit * (style?.dice ?? 0) + noise(.5) }]);
      return { ...x, ms: Math.min(x.ms, 1300) };
    }
    case 'choice': return choose([
      { move: { t: 'keep' }, score: logit(rolled(W, g, g.dice, deep)) + noise(.5) },
      { move: { t: 'roll' }, score: logit(rolling(W, { ...g, rerolled: true }, g.dice.length, deep)) + habit * (style?.again ?? 0) + noise(.5) }]);
    case 'beacon': {
      const rich = g.seats.filter(s => s !== me && s.credits), foe = rich.find(s => s.id === mind.grudge);
      if (foe && Math.random() < L.grudge * (mind.style === 'vengeful' ? 2 : 1)) return { move: { t: 'player', id: foe.id }, ms: 900 };
      return choose(rich.map(s => { const c = copy(g); pickPlayer(c, me.id, s.id); return { move: { t: 'player', id: s.id }, score: logit(value(W, c, g.turn)) + noise() }; }));
    }
    case 'dock': {
      const free = s => KEYS.filter(k => s.cards[k] && CARDS[k].when !== 'hub'), list = [{ move: { t: 'swap' }, score: logit(value(W, g, g.turn)) + noise() }];
      for (const o of g.seats) if (o !== me) for (const give of free(me)) for (const get of free(o)) if (give !== get) {
        const c = copy(g);
        swap(c, me.id, o.id, give, get);
        list.push({ move: { t: 'swap', id: o.id, give, get }, score: logit(value(W, c, g.turn)) + (mind.taste[get] - mind.taste[give]) * L.odds + noise() });
      }
      return { ...choose(list), ms: 1500 + Math.round(Math.random() * 700) };
    }
    case 'build': return choose(purchases(W, g).map(({ key, v }) => {
      const hits = CARDS[key] ? rolls.filter(n => CARDS[key].on.includes(n)).length : 0;
      return { move: key ? { t: 'build', key } : { t: 'skip' }, score: v === 1 ? 99 : L.sight * logit(v) + (1 - L.sight) * tempting(g, key) + (CARDS[key] ? mind.taste[key] * L.odds + Math.min(hits, 3) * L.recent : 0) + habit * (style?.likes(key) ?? 0) + noise() };
    }));
  }
}
