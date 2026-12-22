// What makes a bot play like a person. Each trait runs from 0 to 10, and a difficulty level is a set of them.
export const TRAITS = ['planning', 'odds', 'recent', 'slips', 'habit', 'grudge'];
export const TRAIT_MAX = 10;
const PRESETS = {
  1: [1, 8, 10, 9, 9, 8],
  2: [3, 6, 7, 6, 8, 6],
  3: [6, 3, 3, 3, 6, 4],
  4: [9, 1, 1, 1, 3, 2],
  5: [10, 0, 0, 0, 0, 0],
};
export const preset = level => Object.fromEntries(TRAITS.map((k, i) => [k, PRESETS[level][i]]));
// The level that these traits belong to, or null when they were adjusted by hand.
export const levelOf = traits => [1, 2, 3, 4, 5].find(n => TRAITS.every((k, i) => traits[k] === PRESETS[n][i])) ?? null;
