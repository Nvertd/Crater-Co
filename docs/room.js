// The referee: one Room per game code, run by the Cloudflare Durable Object.
import { newGame, roll, landed, keep, next, pickPlayer, swap, give, build, skip, finish, endTurn, canBuildAny, reached, GOAL_MIN, GOAL_MAX, total, MIN_PLAYERS, MAX_PLAYERS } from './game.js';
import { randomName } from './names.js';
import { TRAITS, TRAIT_MAX, preset, levelOf } from './traits.js';
import { DebugLog } from './debuglog.js';

// How long each step stays on screen.
export const ROLL_MS = 650, INCOME_MS = 1000, GAP_MS = 200, WIN_MS = 750, BUILT_MS = 700, BROKE_MS = 1200;
const below = n => { // 0 to n - 1, each equally likely
  const b = new Uint8Array(1), limit = 256 - 256 % n;
  do crypto.getRandomValues(b); while (b[0] >= limit);
  return b[0] % n;
};
const die = () => below(6) + 1;

export const NAME_MAX = 12;
// English letters and digits only.
export const cleanName = s => (typeof s === 'string' ? s.replace(/[^A-Za-z0-9]/g, '').slice(0, NAME_MAX) : '');
const cleanAvatar = s =>
  typeof s === 'string' && s.length < 40000 && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(s) ? s : '';

export class Room {
  // send(key, message) delivers to one player; save(data) persists the room.
  // bots = { think, newMind, STYLES } plays the bots; without it there are none. later(fn, ms) is an optional timer that returns a cancel function; roller replaces the dice in tests.
  constructor({ send, save, later, roller, bots }, data) {
    this.send = send;
    this.save = save;
    this.bots = bots;
    this.die = roller ?? die;
    this.later = later ?? ((fn, ms) => { const id = setTimeout(fn, ms); return () => clearTimeout(id); });
    this.players = data?.players ?? []; // key is private to its owner; id is public. Bots have no key and are always online
    this.owner = data?.owner ?? null; // who created the room
    this.game = data?.game ?? null;
    this.nextId = data?.nextId ?? 1;
    this.nextNo = data?.nextNo ?? 1;
    this.first = data?.first ?? null; // who started the last game
    this.pick = data?.pick ?? null; // player id the host chose to go first, or null for random
    this.edition = data?.edition ?? 1; // 1 or 2, see game.js
    this.goal = data?.goal ?? null; // credits to win, or null for all four projects
    this.traits = data?.traits ?? preset(data?.level ?? 3); // how the bots play
    this.minds = data?.minds ?? {}; // what each bot carries through a game
    this.rolls = data?.rolls ?? []; // the latest totals
    this.debug = data?.debug ?? false;
    this.logs = new DebugLog(() => this.summary(), data?.logs);
    this.steps = data?.steps ?? 1;
    this.schedule(); // carry on with a step that a restart interrupted
  }

  toJSON() {
    const { players, owner, game, nextId, nextNo, first, pick, edition, goal, traits, minds, rolls, debug, step: steps } = this;
    return { players, owner, game, nextId, nextNo, first, pick, edition, goal, traits, minds, rolls, debug, logs: this.logs.toJSON(), steps };
  }

  // Debug mode only. Players appear as p1, p2... and never by name.
  log(text) {
    if (this.debug) this.logs.add(text);
  }
  // The first line of every log entry.
  summary() {
    const g = this.game, who = this.players.map(p => p.id + (p.bot ? ' bot' : p.online ? '' : ' offline')).join(', ');
    return `here: ${who}; edition ${this.edition}, goal ${this.goal ?? 'projects'}${g ? `; game ${g.phase}, turn ${g.seats[g.turn].id}, ${g.seats.map(s => `${s.id}=${s.credits} [${Object.entries(s.cards).filter(([, n]) => n).map(([k, n]) => k + (n > 1 ? n : '')).join(' ')}] (${s.projects.join(' ')})`).join(', ')}` : '; no game'}`;
  }

