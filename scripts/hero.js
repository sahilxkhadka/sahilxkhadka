// The picture on top: Gosaikunda, from a photo of the trek, by day and by night. The photo is cut along the ridge,
// so the name can stand behind the mountains. Everything that moves is SVG and CSS.

import { readFile } from 'node:fs/promises';
import { dice, gradient, n, pen, picture, width } from './pen.js';

const places = JSON.parse(await readFile(new URL('../assets/gosaikunda/places.json', import.meta.url)));
const layouts = {
  // name: one entry a line, with its baseline. clouds: [picture, x, y, scale, how far it drifts, seconds, in front of the name]
  wide: {
    W: 1692, suffix: '', name: [['Sahil Khadka', 436]], side: 56, line: 40, small: 26, foot: 54, shine: 0.17,
    clouds: [[0, -150, 60, 1.1, 90, 90, 0], [1, 1190, 235, 1.0, -90, 80, 0], [2, 960, 24, 1.3, 140, 100, 0], [1, 290, 330, 0.75, 110, 70, 1]],
    mist: [[1, -300, 540, 1.7, 420, 80, 0.13], [1, 900, 470, 1.6, -320, 95, 0.12]],
  },
  narrow: {
    W: 1000, suffix: '-phone', name: [['Sahil', 356], ['Khadka', 700]], side: 50, line: 54, small: 35, foot: 60, shine: 0.2,
    clouds: [[0, -260, 190, 1, 80, 90, 0], [1, 640, 400, 0.9, -90, 80, 0], [2, 660, 40, 1.4, 90, 100, 0], [1, -200, 560, 0.8, 120, 70, 1]],
    mist: [[1, -300, 760, 1.5, 420, 80, 0.13]],
  },
};

