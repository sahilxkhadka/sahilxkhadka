// The grid under the lake: one small living scene for each product, each its own picture so that each can be a link.

import { readFile } from 'node:fs/promises';
import { dice, gradient, n, pen, picture, width } from './pen.js';

const icons = JSON.parse(await readFile(new URL('icons.json', import.meta.url)));
const pictures = Object.fromEntries(await Promise.all(['valley', 'crowd', 'home-day', 'home-night'].map(async name => [name, await picture(name)])));
// The five of Wander Pets: how many pictures each has in its strip, how long they take, and whether they go round or back and forth
const dogs = [['rusty', 11, 1.5], ['bodhi', 13, 1.8, true], ['shadow', 10, 2.4], ['toffee', 10, 1.4], ['tiger', 9, 2.2]];
for (const [name] of dogs) pictures[name] = await picture(`pets/${name}`);
const colors = {
  dark: { tile: '#131a24', edge: '#2b3442', ink: '#f0f3f6', soft: '#9aa4b2', glow: '#ff8a5c', chip: '#1d2633' },
  light: { tile: '#f4f6f9', edge: '#d5dce4', ink: '#1a2029', soft: '#5b6675', glow: '#d9431e', chip: '#ffffff' },
};

export const tiles = theme => {
  const color = colors[theme];
  const path = (points, fill) => `<path d="M${points.map(([x, y]) => `${n(x)} ${n(y)}`).join('L')}Z" fill="${fill}"/>`;
  const drawn = {};
  let [css, words, glyphs] = [];

  const label = (w, h, title, text, ink = '#fff', soft = '#dbe2ec') => {
    const [big, small] = w > 800 ? [54, 35] : [46, 30];
    return words(title, { x: 40, y: h - 44 - small * 1.45, size: big, font: 'title', fill: ink, room: w - 70 }) + words(text, { x: 40, y: h - 42, size: small, fill: soft, room: w - 60 });
  };
  const caption = (w, h, title, text) => `<rect y="${h - 260}" width="${w}" height="260" fill="url(#dusk)"/>${label(w, h, title, text)}`;

  // The valley of Wander Pixels, seen from a slow train.
  const valley = (w, h) => {
    const [tall, wide] = [h - 40, ((h - 40) / 318) * 1554];
    css.push(`.ride{animation:ride 46s ease-in-out infinite alternate}@keyframes ride{to{transform:translateX(${n(w - wide)}px)}}`);
    return `<g class="ride"><image href="${pictures.valley}" width="${n(wide)}" height="${tall}" preserveAspectRatio="none"/></g>${caption(w, h, 'Wander Pixels', 'Real photos of cafes, food and trails in Nepal')}`;
  };

  // Three snowballs drop onto the message box of Wander Chats and become a snowman.
  const snow = (w, h) => {
    const random = dice(5);
    const [x, box] = [w - 170, h - 226];
    const ball = (name, y, r) => `<g class="${name}"><circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/><path d="M${x + r * 0.2} ${y + r * 0.98}A${r} ${r} 0 0 0 ${x + r * 0.62} ${y - r * 0.78}A${r * 1.25} ${r * 1.25} 0 0 1 ${x + r * 0.2} ${y + r * 0.98}Z" fill="#cbd5f5"/>`;
    const flakes = Array.from({ length: 30 }, () => {
      const time = 6 + random() * 8;
      return `<circle class="flake" style="animation-duration:${n(time)}s;animation-delay:-${n(random() * time)}s" cx="${n(random() * (w + 50))}" cy="-8" r="${n(1.6 + random() ** 2 * 3.6)}"/>`;
    }).join('');
    css.push(`.flake{fill:#fff;opacity:.85;animation:flake linear infinite}@keyframes flake{to{transform:translate(-50px,${h + 20}px)}}`,
      ...[['one', 4], ['two', 12], ['three', 20], ['hat', 29]].map(([name, from]) => `.${name}{animation:${name} 12s cubic-bezier(.5,0,.9,.6) -3s infinite}@keyframes ${name}{0%,${from}%{transform:translateY(-${h}px)}${from + 5}%{transform:none}${from + 7}%{transform:translateY(-10px)}${from + 9}%,93%{transform:none;opacity:1}97%,100%{transform:none;opacity:0}}`));
    return `<rect width="${w}" height="${h}" fill="url(#night)"/>
${path([[-20, box + 40], [w * 0.16, box - 80], [w * 0.27, box - 28], [w * 0.42, box - 128], [w * 0.62, box - 10], [w * 0.8, box - 84], [w + 30, box + 40]], '#33438a')}
${path([[w * 0.42, box - 128], [w * 0.35, box - 78], [w * 0.41, box - 88], [w * 0.45, box - 66], [w * 0.5, box - 80]], '#c9d4ff')}
<rect x="24" y="${box}" width="${w - 48}" height="72" rx="36" fill="#1b2553" stroke="#8fa2f5" stroke-opacity=".5" stroke-width="2"/>
${ball('one', box - 44, 46)}</g>${ball('two', box - 106, 34)}<circle cx="${x - 7}" cy="${box - 112}" r="4" fill="#27315f"/><circle cx="${x - 7}" cy="${box - 96}" r="4" fill="#27315f"/></g>
${ball('three', box - 152, 26)}<circle cx="${x - 14}" cy="${box - 157}" r="3.6" fill="#27315f"/><circle cx="${x + 3}" cy="${box - 157}" r="3.6" fill="#27315f"/><path d="M${x - 6} ${box - 151}l-24 7 24 4Z" fill="#ff8a3c"/></g>
<g class="hat"><path d="M${x - 25} ${box - 168}l5-28 38-7 9 32q-26-9-52 3Z" fill="#f0527c"/><path d="M${x - 23} ${box - 178}l9-9 9 7 9-9 9 6 9-8" fill="none" stroke="#fff" stroke-width="4" stroke-linejoin="round"/></g>
<path d="M34 ${box + 10}C40 ${box - 16} 70 ${box - 20} 120 ${box - 15}S230 ${box - 22} 300 ${box - 14}S${w - 90} ${box - 22} ${w - 36} ${box + 8}C${w - 70} ${box + 18} ${w - 120} ${box + 4} ${w - 190} ${box + 11}S160 ${box + 3} 110 ${box + 11}S50 ${box + 18} 34 ${box + 10}Z" fill="#fff"/>
${flakes}${label(w, h, 'Wander Chats', 'A chat page buried in snow', '#fff', '#cfd8fb')}`;
  };

  // The crowd of Wander Jobs, jumping one digit after the other.
  const crowd = (w, h) => {
    const scale = (w - 24) / 1245;
    const cuts = [0, 303, 588, 862, 1245];
    css.push('.jump{animation:jump 5s infinite}@keyframes jump{0%,16%,100%{transform:none;animation-timing-function:cubic-bezier(.2,.7,.4,1)}5%{transform:translateY(-26px);animation-timing-function:cubic-bezier(.6,0,.8,.3)}10%{transform:none}13%{transform:translateY(-7px)}}');
    const digits = cuts.slice(1).map((end, i) => `<svg x="${cuts[i]}" y="-40" width="${end - cuts[i]}" height="420" viewBox="${cuts[i]} -40 ${end - cuts[i]} 420"><g class="jump" style="animation-delay:${n(1 + i * 0.22)}s"><use href="#crowd"/></g></svg>`).join('');
    return `<defs><image id="crowd" href="${pictures.crowd}" width="1245" height="340"/></defs>
<g transform="translate(12 ${n((h - 130 - 340 * scale) / 2 + 12)}) scale(${n(scale * 1000) / 1000})">${digits}</g>
${label(w, h, 'Wander Jobs', 'Your tech job in 2032', '#1f1238', '#3d1522')}`;
  };

  // Wander Ghar goes from day to night and back.
  const home = (w, h) => {
    css.push(`.near{transform-origin:${w * 0.62}px ${h * 0.4}px;animation:near 18s ease-in-out infinite alternate}@keyframes near{to{transform:scale(1.14)}}.dark{animation:dark 18s ease-in-out infinite alternate}@keyframes dark{0%,30%{opacity:0}60%,100%{opacity:1}}`);
    const fit = 'preserveAspectRatio="xMidYMid slice"';
    return `<g class="near"><image href="${pictures['home-day']}" width="${w}" height="${h}" ${fit}/><image class="dark" href="${pictures['home-night']}" width="${w}" height="${h}" ${fit}/></g>${caption(w, h, 'Wander Ghar', 'A 3D walk home for Tihar')}`;
  };

  // The dogs of Wander Pets, each doing its trick at home.
  const pets = (w, h) => {
    const [step, tall] = [w / dogs.length, (w / dogs.length) * 1.19];
    const frames = dogs.map(([name, count, time, round], i) => {
      const end = -(round ? count : count - 1) * tall;
      css.push(`.${name}{animation:${name} ${time}s steps(${count}${round ? '' : ',jump-none'}) infinite${round ? '' : ' alternate'}}@keyframes ${name}{to{transform:translateY(${n(end)}px)}}`);
      return `<svg x="${n(i * step)}" width="${n(step + 0.5)}" height="${n(tall)}"><image class="${name}" href="${pictures[name]}" width="${n(step + 0.5)}" height="${n(tall * count)}" preserveAspectRatio="none"/></svg>`;
    }).join('');
    return `${frames}<rect y="${h - 300}" width="${w}" height="300" fill="url(#dusk)"/>${label(w, h, 'Wander Pets', 'Five lifelike dogs for React, Chrome and VS Code')}`;
  };

  // Typing the command that gets the snow.
  const terminal = (w, h) => {
    const line = 'npm i wander-snow';
    const size = 40;
    const step = width('m', size, 'mono', 0);
    const [top, end] = [h / 2 - 44, step * line.length];
    css.push(`.typed{animation:typed 9s steps(${line.length}) infinite}@keyframes typed{0%,8%{transform:translateX(-${n(end)}px)}30%,100%{transform:none}}.caret{animation:caret 9s steps(${line.length}) infinite,blink 1s steps(2,jump-none) infinite}@keyframes caret{0%,8%{transform:none}30%,100%{transform:translateX(${n(end)}px)}}@keyframes blink{to{opacity:.15}}.done{animation:done 9s infinite}@keyframes done{0%,38%{opacity:0}41%,96%{opacity:1}100%{opacity:0}}`);
    const x = 36 + step * 2;
    return `<g fill="${color.edge}"><circle cx="44" cy="42" r="8"/><circle cx="70" cy="42" r="8"/><circle cx="96" cy="42" r="8"/></g>
${words('$', { x: 36, y: top, size, font: 'mono', tight: 0, fill: color.glow })}<clipPath id="type"><rect class="typed" x="${n(x)}" y="${top - 60}" width="${n(end)}" height="90"/></clipPath><g clip-path="url(#type)">${words(line, { x, y: top, size, font: 'mono', fill: color.ink, room: w - x - 20 })}</g>
<rect class="caret" x="${n(x + 3)}" y="${n(top - size * 0.8)}" width="${n(step * 0.55)}" height="${size}" fill="${color.glow}"/>
<g class="done">${words('+ snow on your website', { x: 36, y: top + 50, size: size * 0.8, font: 'mono', tight: 0, fill: color.soft, room: w - 50 })}</g>
${label(w, h, 'wander-snow', 'Playable snow for any website', color.ink, color.soft)}`;
  };

  // The tools, in rows that pass each other.
  const tools = (w, h) => {
    const names = Object.keys(icons);
    const rows = 3;
    const per = Math.ceil(names.length / rows);
    const belts = Array.from({ length: rows }, (_, i) => {
      let at = 0;
      const chips = names.slice(i * per, (i + 1) * per).map(name => {
        const long = width(name, 32) + 98;
        const chip = `<g transform="translate(${n(at)} 0)"><rect x="1" y="1" width="${n(long - 2)}" height="72" rx="36" fill="${color.chip}" stroke="${color.edge}" stroke-width="2"/><path transform="translate(26 21) scale(1.25)" fill="${color.ink}" d="${icons[name]}"/>${words(name, { x: 68, y: 47, size: 32, fill: color.ink })}</g>`;
        at += long + 14;
        return chip;
      }).join('');
      css.push(`.b${i}{animation:b${i} ${Math.round(at / 26)}s linear infinite${i % 2 ? ' reverse' : ''}}@keyframes b${i}{to{transform:translateX(-${n(at)}px)}}`);
      const copies = Math.ceil(w / at) + 1;
      return `<defs><g id="belt${i}">${chips}</g></defs><g transform="translate(0 ${36 + i * 90})"><g class="b${i}">${Array.from({ length: copies }, (_, k) => `<use href="#belt${i}" x="${n(k * at)}"/>`).join('')}</g></g>`;
    }).join('');
    return `${belts}<rect width="70" height="${h - 136}" fill="url(#left)"/><rect x="${w - 70}" width="70" height="${h - 136}" fill="url(#right)"/>
${words('What I build with', { x: 40, y: h - 44, size: 54, font: 'title', fill: color.ink })}`;
  };


  const scenes = { valley: [1000, 600, '#0d1512', valley], snow: [680, 600, '#111a45', snow], crowd: [680, 560, '#ff4f2d', crowd], home: [1000, 560, '#10131c', home], pets: [1690, 545, '#070b12', pets], tools: [1000, 460, color.tile, tools], terminal: [680, 460, color.tile, terminal] };
  for (const [name, [w, h, fill, scene]] of Object.entries(scenes)) {
    css = [];
    ({ words, glyphs } = pen());
    const content = scene(w, h);
    drawn[name] = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-6 -6 ${w + 12} ${h + 12}">
<style>${css.join('\n')}
@media (prefers-reduced-motion:reduce){*{animation:none!important}.flake{display:none}}</style>
<defs>${gradient('dusk', [[0, '#070b12', 0], [0.55, '#070b12', 0.72], [1, '#070b12', 0.94]])}${gradient('night', [[0, '#0b1138'], [1, '#2b3a80']])}${gradient('left', [[0, color.tile], [1, color.tile, 0]], '')}${gradient('right', [[0, color.tile, 0], [1, color.tile]], '')}<clipPath id="edge"><rect width="${w}" height="${h}" rx="36"/></clipPath></defs>
<g clip-path="url(#edge)"><rect width="${w}" height="${h}" fill="${fill}"/>${content}</g>
${fill === color.tile ? `<rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="35" fill="none" stroke="${color.edge}" stroke-width="2"/>` : ''}${glyphs()}
</svg>
`;
  }
  return drawn;
};
