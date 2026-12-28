// The picture on top: a trek at Gosaikunda. From the meadow with the work on billboards, around the lake and past the
// camps of a career, to the summit with the name behind it. The land is a photo of the real place, cut along the ridge;
// billboards, tents and trekker are 3D renders lit like it. Everything that moves is SVG and CSS.

import { readFile } from 'node:fs/promises';
import { dice, gradient, n, pen, picture, width } from './pen.js';

const places = JSON.parse(await readFile(new URL('../assets/gosaikunda/places.json', import.meta.url)));
const jobs = [
  ['Fitappio', 'Senior front-end, freelance', '2025 to now'],
  ['Sterling Wells Nepal', 'Senior associate', '2026'],
  ['CodeDropsTech', 'Lead front-end developer', '2025'],
  ['Yoddhalab', 'Led a team of eight', '2023 to 2024'],
  ['CodeDropsTech', 'Intern to front-end', '2022 to 2023'],
];
const layouts = {
  // name: one entry a line, with its baseline. cards: where the text of each camp goes.
  // clouds: [picture, x, y, scale, how far it drifts, seconds, in front of the name]
  wide: {
    name: [['Sahil Khadka', 468]], side: 56, line: 38, big: 31, small: 24,
    cards: [[950, 556], [150, 640], [1172, 738], [300, 850], [700, 1070]],
    clouds: [[0, -170, 70, 1.15, 90, 90, 0], [1, 1200, 300, 1, -90, 80, 0], [2, 980, 40, 1.3, 140, 100, 0], [1, 260, 380, 0.75, 110, 70, 1]],
    mist: [[1, -300, 860, 1.7, 420, 80, 0.14], [1, 900, 960, 1.6, -320, 95, 0.12]],
    trail: [[690, 2096], [812, 2010], [850, 1930], [960, 1858], [1120, 1846], [1240, 1800], [1390, 1752], [1424, 1650], [1412, 1590], [1450, 1540], [1560, 1500], [1720, 1430], [1760, 1330], [1690, 1262], [1520, 1240], [1360, 1190], [1206, 1106], [1000, 1040], [800, 928], [940, 850], [1086, 806], [860, 770], [656, 724], [760, 680], [856, 632], [800, 540], [730, 440], [690, 338]],
  },
  phone: {
    name: [['Sahil', 364], ['Khadka', 676]], side: 46, line: 44, big: 41, small: 33,
    cards: [[30, 850], [500, 1034], [30, 1160], [600, 1290], [30, 1400]],
    clouds: [[0, -260, 170, 1, 80, 90, 0], [1, 640, 380, 0.9, -90, 80, 0], [2, 660, 40, 1.4, 90, 100, 0], [1, -200, 540, 0.8, 120, 70, 1]],
    mist: [[1, -300, 1150, 1.5, 420, 80, 0.14]],
    trail: [[336, 2340], [344, 2180], [420, 2090], [660, 2090], [672, 2180], [960, 2170], [1040, 1900], [1040, 1540], [900, 1500], [576, 1508], [500, 1440], [552, 1384], [600, 1320], [546, 1276], [480, 1190], [432, 1118], [520, 1030], [616, 956], [580, 800], [520, 680], [500, 588]],
  },
};

const curve = points => points.map(([x, y], i) => {
  if (!i) return `M${x} ${y}`;
  const [a, b, c, d] = [points[i - 2] ?? points[i - 1], points[i - 1], points[i], points[i + 1] ?? points[i]];
  return `C${n(b[0] + (c[0] - a[0]) / 6)} ${n(b[1] + (c[1] - a[1]) / 6)} ${n(c[0] - (d[0] - b[0]) / 6)} ${n(c[1] - (d[1] - b[1]) / 6)} ${c[0]} ${c[1]}`;
}).join('');

