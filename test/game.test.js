import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as G from '../docs/game.js';
import { Room, cleanName } from '../docs/room.js';
import { FIRST, SECOND, randomName } from '../docs/names.js';
import { STRINGS, LANGUAGES, matchLanguage } from '../docs/strings.js';
import { think, newMind, STYLES } from '../worker/bot.js';
import { TRAITS, preset, levelOf } from '../docs/traits.js';
import { stamped } from '../stamp.js';
import { CHANGES } from '../docs/changes.js';

const rnd = n => Math.floor(Math.random() * n);
const dice = (...a) => () => a.shift();
const drain = g => { while (g.phase === 'income') G.next(g); };
const go = (g, ...d) => { assert.ok(G.roll(g, g.seats[g.turn].id, d.length, dice(...d))); G.landed(g); };
const setup = (cards, credits, projects = []) => {
  const g = G.newGame(cards.map((_, i) => 'abcd'[i]));
  g.seats.forEach((s, i) => { s.cards = { ...cards[i] }; s.credits = credits[i]; s.projects = [...(projects[i] ?? [])]; });
  return g;
};
const money = g => g.seats.map(s => s.credits);

test('starting table', () => {
  const g = G.newGame(['a', 'b', 'c']);
  assert.deepEqual(money(g), [3, 3, 3]);
  assert.deepEqual(g.seats[0].cards, { moss: 1, hatch: 1 });
  assert.equal(g.supply.moss, 6);
  assert.equal(G.KEYS.length, 15);
});

test('each building pays the right player the right amount', () => {
  for (const [key, c] of G.KEYS.map(k => [k, G.CARDS[k]])) if (c.when === 'all' || c.when === 'own') for (const n of c.on) {
    const d = n > 6 ? [6, n - 6] : [n];
    for (const mine of [true, false]) {
      const own = { [key]: 2, ...(c.per === 'bot' ? { kennel: 3 } : c.per === 'dig' ? { quarry: 1, drill: 1 } : c.per === 'garden' ? { moss: 2, glow: 1 } : {}) };
      const g = setup(mine ? [own, {}] : [{}, own], [0, 0], [['thruster'], []]);
      const each = c.per === 'bot' ? 9 : c.per === 'dig' ? 6 : c.per === 'garden' ? 6 : c.pay;
      go(g, ...d);
      drain(g);
      const expect = mine || c.when === 'all' ? each * 2 : 0;
      assert.deepEqual(money(g), mine ? [expect, 0] : [0, expect], `${key} on ${n}, mine ${mine}`);
    }
  }
});

test('lounges are paid first, backwards around the table, until the roller is empty', () => {
  const g = setup([{ hatch: 1 }, { tea: 2 }, { tea: 1 }, { tea: 2 }], [4, 0, 0, 0]);
  go(g, 3);
  assert.deepEqual(money(g), [2, 0, 0, 2]);
  G.next(g); assert.deepEqual(money(g), [1, 0, 1, 2]);
  G.next(g); assert.deepEqual(money(g), [0, 1, 1, 2]);
  G.next(g); assert.deepEqual(money(g), [1, 1, 1, 2], 'own shop pays afterwards');
  G.next(g); assert.equal(g.phase, 'build');
});

test('the dome adds 1 per shop and lounge', () => {
  let g = setup([{ locker: 2 }, {}], [0, 0], [['neon']]);
  go(g, 4); drain(g);
  assert.equal(g.seats[0].credits, 8);
  g = setup([{}, { diner: 1 }], [9, 0], [['thruster'], ['neon']]);
  go(g, 4, 5); drain(g);
  assert.deepEqual(money(g), [6, 3]);
});

test('hubs: party, beacon and dock play in order', () => {
  const g = setup([{ party: 1, beacon: 1, dock: 1, moss: 1 }, { quarry: 1 }, { drill: 1 }], [0, 1, 9]);
  go(g, 6);
  assert.deepEqual(money(g), [3, 0, 7]);
  G.next(g); // only c has anything left, so the beacon needs no choice
  assert.deepEqual(money(g), [8, 0, 2]);
  G.next(g);
  assert.equal(g.phase, 'dock');
  assert.equal(G.swap(g, 'a', 'c', 'party', 'drill'), false, 'hubs stay put');
  assert.equal(G.swap(g, 'a', 'c', 'moss', 'quarry'), false, 'they do not own it');
  assert.equal(G.swap(g, 'b', 'c', 'quarry', 'drill'), false, 'not their turn');
  assert.equal(G.swap(g, 'a', 'c', '__proto__', 'drill'), false);
  assert.ok(G.swap(g, 'a', 'c', 'moss', 'drill'));
  assert.deepEqual([g.seats[0].cards.drill, g.seats[0].cards.moss, g.seats[2].cards], [1, undefined, { moss: 1 }]);
  G.next(g);
  assert.equal(g.phase, 'build');
});