export const hero = async (days, time, layout) => {
  const { W, suffix, name, side, line, small, foot, shine, clouds, mist } = layouts[layout];
  const { H, y0, skyH, line: ridge, lake, trail, tents } = places[layout === 'wide' ? 'wide' : 'phone'];
  const night = time === 'night';
  const { words, glyphs } = pen();
  const random = dice(29);
  const load = part => picture(`gosaikunda/${part}`);
  const [land, sky, water, ...puffs] = await Promise.all([`${time}${suffix}-land`, `${time}${suffix}-sky`, 'water', `${time}-cloud-0`, `${time}-cloud-1`, `${time}-cloud-2`].map(load));
  const sizes = [[797, 556], [624, 282], [200, 140]];

  // One more star for each day with a contribution, brighter for a busier day.
  const most = Math.max(...days, 1);
  const stars = night ? days.filter(Boolean).map(count => {
    const bright = Math.sqrt(count / most);
    return `<circle ${random() < 0.4 ? `class="star" style="animation-delay:-${n(random() * 7)}s" ` : ''}cx="${n(random() * W)}" cy="${n(random() * (y0 + 130))}" r="${n(0.8 + 1.7 * bright)}" opacity="${n(0.5 + 0.5 * bright)}"/>`;
  }).join('') : '';

  const fit = Math.min(...name.map(([text]) => (W - side * 2) / width(text, 1, 'bold', 0)));
  const title = name.map(([text, y], i) => {
    const size = layout === 'wide' ? fit : (W - side * 2) / width(text, 1, 'bold', 0) * (i ? 1 : 0.74);
    return `<g class="name" style="animation-delay:${n(0.25 + i * 0.16)}s">${words(text, { x: layout === 'wide' ? side : W / 2, y, size, font: 'bold', tight: 0, middle: layout !== 'wide', fill: 'url(#letters)' })}</g>`;
  }).join('');

  const drift = ([i, x, y, scale, way, seconds], opacity) => `<g class="drift" style="animation-duration:${seconds}s;--far:${way}px"><use href="#puff${i}" transform="translate(${x} ${y}) scale(${scale})" opacity="${opacity}"/></g>`;
  const [lx, ly] = [0, 1].map(k => lake.map(p => p[k])).map(list => [Math.min(...list), Math.max(...list)]);
  const shape = lake.map(p => p.join(' ')).join('L');
  const waves = [[0, 0.8, 30, 40], [1, 1.15, -40, 34]].map(([i, scale, way, seconds]) => `<g class="drift" style="animation-duration:${seconds}s;--far:${way}px">${Array.from({ length: Math.ceil((lx[1] - lx[0] + 160) / 560 / scale) }, (_, k) => `<use href="#water" transform="translate(${n(lx[0] - 80 + k * 560 * scale)} ${n(ly[0] - 6)}) scale(${scale} ${1.6 - i * 0.2})"/>`).join('')}</g>`).join('');
  const glitter = Array.from({ length: layout === 'wide' ? 90 : 50 }, () => {
    const t = random();
    const x = lx[0] + (lx[1] - lx[0]) * (0.12 + 0.62 * random());
    const y = Math.min(ly[0], H) + (Math.min(ly[1], H) - ly[0]) * (0.1 + 0.88 * t);
    return `<ellipse class="glint" style="animation-delay:-${n(random() * 5)}s;animation-duration:${n(2.4 + random() * 3)}s" cx="${n(x)}" cy="${n(y)}" rx="${n(1.4 + 2.6 * t)}" ry="${n(0.6 + 0.8 * t)}"/>`;
  }).join('');

  const camp = night ? tents.map(([x, y], i) => `<g transform="translate(${x} ${y}) scale(${i ? 0.8 : 1})"><ellipse cy="2" rx="150" ry="70" fill="url(#warm)" class="flicker"/><path d="M-27 6C-25-14-12-25 0-25S25-14 27 6Q0 11-27 6Z" fill="url(#tent)"/><path d="M-27 6Q-8-10 0-25Q8-10 27 6M0-25Q-2-8-8 8" fill="none" stroke="#5a2408" stroke-opacity=".55" stroke-width="1.2"/><path d="M-6 8Q-3-8 1-14Q6-6 9 8Z" fill="#fff3c9" opacity=".75"/></g>`).join('') : '';
  const path = `M${trail.map(p => p.join(' ')).join('L')}`;
  const walker = night && layout === 'wide' ? '<g class="walk"><circle r="26" fill="url(#warm)"/><circle r="2.4" fill="#fff6dc"/></g>' : '';
  const birds = night ? '' : `<g class="fly" fill="#141a24">${[[0, 0, 1], [-52, 20, 0.8], [-34, -26, 0.7], [-112, 4, 0.75]].map(([x, y, s], i) => `<g transform="translate(${x} ${y}) scale(${s})"><path class="wing" style="animation-delay:-${n(i * 0.37)}s" d="M-15-5Q-6-8 0 0Q6-8 15-5Q6-4 0 3Q-6-4-15-5Z"/></g>`).join('')}</g>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="t">
<title id="t">Sahil Khadka, software engineer in Kathmandu, Nepal</title>
<style>
.name{animation:name 2.4s cubic-bezier(.16,.9,.2,1) backwards}@keyframes name{from{transform:translateY(${layout === 'wide' ? 330 : 420}px)}}
.land{transform-origin:50% 100%;animation:land 3s cubic-bezier(.16,.9,.2,1) backwards}@keyframes land{from{transform:scale(1.07)}}
.text{animation:text 1.4s 1.3s ease-out backwards}@keyframes text{from{opacity:0;transform:translateY(16px)}}
.drift{animation:drift 60s ease-in-out infinite alternate}@keyframes drift{to{transform:translateX(var(--far))}}
.star{animation:star 7s ease-in-out infinite}@keyframes star{50%{opacity:.12}}
.glint{fill:${night ? '#cfe0ff' : '#fff'};animation:glint 3s ease-in-out infinite}@keyframes glint{0%,60%,100%{opacity:0}80%{opacity:${night ? 0.5 : 0.95}}}
.flicker{animation:flicker 3.1s ease-in-out infinite alternate}@keyframes flicker{0%{opacity:.75}40%{opacity:.95}60%{opacity:.8}100%{opacity:1}}
.comet{animation:comet 17s 5s ease-in infinite both}@keyframes comet{0%{transform:none;opacity:0}1%{opacity:.9}5%,100%{transform:translate(-460px,190px);opacity:0}}
.walk{offset-path:path('${path}');offset-rotate:0deg;animation:walk 50s linear infinite alternate}@keyframes walk{from{offset-distance:0%}to{offset-distance:100%}}
.fly{animation:fly 60s linear infinite}@keyframes fly{from{transform:translate(-60px,${y0 + 330}px)}to{transform:translate(${W + 260}px,${y0 + 120}px)}}.wing{animation:wing .8s ease-in-out infinite alternate}@keyframes wing{to{transform:scaleY(-.5)}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}.comet,.walk,.fly,.glint{display:none}}
</style>
<defs><clipPath id="page"><rect width="${W}" height="${H}" rx="36"/></clipPath><clipPath id="lake"><path d="M${shape}Z"/></clipPath>
${gradient('letters', night ? [[0, '#ffffff'], [1, '#b9c8ee']] : [[0, '#ffffff'], [1, '#eef5ff']])}${gradient('foot', [[0, '#04070f', 0], [1, '#04070f', night ? 0.7 : 0.62]])}${gradient('tail', [[0, '#fff', 0.9], [1, '#fff', 0]], '')}
${night ? '<radialGradient id="warm"><stop stop-color="#ffb35c" stop-opacity=".5"/><stop offset="1" stop-color="#ff8a2e" stop-opacity="0"/></radialGradient><radialGradient id="tent" cx=".5" cy=".85" r=".9"><stop stop-color="#fff0b5"/><stop offset=".45" stop-color="#ffb04a"/><stop offset="1" stop-color="#b9480f"/></radialGradient>' : ''}
<image id="water" href="${water}" width="560" height="260" preserveAspectRatio="none"/>${puffs.map((puff, i) => `<image id="puff${i}" href="${puff}" width="${sizes[i][0]}" height="${sizes[i][1]}"/>`).join('')}</defs>
<g clip-path="url(#page)"><image href="${sky}" width="${W}" height="${skyH}"/><g fill="#fff">${stars}</g>
${night ? `<path class="comet" d="M${n(W * 0.86)} 46l130-54" stroke="url(#tail)" stroke-width="2.4" stroke-linecap="round"/>` : ''}
${clouds.filter(c => !c[6]).map(c => drift(c, night ? 1 : 0.86)).join('')}
${title}
${clouds.filter(c => c[6]).map(c => drift(c, night ? 0.75 : 0.85)).join('')}
<g class="land"><image href="${land}" y="${y0}" width="${W}" height="${H - y0}"/>
<g clip-path="url(#lake)" opacity="${night ? shine * 0.7 : shine}">${waves}</g>${glitter}</g>
${mist.map(m => drift(m, m[6] * (night ? 0.8 : 1))).join('')}${birds}
<rect y="${H - 260}" width="${W}" height="260" fill="url(#foot)"/>${camp}${walker}
<g class="text">${layout === 'wide' ? words('Software engineer in Kathmandu, Nepal', { x: side, y: H - foot, size: line, font: 'title', tight: -12 }) : words('Software engineer', { x: side, y: H - foot - 58, size: line, font: 'title', tight: -12 }) + words('Kathmandu, Nepal', { x: side, y: H - foot, size: small + 5, fill: '#d5deee' })}${layout === 'wide' ? words('Gosaikunda, 4,380 m', { x: W - side - width('Gosaikunda, 4,380 m', small), y: H - foot, size: small, fill: '#d5deee' }) : ''}</g>
</g>${glyphs()}
</svg>
`;
};
