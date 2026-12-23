import { CARDS, KEYS, PROJECTS, PROJECT_KEYS, LANDMARKS, LANDMARKS_TO_WIN, OPENING, MIN_PLAYERS, MAX_PLAYERS, GOAL_MIN, GOAL_MAX, GOAL_DEFAULT, canBuild, cardsOf, costOf, has, isMark, movable, twoDice, earns, total, forecast } from './game.js';
import { connect, playersHere, trace, VERSION } from './net.js';
import { t, LANGUAGES, language, setLanguage } from './strings.js';
import { randomName } from './names.js';
import { TRAITS, TRAIT_MAX, preset, levelOf } from './traits.js';
import { artSvg, kindSvg, CREDIT } from './art.js';
import { GAMES_URL, REPORT_REPO, LOG_BRANCH } from './config.js';
import { entryName, logFile, githubLink } from './debuglog.js';
import { CHANGES } from './changes.js';
import { hoverTips } from './hovertips.js';
import { cleanName, NAME_MAX, ROLL_MS } from './room.js';
import { keepBarShrunk, barShowing } from './addressbar.js';
import qrcode from './vendor/qrcode.js';

const BUILD = document.querySelector('meta[name=build]')?.content || 'unknown'; // changes with every update
const $app = document.getElementById('app');
const store = {
  get(k) { try { return localStorage.getItem('crater-co:' + k) ?? ''; } catch { return ''; } },
  set(k, v) { try { localStorage.setItem('crater-co:' + k, v); } catch {} },
};

// el('button.btn', { onclick }, child, ...) builds DOM. Text is never parsed as HTML.
function el(spec, props = {}, ...kids) {
  const [tag, ...cls] = spec.split('.');
  const e = document.createElement(tag || 'div');
  if (cls.length) e.className = cls.join(' ');
  for (const [k, v] of Object.entries(props)) {
    if (v == null) continue;
    if (k in e && k !== 'list') e[k] = v; else e.setAttribute(k, v);
  }
  e.append(...kids.flat().filter(k => k != null && k !== false));
  return e;
}

const TOAST_MS = 2400;
const toasts = []; // shown one after another, so none is lost
function toast(text) {
  if (toasts.includes(text) || toasts.length > 5) return;
  toasts.push(text);
  if (toasts.length === 1) nextToast();
}
function nextToast() {
  const e = document.getElementById('toast');
  if (!toasts.length) return;
  e.textContent = toasts[0];
  e.classList.add('show');
  setTimeout(() => {
    e.classList.remove('show');
    setTimeout(() => { toasts.shift(); nextToast(); }, 500);
  }, TOAST_MS);
}