test('the beacon asks when more than one player can pay', () => {
  const g = setup([{ beacon: 1 }, {}, {}, {}], [0, 7, 2, 0]);
  go(g, 6);
  assert.equal(g.phase, 'beacon');
  for (const bad of ['a', 'd', 'x', undefined]) assert.equal(G.pickPlayer(g, 'a', bad), false);
  assert.ok(G.pickPlayer(g, 'a', 'b'));
  assert.deepEqual(money(g), [5, 2, 2, 0]);
});

test('two dice, rolling again and extra turns need their projects', () => {
  let g = setup([{}, {}], [3, 3]);
  assert.equal(G.roll(g, 'a', 2, dice(1, 1)), false);
  assert.equal(G.roll(g, 'b', 1, dice(1)), false);
  assert.equal(G.roll(g, 'a', 3, dice(1, 1, 1)), false);
  g = setup([{}, {}], [3, 3], [['thruster', 'gravity', 'echo']]);
  go(g, 2, 2);
  assert.equal(g.phase, 'choice');
  assert.ok(G.roll(g, 'a', 1, dice(5, 5)));
  assert.deepEqual(g.dice, [5, 5], 'same number of dice');
  G.landed(g);
  assert.equal(g.phase, 'build', 'only one more roll');
  assert.ok(G.skip(g, 'a'));
  assert.deepEqual([g.turn, g.extra, g.rerolled], [0, true, false]);
  go(g, 1, 2);
  assert.ok(G.keep(g, 'a'));
  G.skip(g, 'a');
  assert.deepEqual([g.turn, g.extra], [1, false]);
});

test('building: price, stock, one hub each, and the win', () => {
  const g = setup([{}, {}], [60, 0]);
  go(g, 1);
  g.supply.moss = 0;
  assert.equal(G.build(g, 'a', 'moss'), false);
  for (const bad of ['nope', 'constructor', null, undefined]) assert.equal(G.build(g, 'a', bad), false);
  assert.ok(G.build(g, 'a', 'party'));
  assert.equal(G.build(g, 'a', 'tea'), false, 'one per turn');
  g.phase = 'build';
  assert.equal(G.build(g, 'a', 'party'), false);
  for (const p of G.PROJECT_KEYS) { g.phase = 'build'; assert.ok(G.build(g, 'a', p)); }
  assert.deepEqual([g.phase, g.winner, g.seats[0].credits], ['over', 0, 2]);
  assert.equal(G.PROJECT_KEYS.reduce((n, k) => n + G.PROJECTS[k].cost, 0), 52);
});

function bot(g, id) {
  const me = g.seats[g.turn];
  if (g.phase === 'roll') return { t: 'roll', n: G.twoDice(g, me) && rnd(2) ? 2 : 1 };
  if (g.phase === 'choice') return rnd(2) ? { t: 'keep' } : { t: 'roll' };
  if (g.phase === 'beacon') return { t: 'player', id: g.seats.find(s => s !== me && s.credits).id };
  if (g.phase === 'dock') {
    const o = g.seats.find(s => s !== me && Object.keys(s.cards).some(k => G.movable(g, k)));
    const f = s => Object.keys(s.cards).find(k => G.movable(g, k));
    return o && f(me) && rnd(3) ? { t: 'swap', id: o.id, give: f(me), get: f(o) } : { t: 'swap' };
  }
  if (g.phase === 'give') return { t: 'give', give: Object.keys(me.cards)[rnd(Object.keys(me.cards).length)] };
  const p = (g.ed === 2 ? G.LANDMARK_KEYS : G.PROJECT_KEYS).filter(k => G.canBuild(g, k)), c = G.cardsOf(g).filter(k => G.canBuild(g, k));
  const key = p.length ? p[0] : rnd(3) ? c[rnd(c.length)] : null;
  return key ? { t: 'build', key } : { t: 'skip' };
}
const K = i => 'key-0123456789abcdef-' + i;
function table(n, extra = {}) {
  const box = {}, jobs = new Set();
  const room = new Room({
    send: (k, m) => { (box[k] ??= []).push(structuredClone(m)); }, save: d => { box.saved = JSON.stringify(d); },
    later: fn => { jobs.add(fn); return () => jobs.delete(fn); }, ...extra,
  });
  for (let i = 0; i < n; i++) assert.equal(room.join(K(i), { name: 'P' + i, create: i === 0, debug: true }), null);
  const tick = () => { const [f] = jobs; jobs.delete(f); f(); };
  const say = (i, m) => room.message(K(i), { no: room.game?.no, step: room.step, ...m });
  return { room, box, jobs, tick, say, last: i => box[K(i)].filter(m => m.t === 'state').at(-1) };
}

