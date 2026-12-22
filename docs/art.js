// Original line drawings, one per building and project, on a 48 by 48 grid.
// .f shapes are soft fills behind the lines.
const f = d => `<path class="f" d="${d}"/>`, l = d => `<path d="${d}"/>`;
const ground = l('M4 41h40');
const ART = {
  moss: f('M8 41c0-9 6-13 12-11 2-7 14-7 16 1 5 0 6 5 5 10z') + ground + l('M17 30v-9M17 25l-4-3M29 26v-11M29 20l5-4') + l('M12 21v.01M35 14v.01M29 11v.01'),
  kennel: f('M7 41V24l17-12 17 12v17z') + ground + l('M7 41V24l17-12 17 12v17M17 41v-9a7 7 0 0 1 14 0v9') + l('M21.5 33v.01M26.5 33v.01'),
  hatch: f('M9 19h30v22H9z') + ground + l('M9 41V19h30v22M6 19l4-9h28l4 9M15 26h18v7H15z') + l('M20 10v9M28 10v9'),
  tea: f('M11 22h22v9a9 9 0 0 1-9 9h-4a9 9 0 0 1-9-9z') + l('M11 22h22v9a9 9 0 0 1-9 9h-4a9 9 0 0 1-9-9zM33 25h3a4 4 0 0 1 0 9h-4M17 16c-3-3 3-5 0-9M26 16c-3-3 3-5 0-9'),
  locker: f('M12 8h24v33H12z') + ground + l('M12 41V8h24v33M24 8v33M12 24h24M20 15v3M28 15v3M20 31v3M28 31v3'),
  quarry: f('M5 41l10-15 8 7 8-14 12 22z') + ground + l('M5 41l10-15 8 7 8-14 12 22') + l('M14 8l8 8M10 14c1-5 5-8 10-8M34 9v.01M39 14v.01'),
  party: f('M24 8a15 15 0 1 1 0 30 15 15 0 0 1 0-30z') + l('M30 9.500A15 15 0 1 0 38.5 25 12 12 0 0 1 30 9.500z') + l('M37 6v4M35 8h4M42 17v.01M8 7l2 3M5 15h3M24 43v2M12 40l-2 3M36 40l2 3'),
  beacon: f('M18 41l3-21h6l3 21z') + ground + l('M18 41l3-21h6l3 21M20 31h8') + l('M24 14v.01M17 19a9 9 0 0 1 0-11M31 19a9 9 0 0 0 0-11M12 23a15 15 0 0 1 0-19M36 23a15 15 0 0 0 0-19'),
  dock: f('M7 27h15v14H7zM26 27h15v14H26z') + ground + l('M7 41V27h15v14M26 41V27h15v14') + l('M12 12h22l-5-5M36 20H14l5 5'),
  works: f('M8 25h27l6 7H8z') + l('M8 32v-7h9l3-8h11l4 8h2l4 7zM26 17V9l5-3') + l('M15 32.500a4.5 4.5 0 1 0 .01 0M34 32.500a4.5 4.5 0 1 0 .01 0'),
  foundry: f('M7 41V25l11-7v7l11-7v7h12v16z') + ground + l('M7 41V25l11-7v7l11-7v7h12v16M35 25V10h4v15') + l('M14 32h4v4h-4zM25 32h4v4h-4M37 5v.01'),
  drill: f('M17 27h14l-7 15z') + l('M17 27h14l-7 15zM20 33h8M14 27h20M24 27V7M15 27l9-20 9 20M18.5 19h11') + l('M9 38l2 3M39 38l-2 3M8 32v.01M40 32v.01'),
  diner: f('M8 24a16 5 0 0 0 32 0 16 5 0 0 0-32 0z') + l('M40 24c0 3-7 5.5-16 5.500S8 27 8 24s7-5.5 16-5.500S40 21 40 24zM14 20a10 10 0 0 1 20 0M24 10V6') + l('M16 34l-3 6M24 35v7M32 34l3 6'),
  glow: f('M24 7a13 13 0 0 1 13 13v21H11V20A13 13 0 0 1 24 7z') + ground + l('M11 41V20a13 13 0 0 1 26 0v21') + l('M24 41V27M24 33l-5-4M24 30l5-4M24 21.500a2.5 2.5 0 1 0 .01 0M18 24v.01M31 21v.01'),
  soup: f('M9 22h30v8c0 6-5 11-11 11h-8c-6 0-11-5-11-11z') + l('M9 22h30v8c0 6-5 11-11 11h-8c-6 0-11-5-11-11zM5 22h38') + l('M24 26l-3 5h6l-3 5M16 16v-4M24 16V8M32 16v-4'),
  thruster: f('M12 30V16l5-9 5 9v14zM26 30V16l5-9 5 9v14z') + l('M12 30V16l5-9 5 9v14zM26 30V16l5-9 5 9v14zM22 22h4') + l('M15 35v4M19 35v7M29 35v7M33 35v4'),
  neon: f('M6 38a18 18 0 0 1 36 0z') + l('M6 38a18 18 0 0 1 36 0zM15 38a18 22 0 0 1 9-18 18 22 0 0 1 9 18M3 43h42') + l('M24 13V7M11 17l-3-4M37 17l3-4'),
  echo: f('M4 41V16l9-5 4 12 3 18zM44 41V16l-9-5-4 12-3 18z') + l('M4 16l9-5 4 12 3 18H4M44 16l-9-5-4 12-3 18h16') + l('M22 15a4 4 0 0 1 4 0M20 9.500a9 9 0 0 1 8 0'),
  gravity: f('M24 11a13 13 0 1 1 0 26 13 13 0 0 1 0-26z') + l('M24 11a13 13 0 1 1-.01 0M24 24l6-7') + l('M24 24v.01M42 24a18 18 0 0 1-31 12.500M6 24a18 18 0 0 1 31-12.500M37 6v6h-6M11 42v-6h6'),
};
export const artSvg = key => `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${ART[key]}</svg>`;
// The currency: a crescent moon.
export const CREDIT = '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M20.5 14.500A9 9 0 1 1 9.5 3.500a7.2 7.2 0 0 0 11 11z"/></svg>';

// One small solid badge per building type that other cards count.
const KIND = {
  garden: '<path d="M5 19C4 9 10 4 20 4c0 10-5 16-13 15z"/><path class="cut" d="M4 21C7 15 10 12 14 10"/>',
  bot: '<path d="M11 3h2v4h5a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h5z"/><path class="cut" d="M9 12v1.500M15 12v1.500M9.500 17h5"/>',
  dig: '<path d="M8 3h8l5 7-9 11L3 10z"/><path class="cut" d="M3.500 10h17M9 10l3 10 3-10"/>',
  shop: '<path d="M4 8h16l-1 11a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2z"/><path class="line" d="M8.500 11V7a3.500 3.500 0 0 1 7 0v4"/>',
  lounge: '<path d="M6 11V7a3 3 0 0 1 3-3h6a3 3 0 0 1 3 3v4a2.500 2.500 0 0 1 3 2.500V18H3v-4.500A2.500 2.500 0 0 1 6 11zM5 18h3v3H5zM16 18h3v3h-3z"/><path class="cut" d="M7.500 14h9"/>',
};
export const kindSvg = kind => `<svg viewBox="0 0 24 24">${KIND[kind].replaceAll('500', '5')}</svg>`;