// ---- Icons and marks -------------------------------------------------------
const icon = path => {
  const s = el('span.icon', { ariaHidden: 'true' });
  s.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${path}</svg>`;
  return s;
};
const BOOK = '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.300c-.7.4-1 .9-1 1.700M12 17v.01"/>';
const COPY = '<rect x="9" y="9" width="11" height="11" rx="2.5"/><path d="M5 15H4.5A1.5 1.5 0 0 1 3 13.5v-9A1.5 1.5 0 0 1 4.5 3h9A1.5 1.5 0 0 1 15 4.5V5"/>';
const SIGNAL = '<path d="M2.5 9a14 14 0 0 1 19 0M6 12.8a9 9 0 0 1 12 0M9.3 16.4a4.2 4.2 0 0 1 5.4 0M12 20v.01"/>';
// A hand that swipes up, leaving a trail.
const SWIPE = '<svg viewBox="0 0 96 120"><path class="trail" pathLength="1" d="M42 92V22"/><path class="tipend" d="M30 32 42 20l12 12"/><g class="hand"><path d="M36 78V50a6 6 0 0 1 12 0v18l17 4.5a8 8 0 0 1 5.8 9.3L67.5 97a10 10 0 0 1-9.8 8H45a12 12 0 0 1-9.6-4.8L24.5 86a5.5 5.5 0 0 1 8.2-7.3z"/></g></svg>';
const HISTORY = '<path d="M3.5 12a8.5 8.5 0 1 0 2.8-6.3L3.5 8.2M3.5 3.5v4.7h4.7M12 7.5V12l3 2"/>';
const ROBOT = '<path d="M12 8V4.5M9.5 13v1M14.5 13v1M2.5 12v3M21.5 12v3"/><rect x="5.5" y="8" width="13" height="11" rx="2.5"/>';
const CROSS = '<path d="M6 6l12 12M18 6L6 18"/>';
const PEOPLE = '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.8a3.5 3.5 0 0 1 0 6.4M18.5 14.5A6.5 6.5 0 0 1 21.5 20"/>';
const CHEVRON = '<path d="M6 9.5l6 6 6-6"/>';
const HOUSE = '<path d="M3.5 11.5 12 4l8.5 7.5M6 9.5V20h12V9.5M10 20v-5.5h4V20"/>';
const DICE = '<rect x="4" y="4" width="16" height="16" rx="3.5"/><path d="M9 9v.01M15 9v.01M12 12v.01M9 15v.01M15 15v.01"/>';
const SLIDERS = '<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="3"/><circle cx="8" cy="17" r="3"/>';
const STOP = '<circle cx="12" cy="12" r="9"/><rect x="9" y="9" width="6" height="6" rx=".5"/>';
const PEN = '<path d="M4 20l1-4.5L16.5 4 20 7.5 8.5 19z"/>', CROWN = '<path d="M4 18h16M4.5 14.5 3 6.5l5 3.5 4-6 4 6 5-3.5-1.5 8z"/>';
const SWAP = '<path d="M4 9h15l-4-4.5M20 15H5l4 4.5"/>', TOWER = '<path d="M4 20h16M6 20V10h12v10M4.5 10 12 4l7.5 6M12 20v-4"/>';
const EXIT = '<path d="M14 4H6v16h8M11 12h10M17.5 8.5 21 12l-3.5 3.5"/>', BUG = '<path d="M8 9a4 4 0 0 1 8 0v6a4 4 0 0 1-8 0zM4 8l4 2M20 8l-4 2M3.5 13H8M16 13h4.5M4 19l4-2M20 19l-4-2"/>';
// Words on wide screens, icons on phones.
const tool = (path, label, onclick, cls = '') => el('button.link.tool' + cls, { onclick, title: label, ariaLabel: label }, icon(path), el('span.word', {}, label));
const SUN = '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>', MOON = '<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/>';


const art = key => { const e = el('span.art', { ariaHidden: 'true' }); e.innerHTML = artSvg(key); return e; };
const LINKED = ['garden', 'bot', 'dig', 'shop', 'lounge', 'fruit', 'flower']; // types that something else counts
const kindIcon = kind => { const e = el('span.kindicon.k-' + kind, { role: 'img', ariaLabel: t('kinds')[kind], title: t('kinds')[kind] }); e.innerHTML = kindSvg(kind); return e; };
// A card's own type, or what it is paid for: "3 x" the icon of the type it counts.
function link(key) {
  const c = CARDS[key];
  if (key === 'neon') return el('span.link2', {}, '+1', kindIcon('shop'), kindIcon('lounge'));
  if (LANDMARKS[key]?.boosts) return el('span.link2', {}, '+1', kindIcon(LANDMARKS[key].boosts));
  if (c?.per) return el('span.link2', {}, `${c.pay}\u00d7`, kindIcon(c.per));
  return LINKED.includes(c?.kind) ? el('span.link2', {}, kindIcon(c.kind)) : null;
}
const price = n => { const e = el('span.price', {}, el('span.moon', { ariaHidden: 'true' }), String(n)); e.firstChild.innerHTML = CREDIT; return e; };
const cardName = key => t('cards')[key] ?? t('cards')[key.replace(/2$/, '')]; // a building in both editions has one name
// The numbers a card works on. A landmark has none, so it says for whom it works.
const range = key => CARDS[key]?.on.join('\u2013') ?? (isMark(key) ? t(LANDMARKS[key].all ? 'markAll' : LANDMARKS[key].now ? 'markNow' : 'markOwn') : '');
const styleOf = key => CARDS[key]?.when ?? (isMark(key) ? 'mark' : 'project');
// What a building does, in one line. With an owner it counts their bonuses.
function does(key, seat) {
  const c = CARDS[key], text = t('does');
  const line = text[key] ?? text[c.per ? 'per' : c.when];
  const n = !c ? 0 : c.per || !seat ? c.pay : earns(seat, key, state?.game);
  return line.replace('{n}', n).replace('{kind}', c?.per ? t('kinds')[c.per] : '');
}
const PIPS = { 1: [5], 2: [1, 9], 3: [1, 5, 9], 4: [1, 3, 7, 9], 5: [1, 3, 5, 7, 9], 6: [1, 3, 4, 6, 7, 9] };
function setDie(d, n) {
  if (d.n === n) return d;
  d.n = n;
  d.replaceChildren(...PIPS[n].map(at => { const p = el('i'); p.style.gridArea = `${Math.ceil(at / 3)} / ${(at - 1) % 3 + 1}`; return p; }));
  return d;
}
const newDie = n => setDie(el('span.die', { ariaHidden: 'true' }), n);

// One card of the market. The same drawing is used on the home page.
function marketCard(key, tag = 'button') {
  const left = el('span.left');
  const cost = el('span.cost', {}, price(CARDS[key]?.cost ?? LANDMARKS[key].costs[0]));
  const e = el(tag + '.card.' + styleOf(key), {}, el('span.on', {}, range(key)), left, art(key), el('span.title', {}, cardName(key)), cost, link(key) ?? '');
  e.left = left;
  e.cost = cost;
  return e;
}

const GLOBE = '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c5.5 5.5 5.5 12.5 0 18M12 3c-5.5 5.5-5.5 12.5 0 18"/>';
// Full screen hides the browser's bars. iPhones can't do that; there, swipeTip helps instead. Opened
// from the Home Screen there are no bars, so no button either.
const root = document.documentElement;
const EXPAND = '<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/>', SHRINK = '<path d="M9 4v5H4M20 9h-5V4M15 20v-5h5M4 15h5v5"/>';
const canFill = (document.fullscreenEnabled || document.webkitFullscreenEnabled) && !/iPhone|iPod/.test(navigator.userAgent), filled = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
const installed = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
function paintFull(b) {
  b.replaceChildren(icon(filled() ? SHRINK : EXPAND));
  b.title = b.ariaLabel = t(filled() ? 'exitFull' : 'fullScreen');
}
function fullButton() {
  if (installed || !canFill) return '';
  const b = el('button.link.iconbtn.full', { type: 'button', onclick: async () => {
    try { await (filled() ? (document.exitFullscreen ?? document.webkitExitFullscreen).call(document) : (root.requestFullscreen ?? root.webkitRequestFullscreen).call(root)); } catch { toast(t('err_full')); }
  } });
  paintFull(b);
  return b;
}
for (const type of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(type, () => document.querySelectorAll('.full').forEach(paintFull));
// Opens a short list of languages. Choosing one redraws the page in place.
function languageButton() {
  const box = el('.language');
  const close = () => { box.querySelector('.menu')?.remove(); b.ariaExpanded = 'false'; removeEventListener('pointerdown', outside, true); removeEventListener('keydown', escape); };
  const outside = e => { if (!box.contains(e.target)) close(); };
  const escape = e => { if (e.key === 'Escape') { close(); b.focus(); } };
  const b = el('button.link.iconbtn', { type: 'button', title: t('language'), ariaLabel: t('language'), ariaHasPopup: 'true', ariaExpanded: 'false', onclick: () => {
    if (box.querySelector('.menu')) return close();
    box.append(el('.menu', {}, Object.entries(LANGUAGES).map(([tag, name]) => el('button', { type: 'button', lang: tag, ariaPressed: String(tag === language()), onclick: () => {
      close();
      setLanguage(tag);
      if (state) {
        table?.stop();
        table = null;
        render();
      } else home();
    } }, name))));
    b.ariaExpanded = 'true';
    addEventListener('pointerdown', outside, true);
    addEventListener('keydown', escape);
  } }, icon(GLOBE));
  box.append(b);
  return box;
}
function themeButton() {
  const b = el('button.link.iconbtn', { type: 'button', onclick: () => {
    if (root.dataset.theme === 'light') delete root.dataset.theme; else root.dataset.theme = 'light';
    store.set('theme', root.dataset.theme ?? 'dark');
    paint();
  } });
  const paint = () => {
    const light = root.dataset.theme === 'light';
    b.replaceChildren(icon(light ? MOON : SUN));
    b.title = b.ariaLabel = t(light ? 'toDark' : 'toLight');
    document.querySelector('meta[name=theme-color]').content = light ? '#e9edf3' : '#36393f';
  };
  paint();
  return b;
}

// ---- Profile ---------------------------------------------------------------
const me = { name: cleanName(store.get('name')), avatar: store.get('avatar') };
const HUES = ['#2f59d9', '#a8390f', '#0d7a58', '#7a3fa8', '#8a5a00', '#a32f68'];

const BOT = 'bot'; // bots show a robot where people show a picture or a letter
function paintAvatar(node, name, src, seed = 0) {
  const sig = name + '|' + src;
  node.classList.toggle('isbot', src === BOT);
  if (node.sig === sig) return node;
  node.sig = sig;
  node.style.backgroundImage = src && src !== BOT ? `url("${src}")` : '';
  node.style.backgroundColor = HUES[seed % HUES.length];
  if (src === BOT) node.innerHTML = kindSvg('bot');
  else node.textContent = src ? '' : [...(name || '?')][0].toUpperCase();
  return node;
}

async function shrinkPicture(file) { // center crop to 128 px so it is quick to share
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const s = Math.min(img.naturalWidth, img.naturalHeight), size = 128;
    const c = el('canvas', { width: size, height: size }), x = c.getContext('2d');
    x.fillStyle = '#fff';
    x.fillRect(0, 0, size, size);
    x.imageSmoothingQuality = 'high';
    x.drawImage(img, (img.naturalWidth - s) / 2, (img.naturalHeight - s) / 2, s, s, 0, 0, size, size);
    return c.toDataURL('image/jpeg', 0.82);
  } finally { URL.revokeObjectURL(url); }
}

function profileFields(draft) {
  const av = el('.avatar');
  const clear = el('button.link.muted', { type: 'button', onclick: () => { draft.avatar = ''; paint(); } }, t('removePicture'));
  const paint = () => { paintAvatar(av, draft.name, draft.avatar); clear.hidden = !draft.avatar; };
  const file = el('input', { type: 'file', accept: 'image/*', hidden: true, onchange: async () => {
    if (!file.files[0]) return;
    try { draft.avatar = await shrinkPicture(file.files[0]); paint(); draft.changed?.(); } catch { toast(t('err_picture')); }
    file.value = '';
  } });
  const name = el('input.field', { value: draft.name, placeholder: t('namePlaceholder'), autocomplete: 'nickname', oninput: e => !e.isComposing && tidy(), oncompositionend: () => tidy() });
  name.setAttribute('aria-describedby', 'name-rule');
  const tidy = () => {
    const ok = cleanName(name.value);
    rule.classList.toggle('hit', ok !== name.value);
    if (ok !== name.value) name.value = ok;
    draft.name = ok;
    paint();
    draft.changed?.();
  };
  const rule = el('small', { id: 'name-rule' }, t('nameRule', { n: NAME_MAX }));
  paint();
  return el('div', {}, el('.me', {},
    el('button.pic', { type: 'button', ariaLabel: t('changePicture'), title: t('changePicture'), onclick: () => file.click() }, av),
    el('label', {}, t('yourName'), el('span.namebox', {}, name,
      el('button.reroll', { type: 'button', title: t('randomName'), ariaLabel: t('randomName'), onclick: () => { name.value = randomName(); tidy(); } }, icon(DICE))), rule), file), clear);
}
const saveMe = d => { me.name = d.name.trim(); me.avatar = d.avatar; for (const s of ['', mySlot]) { store.set('name' + s, me.name); store.set('avatar' + s, me.avatar); } };
const profile = () => ({ name: me.name, avatar: me.avatar });

function dialog(...kids) {
  const d = el('dialog', { onclose: () => d.remove(), onclick: e => { if (e.target === d) d.close(); } }, el('div', {}, kids.filter(Boolean).map(k => typeof k === 'function' ? k(() => d.close()) : k)));
  d.tabIndex = -1;
  document.body.append(d);
  d.showModal();
  d.focus({ preventScroll: true }); // otherwise the browser jumps to the first button, often at the bottom
  d.scrollTop = 0;
  return d;
}
function editProfile() {
  const draft = { ...me };
  dialog(el('h2', {}, t('profile')), profileFields(draft), close => el('.row', {},
    el('button.btn.primary', { onclick: () => { saveMe(draft); net?.send({ t: 'profile', ...profile() }); close(); } }, t('save')),
    el('button.btn', { onclick: close }, t('cancel'))));
}
function credit() {
  const [before, rest] = t('madeBy', { maker: '\u0000', claude: '\u0001' }).split('\u0000'), [mid, end] = rest.split('\u0001');
  return el('p.credit', {}, before, el('strong', {}, 'Nvertd'), mid, el('a', { href: 'https://claude.ai', target: '_blank', rel: 'noopener' }, 'Claude'), end);
}
function howTo() {
  const second = (state?.game?.ed ?? state?.edition) === 2;
  dialog(el('h2', {}, t('howTo')), el('dl', {}, t(second ? 'rules2' : 'rules').map(([a, b]) => el('div', {}, el('dt', {}, a), el('dd', {}, b)))), credit(),
    close => el('.row', {}, el('button.btn.primary', { onclick: close }, t('close'))));
}

const buildLine = (text = `build ${BUILD}`) => el('.build', {}, el('small.muted', {}, text),
  el('button.logbtn', { type: 'button', title: t('changeLog'), ariaLabel: t('changeLog'), onclick: e => { e.currentTarget.closest('dialog')?.close(); changeLog(); } }, icon(HISTORY)));
function changeLog() {
  const day = new Intl.DateTimeFormat(language(), { year: 'numeric', month: language() === 'en' ? 'short' : 'numeric', day: 'numeric', timeZone: 'UTC' });
  let shown;
  dialog(el('h2', {}, t('changeLog')), el('ol.timeline', { tabIndex: 0, ariaLabel: t('changeLog') }, CHANGES.flatMap(c => c.items.map((x, i) => {
    const same = shown === (shown = x.build); // a build is named once, on its first entry
    return el('li', {}, el('.when', {}, !i && el('time', { dateTime: c.date }, day.format(new Date(c.date))), !same && el('small', {}, x.build || '\u2013')), el('span', {}, x[language()]));
  }))),
    close => el('.row', {}, el('button.btn.primary', { onclick: close }, t('close'))));
}

// ---- Identity: survives reloads, but separate tabs are separate players -----
let mySlot = 'x';
async function myKey() {
  const make = slot => {
    let k = store.get('key' + slot);
    if (!k) store.set('key' + slot, k = crypto.randomUUID());
    return k;
  };
  const claim = slot => { mySlot = slot; return make(slot); };
  if (!navigator.locks) return claim(0);
  let hint = '';
  try { hint = sessionStorage.getItem('crater-co:slot'); } catch {}
  for (const slot of [...new Set([hint || 0, 0, 1, 2, 3, 4, 5, 6, 7].map(Number))]) {
    const got = await new Promise(done => {
      navigator.locks.request('crater-co-slot-' + slot, { ifAvailable: true }, lock => {
        done(!!lock);
        if (lock) return new Promise(() => {}); // held until this tab closes
      });
    });
    if (got) { try { sessionStorage.setItem('crater-co:slot', slot); } catch {} return claim(slot); }
  }
  return crypto.randomUUID();
}
const keyReady = myKey();

// ---- Session ---------------------------------------------------------------
let net, state, avatars = {}, code = '', table;
const codeFromLink = () => (location.hash.slice(1).toUpperCase().match(/^[A-Z0-9]{5}$/) ?? [''])[0];
const newCode = () => Array.from(crypto.getRandomValues(new Uint8Array(5)), b => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[b % 32]).join('');

async function enter(room, create, debug) {
  if (!me.name) saveMe({ ...me, name: randomName() });
  code = room;
  Object.assign(trace, { lines: [], stage: 0, tries: 0, began: Date.now(), onChange: null });
  connecting();
  const key = await keyReady;
  if (code !== room) return;
  net?.close();
  net = connect({ code, key, create, debug, profile, onMessage, onStatus: s => { if (s === 'lost' && state) toast(t('reconnecting')); } });
}
// ---- Connection status and report ------------------------------------------
const inApp = () => (navigator.userAgent.match(/\b(Line|FBAN|FBAV|Instagram|MicroMessenger|Discord|Telegram)\b/i) ?? [])[1] ?? (/; wv\)/.test(navigator.userAgent) ? 'app webview' : 'none');
const reportText = () => [
  `Crater Co connection report`,
  `version ${VERSION}, build ${BUILD}, ${new Date().toISOString()}`,
  `room ${code}, ${state ? 'joined' : 'not joined, reached step ' + trace.stage + ' of 2'}, attempts ${trace.tries}`,
  `online ${navigator.onLine}, network ${navigator.connection?.type ?? navigator.connection?.effectiveType ?? 'unknown'}, in-app browser ${inApp()}`,
  navigator.userAgent, '', ...trace.lines].join('\n');
async function copyReport() {
  try { await navigator.clipboard.writeText(reportText()); toast(t('reportCopied')); } catch { prompt(t('copyReport'), reportText()); }
}
// Opens a new GitHub issue with the report filled in. The link is built when it is
// pressed, so it always holds the latest lines.
function issueUrl() {
  const role = !state ? 'joining' : state.you === state.host ? 'host' : 'player';
  const title = `Connection report: ${role}, room ${code}${state ? '' : `, stuck after step ${trace.stage} of 2`}`;
  const all = reportText().split('\n'), head = all.slice(0, 6);
  let log = all.slice(6);
  const build = () => `https://github.com/${REPORT_REPO}/issues/new?title=${encodeURIComponent(title)}&body=${encodeURIComponent('```\n' + [...head, ...log].join('\n') + '\n```\n')}`;
  while (build().length > 7500 && log.length > 1) log = ['(older lines left out)', ...log.slice(log[0].startsWith('(older') ? 2 : 1)]; // GitHub refuses longer addresses
  return build();
}
const sendButton = cls => {
  const a = el('a.btn' + cls, { href: '#', target: '_blank', rel: 'noopener' }, t('sendReport'));
  const fresh = () => { a.href = issueUrl(); };
  a.addEventListener('click', fresh);
  a.addEventListener('auxclick', fresh);
  return a;
};
function connInfo() {
  dialog(el('h2', {}, t('connInfo')), el('p', {}, t('connIntro')), el('pre.log', { tabIndex: 0 }, reportText()), el('p.muted', {}, t('reportNote')),
    close => el('.row', {}, sendButton('.primary'), el('button.btn', { onclick: copyReport }, t('copyReport')), el('button.btn', { onclick: close }, t('close'))));
}
function connecting() {
  const began = Date.now(), steps = ['stepServer', 'stepJoin'].map(k => el('li', {}, t(k)));
  const why = el('p.why', { role: 'status' }), tries = el('p.muted'), log = el('pre.log', { tabIndex: 0 });
  const more = el('details', {}, el('summary', {}, t('details')), log);
  const copy = el('button.btn', { onclick: copyReport }, t('copyReport')), send = sendButton('.primary'), privacy = el('small.muted', {}, t('reportNote'));
  screen(el('.home', {}, el('div.homebox', {}, el('h2', {}, t('connecting')), el('ol.steps', {}, steps), why, tries, more,
    el('.row', {}, send, copy, el('button.btn', { onclick: () => quit() }, t('cancel'))), privacy, buildLine(`v${VERSION} \u00b7 ${BUILD}`))));
  let best = 0; // the furthest any attempt got says most about the cause
  const paint = () => {
    if (!log.isConnected) { clearInterval(tick); trace.onChange = null; return; }
    best = Math.max(best, trace.stage);
    steps.forEach((s, i) => { s.className = i < trace.stage ? 'done' : i === trace.stage ? 'now' : ''; });
    const slow = Date.now() - began > 8000 || trace.tries > 1;
    for (const e of [why, tries, more, copy, send, privacy]) e.hidden = !slow;
    if (!slow) return;
    why.textContent = t('slow') + ' ' + t(best ? 'whyRoom' : 'whyServer');
    tries.textContent = t('attempt', { n: Math.max(1, trace.tries) });
    if (log.textContent !== trace.lines.join('\n')) log.textContent = trace.lines.join('\n');
  };
  const tick = setInterval(paint, 1000);
  trace.onChange = () => queueMicrotask(paint);
  paint();
}
function onMessage(msg) {
  if (msg.t === 'error') {
    if (msg.code === 'taken') return enter(newCode(), true, wantDebug);
    if (['missing', 'removed'].includes(msg.code) && store.get('last' + mySlot) === code) store.set('last' + mySlot, '');
    return quit(t('err_' + msg.code));
  }
  if (msg.t === 'notice') return toast(t('notice_' + msg.code, { name: msg.name }));
  if (msg.t === 'log') return showLogs(msg.entries);
  if (msg.t === 'avatars') avatars = msg.avatars;
  if (msg.t === 'state') {
    if (!state) { history.replaceState(null, '', '#' + code); store.set('room' + mySlot, code); store.set('last' + mySlot, code); if (msg.debug) net.send({ t: 'note', text: device() }); }
    state = msg;
    if (wanted) Object.assign(state, { traits: wanted, level: levelOf(wanted) });
    store.set('lastAt' + mySlot, Date.now());
  }
  if (state) render();
}
// The way back to a room lasts this long after leaving it.
const BACK_MS = 10 * 60 * 1000;
addEventListener('pagehide', () => { if (state) store.set('lastAt' + mySlot, Date.now()); });
const alone = () => !state.players.some(p => p.online && !p.bot && p.id !== state.you);
function quit(error) {
  if (state) {
    store.set('lastAt' + mySlot, Date.now());
    if (alone()) store.set('last' + mySlot, ''); // nobody is left to go back to
    if (!error) net?.send({ t: 'leave' }); // so the room knows it wasn't a lost connection
  }
  net?.close();
  table?.stop();
  net = state = table = null;
  avatars = {};
  code = '';
  store.set('room' + mySlot, '');
  history.replaceState(null, '', location.pathname + location.search);
  home(error);
}
// Everything about this room or game in one place. Ending and leaving still ask first.
// It closes by itself when the border has drained.
const SETTINGS_MS = 3250;
const settingsButton = () => el('button.link.iconbtn', { type: 'button', title: t('settings'), ariaLabel: t('settings'), onclick: settings }, icon(SLIDERS));
function settings() {
  const option = (path, label, run, cls = '') => close => el('button.btn.option' + cls, { type: 'button', onclick: () => { close(); run(); } }, icon(path), label);
  const d = dialog(el('h2', {}, t('settings')), close => el('.options', {},
    option(SIGNAL, t('connInfo'), connInfo)(close),
    state.you === state.host && state.game && state.game.phase !== 'over' && option(STOP, t('endGame'), endGame)(close),
    option(EXIT, t('leave'), leave, '.danger')(close)), buildLine(),
    close => el('.row', {}, el('button.btn.primary', { onclick: close }, t('close'))));
  d.classList.add('settings');
  const ring = el('span.countdown', { ariaHidden: 'true' });
  ring.innerHTML = '<svg><rect pathLength="1"/></svg>';
  ring.style.setProperty('--ms', SETTINGS_MS + 'ms');
  d.append(ring);
  const timer = setTimeout(() => d.close(), SETTINGS_MS);
  d.addEventListener('close', () => clearTimeout(timer));
}
function endGame() {
  dialog(el('h2', {}, t('endSure')), el('p', {}, t('endText')), close => el('.row', {},
    el('button.btn.primary.first', { onclick: close }, t('keepPlaying')), el('button.btn.danger', { onclick: () => { close(); net?.send({ t: 'lobby' }); } }, t('endGame'))))
    .querySelector('.first').focus({ preventScroll: true }); // Enter keeps playing
}
function leave() {
  dialog(el('h2', {}, t('leaveSure')), el('p', {}, t(alone() ? 'leaveLast' : 'leaveText')), close => el('.row', {},
    el('button.btn.primary.first', { onclick: close }, t('stay')), el('button.btn.danger', { onclick: () => { close(); quit(); } }, t('leave'))))
    .querySelector('.first').focus({ preventScroll: true }); // Enter stays
}
async function copyCode() {
  try { await navigator.clipboard.writeText(code); toast(t('codeCopied')); } catch { prompt(t('copyCode'), code); }
}
async function copyLink() {
  try { await navigator.clipboard.writeText(location.href); toast(t('copied')); } catch { prompt(t('copyLink'), location.href); }
}