test('600 full games through the room, for 2, 3 and 4 players', () => {
  let longest = 0;
  for (let r = 0; r < 600; r++) {
    const n = 2 + r % 3, T = table(n);
    T.say(0, { t: 'start' });
    const g = T.room.game;
    let steps = 0;
    while (g.phase !== 'over') {
      assert.ok(++steps < 20000, 'ends');
      assert.ok(T.jobs.size <= 1);
      if (T.jobs.size) T.tick();
      else {
        const at = g.turn, before = T.room.step;
        T.say(at, bot(g, g.seats[at].id));
        assert.notEqual(T.room.step, before, 'move accepted in ' + g.phase);
      }
      for (const s of g.seats) assert.ok(Number.isInteger(s.credits) && s.credits >= 0);
      for (const k of G.KEYS) { // buildings are never lost or made up
        const out = g.seats.reduce((a, s) => a + (s.cards[k] ?? 0), 0), hub = G.CARDS[k].when === 'hub';
        assert.equal(g.supply[k] + out, (hub ? n : 6) + (k === 'moss' || k === 'hatch' ? n : 0));
        if (hub) assert.ok(g.seats.every(s => (s.cards[k] ?? 0) <= 1));
      }
    }
    assert.equal(T.jobs.size, 0);
    assert.equal(g.seats[g.winner].projects.length, 4);
    longest = Math.max(longest, g.round);
  }
  assert.ok(longest);
});

test('stale, repeated and foreign messages change nothing', () => {
  const T = table(3);
  T.say(0, { t: 'first', id: 'p2' });
  T.say(1, { t: 'start' });
  assert.equal(T.room.game, null);
  T.say(0, { t: 'start' });
  const g = T.room.game;
  assert.equal(g.turn, 1, 'the host picked p2');
  T.say(0, { t: 'roll', n: 1 });
  assert.equal(g.phase, 'roll');
  const step = T.room.step;
  T.say(1, { t: 'roll', n: 1 });
  assert.equal(g.phase, 'rolling');
  T.tick();
  T.say(1, { t: 'skip', step });
  assert.notEqual(T.last(0).game, null);
  assert.equal('queue' in T.last(0).game, false);
});

test('pause, rejoin, new players, host handover and return', () => {
  const T = table(3), { room } = T;
  T.say(0, { t: 'first', id: 'p1' });
  T.say(0, { t: 'start' });
  assert.equal(room.join(K(9), { name: 'New' }), 'playing');
  room.offline(K(1));
  T.say(0, { t: 'roll', n: 1 });
  assert.equal(room.game.phase, 'roll', 'paused');
  room.offline(K(0));
  assert.equal(room.host.id, 'p3');
  assert.equal(room.join(K(0), { name: 'P0' }), null);
  assert.equal(room.host.id, 'p1', 'the owner is host again');
  room.join(K(1), { name: 'P1' });
  T.say(0, { t: 'roll', n: 1 });
  assert.equal(room.game.phase, 'rolling');
  const again = new Room({ send() {}, save() {}, later: fn => { again_ = fn; return () => {}; } }, JSON.parse(JSON.stringify(room)));
  assert.equal(again.step, room.step);
  again_();
  assert.notEqual(again.game.phase, 'rolling', 'a restart carries on');
  T.say(0, { t: 'lobby' });
  assert.equal(room.game, null);
  assert.equal(T.jobs.size, 0);
  assert.ok(T.box[K(1)].some(m => m.t === 'notice' && m.code === 'ended'));
  assert.equal(room.join(K(5), { name: 'P5' }), null);
  assert.equal(room.join(K(6), { name: 'P6' }), 'full');
  room.offline(K(1)); room.offline(K(2));
  room.players.find(p => p.key === K(2)).leftAt -= 1000;
  assert.equal(room.join(K(6), { name: 'P6' }), null);
  assert.ok(!room.players.some(p => p.key === K(2)), 'longest away is replaced');
  const lines = room.logs.entries.flatMap(e => e.lines);
  assert.ok(lines.length && !lines.some(l => /P\d|key-/.test(l)), 'logs hold no names or keys');
});

