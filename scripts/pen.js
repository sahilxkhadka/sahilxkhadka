// Small helpers for pictures in a readme. GitHub shows an SVG without its fonts and scripts,
// so words are drawn from the outlines in letters.json and everything moves with CSS.

import { readFile } from 'node:fs/promises';

const letters = JSON.parse(await readFile(new URL('letters.json', import.meta.url)));

export const n = value => +value.toFixed(1);
export const dice = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
export const picture = async name => `data:image/webp;base64,${(await readFile(new URL(`../assets/${name}.webp`, import.meta.url))).toString('base64')}`;
export const gradient = (id, stops, more = 'x2="0" y2="1"') => `<linearGradient id="${id}" ${more}>${stops.map(([offset, fill, opacity = 1]) => `<stop offset="${offset}" stop-color="${fill}" stop-opacity="${opacity}"/>`).join('')}</linearGradient>`;
export const width = (text, size, font = 'text', tight = -6) => [...text].reduce((sum, letter) => sum + letters[font][letter][0] + tight, 0) * size / 1000;

export const pen = () => {
  const glyphs = new Map();
  const words = (text, { x, y, size, font = 'text', tight = font === 'title' ? -18 : font === 'mono' ? 0 : -6, fill = '#fff', middle = false, room = Infinity }) => {
    const long = width(text, size, font, tight);
    if (long > room) throw new Error(`"${text}" is ${Math.ceil(long - room)} too wide`);
    let [at, shapes] = [0, ''];
    for (const letter of text) {
      const [advance, outline] = letters[font][letter];
      const id = `${font.slice(0, 3)}${letter.codePointAt(0)}`;
      if (outline) {
        glyphs.set(id, `<path id="${id}" d="${outline}"/>`);
        shapes += `<use href="#${id}" x="${Math.round(at)}"/>`;
      }
      at += advance + tight;
    }
    return `<g transform="translate(${n(middle ? x - long / 2 : x)} ${n(y)}) scale(${size / 1000})" fill="${fill}">${shapes}</g>`;
  };
  return { words, glyphs: () => `<defs>${[...glyphs.values()].join('')}</defs>` };
};