hoverTips();

// ---- Debug mode ------------------------------------------------------------
let wantDebug = false;
const device = () => `device ${innerWidth}x${innerHeight} ${navigator.userAgent}`;
const report = text => { if (state?.debug) net?.send({ t: 'note', text: 'error ' + text }); };
addEventListener('error', e => report(`${e.message} ${(e.filename || '').split('/').pop()}:${e.lineno}`));
addEventListener('unhandledrejection', e => report(String(e.reason)));

function debugSetting() {
  const info = el('p.info', { id: 'debug-info', hidden: true }, t('debugInfo'));
  const more = el('button.infobtn', { type: 'button', title: t('debugWhat'), ariaLabel: t('debugWhat'), ariaExpanded: 'false', onclick: () => {
    info.hidden = !info.hidden;
    more.ariaExpanded = String(!info.hidden);
  } }, 'i');
  more.setAttribute('aria-controls', 'debug-info');
  const box = el('input', { type: 'checkbox', checked: wantDebug, onchange: () => { wantDebug = box.checked; } });
  box.setAttribute('role', 'switch');
  return el('.setting', {}, el('.settingrow', {}, el('label', {}, box, el('span', {}, t('debug'))), more), info);
}
// The debug page: every entry, newest first. Those chosen are saved or downloaded as one file.
function showLogs(entries) {
  if (!entries?.length) return;
  const list = entries.toReversed(), chosen = new Set([list[0]]);
  const boxes = list.map(e => el('input', { type: 'checkbox', checked: chosen.has(e), onchange: ev => { if (ev.target.checked) chosen.add(e); else chosen.delete(e); paint(); } }));
  const all = el('input', { type: 'checkbox', onchange: () => { list.forEach((e, i) => { boxes[i].checked = all.checked; if (all.checked) chosen.add(e); else chosen.delete(e); }); paint(); } });
  const save = el('a.btn.primary', { target: '_blank', rel: 'noopener' }), get = el('a.btn', {}, t('logDownload')), long = el('p.muted', { hidden: true }, t('logLong'));
  const paint = () => {
    const picked = list.filter(e => chosen.has(e));
    all.checked = picked.length === list.length;
    all.indeterminate = picked.length > 0 && !all.checked;
    URL.revokeObjectURL(get.href);
    for (const a of [save, get]) { a.removeAttribute('href'); a.ariaDisabled = String(!picked.length); }
    long.hidden = true;
    save.textContent = t('logSave');
    if (!picked.length) return;
    const file = logFile(picked, { title: 'Crater Co', code, backend: 'cloudflare', build: BUILD, connections: trace.lines });
    const github = githubLink(file, REPORT_REPO, LOG_BRANCH);
    save.href = github.href;
    save.textContent = t(github.fits ? 'logSave' : 'logUpload');
    long.hidden = github.fits;
    get.href = URL.createObjectURL(new Blob([file.text], { type: 'text/plain' }));
    get.download = file.name;
  };
  paint();
  dialog(el('h2', {}, t('getLog')), el('p.muted', {}, t('logIntro')),
    el('.logs', {}, el('.logpick', {}, list.length > 1 && el('label.all', {}, all, t('logAll')), el('.loglist', {}, list.map((e, i) => el('label', {}, boxes[i], entryName(e))))),
      el('.logview', {}, el('small.muted', {}, t('logLatest', { name: entryName(list[0]) })), el('pre.log', { tabIndex: 0 }, list[0].lines.join('\n')))),
    long, close => el('.row', {}, save, get, el('button.btn', { onclick: close }, t('close')))).classList.add('debugpage');
}
const debugTools = () => !state.debug ? null : state.you === state.host
  ? tool(BUG, t('getLog'), () => net.send({ t: 'log' }), '.debugtag')
  : el('span.debugtag', { title: t('debugInfo') }, t('debugOn'));