test('debug log: a new entry after a game ends or a player leaves, not after a reload', () => {
  const T = table(3), { room } = T, logs = () => room.logs.entries, last = e => e.lines.at(-1);
  T.say(0, { t: 'first', id: 'p1' });
  T.say(0, { t: 'start' });
  room.offline(K(2));
  assert.equal(room.join(K(2), { name: 'P2' }), null);
  assert.equal(logs().length, 1);
  room.game.phase = 'over';
  room.game.winner = 0;
  room.moved();
  assert.match(last(logs()[0]), /win p1 credits=/);
  assert.equal(logs().length, 1, 'the finished game stays the newest until something happens');
  T.say(0, { t: 'start' });
  assert.equal(logs().length, 2);
  assert.match(logs()[1].lines[0], /^0\.0 here: p1, p2, p3/);
  T.say(2, { t: 'leave' });
  room.offline(K(2)); // the connection closes right after
  assert.match(last(logs()[1]), /p3 left$/);
  assert.equal(T.jobs.size, 0, 'play waits');
  room.join(K(2), { name: 'P2' });
  assert.equal(logs().length, 3);
  assert.match(logs()[2].lines[0], /; game roll, turn p\d/);
  T.say(0, { t: 'lobby' });
  T.say(0, { t: 'start' });
  assert.equal(logs().length, 4);
  T.say(1, { t: 'log' });
  T.say(0, { t: 'log' });
  assert.ok(!T.box[K(1)].some(m => m.t === 'log'), 'only the host reads it');
  assert.equal(T.box[K(0)].findLast(m => m.t === 'log').entries.length, 4);
  assert.deepEqual(new Room({ send() {}, save() {}, later: () => () => {} }, JSON.parse(T.box.saved)).logs.toJSON(), room.logs.toJSON());
});
let again_;

test('steps freeze while someone is away', () => {
  const T = table(2);
  T.say(0, { t: 'first', id: 'p1' });
  T.say(0, { t: 'start' });
  T.say(0, { t: 'roll', n: 1 });
  T.room.offline(K(1));
  assert.equal(T.jobs.size, 0);
  T.room.join(K(1), { name: 'P1' });
  assert.equal(T.jobs.size, 1);
});

test('names', () => {
  for (const a of FIRST) for (const b of SECOND) assert.equal(cleanName(a + b), a + b);
  assert.match(randomName(), /^[A-Za-z]{4,12}$/);
});
test('the page carries the current build tag', () => {
  assert.equal(readFileSync(new URL('../docs/index.html', import.meta.url), 'utf8'), stamped(), 'run npm run stamp');
});

test('the earnings table matches what the rolls really do', () => {
  const f = (g, at, n) => { const r = G.forecast(g, at)[n - 1]; return [r.own, r.low, r.high]; };
  let g = setup([{ moss: 2, hatch: 1, tea: 1 }, { tea: 2 }, {}], [1, 5, 0]);
  assert.deepEqual(f(g, 0, 1), [2, 2, 2]);
  assert.deepEqual(f(g, 0, 2), [1, 0, 0]);
  assert.deepEqual(f(g, 0, 3), [0, 0, 1], 'pays 1 and earns 1; c has nothing to take');
  assert.deepEqual([G.forecast(g, 0)[6].ownCan, G.forecast(g, 0)[5].ownCan], [false, true]);
  g = setup([{ beacon: 1, party: 1 }, { beacon: 1 }, {}], [6, 3, 9]);
  assert.deepEqual(f(g, 0, 6), [9, -5, 0]);
  for (let r = 0; r < 300; r++) { // random tables, without beacons or swaps to choose
    const cards = [0, 1, 2].map(() => Object.fromEntries(G.KEYS.filter(k => k !== 'beacon' && k !== 'dock' && rnd(2)).map(k => [k, k === 'party' ? 1 : 1 + rnd(3)])));
    const t = setup(cards, [rnd(9), rnd(9), rnd(9)], [['thruster'], ['thruster', 'neon'], ['thruster']]), before = JSON.stringify(t), n = 1 + rnd(12);
    const got = f(t, 0, n), real = [0, 1, 2].map(i => { const c = structuredClone(t); c.turn = i; go(c, ...(n > 6 ? [6, n - 6] : [n])); drain(c); return c.seats[0].credits - t.seats[0].credits; });
    assert.equal(JSON.stringify(t), before);
    assert.deepEqual(got, [real[0], Math.min(real[1], real[2]), Math.max(real[1], real[2])]);
  }
});

