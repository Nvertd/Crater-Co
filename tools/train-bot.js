// Trains the bot by letting it play itself. The weights in use took 9 minutes for each way to win.
//   node tools/train-bot.js projects 560        learn to win by projects
//   node tools/train-bot.js credits 560         learn to win by credits (add a word to continue from the last run)
//   node tools/train-bot.js landmarks 560       the same for the second edition,
//   node tools/train-bot.js credits2 560        and its games for credits
//   node tools/train-bot.js pack                write them all into worker/weights.js
// It learns from every purchase: after a game, each position is nudged towards who really won
// and towards what the bot thought a turn later (TD lambda).
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import * as G from '../docs/game.js';
import { encode, judge, sizeFor, INPUTS, INPUTS2, HIDDEN } from '../worker/brain.js';
import { purchases, rolling, rolled, best, value, copy } from '../worker/plan.js';

const INPUTS_1 = INPUTS, LAMBDA = .8, file = mode => new URL(`./weights-${mode}.json`, import.meta.url);
const die = () => 1 + Math.floor(Math.random() * 6);

export function selfPlay(W, n, goal, explore, seen, ed = 1) {
  const INPUTS = ed === 2 ? INPUTS2 : INPUTS_1;
  const g = G.newGame(Array.from({ length: n }, (_, i) => 'p' + i), 0, 1, goal, ed);
  const note = mover => { const X = new Float32Array(n * INPUTS); encode(g, mover, X); seen.push(X); };
  let noted = -1, turns = 0;
  while (g.phase !== 'over' && g.round < 1500) {
    const me = g.seats[g.turn], id = me.id;
    if (ed === 2 && noted !== turns && (g.phase === 'roll' || g.setup)) { note(g.turn); noted = turns; }
    if (g.phase === 'roll') G.roll(g, id, G.twoDice(g, me) && (Math.random() < explore ? Math.random() < .5 : rolling(W, g, 2) > rolling(W, g, 1)) ? 2 : 1, die);
    else if (g.phase === 'rolling') G.landed(g);
    else if (g.phase === 'choice') rolled(W, g, g.dice) >= rolling(W, { ...g, rerolled: true }, g.dice.length) ? G.keep(g, id) : G.roll(g, id, 0, die);
    else if (g.phase === 'beacon') G.pickPlayer(g, id, g.seats.filter(s => s !== me).reduce((a, b) => (b.credits > a.credits ? b : a)).id);
    else if (g.phase === 'give') G.give(g, id, Object.keys(me.cards).reduce((a, b) => (G.CARDS[b].cost < G.CARDS[a].cost ? b : a)));
    else if (g.phase === 'bonus') { G.endTurn(g); turns++; }
    else if (g.phase === 'dock' && ed === 2) {
      const mine = Object.keys(me.cards).sort((a, b) => G.CARDS[a].cost - G.CARDS[b].cost).slice(0, 3);
      let top = { v: value(W, g, g.turn) };
      for (const o of g.seats) if (o !== me) for (const a of mine) for (const b of Object.keys(o.cards)) if (a !== b) { const c = copy(g); G.swap(c, id, o.id, a, b); const v = value(W, c, g.turn); if (v > top.v) top = { v, o: o.id, a, b }; }
      G.swap(g, id, top.o, top.a, top.b);
    } else if (g.phase === 'dock') {
      const o = g.seats[(g.turn + 1 + Math.floor(Math.random() * (n - 1))) % n], free = s => Object.keys(s.cards).filter(k => G.CARDS[k].when !== 'hub');
      const give = free(me), get = free(o);
      if (Math.random() < .3 && give.length && get.length) G.swap(g, id, o.id, give[Math.floor(Math.random() * give.length)], get[Math.floor(Math.random() * get.length)]); else G.swap(g, id);
    } else if (g.phase === 'income') G.next(g);
    else if (g.phase === 'build') {
      const list = purchases(W, g), pick = Math.random() < explore ? list[Math.floor(Math.random() * list.length)] : best(list);
      if (pick.key) G.build(g, id, pick.key); else { G.skip(g, id); if (g.phase !== 'bonus') turns++; }
      if (g.phase !== 'over' && ed === 1) {
        note(g.phase === 'built' && !G.again(g) ? (g.turn + 1) % n : g.turn);
      }
    } else { G.finish(g); if (g.phase !== 'bonus') turns++; }
  }
  return g;
}

