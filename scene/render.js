// Takes the pictures of the land for assets/trek, by night and by day, for wide and narrow screens.
// Only needed after a change here or to a screenshot in assets/wall:  npm install && npm run render

import { readFile, writeFile } from 'node:fs/promises';
import { build } from 'esbuild';
import { chromium } from 'playwright';
import sharp from 'sharp';

const here = name => new URL(name, import.meta.url);
const { wide, narrow, ...places } = JSON.parse(await readFile(here('places.json')));
const screens = await Promise.all(places.names.map(async name => `data:image/webp;base64,${(await readFile(here(`../assets/wall/${name}.webp`))).toString('base64')}`));
const { outputFiles: [script] } = await build({ entryPoints: [here('scene.js').pathname], bundle: true, write: false });

const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
await Promise.all([['night', wide, ''], ['day', wide, ''], ['night', narrow, '-phone'], ['day', narrow, '-phone']].map(async ([time, layout, suffix]) => {
  const page = await browser.newPage();
  await page.addScriptTag({ content: script.text });
  const { points, ...pictures } = await page.evaluate(options => window.build(options), { ...places, ...layout, screens, night: time === 'night' });
  const save = (name, quality) => sharp(Buffer.from(pictures[name].split(',')[1], 'base64')).webp({ quality, alphaQuality: 90, effort: 6 }).toFile(here(`../assets/trek/${time}${name === 'cloud' ? '' : suffix}-${name}.webp`).pathname);
  await Promise.all([save('land', 80), save('back', 74), ...(suffix ? [] : [save('cloud', 70)])]);
  if (time === 'night') await writeFile(here(`../assets/trek/places${suffix}.json`), JSON.stringify(points));
}));
await browser.close();
