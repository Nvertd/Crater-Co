// The referee: one Room per game code, run by the Cloudflare Durable Object.
import { newGame, roll, landed, keep, next, pickPlayer, swap, build, skip, endTurn, canBuildAny, reached, GOAL_MIN, GOAL_MAX, MIN_PLAYERS, MAX_PLAYERS } from './game.js';
import { randomName } from './names.js';

// How long each step stays on screen.
export const ROLL_MS = 650, INCOME_MS = 1000, GAP_MS = 200, WIN_MS = 750, BUILT_MS = 700, BROKE_MS = 1200;
const die = () => { // 1 to 6, each equally likely
  const b = new Uint8Array(1);
  do crypto.getRandomValues(b); while (b[0] >= 252);
  return b[0] % 6 + 1;
};

export const NAME_MAX = 12;
// English letters and digits only.
export const cleanName = s => (typeof s === 'string' ? s.replace(/[^A-Za-z0-9]/g, '').slice(0, NAME_MAX) : '');
const cleanAvatar = s =>
  typeof s === 'string' && s.length < 40000 && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(s) ? s : '';

export class Room {
  // send(key, message) delivers to one player; save(data) persists the room.
  // later(fn, ms) is an optional timer that returns a cancel function; roller replaces the dice in tests.
  constructor({ send, save, later, roller }, data) {
    this.send = send;
    this.save = save;
    this.die = roller ?? die;
    this.later = later ?? ((fn, ms) => { const id = setTimeout(fn, ms); return () => clearTimeout(id); });
    this.players = data?.players ?? []; // key is private to its owner; id is public
    this.owner = data?.owner ?? null; // who created the room
    this.game = data?.game ?? null;
    this.nextId = data?.nextId ?? 1;
    this.nextNo = data?.nextNo ?? 1;
    this.first = data?.first ?? null; // who started the last game
    this.pick = data?.pick ?? null; // player id the host chose to go first, or null for random
    this.goal = data?.goal ?? null; // credits to win, or null for all four projects
    this.debug = data?.debug ?? false;
    this.lines = data?.lines ?? [];
    this.began = data?.began ?? Date.now();
    this.steps = data?.steps ?? 1;
    this.schedule(); // carry on with a step that a restart interrupted
  }

  toJSON() {
    const { players, owner, game, nextId, nextNo, first, pick, goal, debug, lines, began, step: steps } = this;
    return { players, owner, game, nextId, nextNo, first, pick, goal, debug, lines, began, steps };
  }

  // Debug mode only. Players appear as p1, p2... and never by name.
  log(text) {
    if (!this.debug) return;
    this.lines.push(`${((Date.now() - this.began) / 1000).toFixed(1)} ${text}`);
    if (this.lines.length > 500) this.lines.shift();
  }

  // Returns an error code, or null when the player is in.
  join(key, msg) {
    if (typeof key !== 'string' || key.length < 16 || key.length > 64) return 'bad';
    let p = this.players.find(x => x.key === key);
    if (!p) {
      if (msg.create ? this.players.length : !this.players.length) return msg.create ? 'taken' : 'missing';
      if (this.game) return 'playing';
      if (this.players.length >= MAX_PLAYERS) { // whoever has been away longest makes room
        const away = this.players.filter(x => !x.online).sort((a, b) => (a.leftAt ?? 0) - (b.leftAt ?? 0))[0];
        if (!away) return 'full';
        this.players = this.players.filter(x => x !== away);
        this.log(away.id + ' replaced');
      }
      p = { key, id: 'p' + this.nextId++ };
      if (msg.create) {
        this.owner = key;
        this.debug = msg.debug === true;
      }
      this.players.push(p);
      this.log(p.id + ' join');
    } else this.log(p.id + ' rejoin');
    p.online = true;
    delete p.leftAt;
    this.setProfile(p, msg);
    if (!this.cancel) this.schedule();
    this.push();
    this.sendAvatars();
    return null;
  }

  setProfile(p, msg) {
    p.name = cleanName(msg.name) || p.name || randomName();
    p.avatar = cleanAvatar(msg.avatar);
  }

  offline(key) {
    const p = this.players.find(x => x.key === key);
    if (!p || !p.online) return;
    p.online = false;
    p.leftAt = Date.now();
    this.log(p.id + ' offline');
    if (this.paused) this.schedule(); // stops the clock
    this.push();
  }

  // The owner while they are here. Otherwise whoever has been in the room longest:
  // players are kept in the order they joined.
  get host() {
    return this.players.find(p => p.online && p.key === this.owner) ?? this.players.find(p => p.online);
  }

  // Someone at the table has left, so nobody can move until they are back.
  get paused() {
    return !!this.game && this.game.phase !== 'over' && this.game.seats.some(s => !this.players.find(p => p.id === s.id)?.online);
  }