// White on the dark theme, black on the light one, with a quiet border around it.
function qr() {
  const q = qrcode(0, 'M');
  q.addData(location.href);
  q.make();
  const n = q.getModuleCount();
  let d = '';
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) d += `M${x + 4} ${y + 4}h1v1h-1z`;
  const box = el('.qr', { role: 'img', ariaLabel: t('qrLabel', { code }) });
  box.innerHTML = `<svg viewBox="0 0 ${n + 8} ${n + 8}" shape-rendering="crispEdges"><path d="${d}"/></svg>`;
  return box;
}

const screen = node => {
  table?.stop();
  table = null;
  // The room is drawn again whenever something in it changes. That should not close its settings.
  if (!(node.matches('.lobby') && $app.querySelector('.lobby'))) document.querySelector('dialog.settings')?.close();
  $app.replaceChildren(node);
  keepBarShrunk(node.matches('.game'));
};

// ---- Home ------------------------------------------------------------------
// The picture on the home page: three buildings and two dice to play with. Tapping the dice rolls the
// number of one of the buildings, which then earns; tapping a building rolls its number.
const TOSS_MS = 620;
let dealt = false; // the cards arrive once, not again after a change of language
function showpiece() {
  const keys = ['glow', 'drill', 'tea'], dice = [newDie(4), newDie(6)], moving = !still();
  let busy = false, last = null;
  const toss = key => {
    if (busy || !box.isConnected) return;
    busy = true;
    const choices = keys.filter(k => k !== last);
    last = key ?? choices[Math.floor(Math.random() * choices.length)];
    const sum = CARDS[last].on[0], least = Math.max(1, sum - 6), a = least + Math.floor(Math.random() * (Math.min(6, sum - 1) - least + 1)), end = [a, sum - a];
    const spin = moving && setInterval(() => dice.forEach(d => setDie(d, 1 + Math.floor(Math.random() * 6))), 80);
    if (moving) dice.forEach((d, i) => d.animate([{ transform: 'none' }, { transform: `translateY(${i ? -30 : -46}px) rotate(${i ? 200 : -200}deg) scale(1.12)`, offset: .45 }, { transform: `rotate(${i ? 360 : -360}deg)`, offset: .82 }, { transform: `translateY(-7px) rotate(${i ? 360 : -360}deg)`, offset: .91 }, { transform: `rotate(${i ? 360 : -360}deg)` }], { duration: TOSS_MS, easing: 'ease-in-out' }));
    setTimeout(() => { clearInterval(spin); dice.forEach((d, i) => setDie(d, end[i])); }, moving ? TOSS_MS * .8 : 0);
    setTimeout(() => {
      const card = cards[keys.indexOf(last)], earned = el('.earned', {}, '+', price(CARDS[last].pay));
      card.classList.add('hot');
      card.append(earned);
      if (moving) {
        card.animate([{ transform: 'none' }, { transform: 'translateY(-14px) scale(1.05)', offset: .35 }, { transform: 'translateY(2px)', offset: .75 }, { transform: 'none' }], { duration: 480, easing: 'ease-out' });
        card.querySelector('.art').animate([0, -9, 8, -5, 0].map(d => ({ transform: `rotate(${d}deg)` })), { duration: 620 });
      }
      busy = false;
      setTimeout(() => { earned.remove(); if (!card.querySelector('.earned')) card.classList.remove('hot'); }, 1100);
    }, moving ? TOSS_MS : 0);
  };
  const cards = keys.map(k => { const c = marketCard(k, 'div'); c.ariaHidden = 'true'; c.addEventListener('click', () => toss(k)); return c; });
  const box = el('.fan' + (dealt ? '' : '.deal'), {}, cards, el('button.tossdice', { type: 'button', title: t('tossDice'), ariaLabel: t('tossDice'), onclick: () => toss() }, dice));
  // It leans toward the mouse or finger.
  box.addEventListener('pointermove', e => {
    if (!moving) return;
    const r = box.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
    box.style.transform = `perspective(800px) rotateX(${(-y * 14).toFixed(1)}deg) rotateY(${(x * 18).toFixed(1)}deg)`;
  });
  for (const type of ['pointerleave', 'pointercancel']) box.addEventListener(type, () => { box.style.transform = ''; });
  if (!dealt && moving) setTimeout(() => toss(), 1100);
  dealt = true;
  return box;
}
// Takes the button away once its time is up or everyone has left the room.
function watchBack(button, room, until, gone) {
  let empty = 0;
  const check = async () => {
    if (!button.isConnected) return;
    const here = Date.now() < until && !document.hidden ? await playersHere(room) : null; // null: could not tell
    if (!button.isConnected) return;
    empty = here === 0 ? empty + 1 : 0;
    // Asked twice, because players who only lost their connection are back within seconds.
    if (Date.now() >= until || empty > 1) {
      if (store.get('last' + mySlot) === room) store.set('last' + mySlot, '');
      button.remove();
      return gone();
    }
    setTimeout(check, Math.min(empty ? 3000 : 5000, Math.max(0, until - Date.now())));
  };
  check();
}
function home(error) {
  const invited = codeFromLink(), until = Number(store.get('lastAt' + mySlot)) + BACK_MS;
  if (Date.now() >= until) store.set('last' + mySlot, '');
  const last = store.get('last' + mySlot);
  const back = last && !invited && el('button.btn.primary', { onclick: () => enter(last, false) }, t('backTo', { code: last }));
  const create = el('button.btn' + (back ? '' : '.primary'), { onclick: () => enter(newCode(), true, wantDebug) }, t('createRoom'));
  const err = el('p.error', { role: 'alert', hidden: !error }, error || '');
  const draft = { ...me, changed: () => saveMe(draft) };
  const field = el('input.field', { maxLength: 5, placeholder: t('roomCode'), ariaLabel: t('roomCode'), autocomplete: 'off', spellcheck: false });
  const join = e => {
    e.preventDefault();
    const c = field.value.trim().toUpperCase();
    if (/^[A-Z0-9]{5}$/.test(c)) return enter(c, false);
    err.textContent = t('err_code');
    err.hidden = false;
  };
  screen(el('.home', {}, el('.corner.left', {}, el('a.link.iconbtn', { href: GAMES_URL, title: t('allGames'), ariaLabel: t('allGames') }, icon(HOUSE))), el('.corner', {}, fullButton(), languageButton(), themeButton()), el('div.homebox.split', {},
    el('.brand', {}, showpiece(), el('h1', {}, t('title')), credit(), el('p', {}, t('tagline'))),
    el('.setup', {}, profileFields(draft), err,
    el('.actions', {},
      back,
      invited
        ? el('button.btn.primary', { onclick: () => enter(invited, false) }, t('joinRoom', { code: invited }))
        : [create, debugSetting(),
           el('form.joinrow', { onsubmit: join }, field, el('button.btn', {}, t('join')))],
      el('button.btn', { onclick: howTo }, t('howTo'))), buildLine()))));
  if (back) watchBack(back, last, until, () => create.classList.add('primary'));
}

// ---- Lobby -----------------------------------------------------------------
const nameOf = id => state.players.find(p => p.id === id)?.name ?? '';
const seedOf = id => Number(id.slice(1)) - 1;
const pictureOf = id => (state.players.find(p => p.id === id)?.bot ? BOT : avatars[id]);
const face = id => paintAvatar(el('.avatar'), nameOf(id), pictureOf(id), seedOf(id));

// The host chooses who starts; everyone else only sees the current choice.
function firstPicker(host) {
  const label = id => id === null ? [icon(DICE), t('random')] : [face(id), el('span.who', {}, nameOf(id))];
  const pick = state.pick ?? null;
  if (!host) return el('.first-shown', {}, el('span.muted', {}, t('goesFirst')), el('span.choice', {}, label(pick)));
  const option = id => el('button', { type: 'button', ariaPressed: String(pick === id), onclick: () => net.send({ t: 'first', id }) }, label(id));
  return el('.first-pick', {}, el('p.muted', {}, t('goesFirst')), el('.segment', { role: 'group', ariaLabel: t('goesFirst') }, option(null), state.players.filter(p => p.online).map(p => option(p.id))));
}

// One big switch between the editions. The icons and words inside say what changes.
function editionPicker(host) {
  const on = state.edition === 2;
  if (!host) return el('.first-shown', {}, el('span.muted', {}, t('edition')), el('span.choice', {}, t(on ? 'edition2' : 'edition1')));
  const box = el('input', { type: 'checkbox', id: 'edition', checked: on, onchange: () => net.send({ t: 'edition', edition: box.checked ? 2 : 1 }) });
  box.setAttribute('role', 'switch');
  box.setAttribute('aria-describedby', 'edition-about');
  return el('label.bigswitch' + (on ? '.on' : ''), {}, art('rocket'), el('span.bigtitle', {}, el('b', {}, t('edition2')), el('small.muted', {}, t('editionFrom'))), box,
    el('span.bits', { id: 'edition-about' }, [SWAP, TOWER, DICE, CROWN].map((path, i) => el('span', {}, icon(path), t('editionBits')[i]))));
}

// How the game is won: all four projects or three landmarks, or a number of credits the host sets.
let lastGoal = GOAL_DEFAULT;
function goalPicker(host) {
  const all = t(state.edition === 2 ? 'byMarks' : 'byProjects'), goal = state.goal ?? null, send = n => net.send({ t: 'goal', goal: n });
  if (goal) lastGoal = goal;
  if (!host) return el('.first-shown', {}, el('span.muted', {}, t('winBy')), el('span.choice', {}, goal ? price(goal) : all));
  const option = (on, label, n) => el('button', { type: 'button', ariaPressed: String(on), onclick: () => on || send(n) }, label);
  const field = el('input.field', { type: 'number', inputMode: 'numeric', min: GOAL_MIN, max: GOAL_MAX, value: goal ?? '', ariaLabel: t('goalLabel'), onchange: () => {
    const n = Math.round(Number(field.value));
    if (field.value.trim() && Number.isFinite(n)) send(n); else field.value = goal;
  } });
  const step = (by, sign) => el('button.btn', { type: 'button', ariaLabel: t(by < 0 ? 'goalLess' : 'goalMore'), disabled: by < 0 ? goal <= GOAL_MIN : goal >= GOAL_MAX, onclick: () => send(goal + by) }, sign);
  return el('.first-pick', {}, el('p.muted', {}, t('winBy')), el('.segment', { role: 'group', ariaLabel: t('winBy') }, option(!goal, all, null), option(!!goal, t('byCredits'), lastGoal)),
    goal && el('.goalrow', {}, step(-5, '\u2212'), field, step(5, '+'), el('span.muted', {}, t('goalHint'))));
}

