// The big picture: a trek from the lake, past the work in the valley and the camps of a career, to the summit.
// The land is a 3D scene (the folder scene), rendered once into assets/trek. This adds the words, the sky and all that moves.

import { readFile } from 'node:fs/promises';
import { dice, gradient, n, pen, picture, width } from './pen.js';

const H = 3160;
const skies = {
  night: { sky: [[0, '#070a22'], [0.1, '#1a1c58'], [0.2, '#5a479b'], [0.27, '#f0927c']], haze: '#e08a8a', ink: '#ffffff', card: '#0d1130', shine: '#bcd0ff' },
  day: { sky: [[0, '#2f86dd'], [0.12, '#7cc0f3'], [0.22, '#d3ecfb'], [0.27, '#fff3df']], haze: '#eef7ff', ink: '#ffffff', card: '#143055', shine: '#ffffff' },
};
const jobs = [
  ['Fitappio', 'Senior front-end, freelance', '2025 to now'],
  ['Sterling Wells Nepal', 'Senior associate', '2026'],
  ['CodeDropsTech', 'Lead front-end developer', '2025'],
  ['Yoddhalab', 'Led a team of eight', '2023 to 2024'],
  ['CodeDropsTech', 'Intern to front-end', '2022 to 2023'],
];
const work = ['FitApp', 'RentalBux', 'Peeringo', 'ConsultMarg', 'IELTS Test Nepal', 'ZippyPlan'];
const layouts = {
  wide: { W: 1692, suffix: '', side: 60, line: 40, big: 32, small: 25, sign: 27, cards: [[930, 800], [96, 1130], [1100, 1330], [150, 1420], [1112, 1850]] },
  narrow: { W: 1000, suffix: '-phone', side: 34, line: 40, big: 42, small: 34, sign: 36, cards: [[396, 960], [30, 1270], [512, 1250], [30, 1706], [500, 1690]] },
};

const curve = points => points.map(([x, y], i) => {
  if (!i) return `M${x} ${y}`;
  const [a, b, c, d] = [points[i - 2] ?? points[i - 1], points[i - 1], points[i], points[i + 1] ?? points[i]];
  return `C${n(b[0] + (c[0] - a[0]) / 6)} ${n(b[1] + (c[1] - a[1]) / 6)} ${n(c[0] - (d[0] - b[0]) / 6)} ${n(c[1] - (d[1] - b[1]) / 6)} ${c[0]} ${c[1]}`;
}).join('');