if (!isMainThread) {
  const { mode, W: shared } = workerData, ed = mode === 'landmarks' || mode === 'credits2' ? 2 : 1, INPUTS = ed === 2 ? INPUTS2 : INPUTS_1, SIZE = sizeFor(INPUTS), W = new Float32Array(shared), local = new Float32Array(SIZE), m = new Float32Array(SIZE), v = new Float32Array(SIZE), grad = new Float32Array(SIZE);
  let t = 0, batch = 0;
  const out = new Float64Array(4), hid = new Float64Array(4 * HIDDEN), last = (INPUTS + 1) * HIDDEN;
  parentPort.on('message', ({ rate, explore, games }) => {
    local.set(W);
    let turns = 0;
    for (let k = 0; k < games; k++) {
      const n = 2 + Math.floor(Math.random() * 3), goal = mode.startsWith('credits') ? Math.round(10 * 20 ** Math.random()) : null, seen = [];
      const g = selfPlay(local, n, goal, explore, seen, ed);
      if (g.phase !== 'over') continue;
      turns += seen.length;
      let target = Array.from({ length: n }, (_, i) => (i === g.winner ? 1 : 0));
      for (let s = seen.length - 1; s >= 0; s--) {
        const X = seen[s];
        judge(local, n, out, X, hid);
        for (let i = 0; i < n; i++) {
          const e = out[i] - target[i];
          for (let h = 0; h < HIDDEN; h++) {
            const a = hid[i * HIDDEN + h];
            grad[last + h] += e * a;
            const b = e * local[last + h] * (1 - a * a);
            for (let x = 0, w = h; x < INPUTS; x++, w += HIDDEN) { const q = X[i * INPUTS + x]; if (q !== 0) grad[w] += b * q; }
            grad[INPUTS * HIDDEN + h] += b;
          }
        }
        target = target.map((y, i) => LAMBDA * y + (1 - LAMBDA) * out[i]);
        if (++batch === 64) { // Adam
          t++; batch = 0;
          const c1 = 1 - .9 ** t, c2 = 1 - .999 ** t;
          for (let w = 0; w < SIZE; w++) {
            const q = grad[w] / 64;
            m[w] = .9 * m[w] + .1 * q; v[w] = .999 * v[w] + .001 * q * q;
            local[w] -= rate * (m[w] / c1) / (Math.sqrt(v[w] / c2) + 1e-7);
            grad[w] = 0;
          }
        }
      }
    }
    parentPort.postMessage({ W: local.slice(), games, turns });
  });
} else if (process.argv[2] === 'pack') {
  const list = mode => JSON.stringify(JSON.parse(readFileSync(file(mode))).map(x => +x.toFixed(3))).replace(/(-?)\b0\./g, '$1.');
  const names = { projects: 'PROJECTS_MODE', credits: 'CREDITS_MODE', landmarks: 'LANDMARKS_MODE', credits2: 'CREDITS2_MODE' };
  const old = existsSync(new URL('../worker/weights.js', import.meta.url)) ? readFileSync(new URL('../worker/weights.js', import.meta.url), 'utf8') : '';
  // A mode that was not trained again keeps its weights.
  const line = mode => (existsSync(file(mode)) ? `export const ${names[mode]} = new Float32Array(${list(mode)});` : old.split('\n').find(l => l.includes(` ${names[mode]} `)));
  writeFileSync(new URL('../worker/weights.js', import.meta.url), ['// Written by tools/train-bot.js. Do not edit by hand.', ...Object.keys(names).map(line), ''].join('\n'));
} else if (process.argv[2]) {
  const [mode, seconds, warm] = process.argv.slice(2), SIZE = sizeFor(mode === 'landmarks' || mode === 'credits2' ? INPUTS2 : INPUTS_1), threads = 2, shared = new SharedArrayBuffer(SIZE * 4), W = new Float32Array(shared);
  if (warm && existsSync(file(mode))) W.set(JSON.parse(readFileSync(file(mode))));
  else for (let i = 0; i < SIZE; i++) W[i] = (Math.random() - .5) * .3;
  const t0 = Date.now(), pool = Array.from({ length: threads }, () => new Worker(new URL(import.meta.url), { workerData: { mode, W: shared } }));
  let games = 0, round = 0;
  while (Date.now() - t0 < seconds * 1000) { // each thread plays on its own, then their weights are averaged
    const part = (Date.now() - t0) / (seconds * 1000), job = { rate: 2e-3 * (1 - part) ** 1.5 + 5e-5, explore: .1 * (1 - part) + .01, games: 60 };
    const done = await Promise.all(pool.map(p => new Promise(ok => { p.once('message', ok); p.postMessage(job); })));
    for (let i = 0; i < SIZE; i++) W[i] = done.reduce((a, d) => a + d.W[i], 0) / threads;
    games += done.reduce((a, d) => a + d.games, 0);
    if (round++ % 25 === 0) { console.log(Math.round((Date.now() - t0) / 1000), 's', games, 'games, decisions per game', (done.reduce((a, d) => a + d.turns, 0) / 60 / threads).toFixed(1)); writeFileSync(file(mode), JSON.stringify([...W].map(x => +x.toFixed(4)))); }
  }
  writeFileSync(file(mode), JSON.stringify([...W].map(x => +x.toFixed(4))));
  pool.forEach(p => p.terminate());
}