// How well the bots play. The levels are presets of the traits under Advanced, which the host can also set
// one by one. The others only see the level.
let advanced = false;
let dragging = false; // the page is not drawn again under a slider that is being moved
for (const type of ['pointerup', 'pointercancel']) addEventListener(type, () => {
  if (dragging) setTimeout(() => { dragging = false; if (state) render(); });
});
// What the host has just set. States sent before the server heard of it would move the sliders back.
let wanted = null;
function setTraits(traits, msg) {
  state.traits = wanted = traits;
  state.level = levelOf(traits);
  clearTimeout(setTraits.timer);
  setTraits.timer = setTimeout(() => { wanted = null; }, 1500);
  net.send(msg);
}
function levelPicker(host) {
  const name = n => (n ? t('levelOf', { n }) : t('custom')), text = t('traits');
  if (!host) return el('.first-shown', {}, el('span.muted', {}, t('botLevel')), el('span.choice', {}, name(state.level)));
  const slider = (id, label, min, max, value, changed) => {
    const input = el('input', { type: 'range', id, min, max, step: 1, value, ariaLabel: label, onpointerdown: () => { dragging = true; }, oninput: () => { fill(); changed(Number(input.value)); } });
    const fill = () => input.style.setProperty('--at', (input.value - min) / (max - min)); // colored up to the handle
    input.show = n => { input.value = n; fill(); };
    fill();
    return input;
  };
  // Every step counts at once: the sliders below follow the level, and the level follows them.
  const shown = el('output'), choose = n => { setTraits(preset(n), { t: 'level', level: n }); show(); };
  const main = slider('level', t('botLevel'), 1, 5, state.level ?? 3, choose);
  main.addEventListener('click', () => { if (!state.level) choose(Number(main.value)); }); // the same level again brings its preset back
  const rows = TRAITS.map(key => {
    const n = el('output'), [label, what] = text[key];
    const input = slider('trait-' + key, label, 0, TRAIT_MAX, state.traits[key], value => { setTraits({ ...state.traits, [key]: value }, { t: 'trait', key, value }); show(); });
    return { key, n, input, box: el('.level', {}, el('.levelname', {}, el('span', {}, label), n), input, el('small.muted', {}, what)) };
  });
  const show = () => {
    shown.textContent = name(state.level);
    main.classList.toggle('custom', !state.level);
    if (state.level) main.show(state.level);
    for (const { key, n, input } of rows) { n.textContent = state.traits[key]; input.show(state.traits[key]); }
  };
  show();
  const box = el('.traits', { id: 'traits', hidden: !advanced }, rows.map(r => r.box));
  const more = el('button.link.more', { type: 'button', id: 'advanced', ariaExpanded: String(advanced), onclick: () => { advanced = !advanced; box.hidden = !advanced; more.ariaExpanded = String(advanced); } }, t('advanced'), icon(CHEVRON));
  more.setAttribute('aria-controls', 'traits');
  return el('.first-pick', {}, el('.level', {}, el('.levelname', {}, el('span', {}, t('botLevel')), shown), main, el('.marks5', { ariaHidden: 'true' }, Array.from({ length: 5 }, () => el('i')))), more, box);
}

function lobby() {
  const host = state.you === state.host, online = state.players.filter(p => p.online).length;
  const act = (path, label, onclick) => el('button.act', { type: 'button', title: label, ariaLabel: label, onclick }, icon(path));
  const rows = state.players.map(p => el('li' + (p.online ? '' : '.gone'), {}, face(p.id), el('span.who', {}, p.name),
    p.id === state.host && el('span.crown', { title: t('host'), role: 'img', ariaLabel: t('host') }, icon(CROWN)),
    !p.online && el('small.muted', {}, t('offline')),
    p.id === state.you ? act(PEN, t('editProfile'), editProfile)
      : host && act(CROSS, t('removePlayer', { name: p.name }), () => net.send({ t: 'kick', id: p.id }))));
  while (rows.length < MAX_PLAYERS) rows.push(host ? el('li.empty', {}, el('button.addbot', { type: 'button', onclick: () => net.send({ t: 'bot' }) }, el('.avatar', {}, icon(ROBOT)), el('span.who', {}, t('addBot')))) : el('li.empty', {}, el('.avatar'), el('span.who', {}, t('openSeat'))));
  const exit = el('button.link.iconbtn', { type: 'button', title: t('leave'), ariaLabel: t('leave'), onclick: leave }, icon(EXIT));
  const focus = document.activeElement?.id; // the page is drawn again after every change
  screen(el('.home.lobby', {}, el('.corner.left', {}, exit), el('.corner', {}, debugTools(),
    el('button.btn.howto', { type: 'button', onclick: howTo }, t('howTo')),
    settingsButton(), fullButton(), languageButton(), themeButton()), el('div.homebox', {},
    el('.share', {},
      el('button.qrbtn', { type: 'button', title: t('copyLink'), ariaLabel: t('copyLink'), onclick: copyLink }, qr(), el('small.muted', {}, t('clickCopy'))),
      el('.coderow', {}, el('h1', {}, code), el('button.iconbtn', { type: 'button', title: t('copyCode'), ariaLabel: t('copyCode'), onclick: copyCode }, icon(COPY)))),
    el('ul.roster', {}, rows),
    editionPicker(host),
    state.players.some(p => p.bot) && levelPicker(host),
    goalPicker(host),
    online >= MIN_PLAYERS && firstPicker(host),
    host && el('button.btn.primary', { disabled: online < MIN_PLAYERS, onclick: () => net.send({ t: 'start' }) }, t('start')),
    online < MIN_PLAYERS ? el('p.muted', {}, t('needPlayers')) : !host && el('p.muted', {}, t('waitHost', { name: nameOf(state.host) })))));
  if (focus) document.getElementById(focus)?.focus({ preventScroll: true });
}

// ---- Table: built once per game, then updated in place so things can animate -
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const act = msg => net?.send({ no: state.game.no, step: state.step, ...msg });

function buildTable(g) {
  const T = { no: g.no, step: null, people: [], market: new Map(), look: null, hover: null, sel: null, give: null, get: null, timers: new Set() };
  T.after = (ms, fn) => { const id = setTimeout(() => { T.timers.delete(id); if (table === T) fn(); }, ms); T.timers.add(id); };
  T.stop = () => { T.timers.forEach(clearTimeout); clearInterval(T.spin); clearTimeout(T.asking); T.closeTip?.(); };
  const mineAt = g.seats.findIndex(s => s.id === state.you), n = g.seats.length;
  T.extra = el('.extra');
  g.seats.forEach((s, i) => {
    const mine = i === mineAt, P = { id: s.id, i, mine, avatar: el('.avatar'), name: el('.name'), credits: el('span.credits'), shown: s.credits, tiles: new Map(), projects: new Map() };
    P.town = el('.town', { role: 'group' });
    P.plan = k => {
      const b = el('button.plan', { type: 'button', onclick: () => mine && !isMark(k) ? tapBuild(k) : look(k, i, P.root) }, art(k), mine && el('span.title', {}, cardName(k)), mine && link(k), mine && !isMark(k) && el('span.cost', {}, price(PROJECTS[k].cost)));
      b.about = { key: k, owner: i, by: () => P.root };
      P.projects.set(k, b);
      return b;
    };
    P.plans = el('.plans' + (g.ed === 2 ? '.marks' : ''), { role: 'group' }, g.ed === 2 ? [] : PROJECT_KEYS.map(P.plan));
    const who = el(mine ? 'button.who2' : '.who2', mine ? { type: 'button', title: t('profile'), onclick: editProfile } : {}, P.avatar, P.name);
    // The whole box can be picked when the beacon asks who pays.
    P.root = el('.person' + (mine ? '.self' : ''), { onclick: () => P.root.classList.contains('pick') && act({ t: 'player', id: s.id }) }, P.idline = el('.idline', {}, who, mine && T.extra, P.credits), P.plans, P.town, P.stats = el('.stats'), P.toss = el('.toss', { ariaHidden: 'true' }));
    if (!mine) P.idline.about = { player: i, by: () => P.root }; // on phones, holding it shows their table
    P.dice = [newDie(5), newDie(5)];
    P.order = (i - mineAt + n) % n;
    T.people.push(P);
  });
  T.dice = [newDie(1), newDie(1)];
  T.one = el('button.dicebtn', { type: 'button', onclick: () => rollDice(1) });
  T.two = el('button.dicebtn.times', { type: 'button', onclick: () => rollDice(2) });
  T.status = el('.status', { role: 'status' });
  T.keep = el('button.btn', { type: 'button', onclick: () => act({ t: 'keep' }) });
  T.throwDice = [newDie(1), newDie(1)];
  T.throw = el('.throw', {}, T.throwDice); // another player's throw
  T.middle = el('.middle', {}, el('.dicebox', {}, T.one, T.two), T.keep); // your own throw
  T.info = el('.details', { ariaLive: 'polite' });
  T.card = k => {
    let c = T.market.get(k);
    if (c) return c;
    c = marketCard(k);
    c.type = 'button';
    c.onclick = () => tapBuild(k);
    c.about = { key: k, owner: mineAt, by: () => c };
    T.market.set(k, c);
    return c;
  };
  T.marketBox = el('.market' + (g.ed === 2 ? '.offer' : ''), {}, g.ed === 2 ? [] : KEYS.map(T.card));
  // Large screens have a fixed place for details. Small ones get a window by the card.
  T.place = () => { T.info.classList.toggle('window', !wide.matches); if (wide.matches) T.info.style.top = T.info.style.left = ''; drawInfo(); };
  const others = T.people.filter(P => !P.mine).sort((a, b) => a.order - b.order);
  T.view = el('.game', {},
    el('header.top', {}, T.status, T.debug = el('span'), tool(BOOK, t('rulesShort'), howTo), settingsButton(), fullButton(), languageButton(), themeButton()),
    el('.table', {}, el('.others.of' + others.length, {}, others.map(P => P.root)), el('.shelf', {}, T.marketBox, T.info), T.people[mineAt].root), T.middle, T.throw);
  screen(T.view);
  const game = `${code} ${g.no}`; // once per game, not when the language changes
  if (tipped !== game && barShowing()) T.closeTip = swipeTip();
  tipped = game;
  return T;
}
let tipped = '';
// On iPhones only a finger can shrink the address bar. This asks for that swipe when the table opens
// with the bar showing. The swipe goes through to the page, and the window leaves as it starts.
const SWIPE_MS = 4000, SWIPED = 10; // ms, px
function swipeTip() {
  const ring = el('span.countdown', { ariaHidden: 'true' }), hand = el('.swipehand', { ariaHidden: 'true' });
  ring.innerHTML = '<svg><rect pathLength="1"/></svg>';
  ring.style.setProperty('--ms', SWIPE_MS + 'ms');
  hand.innerHTML = SWIPE;
  const tip = el('.swipetip', { role: 'status' }, el('.swipebox', {}, hand, el('h2', {}, t('swipeUp')), el('p.muted', {}, t('swipeWhy')), ring));
  const listening = new AbortController(), { signal } = listening, top = scrollY;
  let touching = false, startY = 0;
  const leave = () => { tip.style.pointerEvents = 'none'; setTimeout(() => tip.remove(), 200); };
  const close = () => {
    if (signal.aborted) return;
    listening.abort();
    clearTimeout(timer);
    tip.classList.add('gone');
    // It must stay under the finger until that lifts. Otherwise the page never hears that it did,
    // and the swipe can land on the table below instead of the page.
    if (!touching) leave();
  };
  const timer = setTimeout(close, SWIPE_MS);
  tip.addEventListener('touchstart', e => { touching = true; startY = e.touches[0].clientY; }, { passive: true });
  tip.addEventListener('touchmove', e => { if (startY - e.touches[0].clientY > SWIPED) close(); }, { passive: true });
  for (const type of ['touchend', 'touchcancel']) tip.addEventListener(type, e => {
    touching = e.touches.length > 0;
    if (signal.aborted && !touching) leave();
  }, { passive: true });
  addEventListener('scroll', () => { if (scrollY - top > SWIPED) close(); }, { signal, passive: true });
  addEventListener('resize', () => { if (!barShowing()) close(); }, { signal });
  document.body.append(tip);
  return close;
}
const rollDice = n => { const g = state.game; act({ t: 'roll', n: g.phase === 'choice' ? undefined : n }); };