  message(key, msg) {
    const p = this.players.find(x => x.key === key);
    if (!p || !msg) return;
    const isHost = p === this.host, g = this.game;
    switch (msg.t) {
      case 'roll':
      case 'keep':
      case 'player':
      case 'swap':
      case 'build':
      case 'skip': {
        // no and step make sure that a late or repeated tap cannot act on a newer moment.
        if (!g || this.paused || msg.no !== g.no || msg.step !== this.step || !this.act(g, p.id, msg)) return;
        this.log(`${p.id} ${msg.t} ${[msg.n, msg.id, msg.give, msg.get, msg.key].filter(x => x != null).join(' ')} -> ${g.phase} dice=${g.dice?.join('+') ?? ''} credits=${g.seats.map(s => s.credits).join('/')}`);
        this.moved();
        break;
      }
      case 'profile':
        this.setProfile(p, msg);
        this.sendAvatars();
        break;
      case 'start': {
        if (!isHost || (g && g.phase !== 'over')) return;
        const here = this.players.filter(x => x.online);
        if (here.length < MIN_PLAYERS) return;
        this.players = here;
        // From the room the host's choice counts. Rematches move on to the next player.
        const ids = here.map(x => x.id), chosen = ids.indexOf(this.pick), last = ids.indexOf(this.first);
        const start = g && last >= 0 ? (last + 1) % ids.length : !g && chosen >= 0 ? chosen : Math.floor(Math.random() * ids.length);
        this.first = ids[start];
        this.game = newGame(ids, start, this.nextNo++, this.goal);
        this.log(`start ${ids.join(' ')} first=${this.first} goal=${this.goal ?? 'projects'}`);
        this.moved();
        break;
      }
      case 'first':
        if (!isHost || g || (msg.id !== null && !this.players.some(x => x.id === msg.id))) return;
        this.pick = msg.id;
        break;
      case 'goal':
        if (!isHost || g || (msg.goal !== null && !Number.isInteger(msg.goal))) return;
        this.goal = msg.goal === null ? null : Math.min(GOAL_MAX, Math.max(GOAL_MIN, msg.goal));
        break;
      case 'lobby':
        if (!isHost || !g) return;
        this.log(g.phase === 'over' ? 'back to room' : 'game ended by host');
        this.game = null;
        this.moved();
        for (const x of this.players) if (x !== p && x.online) this.send(x.key, { t: 'notice', code: g.phase === 'over' ? 'back' : 'ended', name: p.name });
        break;
      case 'kick': {
        const who = this.players.find(x => x.id === msg.id);
        if (!isHost || g || !who || who === p) return;
        this.players = this.players.filter(x => x !== who);
        if (who.key === this.owner) this.owner = p.key; // removed for good, so the room changes hands
        this.send(who.key, { t: 'error', code: 'removed' });
        this.log('removed ' + who.id);
        break;
      }
      case 'note': // device details and errors reported by a player's browser
        if (typeof msg.text === 'string') this.log(`${p.id} ${msg.text.replace(/\s+/g, ' ').slice(0, 180)}`);
        return;
      case 'log':
        if (isHost && this.debug) this.send(key, { t: 'log', lines: this.lines });
        return;
      default:
        return;
    }
    this.push();
  }

  act(g, id, msg) {
    switch (msg.t) {
      case 'roll': return roll(g, id, msg.n, this.die);
      case 'keep': return keep(g, id);
      case 'player': return pickPlayer(g, id, msg.id);
      case 'swap': return swap(g, id, msg.id, msg.give, msg.get);
      case 'build': return build(g, id, msg.key);
      case 'skip': return skip(g, id);
    }
  }

  // Changes with every step of every game.
  get step() { return this.steps ??= 1; }
  moved() {
    this.steps = this.step + 1;
    this.schedule();
  }
  // Steps that play by themselves: dice landing, results one by one, the end of a turn.
  schedule() {
    this.cancel?.();
    this.cancel = null;
    const g = this.game;
    if (this.paused) return; // it starts again when everyone is back
    const [ms, go] = g?.phase === 'rolling' ? [ROLL_MS, landed]
      : g?.phase === 'income' ? [reached(g) >= 0 ? WIN_MS : INCOME_MS + GAP_MS, next]
      : g?.phase === 'built' ? [BUILT_MS, endTurn]
      : g?.phase === 'build' && !canBuildAny(g) ? [BROKE_MS, endTurn] : [];
    if (!go) return;
    this.cancel = this.later(() => {
      this.cancel = null;
      go(g);
      this.moved();
      this.push();
    }, ms);
  }

  push() {
    this.save(this.toJSON());
    const players = this.players.map(({ id, name, online }) => ({ id, name, online }));
    for (const p of this.players) if (p.online) {
      this.send(p.key, { t: 'state', you: p.id, host: this.host?.id, debug: this.debug, goal: this.goal, step: this.step, players, pick: this.players.some(x => x.id === this.pick) ? this.pick : null, game: this.game && this.view() });
    }
  }

  // Results still to come stay on the server.
  view() {
    const { queue, ...game } = this.game;
    return { ...game, broke: game.phase === 'build' && !canBuildAny(this.game) };
  }

  // Pictures are bulky, so they travel only when someone joins or changes one.
  sendAvatars() {
    const avatars = Object.fromEntries(this.players.map(p => [p.id, p.avatar]));
    for (const p of this.players) if (p.online) this.send(p.key, { t: 'avatars', avatars });
  }
}
