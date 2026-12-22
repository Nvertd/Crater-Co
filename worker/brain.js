// The bot's judgement: how likely each player is to win from here.
// A small neural network, trained by tools/train-bot.js on games it played against itself.
// It sees only what every player sees.
import { CARDS, KEYS, PROJECTS, PROJECT_KEYS } from '../docs/game.js';

const K = KEYS.length, SEATS = 4;
export const INPUTS = 63, HIDDEN = 48, SIZE = (INPUTS + 1) * HIDDEN + HIDDEN;
const C = KEYS.map(k => CARDS[k]);
const chance = d => n => (d === 1 ? (n <= 6 ? 1 / 6 : 0) : n < 2 ? 0 : (6 - Math.abs(7 - n)) / 36);
const ODDS = [1, 2].map(d => C.map(c => c.on.reduce((a, n) => a + chance(d)(n), 0)));
const KIND = C.map(c => (c.per ? C.map((x, i) => (x.kind === c.per ? i : -1)).filter(i => i >= 0) : null));
const at = k => KEYS.indexOf(k);
const PARTY = at('party'), BEACON = at('beacon'), DOCK = at('dock');

const owned = new Float64Array(SEATS * K), done = new Uint8Array(SEATS * 4), own = new Float64Array(SEATS * 2), dice = new Uint8Array(SEATS);
const X = new Float32Array(SEATS * INPUTS), S = new Float64Array(SEATS * 6), H = new Float64Array(HIDDEN);

// Fills X with one row per seat. mover: whose turn is about to start.
export function encode(g, mover, X_ = X) {
  const n = g.seats.length, goal = g.goal;
  for (let i = 0; i < n; i++) {
    const s = g.seats[i];
    for (let k = 0; k < K; k++) owned[i * K + k] = s.cards[KEYS[k]] ?? 0;
    for (let p = 0; p < 4; p++) done[i * 4 + p] = s.projects.includes(PROJECT_KEYS[p]) ? 1 : 0;
  }
  const worth = (i, k) => {
    const c = C[k], extra = done[i * 4 + 1] && (c.kind === 'shop' || c.kind === 'lounge') ? 1 : 0;
    if (!KIND[k]) return c.pay + extra;
    let m = 0;
    for (const j of KIND[k]) m += owned[i * K + j];
    return c.pay * m;
  };
  for (let i = 0; i < n; i++) {
    for (let d = 0; d < 2; d++) {
      let e = 0;
      for (let k = 0; k < K; k++) {
        const m = owned[i * K + k];
        if (!m) continue;
        if (k === PARTY) e += ODDS[d][k] * 1.6 * (n - 1);
        else if (k === BEACON) e += ODDS[d][k] * 4;
        else if (k === DOCK) e += ODDS[d][k] * 1.5;
        else if (C[k].when !== 'guest') e += ODDS[d][k] * m * worth(i, k);
      }
      own[i * 2 + d] = e;
    }
    dice[i] = done[i * 4] && own[i * 2 + 1] > own[i * 2] ? 1 : 0;
  }
  for (let i = 0; i < n; i++) {
    let others = 0, loss = 0;
    for (let j = 0; j < n; j++) if (j !== i) {
      for (let k = 0; k < K; k++) {
        const w = C[k].when;
        if (w === 'own' || w === 'hub') continue;
        if (owned[i * K + k]) others += ODDS[dice[j]][k] * owned[i * K + k] * worth(i, k);
        if (w === 'guest' && owned[j * K + k]) loss += ODDS[dice[i]][k] * owned[j * K + k] * worth(j, k);
      }
    }
    const c = g.seats[i].credits, best = done[i * 4] ? Math.max(own[i * 2], own[i * 2 + 1]) : own[i * 2];
    let left = 0;
    for (let p = 0; p < 4; p++) if (!done[i * 4 + p]) left += PROJECTS[PROJECT_KEYS[p]].cost;
    if (goal) left = goal;
    const round = Math.max(.3, best + others - loss), need = Math.max(0, left - c);
    S[i * 6] = others; S[i * 6 + 1] = loss; S[i * 6 + 2] = round; S[i * 6 + 3] = need; S[i * 6 + 4] = need / (round + 1); S[i * 6 + 5] = c;
  }
  for (let i = 0; i < n; i++) {
    let o = i * INPUTS;
    const c = S[i * 6 + 5], put = v => { X_[o++] = v; };
    put(c / 20); put(Math.min(c, 8) / 8); put(Math.min(c, 22) / 22); put(goal ? c / goal : Math.min(c, 52) / 52);
    for (let k = 0; k < K; k++) put(owned[i * K + k] / 3);
    for (let p = 0; p < 4; p++) put(done[i * 4 + p]);
    const pos = (i - mover + n) % n;
    put(pos === 0 ? 1 : 0); put(pos === 1 ? 1 : 0); put(pos === n - 1 ? 1 : 0);
    put(n === 2 ? 1 : 0); put(n === 3 ? 1 : 0);
    put(own[i * 2] / 5); put(own[i * 2 + 1] / 8); put(S[i * 6] / 5); put(S[i * 6 + 1] / 3); put(S[i * 6 + 2] / 10);
    put(S[i * 6 + 3] / 50); put(Math.min(S[i * 6 + 4], 30) / 10); put(1 / (1 + S[i * 6 + 4])); put(goal ? Math.log(goal / 50) : 0);
    let coins = 0, most = 0, rate = 0, soon = 99;
    for (let j = 0; j < n; j++) if (j !== i) {
      coins += S[j * 6 + 5]; most = Math.max(most, S[j * 6 + 5]); rate = Math.max(rate, S[j * 6 + 2]); soon = Math.min(soon, S[j * 6 + 4]);
    }
    put(coins / 40); put(most / 20); put(rate / 10); put(Math.min(soon, 30) / 10); put(1 / (1 + soon));
    for (let k = 0; k < K; k++) { let m = 0; for (let j = 0; j < n; j++) if (j !== i) m += owned[j * K + k]; put(m / 4); }
    for (let p = 0; p < 4; p++) { let m = 0; for (let j = 0; j < n; j++) if (j !== i) m += done[j * 4 + p]; put(m / (n - 1)); }
    // What the player could finish at once.
    let can = 0;
    for (let p = 0; p < 4; p++) if (!done[i * 4 + p] && c >= PROJECTS[PROJECT_KEYS[p]].cost) can++;
    put(can / 2);
    put(!goal && done[i * 4] + done[i * 4 + 1] + done[i * 4 + 2] + done[i * 4 + 3] === 3 && can ? 1 : 0);
  }
  return n;
}

// Each seat's chance to win, adding up to 1. hidden, when given, receives every seat's hidden layer.
export function judge(W, n, out, X_ = X, hidden) {
  let top = -1e9;
  for (let i = 0; i < n; i++) {
    let sum = 0, w = 0;
    const base = i * INPUTS, last = (INPUTS + 1) * HIDDEN;
    H.fill(0);
    for (let x = 0; x < INPUTS; x++, w += HIDDEN) {
      const v = X_[base + x];
      if (v !== 0) for (let h = 0; h < HIDDEN; h++) H[h] += v * W[w + h];
    }
    for (let h = 0; h < HIDDEN; h++) {
      const a = Math.tanh(H[h] + W[w + h]);
      if (hidden) hidden[i * HIDDEN + h] = a;
      sum += a * W[last + h];
    }
    out[i] = sum;
    top = Math.max(top, sum);
  }
  let z = 0;
  for (let i = 0; i < n; i++) z += out[i] = Math.exp(out[i] - top);
  for (let i = 0; i < n; i++) out[i] /= z;
  return out;
}