export const hero = async (days, time, layout) => {
  const { name, side, line, big, small, cards, clouds, mist, trail } = layouts[layout];
  const { W, H, land: landY, sky: skyH, summit: [sx, sy], lake, boards, boardsTop, camps, tentsTop, tentsH } = places[layout];
  const [night, wide] = [time === 'night', layout === 'wide'];
  const { words, glyphs } = pen();
  const random = dice(29);
  const load = part => picture(`gosaikunda/${part}`);
  const [land, sky, signs, tents, trekker, water, ...puffs] = await Promise.all([`${time}-${layout}-land`, `${time}-${layout}-sky`, `${time}-${layout}-boards`, `${time}-${layout}-tents`, `${time}-trekker`, 'water', `${time}-cloud-0`, `${time}-cloud-1`, `${time}-cloud-2`].map(load));
  const sizes = [[797, 556], [624, 282], [200, 140]];

  // One more star for each day with a contribution, brighter for a busier day.
  const most = Math.max(...days, 1);
  const stars = night ? days.filter(Boolean).map(count => {
    const bright = Math.sqrt(count / most);
    return `<circle ${random() < 0.4 ? `class="star" style="animation-delay:-${n(random() * 7)}s" ` : ''}cx="${n(random() * W)}" cy="${n(random() * (sy + 120))}" r="${n(0.8 + 1.7 * bright)}" opacity="${n(0.5 + 0.5 * bright)}"/>`;
  }).join('') : '';

  const title = name.map(([text, y], i) => {
    const size = (W - side * 2) / width(text, 1, 'bold', 0) * (wide || i ? 1 : 0.6);
    return `<g class="name" style="animation-delay:${n(0.5 + i * 0.16)}s">${words(text, { x: W / 2, y, size, font: 'bold', tight: 0, middle: true, fill: 'url(#letters)' })}</g>`;
  }).join('');

  const drift = ([i, x, y, scale, way, seconds], opacity) => `<g class="drift" style="animation-duration:${seconds}s;--far:${way}px"><use href="#puff${i}" transform="translate(${x} ${y}) scale(${scale})" opacity="${opacity}"/></g>`;
  const [lx, ly] = [0, 1].map(k => lake.map(p => p[k])).map(list => [Math.max(0, Math.min(...list)), Math.max(...list)]);
  const right = Math.min(W, lx[1]);
  const waves = [[0, 0.9, 30, 40], [1, 1.3, -40, 34]].map(([i, scale, way, seconds]) => `<g class="drift" style="animation-duration:${seconds}s;--far:${way}px">${[0, 1].map(row => Array.from({ length: Math.ceil((right - lx[0] + 160) / 560 / scale) }, (_, k) => `<use href="#water" transform="translate(${n(lx[0] - 80 + k * 560 * scale)} ${n(ly[0] - 6 + row * 330)}) scale(${scale} ${row ? -1.28 : 1.28}) translate(0 ${row ? -260 : 0})"/>`).join('')).join('')}</g>`).join('');
  const glitter = Array.from({ length: wide ? 90 : 60 }, () => {
    const t = random();
    return `<ellipse class="glint" style="animation-delay:-${n(random() * 5)}s;animation-duration:${n(2.4 + random() * 3)}s" cx="${n(lx[0] + (right - lx[0]) * (0.08 + 0.84 * random()))}" cy="${n(ly[0] + (ly[1] - ly[0]) * t)}" rx="${n(1.4 + 2.4 * t)}" ry="${n(0.6 + 0.8 * t)}"/>`;
  }).join('');

  const texts = jobs.map(([where, what, when], i) => {
    const [x, y] = cards[i];
    const [tx, base, size] = camps[i];
    const ty = base - size * 0.2;
    const long = Math.max(width(where, big, 'title', -18), width(what, small), width(when, small)) + 52;
    const high = big + small * 2 + 58;
    if (x + long > W - 12) throw new Error(`The card of ${where} is ${Math.ceil(x + long - W + 12)} too wide`);
    const [px, py] = [tx < x ? x : x + long, Math.min(Math.max(ty, y + 30), y + high - 30)];
    const reach = size * 0.62 * Math.sign(px - tx);
    return `<g class="card" style="animation-delay:${n(1.1 + i * 0.16)}s"><path d="M${n(px)} ${n(py)}L${n(tx + reach)} ${n(ty)}" stroke="#fff" stroke-opacity=".8" stroke-width="2.4"/><circle cx="${n(tx + reach)}" cy="${n(ty)}" r="4.5" fill="#fff"/>
<rect x="${x}" y="${y}" width="${n(long)}" height="${high}" rx="20" fill="#0a101d" fill-opacity="${night ? 0.72 : 0.7}" stroke="#fff" stroke-opacity=".24" stroke-width="1.6"/>
${words(where, { x: x + 26, y: y + 18 + big * 0.86, size: big, font: 'title' })}${words(what, { x: x + 26, y: y + 29 + big + small * 0.8, size: small, fill: '#dbe3f1' })}${words(when, { x: x + 26, y: y + 38 + big + small * 1.8, size: small, fill: '#ffb57f' })}</g>`;
  }).join('\n');

  // Prayer flags, tied to the posts of the billboards and to the summit.
  const post = (i, end) => { const [x, y, w, turn] = boards[i]; return [x + end * 0.4 * w * Math.cos(turn), y - 1.09 * w]; };
  const flags = ([x1, y1], [x2, y2], sag, size) => {
    const at = t => [(1 - t) ** 2 * x1 + t * (1 - t) * (x1 + x2) + t * t * x2, (1 - t) ** 2 * y1 + 2 * t * (1 - t) * ((y1 + y2) / 2 + sag) + t * t * y2];
    const count = Math.max(3, Math.round(Math.hypot(x2 - x1, y2 - y1) / size / 1.12));
    return `<path d="M${n(x1)} ${n(y1)}Q${n((x1 + x2) / 2)} ${n((y1 + y2) / 2 + sag)} ${n(x2)} ${n(y2)}" fill="none" stroke="${night ? '#aab4c8' : '#e9e2d2'}" stroke-opacity=".8" stroke-width="1.4"/>${Array.from({ length: count }, (_, i) => {
      const [x, y] = at((i + 0.5) / count);
      const [a, b] = [at(i / count), at((i + 1) / count)];
      return `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(Math.atan2(b[1] - a[1], b[0] - a[0]) * 57.3)}) scale(${n(size) / 20})"><g class="flag" style="animation-delay:-${n(i * 0.31)}s"><path d="M-9 0H9L8 22Q2 18-3 21T-10 20Z" fill="${(night ? ['#24457f', '#9aa6bd', '#7c2a34', '#28604a', '#94752f'] : ['#2f62b5', '#eceae4', '#bf3a3a', '#3b8a5c', '#d9ab3a'])[i % 5]}"/><path d="M-9 0H9L8 22Q2 18-3 21T-10 20Z" fill="url(#fold)"/></g></g>`;
    }).join('')}`;
  };
  const strings = wide
    ? flags(post(0, 1), post(2, -1), 46, 17) + flags(post(1, 1), [W + 30, post(1, 1)[1] - 70], 50, 17) + flags(post(2, 1), post(5, -1), 40, 18)
    : flags(post(0, 1), post(1, -1), 26, 17) + flags(post(1, 1), post(2, -1), 26, 17);

  const path = curve(trail);
  const tall = wide ? 118 : 126;
  const walker = `<g class="walk"><g class="near">${night ? '<circle cy="-70" r="70" fill="url(#lamp)"/>' : ''}<svg x="${-tall * 0.3}" y="${-tall * 0.94}" width="${tall * 0.6}" height="${tall}" viewBox="0 0 120 200"><image class="steps" href="${trekker}" width="480" height="200"/></svg></g></g>`;
  const birds = night ? '' : `<g class="fly" fill="#141a24">${[[0, 0, 1], [-52, 20, 0.8], [-34, -26, 0.7], [-112, 4, 0.75]].map(([x, y, s], i) => `<g transform="translate(${x} ${y}) scale(${s})"><path class="wing" style="animation-delay:-${n(i * 0.37)}s" d="M-15-5Q-6-8 0 0Q6-8 15-5Q6-4 0 3Q-6-4-15-5Z"/></g>`).join('')}</g>`;
  const glows = night ? camps.map(([x, y, size], i) => `<ellipse class="flicker" style="animation-delay:-${n(i * 0.9)}s" cx="${x}" cy="${y - size * 0.15}" rx="${n(size * 1.7)}" ry="${n(size * 1.1)}" fill="url(#warm)"/>`).join('') : '';
  const k = wide ? 1 : 0.7;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="t">
<title id="t">Sahil Khadka, software engineer in Kathmandu, Nepal</title>
<style>
.name{animation:name 2.4s cubic-bezier(.16,.9,.2,1) backwards}@keyframes name{from{transform:translateY(${wide ? 330 : 420}px)}}
.part-l{animation:l 3.6s cubic-bezier(.4,0,.2,1) both}.part-r{animation:r 3.6s cubic-bezier(.4,0,.2,1) both}@keyframes l{70%{opacity:1}to{transform:translateX(-${W * 0.8}px);opacity:0}}@keyframes r{70%{opacity:1}to{transform:translateX(${W * 0.8}px);opacity:0}}
.card{animation:card .9s cubic-bezier(.2,.9,.2,1) backwards}@keyframes card{from{opacity:0;transform:translateY(34px)}}
.drift{animation:drift 60s ease-in-out infinite alternate}@keyframes drift{to{transform:translateX(var(--far))}}
.star{animation:star 7s ease-in-out infinite}@keyframes star{50%{opacity:.12}}
.glint{fill:${night ? '#cfe0ff' : '#fff'};animation:glint 3s ease-in-out infinite}@keyframes glint{0%,60%,100%{opacity:0}80%{opacity:${night ? 0.5 : 0.9}}}
.flicker{animation:flicker 3.1s ease-in-out infinite alternate}@keyframes flicker{0%{opacity:.6}40%{opacity:.95}60%{opacity:.7}100%{opacity:1}}
.comet{animation:comet 17s 5s ease-in infinite both}@keyframes comet{0%{transform:none;opacity:0}1%{opacity:.9}5%,100%{transform:translate(-460px,190px);opacity:0}}
.plume{transform-origin:${sx}px ${sy}px;animation:plume 9s ease-in-out infinite alternate}@keyframes plume{from{transform:scale(.8);opacity:.35}to{transform:scale(1.15) translateX(14px);opacity:.75}}
.flag{animation:flag 1.9s ease-in-out infinite alternate}@keyframes flag{from{transform:skewX(-12deg) scaleY(.94)}to{transform:skewX(15deg)}}
.walk{offset-path:path('${path}');offset-rotate:0deg;animation:walk 90s linear infinite}@keyframes walk{0%{offset-distance:0%;opacity:0}1%,98%{opacity:1}100%{offset-distance:100%;opacity:0}}
.near{animation:near 90s linear infinite}@keyframes near{0%{transform:scale(1)}35%{transform:scale(.78)}55%{transform:scale(.52)}100%{transform:scale(.3)}}
.steps{animation:steps 1.1s steps(4) infinite}@keyframes steps{to{transform:translateX(-480px)}}
.fly{animation:fly 60s linear infinite}@keyframes fly{from{transform:translate(-60px,${landY + 560}px)}to{transform:translate(${W + 260}px,${landY + 300}px)}}.wing{animation:wing .8s ease-in-out infinite alternate}@keyframes wing{to{transform:scaleY(-.5)}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}.comet,.walk,.fly,.glint,.part-l,.part-r{display:none}}
</style>
<defs><clipPath id="page"><rect width="${W}" height="${H}" rx="36"/></clipPath><clipPath id="lake"><path d="M${lake.map(p => p.join(' ')).join('L')}Z"/></clipPath>
${gradient('letters', night ? [[0, '#ffffff'], [1, '#b9c8ee']] : [[0, '#ffffff'], [1, '#eef5ff']])}${gradient('tail', [[0, '#fff', 0.9], [1, '#fff', 0]], '')}${gradient('fold', [[0, '#000', 0.05], [0.35, '#fff', 0.18], [0.6, '#000', 0.22], [1, '#fff', 0.1]], '')}
<radialGradient id="warm"><stop stop-color="#ffb35c" stop-opacity=".42"/><stop offset="1" stop-color="#ff8a2e" stop-opacity="0"/></radialGradient><radialGradient id="lamp"><stop stop-color="#fff1cf" stop-opacity=".55"/><stop offset="1" stop-color="#ffd890" stop-opacity="0"/></radialGradient>
<image id="water" href="${water}" width="560" height="260" preserveAspectRatio="none"/>${puffs.map((puff, i) => `<image id="puff${i}" href="${puff}" width="${sizes[i][0]}" height="${sizes[i][1]}"/>`).join('')}</defs>
<g clip-path="url(#page)"><image href="${sky}" width="${W}" height="${skyH}"/><g fill="#fff">${stars}</g>
${night ? `<path class="comet" d="M${n(W * 0.86)} 46l130-54" stroke="url(#tail)" stroke-width="2.4" stroke-linecap="round"/>` : ''}
${clouds.filter(c => !c[6]).map(c => drift(c, night ? 1 : 0.86)).join('')}
${title}
${clouds.filter(c => c[6]).map(c => drift(c, night ? 0.75 : 0.85)).join('')}
<g class="plume"><use href="#puff2" transform="translate(${n(sx - 26)} ${n(sy - 58)}) scale(.8 .55)"/></g>
<image href="${land}" y="${landY}" width="${W}" height="${H - landY}"/>
<g clip-path="url(#lake)"><g opacity="${night ? 0.12 : 0.17}">${waves}</g>${glitter}</g>
<path d="${path}" fill="none" stroke="#fff" stroke-opacity="${night ? 0.6 : 0.8}" stroke-width="4" stroke-linecap="round" stroke-dasharray=".1 13"/>
<image href="${tents}" y="${tentsTop}" width="${W}" height="${tentsH}"/>${glows}${walker}
<image href="${signs}" y="${boardsTop}" width="${W}" height="${H - boardsTop}"/>${strings}
${mist.map(m => drift(m, m[6] * (night ? 0.8 : 1))).join('')}${birds}
${texts}
${words('Software engineer in Kathmandu, Nepal', { x: W / 2, y: wide ? 92 : 74, size: wide ? line : 41, font: 'title', tight: -12, middle: true, room: W - 40 })}
<g class="part-l">${drift([0, n(-W * 0.1), 120, 1.7 * k, 0, 60], 1)}${drift([1, n(-W * 0.06), 560, 2 * k, 0, 60], 1)}</g><g class="part-r">${drift([1, n(W * 0.42), 90, 1.8 * k, 0, 60], 1)}${drift([0, n(W * 0.4), 330, 1.6 * k, 0, 60], 1)}</g>
</g>${glyphs()}
</svg>
`;
};