  // Returns an error code, or null when the player is in.
  join(key, msg) {
    if (typeof key !== 'string' || key.length < 16 || key.length > 64) return 'bad';
    let p = this.players.find(x => x.key === key);
    if (!p) {
      if (msg.create ? this.players.length : !this.players.length) return msg.create ? 'taken' : 'missing';
      if (this.game) return 'playing';
      if (this.players.length >= MAX_PLAYERS) { // whoever has been away longest makes room, then the newest bot
        const away = this.players.filter(x => !x.online).sort((a, b) => (a.leftAt ?? 0) - (b.leftAt ?? 0))[0] ?? this.players.findLast(x => x.bot);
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

  // Left on purpose, which ends the log entry. Losing the connection or reloading doesn't.
  left(p) {
    p.online = false;
    p.leftAt = Date.now();
    this.log(p.id + ' left');
    this.logs.end();
    if (this.paused) this.schedule(); // stops the clock
  }

  // The owner while they are here. Otherwise whoever has been in the room longest:
  // players are kept in the order they joined.
  get host() {
    return this.people.find(p => p.key === this.owner) ?? this.people[0];
  }

  // The people who are here, without bots.
  get people() { return this.players.filter(p => p.online && !p.bot); }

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
      case 'give':
      case 'build':
      case 'skip': {
        // no and step make sure that a late or repeated tap cannot act on a newer moment.
        if (!g || this.paused || msg.no !== g.no || msg.step !== this.step || !this.act(g, p.id, msg)) return;
        this.record(p.id, msg);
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
        this.game = newGame(ids, start, this.nextNo++, this.goal, this.edition, below);
        this.rolls = [];
        this.minds = Object.fromEntries(here.filter(x => x.bot).map(x => [x.id, this.bots.newMind(x.style)]));
        this.log(`start ${ids.join(' ')} first=${this.first} edition=${this.edition} goal=${this.goal ?? 'projects'} bots=${here.filter(x => x.bot).map(x => x.id).join(' ') || 'none'} traits=${TRAITS.map(k => this.traits[k]).join('/')}`);
        this.moved();
        break;
      }
      case 'first':
        if (!isHost || g || (msg.id !== null && !this.players.some(x => x.id === msg.id))) return;
        this.pick = msg.id;
        break;
      case 'edition':
        if (!isHost || g || (msg.edition !== 1 && msg.edition !== 2)) return;
        this.edition = msg.edition;
        break;
      case 'goal':
        if (!isHost || g || (msg.goal !== null && !Number.isInteger(msg.goal))) return;
        this.goal = msg.goal === null ? null : Math.min(GOAL_MAX, Math.max(GOAL_MIN, msg.goal));
        break;
      case 'bot': {
        if (!isHost || g || !this.bots || this.players.length >= MAX_PLAYERS) return;
        let name;
        do name = randomName(); while (this.players.some(x => x.name === name));
        const styles = Object.keys(this.bots.STYLES).filter(s => !this.players.some(x => x.style === s)); // each bot a different one
        this.players.push({ id: 'p' + this.nextId++, bot: true, style: styles[Math.floor(Math.random() * styles.length)], online: true, name, avatar: '' });
        this.log(this.players.at(-1).id + ' bot added');
        break;
      }
      case 'level':
        if (!isHost || g || ![1, 2, 3, 4, 5].includes(msg.level)) return;
        this.traits = preset(msg.level);
        break;
      case 'trait':
        if (!isHost || g || !TRAITS.includes(msg.key) || !Number.isInteger(msg.value) || msg.value < 0 || msg.value > TRAIT_MAX) return;
        this.traits = { ...this.traits, [msg.key]: msg.value };
        break;
      case 'lobby':
        if (!isHost || !g) return;
        this.log(g.phase === 'over' ? 'back to room' : 'game ended by host');
        if (g.phase !== 'over') this.logs.end(); // a finished game has already ended its entry
        this.game = null;
        this.moved();
        for (const x of this.people) if (x !== p) this.send(x.key, { t: 'notice', code: g.phase === 'over' ? 'back' : 'ended', name: p.name });
        break;
      case 'kick': {
        const who = this.players.find(x => x.id === msg.id);
        if (!isHost || g || !who || who === p) return;
        this.players = this.players.filter(x => x !== who);
        if (!who.bot && who.key === this.owner) this.owner = p.key; // removed for good, so the room changes hands
        if (!who.bot) this.send(who.key, { t: 'error', code: 'removed' });
        this.log('removed ' + who.id);
        if (!who.bot && who.online) this.logs.end();
        break;
      }
      case 'leave':
        this.left(p);
        break;
      case 'note': // device details and errors reported by a player's browser
        if (typeof msg.text === 'string') this.log(`${p.id} ${msg.text.replace(/\s+/g, ' ').slice(0, 180)}`);
        return;
      case 'log':
        if (isHost && this.debug) this.send(key, { t: 'log', entries: this.logs.entries });
        return;
      default:
        return;
    }
    this.push();
  }

  record(id, msg) {
    const g = this.game;
    this.log(`${id} ${msg.t} ${[msg.n, msg.id, msg.give, msg.get, msg.key].filter(x => x != null).join(' ')} -> ${g.phase} dice=${g.dice?.join('+') ?? ''} credits=${g.seats.map(s => s.credits).join('/')}`);
  }

  act(g, id, msg) {
    switch (msg.t) {
      case 'roll': return roll(g, id, msg.n, this.die);
      case 'keep': return keep(g, id);
      case 'player': return pickPlayer(g, id, msg.id);
      case 'swap': return swap(g, id, msg.id, msg.give, msg.get);
      case 'give': return give(g, id, msg.give);
      case 'build': return build(g, id, msg.key);
      case 'skip': return skip(g, id);
    }
  }

  // Changes with every step of every game.
  get step() { return this.steps ??= 1; }
  moved() {
    this.steps = this.step + 1;
    const g = this.game;
    if (g?.phase === 'over') { // nothing moves after this, so it is logged once
      this.log(`win ${g.seats[g.winner].id} credits=${g.seats.map(s => s.credits).join('/')}`);
      this.logs.end();
    }
    this.remember();
    this.schedule();
  }
  // Bots remember the latest rolls and who took credits from them last.
  remember() {
    const g = this.game;
    if (g?.phase === 'rolling') this.rolls = [...this.rolls, total(g)].slice(-6);
    if (g?.phase === 'income' || g?.phase === 'bonus') for (const [from, to] of g.now.moves) {
      const mind = from !== null && this.minds[g.seats[from].id];
      if (mind) mind.grudge = g.seats[to].id;
    }
  }
  // Steps that play by themselves: dice landing, results one by one, the end of a turn.
  schedule() {
    this.cancel?.();
    this.cancel = null;
    const g = this.game;
    if (this.paused) return; // it starts again when everyone is back
    const [ms, go] = g?.phase === 'rolling' ? [ROLL_MS, landed]
      : g?.phase === 'income' ? [reached(g) >= 0 ? WIN_MS : INCOME_MS + GAP_MS, next]
      : g?.phase === 'bonus' ? [reached(g) >= 0 ? WIN_MS : INCOME_MS + GAP_MS, endTurn]
      : g?.phase === 'built' ? [BUILT_MS, finish]
      : g?.phase === 'build' && !canBuildAny(g) ? [BROKE_MS, finish] : this.botMove(g) ?? [];
    if (!go) return;
    this.cancel = this.later(() => {
      this.cancel = null;
      go(g);
      this.moved();
      this.push();
    }, ms);
  }

  // A bot decides at once and moves after a human pause.
  botMove(g) {
    if (!g || g.phase === 'over') return null;
    const { id } = g.seats[g.turn];
    if (!this.bots || !this.players.find(p => p.id === id)?.bot) return null;
    const { move, ms } = this.bots.think(g, this.traits, this.minds[id], this.rolls);
    return [ms, () => { if (this.act(g, id, move)) this.record(id, move); }];
  }

  push() {
    this.save(this.toJSON());
    const players = this.players.map(({ id, name, online, bot }) => ({ id, name, online, bot }));
    for (const p of this.people) {
      this.send(p.key, { t: 'state', you: p.id, host: this.host?.id, debug: this.debug, edition: this.edition, goal: this.goal, level: levelOf(this.traits), traits: this.traits, step: this.step, players, pick: this.players.some(x => x.id === this.pick) ? this.pick : null, game: this.game && this.view() });
    }
  }

  // Results still to come and the order of the decks stay on the server.
  view() {
    const { queue, decks, ...game } = this.game;
    return { ...game, broke: game.phase === 'build' && !canBuildAny(this.game) };
  }

  // Pictures are bulky, so they travel only when someone joins or changes one.
  sendAvatars() {
    const avatars = Object.fromEntries(this.players.map(p => [p.id, p.avatar]));
    for (const p of this.people) this.send(p.key, { t: 'avatars', avatars });
  }
}