// Details of a building: on hover with a mouse, after a tap on a touch screen.
// by is the node that a window must not cover.
const wide = matchMedia('(min-width: 1100px)'), phone = matchMedia('(max-width: 860px)');
wide.addEventListener('change', () => table?.place());
function look(key, owner, by) {
  const again = holds() && table.look?.key === key && table.look.by() === by && !table.sel;
  table.look = again ? null : { key, owner, by: () => by }; // a tap leaves it open, and another tap closes it
  drawInfo();
}
const aboutAt = e => { for (let n = e.target; n && n !== document; n = n.parentNode) if (n.about && (n.about.key || phone.matches)) return n.about; return null; };
function hover(at) {
  if (!table || table.hover === at) return;
  table.hover = at;
  drawInfo();
}
document.addEventListener('pointerover', e => { if (e.pointerType === 'mouse') hover(aboutAt(e)); });
document.documentElement.addEventListener('pointerleave', () => hover(null));
document.addEventListener('focusin', e => { if (e.target.matches?.(':focus-visible')) hover(aboutAt(e)); });
document.addEventListener('focusout', () => hover(null));
// A tap anywhere else, or Escape, closes it.
const unlook = () => { if (table?.look || table?.sel) { table.look = table.sel = null; drawTable(); } };
document.addEventListener('click', e => { if (!aboutAt(e)?.key) unlook(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') unlook(); });
addEventListener('resize', () => { if (table) drawInfo(); });
// On touch screens a card, or a player on phones, is held to look at it. Letting go closes it.
// A short tap on a card leaves its details open instead, see look().
// It opens at once, except where a tap does something: there it waits, so a tap stays a tap.
// Until HOLD_MS has passed the finger may still move on to scroll, which closes it too.
const HOLD_MS = 220, HOLD_PX = 10;
let touching = false, hold = null, heldAt = 0;
const holds = () => touching && !wide.matches;
function release() {
  if (!hold) return;
  clearTimeout(hold.timer);
  if (hold.firm) heldAt = Date.now();
  if (table) {
    if (hold.firm) table.look = null;
    table.held = null;
    drawInfo();
  }
  hold = null;
}
document.addEventListener('pointerdown', e => {
  touching = e.pointerType !== 'mouse';
  release();
  const at = table && holds() && aboutAt(e);
  if (!at) return;
  const open = () => { if (table) { table.held = at; drawInfo(); } }, taps = e.target.closest('.pick, .chosen');
  hold = { x: e.clientX, y: e.clientY, timer: setTimeout(() => { hold.firm = true; if (taps) open(); }, HOLD_MS) };
  if (!taps) open();
}, true);
document.addEventListener('pointermove', e => { if (hold && !hold.firm && Math.hypot(e.clientX - hold.x, e.clientY - hold.y) > HOLD_PX) release(); });
for (const type of ['pointerup', 'pointercancel']) document.addEventListener(type, release);
document.addEventListener('touchmove', e => { if (hold?.firm && e.cancelable) e.preventDefault(); }, { passive: false }); // the table stays put meanwhile
document.addEventListener('contextmenu', e => { if (table && touching) e.preventDefault(); });
document.addEventListener('click', e => { if (Date.now() - heldAt < 400) { heldAt = 0; e.stopPropagation(); e.preventDefault(); } }, true); // looking is not a tap
function tapBuild(key) {
  const T = table, g = state.game;
  if (T.ready && canBuild(g, key)) {
    if (T.sel === key) { T.sel = T.look = T.hover = null; T.ready = false; act({ t: 'build', key }); return drawTable(); }
    T.sel = key;
  } else T.sel = null;
  const mine = T.people.find(P => P.mine);
  look(key, mine.i, T.market.get(key) ?? mine.root);
  drawTable();
}
function tapTile(key, P) {
  const T = table, g = state.game;
  if (T.giving && P.mine) T.give = T.give === key ? null : key;
  else if (T.docking && movable(g, key)) {
    if (P.mine) T.give = T.give === key ? null : key;
    else T.get = T.get?.key === key && T.get.id === P.id ? null : { id: P.id, key };
  }
  look(key, P.i, P.root);
  drawTable();
}
function drawInfo() {
  const T = table, g = state.game, at = T.held ?? T.hover ?? T.look, floats = T.info.classList.contains('window');
  T.info.hidden = floats && !at;
  T.info.classList.toggle('empty', !at);
  if (!at) return T.info.replaceChildren();
  T.info.classList.toggle('sheet', !at.key);
  if (!at.key) showTable(T, g, at.player);
  else showCard(T, g, at);
  if (!floats) return;
  // Beside the card, on whichever side has more room, so the card can still be tapped.
  const a = at.by().getBoundingClientRect(), b = T.info.getBoundingClientRect(), above = a.top > innerHeight - a.bottom;
  T.info.style.left = Math.max(8, Math.min(document.documentElement.clientWidth - b.width - 8, a.left + a.width / 2 - b.width / 2)) + 'px';
  const page = T.view.getBoundingClientRect(); // it scrolls by itself on iPhones, and with the page elsewhere
  T.info.style.top = Math.max(8, T.view.scrollTop - page.top + (above ? a.top - b.height - 10 : a.bottom + 10)) + 'px';
}
function showTable(T, g, i) {
  const P = T.people[i];
  T.info.replaceChildren(el('.idline', {}, face(P.id), el('.name', {}, nameOf(P.id)), el('span.credits', {}, price(g.seats[i].credits))), el('.stats', {}, statTables(T, g, P)));
}
function showCard(T, g, { key, owner }) {
  const c = CARDS[key], seat = g.seats[owner], fact = (label, value) => el('div', {}, el('dt', {}, t(label)), el('dd', {}, value));
  T.info.replaceChildren(
    el('.dhead.' + styleOf(key), {}, art(key), el('div', {}, el('b', {}, cardName(key)), (c || isMark(key)) && el('span.on', {}, range(key))), link(key)),
    el('p', {}, does(key, seat)),
    el('dl', {}, c ? [fact('works', t('when')[c.when]), fact('type', el('span.kindname', {}, LINKED.includes(c.kind) && kindIcon(c.kind), t('kinds')[c.kind])), fact('cost', price(c.cost)), fact('leftNow', String(g.supply[key])),
      fact('owned', String(seat.cards[key] ?? 0)), c.per && fact('earnsNow', price(earns(seat, key, g)))].filter(Boolean)
      : isMark(key) ? [fact('costs', LANDMARKS[key].costs.join(' / ')), fact('type', t('kinds').mark), fact('builtBy', nameOf(g.seats.find(s => has(s, key))?.id) || t('unfinished'))]
      : [fact('cost', price(PROJECTS[key].cost)), fact('state', t(has(seat, key) ? 'finished' : 'unfinished'))]),
    T.sel === key ? el('b.again', {}, t('tapAgain')) : '');
}

// Always on the table: what each roll would bring each player, counted again before each roll and
// before each purchase. While a roll pays out, the numbers stay as they were when it was thrown.
// The row that counts now is lit: a player's own roll on their turn, others' rolls on any other turn.
const PAYING = ['choice', 'income', 'beacon', 'dock', 'give'];
function drawStats(T, g) {
  const paying = PAYING.includes(g.phase);
  if (!T.rows || !(paying || g.phase === 'rolling')) T.rows = T.people.map(P => forecast(g, P.i));
  T.view.classList.toggle('onedie', !g.seats.some(s => twoDice(g, s))); // nobody can roll 7 to 12 yet
  for (const P of T.people) P.stats.replaceChildren(...statTables(T, g, P));
}
function statTables(T, g, P) {
  const rolled = PAYING.includes(g.phase) ? total(g) : 0, rows = T.rows[P.i], own = g.phase !== 'over' && g.turn === P.i, others = g.phase !== 'over' && !own;
  const sign = n => (n < 0 ? '\u2212' + -n : String(n));
  const cell = (r, low, high, can) => el('td' + (high < 0 || (low < 0 && high <= 0) ? '.loss' : high > 0 ? '.gain' : '') + (can ? '' : '.far') + (r.n === rolled ? '.now' : ''), {}, low === high ? sign(low) : el('span.span', {}, el('i', {}, sign(low)), el('i', {}, sign(high))));
  const head = (label, paths) => el('th', { scope: 'row', title: label }, paths && icon(paths), el('span', {}, label));
  // Two halves: side by side, or one above the other where the box is narrow.
  return [rows.slice(0, 6), rows.slice(6)].map(half => el('table', { ariaLabel: `${nameOf(P.id)}: ${t('statsTitle')}` },
    el('tr', {}, head(t('statsRoll')), half.map(r => el('th' + (r.n === rolled ? '.now' : ''), { scope: 'col' }, String(r.n)))),
    el('tr' + (own ? '.lit' : ''), {}, head(t(P.mine ? 'statsYou' : 'statsOwn'), DICE), half.map(r => cell(r, r.own, r.own, r.ownCan))),
    el('tr' + (others ? '.lit' : ''), {}, head(t('statsOthers'), PEOPLE), half.map(r => cell(r, r.low, r.high, r.othersCan)))));
}

const middle = node => { const r = node.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
function fly(node, from, to, { ms = 650, wait = 0, grow = 1 } = {}) {
  node.classList.add('flying');
  document.body.append(node);
  const at = ([x, y], size) => `translate(${x}px, ${y}px) translate(-50%, -50%) scale(${size})`;
  const mid = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2 - Math.min(60, Math.abs(from[0] - to[0]) * .15 + 16)];
  node.animate([{ transform: at(from, .5), opacity: 0 }, { transform: at(from, 1), opacity: 1, offset: .15 }, { transform: at(mid, 1.15), opacity: 1, offset: .55 }, { transform: at(to, grow), opacity: 1, offset: .95 }, { transform: at(to, grow * .7), opacity: 0 }],
    { duration: ms, delay: wait, easing: 'cubic-bezier(.45, .1, .3, 1)', fill: 'both' }).finished.finally(() => node.remove());
}
const FLY_MS = 480;
function setCredits(P, n) {
  P.shown = n;
  const goal = state.game?.goal;
  P.credits.replaceChildren(price(n), goal ? el('span.goal', {}, `/${goal}`) : '');
  P.credits.setAttribute('aria-label', t('credits', { n }));
}
function bump(P, by) {
  const b = el('span.bump' + (by < 0 ? '.minus' : ''), { ariaHidden: 'true' }, (by > 0 ? '+' : '\u2212') + Math.abs(by));
  P.root.append(b);
  setTimeout(() => b.remove(), 1200);
}
// Plays what has just happened: credits crossing the table, a swap, or a new building.
function play(T, g) {
  const now = (g.phase === 'income' || g.phase === 'bonus') && g.now, quick = still();
  if (now) {
    for (const [from, to, n] of now.moves) {
      if (!n) continue;
      const a = T.people[from], b = T.people[to], start = middle(a ? a.credits : T.marketBox), end = middle(b.credits);
      if (!quick) for (let i = 0; i < Math.min(n, 6); i++) { const m = el('span.moon'); m.innerHTML = CREDIT; fly(m, start, end, { ms: FLY_MS - 100, wait: i * 35 }); }
      if (a) { setCredits(a, g.seats[from].credits); bump(a, -n); }
    }
    T.after(quick ? 0 : FLY_MS, () => {
      const got = new Map();
      for (const [, to, n] of now.moves) got.set(to, (got.get(to) ?? 0) + n);
      for (const [to, n] of got) { setCredits(T.people[to], state.game.seats[to].credits); if (n) bump(T.people[to], n); }
    });
    if (now.t === 'dock' && !quick) for (const [key, a, b] of [[now.give, now.to, now.from], [now.get, now.from, now.to]]) fly(marketCard(key, 'div'), middle(T.people[a].town), middle(T.people[b].town), { ms: 1000 });
    if (now.t === 'give' && !quick) fly(marketCard(now.give, 'div'), middle(T.people[now.from].town), middle(T.people[now.to].town), { ms: 1000 });
    return true;
  }
  if (g.bought && (g.phase === 'built' || g.phase === 'over') && !quick) {
    const { by, key } = g.bought, P = T.people[by];
    if (T.market.has(key)) fly(marketCard(key, 'div'), middle(T.market.get(key)), middle(P.tiles.get(key) ?? P.projects.get(key) ?? P.town), { ms: 750, grow: .4 });
    else P.projects.get(key).animate([{ transform: 'scale(1)' }, { transform: 'scale(1.25)' }, { transform: 'scale(1)' }], { duration: 600, easing: 'ease-out' });
  }
}

function drawTown(T, P, g) {
  const s = g.seats[P.i], keys = cardsOf(g).filter(k => s.cards[k]), lit = g.phase === 'income' && (g.now.t === 'dock' ? [g.now.give, g.now.get] : g.now.to === P.i ? g.now.cards : []);
  for (const [k, e] of P.tiles) if (!s.cards[k]) { e.remove(); P.tiles.delete(k); }
  keys.forEach((k, i) => {
    let e = P.tiles.get(k);
    if (!e) {
      e = el('button.tile.' + CARDS[k].when, { type: 'button', onclick: ev => { if (P.root.classList.contains('pick')) return; ev.stopPropagation(); tapTile(k, P); } }, el('span.on', {}, range(k)), art(k), el('span.many'));
      P.tiles.set(k, e);
    }
    if (P.town.children[i] !== e) P.town.insertBefore(e, P.town.children[i] ?? null);
    e.lastChild.textContent = s.cards[k] > 1 ? '\u00d7' + s.cards[k] : '';
    e.ariaLabel = `${cardName(k)}, ${range(k)}, \u00d7${s.cards[k]}`;
    e.about = { key: k, owner: P.i, by: () => P.root };
    e.classList.toggle('lit', !!lit && lit.includes(k));
    e.classList.toggle('pick', (T.docking && movable(g, k)) || (T.giving && P.mine));
    e.classList.toggle('chosen', (T.docking || T.giving) && (P.mine ? T.give === k : T.get?.id === P.id && T.get.key === k));
  });
}

// Your own throw takes the middle of the screen, then leaves. Everyone else's flies there from their
// box and lies there for a moment. Before and after, it shows as small dice on
// the edge of their box, where the result of your own stays too.
const LIE_MS = 1000; // how long a throw stays in the middle once it has landed
function throwFrom(T, g) {
  const mark = T.thrown = {}, from = middle(T.people[g.turn].idline.firstChild);
  T.throwDice.forEach((die, i) => {
    die.hidden = i >= g.dice.length;
    if (die.hidden || still()) return;
    die.getAnimations().forEach(a => a.cancel());
    const lands = middle(die), x = from[0] - lands[0], y = from[1] - lands[1], turn = i ? 1 : -1;
    const at = (left, lift, size, spin) => `translate(${x * left}px, ${y * left - lift}px) scale(${size}) rotate(${spin * turn}deg)`;
    die.animate([{ transform: at(1, 0, .35, -620), opacity: 0 }, { transform: at(.8, 26, .6, -480), opacity: 1, offset: .15 }, { transform: at(.3, 54, 1.2, -200), offset: .55 },
      { transform: at(0, 0, .96, -20), offset: .8 }, { transform: at(0, 12, 1.02, -6), offset: .9 }, { transform: at(0, 0, 1, 0) }], { duration: ROLL_MS - 50 + i * 50, easing: 'ease-out' });
  });
  T.after(ROLL_MS + LIE_MS, () => { if (T.thrown === mark) { T.thrown = null; drawTable(); } });
}
function drawDice(T, g, myTurn) {
  const waiting = g.phase === 'roll', roll = g.phase === 'rolling', two = twoDice(g, g.seats[g.turn]), can = myTurn && (waiting || g.phase === 'choice');
  const show = can || (myTurn && roll), sets = [T.dice, T.people[g.turn].dice, T.throwDice];
  T.middle.classList.toggle('show', show);
  T.keep.hidden = g.phase !== 'choice';
  const thrown = roll && !myTurn && T.rolled !== g.round;
  if (thrown) throwFrom(T, g);
  else if (waiting || myTurn) T.thrown = null;
  T.throw.classList.toggle('show', !!T.thrown);
  for (const P of T.people) P.toss.hidden = P.i !== g.turn || (!waiting && !g.dice) || (P.mine && show) || (!P.mine && !!T.thrown);
  for (const b of [T.one, T.two]) { b.classList.toggle('pick', can); b.disabled = !can; }
  const toss = T.people[g.turn].toss, tumble = on => { for (const e of [T.one, toss, T.throw]) e.classList.toggle('tumble', on); };
  toss.classList.toggle('idle', waiting);
  if (!waiting && !g.dice) return; // the opening rounds have no roll
  if (waiting) { // one die, or a choice of one or two
    clearInterval(T.spin);
    tumble(false);
    toss.replaceChildren(setDie(sets[1][0], 5));
    if (can) {
      T.one.replaceChildren(...(two ? ['1\u00d7'] : [newDie(5)]));
      T.two.replaceChildren('2\u00d7');
      T.two.hidden = !two;
      T.one.classList.toggle('times', two);
    }
  } else {
    T.two.hidden = true;
    T.one.classList.remove('times');
    const faces = values => values.forEach((n, i) => sets.forEach(dice => setDie(dice[i], n)));
    T.one.replaceChildren(...g.dice.map((_, i) => T.dice[i]));
    toss.replaceChildren(...g.dice.map((_, i) => sets[1][i]));
    if (roll && T.rolled !== g.round) {
      T.rolled = g.round;
      clearInterval(T.spin);
      const end = Date.now() + ROLL_MS - 200;
      const turn = () => {
        const over = Date.now() >= end || still(), dice = state.game?.dice;
        if (dice) faces(over ? dice : dice.map(() => 1 + Math.floor(Math.random() * 6)));
        tumble(!over);
        if (over) clearInterval(T.spin);
      };
      T.spin = setInterval(turn, 80);
      turn();
    } else if (!roll) {
      clearInterval(T.spin);
      tumble(false);
      faces(g.dice);
    }
    if (g.phase === 'choice') T.keep.textContent = t('keep', { n: total(g) });
  }
  T.one.ariaLabel = waiting ? t('rollOne') : g.phase === 'choice' ? t('rollAgain') : roll ? t('rolling') : t('rolled', { n: total(g) });
  T.two.ariaLabel = t('rollTwo');
}

function statusText(T, g, missing, myTurn) {
  const name = nameOf(g.seats[g.turn].id), who = myTurn ? t('yourTurn') : t('turnOf', { name }), n = g.dice && total(g);
  if (missing.length) return [t('waiting', { names: missing.map(nameOf).join(t('sep')) })];
  const label = i => nameOf(g.seats[i].id);
  switch (g.phase) {
    case 'roll': return [g.extra === 'relay' ? t('oneMore', { card: cardName('relay') }) : g.extra ? t('extra') : who, myTurn ? t(twoDice(g, g.seats[g.turn]) ? 'tapRoll2' : 'tapRoll') : g.extra ? name : ''];
    case 'rolling': return [who, t('rolling')];
    case 'choice': return [t('rolled', { n }), t(myTurn ? 'choice' : 'theyChoose')];
    case 'beacon': return [who, t(myTurn ? 'beaconPick' : 'theyBeacon')];
    case 'dock': return [who, t(myTurn ? 'dockPick' : 'theyDock')];
    case 'give': { const to = label((g.turn - 1 + g.seats.length) % g.seats.length); return [who, t(myTurn ? 'giveTap' : 'theyGive', { name: to })]; }
    case 'bonus':
    case 'income': {
      const e = g.now, m = e.moves[0], sum = e.moves.reduce((a, x) => a + x[2], 0);
      const paid = { bank: 'gotBank', lab: 'gotBank', shelter: 'gotBank', aid: 'gotAid', party: 'gotParty', party2: 'gotParty', vault: 'gotParty', shrine: 'gotParty' }[e.t];
      return [e.by ? cardName(e.by) : t('rolled', { n }), e.t === 'commons' ? t('shared') : e.t === 'give' ? t('gave', { a: label(e.from), b: label(e.to), card: cardName(e.give) }) : e.t === 'dock' ? t('swapped', { a: label(e.to), give: cardName(e.give), get: cardName(e.get) })
        : paid ? t(paid, { name: label(e.to), n: sum })
        : t(m[2] ? 'gotFrom' : 'gotNothing', { to: label(m[1]), from: label(m[0]), n: m[2] })];
    }
    case 'build': return [g.setup ? t('opening', { n: OPENING - Math.ceil(g.setup / g.seats.length) + 1 }) : t('rolled', { n }), g.broke ? t('broke') : t(myTurn ? 'build' : 'theyBuild')];
    case 'built': return [t('built', { name, card: cardName(g.bought.key) })];
    default: return [];
  }
}

// The host can end the wait. It cannot be closed: it goes away when everyone is back.
function askHost(T, missing) {
  clearTimeout(T.asking);
  if (!missing.length || state.you !== state.host) {
    T.ask?.remove();
    T.ask = null;
    return;
  }
  const show = () => {
    if (table !== T) return;
    T.ask?.remove();
    T.ask = el('.ask', { role: 'alertdialog', ariaLabel: t('waitTitle') }, el('h2', {}, t('waitTitle')),
      el('.missing', {}, missing.map(id => el('.waitfor', {}, face(id), el('span.pname', {}, nameOf(id))))), el('p.muted', {}, t('waitText')),
      el('button.btn.danger', { onclick: () => net.send({ t: 'lobby' }) }, t('backToRoom')));
    T.view.append(T.ask);
  };
  if (T.ask) show();
  else T.asking = setTimeout(show, 1500); // a quick reload should not flash it
}

function drawTable() {
  const g = state.game;
  if (table?.no !== g.no) { table = buildTable(g); table.place(); }
  const T = table, first = T.step === null, moved = T.step !== state.step, over = g.phase === 'over';
  T.step = state.step;
  const missing = over ? [] : g.seats.filter(s => !state.players.find(p => p.id === s.id)?.online).map(s => s.id);
  const myTurn = !over && !missing.length && g.seats[g.turn].id === state.you;
  if (moved) {
    T.sel = T.give = T.get = null;
    if (g.phase === 'roll') T.look = null;
  }
  T.ready = myTurn && g.phase === 'build' && !g.broke;
  T.docking = myTurn && g.phase === 'dock';
  T.giving = myTurn && g.phase === 'give';
  T.debug.replaceChildren(debugTools() ?? '');

  T.people.forEach(P => {
    const s = g.seats[P.i], gone = missing.includes(P.id);
    paintAvatar(P.avatar, nameOf(P.id), pictureOf(P.id), seedOf(P.id));
    P.name.textContent = nameOf(P.id);
    P.town.setAttribute('aria-label', t('town', { name: nameOf(P.id) }));
    P.plans.setAttribute('aria-label', t('projects', { name: nameOf(P.id) }));
    P.root.classList.toggle('turn', !over && g.turn === P.i);
    P.root.classList.toggle('away', gone);
    P.root.classList.toggle('pick', myTurn && g.phase === 'beacon' && !P.mine && s.credits > 0);
    if (g.ed === 2) { // landmarks appear as they are built, with a place for each one still needed to win
      for (const k of s.projects) if (!P.projects.has(k)) P.plan(k);
      const open = g.goal ? 0 : Math.max(0, LANDMARKS_TO_WIN - s.projects.length);
      if (P.plans.childElementCount !== s.projects.length + open || moved) P.plans.replaceChildren(...s.projects.map(k => P.projects.get(k)), ...Array.from({ length: open }, () => el('span.plan.open', { ariaHidden: 'true' })));
      for (const [k, b] of P.projects) { b.classList.add('done'); b.classList.toggle('lit', g.now?.by === k); b.ariaLabel = cardName(k); }
    } else for (const [k, b] of P.projects) {
      b.classList.toggle('done', has(s, k));
      const can = P.mine && T.ready && canBuild(g, k);
      b.classList.toggle('pick', can);
      b.classList.toggle('chosen', can && T.sel === k);
      b.ariaLabel = `${cardName(k)}, ${has(s, k) ? t('finished') : t('credits', { n: PROJECTS[k].cost })}`;
      if (P.mine) b.lastChild.replaceChildren(can && T.sel === k ? t('confirm') : has(s, k) ? '\u2713' : price(PROJECTS[k].cost));
    }
    drawTown(T, P, g);
  });
  if (g.ed === 2) { // five places a row, which keep their card until it is replaced
    const cards = Object.entries(g.rows).flatMap(([row, keys]) => keys.map((k, i) => { const c = T.card(k); c.dataset.slot = row + i; return c; }));
    const now = [...T.marketBox.children];
    if (cards.length !== now.length || cards.some((c, i) => c !== now[i])) {
      T.marketBox.replaceChildren(...cards);
      if (!first && !still()) for (const c of cards) if (!now.includes(c)) c.animate([{ opacity: 0, transform: 'scale(.85)' }, { opacity: 1, transform: 'none' }], { duration: 450, easing: 'ease-out' });
    }
  }
  const mySeat = g.seats.find(s => s.id === state.you);
  for (const [k, c] of T.market) {
    const cost = costOf(g, k, mySeat);
    const can = T.ready && canBuild(g, k), chosen = can && T.sel === k;
    c.classList.toggle('pick', can);
    c.classList.toggle('chosen', chosen);
    c.classList.toggle('out', !g.supply[k]);
    c.classList.toggle('hot', !!g.dice && g.phase !== 'rolling' && !!CARDS[k]?.on.includes(total(g)));
    c.left.textContent = isMark(k) ? '' : '\u00d7' + g.supply[k];
    c.cost.replaceChildren(chosen ? t('confirm') : price(cost));
    c.ariaLabel = `${cardName(k)}, ${range(k)}, ${t('credits', { n: cost })}, ${t('left', { n: g.supply[k] })}`;
  }
  drawDice(T, g, myTurn);
  if (moved || first) drawStats(T, g);
  const playing = moved && !first && play(T, g); // credits change when the moons land
  if (!playing && (moved || first)) T.people.forEach(P => setCredits(P, g.seats[P.i].credits));
  drawInfo();

  const [head, small] = statusText(T, g, missing, myTurn);
  T.status.classList.toggle('big', !missing.length && ['choice', 'income', 'build'].includes(g.phase) && !!g.dice && !g.now?.by); // the roll itself
  T.status.replaceChildren(el('b', {}, head ?? ''), small ? el('small', {}, small) : '');
  const button = (label, onclick, cls = '') => el('button.btn' + cls, { type: 'button', onclick }, label);
  T.extra.replaceChildren(...(over ? [button(t('result'), () => { T.hide = false; T.result.hidden = false; })]
    : !myTurn ? []
    : T.ready ? [button(t('done'), () => act({ t: 'skip' }), '.pass')]
    : T.giving ? [T.give && button(t('giveIt'), () => act({ t: 'give', give: T.give }), '.primary')].filter(Boolean)
    : T.docking ? [T.give && T.get && button(t('swap'), () => act({ t: 'swap', id: T.get.id, give: T.give, get: T.get.key }), '.primary'), button(t('noSwap'), () => act({ t: 'swap' }))].filter(Boolean)
    : []));
  askHost(T, missing);
  drawResult(T, g, over);
}

function drawResult(T, g, over) {
  const seen = !!T.result; // only the first showing is animated
  T.result?.remove();
  T.result = null;
  if (!over) return;
  const host = state.you === state.host, enough = state.players.filter(p => p.online).length >= MIN_PLAYERS, w = g.seats[g.winner];
  const person = s => el('.wperson', {}, face(s.id), el('span.pname', {}, nameOf(s.id)));
  const plans = s => el('.plans' + (g.ed === 2 ? '.marks' : ''), {}, (g.ed === 2 ? s.projects : PROJECT_KEYS).map(k => el('.plan' + (has(s, k) ? '.done' : ''), { title: cardName(k) }, art(k))));
  T.result = el('.veil' + (seen ? '.seen' : ''), { hidden: !!T.hide }, el('.result', { role: 'dialog', ariaLabel: t('result') },
    el('.won', {}, person(w), g.goal ? el('.wongoal', {}, price(w.credits)) : plans(w)),
    el('div', {}, el('h2', {}, w.id === state.you ? t('youWin') : t('wins', { name: nameOf(w.id) })), el('p.muted', {}, g.goal ? t('winCredits', { n: g.goal }) : t(g.ed !== 2 ? 'winText' : has(w, 'rocket') ? 'winRocket' : 'winMarks'))),
    el('.losers', {}, g.seats.filter(s => s !== w).map(s => el('.loser', {}, person(s), plans(s), el('span.credits', {}, price(s.credits))))),
    host ? el('.row', {}, el('button.btn.primary', { disabled: !enough, onclick: () => net.send({ t: 'start' }) }, t('again')), el('button.btn', { onclick: () => net.send({ t: 'lobby' }) }, t('backToRoom')),
        state.debug && el('button.btn.withicon', { onclick: () => net.send({ t: 'log' }) }, icon(BUG), t('getLog')))
      : el('p.muted', {}, t('waitAgain')),
    el('.row', {}, el('button.link', { onclick: () => { T.hide = true; T.result.hidden = true; } }, t('seeBoard')), !host && el('button.link', { onclick: leave }, t('leave')))));
  T.view.append(T.result);
}

function render() {
  if (state.game?.seats.some(s => s.id === state.you)) drawTable();
  else if (!dragging) lobby();
}

// Reloading mid-game drops you straight back into your seat.
keyReady.then(() => {
  if (store.get('name' + mySlot)) Object.assign(me, { name: cleanName(store.get('name' + mySlot)), avatar: store.get('avatar' + mySlot) });
  if (!me.name) saveMe({ ...me, name: randomName() }); // kept until they change it
  const link = codeFromLink();
  if (link && store.get('room' + mySlot) === link) enter(link, false);
  else home();
});
addEventListener('hashchange', () => { const c = codeFromLink(); if (c && c !== code) { net?.close(); net = state = null; home(); } });