test('every language has every text, with the same blanks', () => {
  const flat = (o, at = '') => Object.entries(o).flatMap(([k, v]) => (typeof v === 'object' ? flat(v, at + k + '.') : [[at + k, v]]));
  const blanks = v => (v.match(/\{\w+\}/g) ?? []).sort().join();
  assert.deepEqual(Object.keys(STRINGS), Object.keys(LANGUAGES));
  for (const tag of Object.keys(LANGUAGES)) {
    const own = new Map(flat(STRINGS[tag])), en = flat(STRINGS.en);
    assert.deepEqual([...own.keys()].sort(), en.map(([k]) => k).sort(), tag);
    for (const [k, v] of en) assert.equal(blanks(own.get(k)), blanks(v), `${tag} ${k}`);
  }
  assert.deepEqual(['zh-TW', 'zh', 'ja-JP', 'en-GB', 'fr'].map(matchLanguage), ['zh-Hant', 'zh-Hant', 'ja', 'en', null]);
});

test('playing for credits: the first to hold the goal wins, on any turn', () => {
  const g = setup([{ moss: 1 }, { moss: 3 }, { moss: 9 }], [8, 8, 8]);
  g.goal = 10;
  go(g, 1);
  G.next(g);
  assert.equal(g.seats[1].credits, 11);
  G.next(g);
  assert.deepEqual([g.phase, g.winner, g.seats[2].credits], ['over', 1, 8], 'later results are not paid');
  const h = setup([{}, {}], [60, 0], [['thruster', 'neon', 'echo']]);
  h.goal = 100; h.dice = [1]; h.phase = 'build';
  assert.ok(G.build(h, 'a', 'gravity'));
  assert.equal(h.phase, 'built', 'projects do not end it');
});
test('60 full games for credits, set by the host only', () => {
  for (let r = 0; r < 60; r++) {
    const n = 2 + r % 3, T = table(n);
    T.say(1, { t: 'goal', goal: 40 });
    assert.equal(T.room.goal, null);
    for (const [ask, get] of [[3, 10], [9999, 500], [2.5, 500], ['50', 500], [null, null], [40, 40]]) { T.say(0, { t: 'goal', goal: ask }); assert.equal(T.room.goal, get); }
    T.say(0, { t: 'start' });
    T.say(0, { t: 'goal', goal: 10 });
    assert.equal(T.room.goal, 40, 'fixed during a game');
    const g = T.room.game;
    let steps = 0;
    while (g.phase !== 'over') {
      assert.ok(++steps < 20000, 'ends');
      if (T.jobs.size) T.tick(); else T.say(g.turn, bot(g, g.seats[g.turn].id));
      T.last(0);
      G.forecast(g, 0);
    }
    assert.ok(g.seats[g.winner].credits >= 40);
    assert.ok(g.seats.every((s, i) => i === g.winner || s.credits < 40));
  }
});