export const trek = async (days, time, layout) => {
  const { W, suffix, side, line, big, small, sign, cards } = layouts[layout];
  const color = skies[time];
  const night = time === 'night';
  const places = JSON.parse(await readFile(new URL(`../assets/trek/places${suffix}.json`, import.meta.url)));
  const { words, glyphs } = pen();
  const random = dice(11);
  const [sx, sy] = places.summit;

  // A star for each day with a contribution, and a bigger one for a busier day.
  const most = Math.max(...days, 1);
  const stars = days.filter(Boolean).map(count => {
    const size = 1.3 + 3.4 * Math.sqrt(count / most);
    return `<circle ${random() < 0.3 ? `class="star" style="animation-delay:-${n(random() * 6)}s" ` : ''}cx="${n(random() * W)}" cy="${n(random() ** 1.25 * 640)}" r="${n(size)}" opacity="${n(0.45 + random() * 0.5)}"/>`;
  }).join('');

  // The name stands behind the summit, which comes up in the gap between the two words.
  const [first, last, gap] = ['Sahil', 'Khadka', layout === 'wide' ? 34 : 22];
  const name = (W - side - sx - gap) / width(last, 1, 'title', -36);
  const title = words(first, { x: sx - gap - width(first, name, 'title', -36), y: sy + name * 0.42, size: name, font: 'title', tight: -36 })
    + words(last, { x: sx + gap, y: sy + name * 0.42, size: name, font: 'title', tight: -36 });

  const string = ([x1, y1], [x2, y2], sag, count) => {
    const at = t => [(1 - t) ** 2 * x1 + 2 * t * (1 - t) * ((x1 + x2) / 2) + t * t * x2, (1 - t) ** 2 * y1 + 2 * t * (1 - t) * ((y1 + y2) / 2 + sag) + t * t * y2];
    const flags = Array.from({ length: count }, (_, i) => {
      const [x, y] = at((i + 0.7) / (count + 0.4));
      return `<g transform="translate(${n(x)} ${n(y)})"><path class="flag" style="animation-delay:-${n(i * 0.23)}s" d="M-8 0h17l-1 21-8-4-9 5Z" fill="${['#3d7fe0', '#ffffff', '#e5484d', '#3fae6a', '#f5c542'][i % 5]}"/></g>`;
    }).join('');
    return `<path d="M${x1} ${y1}Q${(x1 + x2) / 2} ${(y1 + y2) / 2 + sag} ${x2} ${y2}" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="2"/>${flags}`;
  };

  const camps = jobs.map(([where, what, when], i) => {
    const [x, y] = cards[i];
    const [tx, ty] = places.camps[i];
    const long = Math.max(width(where, big, 'title', -18), width(what, small), width(when, small)) + 56;
    const high = big + small * 2 + 64;
    if (x + long > W - 12) throw new Error(`The card of ${where} is ${Math.ceil(x + long - W + 12)} too wide`);
    const [px, py] = [Math.min(Math.max(tx, x + 30), x + long - 30), ty < y ? y : ty > y + high ? y + high : ty];
    const from = ty < y || ty > y + high ? [px, py] : [tx < x ? x : x + long, ty];
    return `<g class="card" style="animation-delay:${n(0.9 + i * 0.16)}s"><path d="M${n(from[0])} ${n(from[1])}L${tx} ${ty}" stroke="#fff" stroke-width="3" stroke-dasharray="3 8" stroke-linecap="round"/><circle cx="${tx}" cy="${ty}" r="6" fill="#fff"/>
<rect x="${x}" y="${y}" width="${n(long)}" height="${high}" rx="22" fill="${color.card}" fill-opacity=".84" stroke="#fff" stroke-opacity=".22" stroke-width="2"/>
${words(where, { x: x + 28, y: y + 20 + big * 0.86, size: big, font: 'title' })}${words(what, { x: x + 28, y: y + 32 + big + small * 0.8, size: small, fill: '#dfe6fb' })}${words(when, { x: x + 28, y: y + 42 + big + small * 1.8, size: small, fill: '#ffb27a' })}</g>`;
  }).join('\n');

  const signs = work.map((text, i) => {
    const [[x, y]] = places.boards[i];
    const long = width(text, sign, 'title', -18) + 40;
    return `<rect x="${n(x - long / 2)}" y="${y + 12}" width="${n(long)}" height="${sign + 22}" rx="10" fill="#6b4630" stroke="#3f281b" stroke-width="3"/>${words(text, { x, y: y + 20 + sign * 0.9, size: sign, font: 'title', middle: true, fill: '#fff3dc' })}`;
  }).join('');

  const homes = places.houses.filter(([x, y]) => x > 0 && x < W && y < H - 60 && !places.boards.some(([[a, b]]) => Math.abs(a - x) < 220 && y > b - 290 && y < b + 20));
  const smoke = homes.filter((_, i) => i % 5 === 1).map(([x, y], i) => [0, 1, 2].map(k => `<circle class="smoke" style="animation-delay:-${n(i * 1.3 + k * 2.4)}s" cx="${x}" cy="${y - 14}" r="9"/>`).join('')).join('');
  const lamps = night ? homes.filter((_, i) => i % 2).map(([x, y], i) => `<circle class="lamp" style="animation-delay:-${n((i * 1.7) % 9)}s" cx="${x}" cy="${y + 42}" r="62" fill="url(#lamp)"/>`).join('') : '';

  // The lake, with a boat and the light on the water.
  const [lx, ly] = [layout === 'wide' ? 850 : 505, 2790];
  const shine = Array.from({ length: 26 }, (_, i) => {
    const [x, y] = [lx + (random() - 0.5) * (layout === 'wide' ? 620 : 520) * (1 - Math.abs(i - 13) / 26), ly - 160 + i * 15];
    return `<path class="shine" style="animation-delay:-${n(random() * 7)}s" d="M${n(x)} ${y}h${n(24 + random() * 90)}"/>`;
  }).join('');
  const boat = `<g class="boat"><ellipse cx="2" cy="24" rx="70" ry="9" fill="#0b1c4a" opacity=".35"/><path d="M-66-4C-40 6 40 6 66-6L46 20H-44Z" fill="#8a4b2a"/><path d="M-66-4C-40 6 40 6 66-6l-5 6C36 11-38 11-61 2Z" fill="#c67a45"/><path d="M-12 0l4-34h16l6 34Z" fill="#e5484d"/><circle cx="1" cy="-44" r="11" fill="#e8b48c"/><path d="M-11-47q12-20 24 0Z" fill="#f5c542"/><path d="M8-26L54 26" stroke="#e9c79b" stroke-width="5" stroke-linecap="round"/></g>`;

  const cloud = (x, y, scale, speed, way, opacity = 1) => `<g class="drift" style="animation-duration:${speed}s;--far:${way}px"><use href="#cloud" transform="translate(${x} ${y}) scale(${scale})" opacity="${opacity}"/></g>`;
  const birds = Array.from({ length: 6 }, (_, i) => `<g transform="translate(${-i * 46} ${[0, 22, -16, 40, -30, 58][i]}) scale(${1 - i * 0.06})"><path class="wing" style="animation-delay:-${n(i * 0.21)}s" d="M-22-7Q-10-13 0 0Q10-13 22-7Q9-7 0 7Q-9-7-22-7Z"/></g>`).join('');
  const snow = Array.from({ length: layout === 'wide' ? 46 : 28 }, () => {
    const time = 12 + random() * 12;
    return `<circle class="snow" style="animation-duration:${n(time)}s;animation-delay:-${n(random() * time)}s" cx="${n(random() * (W + 120))}" cy="330" r="${n(2 + random() ** 2 * 5)}"/>`;
  }).join('');
  const climber = 'M-9 26l5-24h9l7 24h-7l-5-15-4 15Z M-9-22h18v26h-18Z';
  const trail = curve(places.trail);
  const [land, back, puff] = await Promise.all([`trek/${time}${suffix}-land`, `trek/${time}${suffix}-back`, `trek/${time}-cloud`].map(picture));

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="t">
<title id="t">Sahil Khadka, software engineer in Kathmandu, Nepal</title>
<style>
.name{animation:name 2.2s .5s cubic-bezier(.16,.9,.2,1) backwards}@keyframes name{from{transform:translateY(${n(name * 1.15)}px);opacity:0}}
.part-l{animation:l 3.4s cubic-bezier(.3,0,.2,1) both}.part-r{animation:r 3.4s cubic-bezier(.3,0,.2,1) both}@keyframes l{70%{opacity:1}to{transform:translateX(-${W * 0.8}px);opacity:0}}@keyframes r{70%{opacity:1}to{transform:translateX(${W * 0.8}px);opacity:0}}
.card{animation:card .9s cubic-bezier(.2,.9,.2,1) backwards}@keyframes card{from{opacity:0;transform:translateY(40px)}}
.star{animation:star 5s ease-in-out infinite}@keyframes star{50%{opacity:.1}}
.comet{animation:comet 13s 4s ease-in infinite both}@keyframes comet{0%{transform:translate(0,0);opacity:0}1%{opacity:1}7%,100%{transform:translate(-620px,250px);opacity:0}}
.drift{animation:drift 60s ease-in-out infinite alternate}@keyframes drift{to{transform:translateX(var(--far))}}
.top{animation:top 1.6s ease-in-out infinite alternate;transform-origin:${sx}px ${sy - 40}px}@keyframes top{from{transform:skewY(-6deg) scaleX(.92)}to{transform:skewY(7deg)}}
.flag{animation:flag 1.7s ease-in-out infinite alternate}@keyframes flag{from{transform:skewX(-14deg)}to{transform:skewX(16deg) scaleY(.9)}}
.walk{offset-path:path('${curve(places.trail.toReversed())}');offset-rotate:0deg;animation:walk 80s linear infinite}@keyframes walk{0%{offset-distance:0%;opacity:0}2%,97%{opacity:1}100%{offset-distance:100%;opacity:0}}
.step{animation:step .5s ease-in-out infinite alternate}@keyframes step{from{transform:rotate(-5deg)}to{transform:translateY(-5px) rotate(5deg)}}
.smoke{fill:#fff;animation:smoke 7.2s linear infinite}@keyframes smoke{0%{transform:none;opacity:0}15%{opacity:.42}100%{transform:translate(46px,-120px);opacity:0}}
.lamp{animation:lamp 9s ease-in-out infinite}@keyframes lamp{0%,100%{opacity:.25}50%{opacity:1}}
.shine{stroke:${color.shine};stroke-width:4;stroke-linecap:round;animation:shine 7s ease-in-out infinite}@keyframes shine{0%,100%{opacity:0;transform:translateX(-14px)}50%{opacity:.6;transform:translateX(14px)}}
.sail{animation:sail 44s ease-in-out infinite alternate}@keyframes sail{to{transform:translate(${layout === 'wide' ? 330 : 190}px,-70px)}}.boat{animation:boat 3.4s ease-in-out infinite alternate}@keyframes boat{from{transform:rotate(-2deg)}to{transform:translateY(5px) rotate(2deg)}}
.fly{animation:fly 48s linear infinite}@keyframes fly{from{transform:translate(-120px,1180px)}to{transform:translate(${W + 380}px,860px)}}.wing{animation:wing .7s ease-in-out infinite alternate}@keyframes wing{to{transform:scaleY(-.6)}}
.snow{fill:#fff;opacity:0;animation:snow linear infinite}@keyframes snow{0%{transform:none;opacity:0}12%,70%{opacity:.85}100%{transform:translate(-150px,1150px);opacity:0}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}.walk,.fly,.part-l,.part-r,.comet{display:none}}
</style>
<defs>${gradient('sky', color.sky)}${gradient('haze', [[0, color.haze, 0], [0.7, color.haze, 0.85], [1, color.haze, 0.5]])}${gradient('blow', [[0, '#fff', 0.9], [1, '#fff', 0]], '')}
<radialGradient id="lamp"><stop stop-color="#ffb95e" stop-opacity=".6"/><stop offset="1" stop-color="#ffb95e" stop-opacity="0"/></radialGradient><radialGradient id="sun"><stop stop-color="#fff"/><stop offset=".3" stop-color="${night ? '#fff6dd' : '#fff3c4'}"/><stop offset=".34" stop-color="${night ? '#cdd6ff' : '#fff3c4'}" stop-opacity=".35"/><stop offset="1" stop-color="${night ? '#cdd6ff' : '#fff3c4'}" stop-opacity="0"/></radialGradient>
<clipPath id="page"><rect width="${W}" height="${H}" rx="40"/></clipPath><image id="cloud" href="${puff}" width="820" height="260"/></defs>
<g clip-path="url(#page)"><rect width="${W}" height="${H}" fill="url(#sky)"/>
${night ? `<g fill="#fff">${stars}</g><path class="comet" d="M${W * 0.8} 70l150-60" stroke="url(#blow)" stroke-width="4" stroke-linecap="round"/>` : ''}
<circle cx="${W - 120}" cy="96" r="${layout === 'wide' ? 130 : 100}" fill="url(#sun)"/>
<image href="${back}" width="${W}" height="1300"/><rect y="480" width="${W}" height="420" fill="url(#haze)"/>
${cloud(-120, 420, layout === 'wide' ? 0.8 : 0.55, 70, 160, 0.9)}${cloud(W * 0.7, 380, layout === 'wide' ? 0.7 : 0.5, 80, -140, 0.9)}
<g class="name">${title}</g>
<image href="${land}" width="${W}" height="3300"/>
${words('Software engineer in Kathmandu, Nepal', { x: layout === 'wide' ? W / 2 : W / 2 - 50, y: sy - name * 0.32 - (layout === 'wide' ? 72 : 78), size: line, middle: true, fill: color.ink, room: W - 190 })}
<path d="M${sx} ${sy + 8}v-82" stroke="#f4e3c2" stroke-width="5" stroke-linecap="round"/><path class="top" d="M${sx + 2} ${sy - 72}l52 24h-30l36 26h-58Z" fill="#dc143c" stroke="#1b3fa0" stroke-width="5" stroke-linejoin="round"/>
<path d="${trail}" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="6" stroke-linecap="round" stroke-dasharray=".1 17"/>
${lamps}${signs}${smoke}
${string([places.boards[2][1][0] + (layout === 'wide' ? 176 : 160), places.boards[2][1][1] + 8], [places.boards[3][1][0] - (layout === 'wide' ? 176 : 160), places.boards[3][1][1] + 12], 120, layout === 'wide' ? 19 : 9)}
${string(places.stupa, [places.stupa[0] + (layout === 'wide' ? 330 : 250), places.stupa[1] + 250], 40, 9)}${string(places.stupa, [places.stupa[0] - 230, places.stupa[1] + 190], 40, 7)}
<g class="shines">${shine}</g><g transform="translate(${lx - (layout === 'wide' ? 200 : 60)} ${ly + 60})"><g class="sail">${boat}</g></g>
<g class="walk"><g class="step"><path d="${climber}" fill="#26315f"/><path d="M-9-22h18v24h-18Z" fill="#ff5a3c"/><rect x="8" y="-26" width="13" height="26" rx="5" fill="#f5c542"/><circle cy="-32" r="10" fill="#e8b48c"/><path d="M-11-34q11-19 22 0Z" fill="#3d7fe0"/><path d="M-10-8l-13 34" stroke="#f4e3c2" stroke-width="3" stroke-linecap="round"/></g></g>
${cloud(-330, 960, layout === 'wide' ? 0.9 : 0.6, 64, 130, 0.92)}${cloud(W - (layout === 'wide' ? 420 : 250), 1010, layout === 'wide' ? 0.85 : 0.6, 76, -120, 0.92)}
<g class="fly" fill="${night ? '#10143a' : '#24406e'}">${birds}</g>${snow}
${camps}
<g class="part-l">${cloud(W * 0.02, 180, layout === 'wide' ? 1.5 : 0.95, 60, 0)}${cloud(-W * 0.12, 480, layout === 'wide' ? 1.5 : 0.95, 60, 0)}</g><g class="part-r">${cloud(W * 0.42, 260, layout === 'wide' ? 1.6 : 1, 60, 0)}${cloud(W * 0.3, 560, layout === 'wide' ? 1.6 : 1, 60, 0)}</g>
</g>${glyphs()}
</svg>
`;
};