test('bots fill open seats, give way to people, and only the host controls them', () => {
  const T = table(2, { bots: { think, newMind, STYLES } }), { room } = T;
  T.say(1, { t: 'bot' });
  assert.equal(room.players.length, 2);
  for (let i = 0; i < 4; i++) T.say(0, { t: 'bot' });
  assert.deepEqual(room.players.map(p => !!p.bot), [false, false, true, true]);
  assert.ok(room.players.every(p => cleanName(p.name) === p.name && p.name));
  T.say(1, { t: 'level', level: 5 });
  T.say(1, { t: 'trait', key: 'slips', value: 1 });
  assert.equal(levelOf(room.traits), 3);
  for (const level of [0, 6, 2.5, '4']) { T.say(0, { t: 'level', level }); assert.equal(levelOf(room.traits), 3); }
  T.say(0, { t: 'level', level: 5 });
  assert.equal(levelOf(room.traits), 5);
  for (const [key, value] of [['slips', 11], ['slips', -1], ['slips', 1.5], ['constructor', 1], ['nope', 1]]) { T.say(0, { t: 'trait', key, value }); assert.equal(levelOf(room.traits), 5); }
  T.say(0, { t: 'trait', key: 'slips', value: 1 });
  assert.deepEqual([T.last(1).level, T.last(1).traits.slips, T.last(1).traits.planning], [null, 1, 10], 'adjusted by hand');
  T.say(0, { t: 'trait', key: 'slips', value: 0 });
  assert.equal(T.last(1).level, 5, 'back on a preset');
  assert.equal(room.join('k'.repeat(20), { name: 'Late' }), null, 'a friend takes the newest bot\u2019s seat');
  assert.deepEqual(room.players.map(p => !!p.bot), [false, false, true, false]);
  T.say(0, { t: 'kick', id: room.players[2].id });
  assert.equal(room.players.filter(p => p.bot).length, 0);
});
test('one person and bots play full games at every level', () => {
  for (const level of [1, 2, 3, 4, 5]) for (const goal of [null, 40]) {
    const T = table(1, { bots: { think, newMind, STYLES } }), { room } = T;
    for (let i = 0; i < 1 + level % 3; i++) T.say(0, { t: 'bot' });
    T.say(0, { t: 'level', level });
    T.say(0, { t: 'goal', goal });
    T.say(0, { t: 'start' });
    const g = room.game;
    for (let steps = 0; g.phase !== 'over'; steps++) {
      assert.ok(steps < 20000, 'ends');
      if (T.jobs.size) T.tick(); else { assert.equal(g.turn, g.seats.findIndex(s => s.id === room.players[0].id), 'a bot never stalls'); T.say(0, bot(g, g.seats[g.turn].id)); }
    }
    const styles = room.players.filter(p => p.bot).map(p => p.style);
    assert.ok(styles.every(x => STYLES[x]) && new Set(styles).size === styles.length, 'different personalities');
    assert.ok(!/taste|style/.test(JSON.stringify(T.last(0))), 'bot thoughts stay on the server');
    room.offline(room.players[0].key);
    assert.equal(room.host, undefined, 'a bot is never host');
  }
});
test('every level takes a purchase that wins', () => {
  for (const level of [1, 2, 3, 4, 5]) for (let i = 0; i < 20; i++) {
    const g = setup([{ moss: 1 }, { moss: 1 }], [30, 5], [['thruster', 'neon', 'echo']]);
    g.phase = 'build'; g.dice = [1, 2];
    assert.deepEqual(think(g, preset(level), newMind(Object.keys(STYLES)[i % 3])).move, { t: 'build', key: 'gravity' });
  }
});

// ---- Second edition ----
const second = (cards, credits, marks = []) => {
  const g = G.newGame(cards.map((_, i) => 'abcd'[i]), 0, 1, null, 2);
  g.setup = 0; g.phase = 'roll';
  g.seats.forEach((s, i) => { s.cards = { ...cards[i] }; s.credits = credits[i]; s.projects = [...(marks[i] ?? [])]; });
  return g;
};
const offer = (g, ...keys) => keys.forEach(k => { g.supply[k] = 1; });
const settle = g => { while (g.phase === 'income') G.next(g); };
const buy = (g, key) => { g.phase = 'build'; g.dice ??= [1]; offer(g, key); assert.ok(G.build(g, g.seats[g.turn].id, key), key); if (g.phase === 'built') G.finish(g); };

test('second edition: the decks and the offer', () => {
  const g = G.newGame(['a', 'b', 'c'], 1, 1, null, 2), copies = k => g.supply[k] + Object.values(g.decks).flat().filter(x => x === k).length;
  assert.equal(G.KEYS2.length, 20);
  assert.equal(G.LANDMARK_KEYS.length, 20);
  assert.equal(G.KEYS2.reduce((a, k) => a + copies(k), 0), 86, 'the rulebook counts 86 buildings');
  assert.ok(G.LANDMARK_KEYS.every(k => copies(k) === 1));
  for (const row of Object.values(g.rows)) assert.equal(new Set(row).size, 5);
  assert.ok(g.rows.low.every(k => G.CARDS[k].on[0] <= 6) && g.rows.high.every(k => G.CARDS[k].on[0] > 6));
  assert.deepEqual([money(g), g.phase, g.turn, g.setup], [[5, 5, 5], 'build', 1, 9]);
  assert.ok(G.LANDMARK_KEYS.every(k => !G.canBuild(g, k)), 'no landmarks while opening');
  for (let i = 0; i < 9; i++) { assert.equal(g.turn, (1 + i) % 3); assert.equal(g.phase, 'build'); G.skip(g, g.seats[g.turn].id); }
  assert.deepEqual([g.phase, g.turn, g.setup], ['roll', 1, 0]);
  assert.ok(!G.LANDMARK_KEYS.some(k => ['rocket', 'scope'].includes(k) && G.newGame(['a', 'b'], 0, 1, 50, 2).decks.marks.includes(k)), 'left out when playing for credits');
});
test('second edition: payouts', () => {
  for (const key of G.KEYS2) for (const n of G.CARDS[key].on) {
    const c = G.CARDS[key], feed = { flower: { bloom: 2 }, dig: { quarry2: 1, drill2: 1 }, fruit: { vine: 1, glow2: 1 }, lounge: { noodle: 1, grill: 1 } }[c.per] ?? {};
    if (c.when === 'hub') continue;
    const dice = n > 6 ? [6, n - 6] : [n], base = second([{ ...feed }, {}, {}], [20, 20, 20]), g = second([{ ...feed, [key]: 2 }, {}, {}], [20, 20, 20]);
    for (const x of [base, g]) { x.turn = c.when === 'guest' ? 1 : 0; go(x, ...dice); settle(x); }
    assert.equal(g.seats[0].credits - base.seats[0].credits, 2 * c.pay * (c.per ? 2 : 1), key + ' on ' + n);
  }
  let g = second([{ party2: 2 }, { algae: 1 }, {}], [0, 9, 4]);
  go(g, 3, 4); settle(g);
  assert.deepEqual(money(g), [10, 6, 0], 'two parties take 6 each, after the bank has paid');
  g = second([{ vault: 2 }, {}, {}], [1, 45, 10]);
  go(g, 4, 4); settle(g);
  assert.deepEqual(money(g), [34, 12, 10], 'half, then half of what is left if still over 10');
  g = second([{}, {}], [0, 3]);
  go(g, 4); settle(g);
  assert.deepEqual([money(g), g.phase], [[1, 3], 'build'], 'nobody builds with empty hands');
  g = second([{ dock2: 1 }, { drill2: 1 }], [3, 3]);
  go(g, 6);
  assert.equal(g.phase, 'dock');
  assert.ok(G.swap(g, 'a', 'b', 'dock2', 'drill2'), 'hubs can move');
});
test('second edition: lasting landmarks work for everyone', () => {
  let g = second([{ moss2: 1, noodle: 1 }, { moss2: 1 }], [5, 5], [[], ['market', 'brewery']]);
  g.turn = 1; go(g, 1); settle(g);
  assert.deepEqual(money(g), [5 + 4 + 2, 5 - 4 + 2]);
  g = second([{ foundry2: 1, quarry2: 1 }, {}], [5, 5], [[], ['smelter']]);
  go(g, 4, 4); settle(g);
  assert.equal(g.seats[0].credits, 9, 'the boost is for the buildings themselves');
  g = second([{ moss2: 1 }, {}, {}], [5, 1, 9], [[], ['lab', 'shrine', 'movers', 'canyon', 'shelter']]);
  go(g, 6, 6); settle(g);
  assert.deepEqual([money(g), g.phase], [[16, 0, 7], 'give']);
  assert.equal(G.give(g, 'a', 'vine'), false);
  assert.ok(G.give(g, 'a', 'moss2')); settle(g);
  assert.deepEqual([g.seats[0].cards, g.seats[2].cards, g.phase], [{}, { moss2: 1 }, 'build']);
  G.skip(g, 'a');
  assert.deepEqual([g.phase, g.turn, g.extra], ['roll', 0, true]);
  for (const [dice, expect] of [[[1, 2], 8], [[3], 5]]) { g = second([{}, {}], [5, 5], [[], ['shelter']]); go(g, ...dice); settle(g); assert.equal(g.seats[0].credits, expect); }
  g = second([{ moss2: 1 }, {}], [5, 5], [[], ['port']]);
  go(g, 3); G.skip(g, 'a');
  assert.deepEqual([g.phase, g.seats[0].credits], ['bonus', 10]);
  G.endTurn(g); assert.equal(g.turn, 1);
});
test('second edition: landmarks that work once, prices and winning', () => {
  const start = () => second([{}, { hatch2: 2, tea2: 1 }, { grill: 3 }], [30, 13, 5], [[], ['port'], ['lab', 'mall']]);
  const after = { bistro: [24, 11, 3], press: [22, 11, 5], studio: [22, 12, 2], relic: [24, 7, 5], archive: [26, 10, 0], commons: [12, 12, 12] };
  for (const [key, expect] of Object.entries(after)) { const g = start(); buy(g, key); assert.equal(g.phase, 'bonus', key); assert.deepEqual(money(g), expect, key); G.endTurn(g); assert.equal(g.turn, 1); }
  let g = start(); buy(g, 'relay'); assert.deepEqual([g.turn, g.phase], [0, 'roll'], 'another turn');
  go(g, 3); settle(g); G.skip(g, 'a'); G.endTurn(g); assert.equal(g.turn, 1, 'only one');
  g = start();
  assert.deepEqual([0, 1, 2].map(i => G.costOf(g, 'port', g.seats[i])), [12, 16, 22]);
  assert.deepEqual([0, 1, 2].map(i => G.costOf(g, 'rocket', g.seats[i])), [45, 38, 25]);
  g.phase = 'build'; offer(g, 'bank'); assert.ok(G.canBuild(g, 'bank'));
  g.seats[1].projects = []; assert.equal(G.canBuild(g, 'bank'), false, 'only for the last one without a landmark');
  g.seats[0].projects = ['bank']; g.seats[1].projects = ['scope'];
  assert.deepEqual([G.costOf(g, 'port'), G.costOf(g, 'rocket')], [14, 31]);
  g = start(); g.turn = 2; g.seats[2].credits = 22; buy(g, 'canyon');
  assert.deepEqual([g.phase, g.winner], ['over', 2], 'the third landmark wins');
  g = start(); g.seats[0].credits = 45; buy(g, 'rocket');
  assert.deepEqual([g.phase, g.winner], ['over', 0]);
});
test('second edition: 150 full games in a room, by landmarks and by credits', () => {
  for (let r = 0; r < 150; r++) {
    const n = 2 + r % 3, T = table(n), goal = r % 5 ? null : 60;
    T.say(1, { t: 'edition', edition: 2 });
    assert.equal(T.room.edition, 1, 'the host decides');
    T.say(0, { t: 'edition', edition: 2 }); T.say(0, { t: 'goal', goal }); T.say(0, { t: 'start' });
    const g = T.room.game;
    let steps = 0;
    while (g.phase !== 'over') {
      assert.ok(++steps < 20000, 'ends');
      if (T.jobs.size) T.tick(); else { const s = T.room.step; T.say(g.turn, bot(g, g.seats[g.turn].id)); assert.notEqual(T.room.step, s, 'stuck in ' + g.phase); }
      assert.ok(g.seats.every(s => s.credits >= 0 && Number.isInteger(s.credits)));
      if (steps % 9 === 0) { const held = k => g.seats.reduce((a, s) => a + (s.cards[k] ?? 0), 0) + g.supply[k] + Object.values(g.decks).flat().filter(x => x === k).length; assert.equal(G.KEYS2.reduce((a, k) => a + held(k), 0), 86); G.forecast(g, 0); }
    }
    const w = g.seats[g.winner];
    assert.ok(goal ? w.credits >= goal : w.projects.length === 3 || w.projects.includes('rocket'));
    const seen = T.last(0).game;
    assert.ok(!seen.decks && !seen.queue, 'the decks stay hidden');
  }
});

test('change log: newest first, and complete in every language', () => {
  const dates = CHANGES.map(c => c.date);
  assert.deepEqual(dates, [...new Set(dates)].sort().reverse());
  for (const x of CHANGES.flatMap(c => c.items)) {
    for (const tag of Object.keys(STRINGS)) assert.ok(x[tag], x.en + ' ' + tag);
    assert.match(x.build, /^([0-9a-f]{7})?$/, x.en + ': run `npm run stamp`');
  }
});
