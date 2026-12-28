// Draws the banner on top of the readme: a Himalayan range with one peak for every week of the last
// year, as high as the week was busy. Runs every day in .github/workflows/main.yml, without packages.
//
//   GITHUB_TOKEN=... node scripts/range.js sahilxkhadka dist

import { mkdir, readFile, writeFile } from 'node:fs/promises';

const [user, folder] = process.argv.slice(2);
const letters = JSON.parse(await readFile(new URL('letters.json', import.meta.url), 'utf8'));
const [W, H] = [1692, 760];

const year = async () => {
  const query = `query($user: String!) { user(login: $user) { contributionsCollection { contributionCalendar {
    totalContributions weeks { contributionDays { contributionCount } } } } } }`;
  const response = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { Authorization: `Bearer ${process.env.GITHUB_TOKEN}`, 'User-Agent': user },
    body: JSON.stringify({ query, variables: { user } }),
  });
  const { data, errors } = await response.json();
  if (!data?.user) throw new Error(`GitHub gave no contributions: ${JSON.stringify(errors)}`);
  const { totalContributions: total, weeks } = data.user.contributionsCollection.contributionCalendar;
  return { total, weeks: weeks.map(week => week.contributionDays.reduce((sum, day) => sum + day.contributionCount, 0)) };
};

// Words as outlines, so that they look the same everywhere: a picture in a readme can't load fonts.
const words = (text, { x, y, size, font = 'text', tight = 0, fill }) => {
  const scale = size / 1000;
  let [at, shapes] = [0, ''];
  for (const letter of text) {
    const [width, path] = letters[font][letter];
    if (path) shapes += `<path transform="translate(${Math.round(at)})" d="${path}"/>`;
    at += width + tight;
  }
  return `<g transform="translate(${x} ${y}) scale(${scale})" fill="${fill}">${shapes}</g>`;
};

// The same picture every day, apart from the peaks.
const dice = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const at = points => points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L');
const shape = (points, fill) => `<path d="M${at(points)}Z" fill="${fill}"/>`;

// Mountains out of flat faces: the sun side, the shade side, and snow on the high ones.
const mountains = (tops, { base, sun, shade, snow, snowShade, line }) => {
  const low = (a, b) => (a && b ? [(a[0] + b[0]) / 2, Math.max(a[1], b[1]) + (base - Math.max(a[1], b[1])) * 0.3] : null);
  let [faces, caps] = ['', ''];
  tops.forEach((top, i) => {
    const left = low(tops[i - 1], top) ?? [top[0] - 40, base];
    const right = low(top, tops[i + 1]) ?? [top[0] + 40, base];
    const foot = [top[0] + (right[0] - top[0]) * 0.25, base];
    faces += shape([left, top, foot, [left[0], base]], sun) + shape([top, right, [right[0], base], foot], shade);
    if (top[1] > line) return;
    const deep = Math.min(0.62, 0.22 + (line - top[1]) / 420);
    const on = (end, t) => [top[0] + (end[0] - top[0]) * t, top[1] + (end[1] - top[1]) * t];
    const [l, m, r] = [on(left, deep), on(foot, deep * 0.62), on(right, deep * 0.86)];
    const between = (a, b, dy) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + dy];
    caps += shape([top, l, between(l, m, -9), m], snow) + shape([top, m, between(m, r, 10), r], snowShade);
  });
  return faces + caps;
};

// The year's own mountains: one for each week, all about as steep, the high ones behind the low ones.
const weekly = (tops, { base, sun, shade, snow, snowShade, line }) => tops.toSorted((a, b) => a[1] - b[1]).map(([x, y], i) => {
  const high = base - y;
  const [left, right, foot] = [x - 22 - high * 0.62, x + 22 + high * 0.56, x + high * 0.13];
  const lean = 0.94 + ((i * 7) % 5) * 0.03;
  let picture = shape([[left, base], [x - (x - left) * 0.42 * lean, y + high * 0.5], [x, y], [foot, base]], sun) + shape([[x, y], [x + (right - x) * 0.5 * lean, y + high * 0.42], [right, base], [foot, base]], shade);
  if (y < line) {
    const deep = Math.min(0.44, 0.16 + (line - y) / 700);
    const down = (dx, t) => [x + dx * high * t, y + high * t];
    picture += shape([[x, y], down(-0.4, deep * 0.98), down(-0.2, deep * 0.72), down(-0.1, deep * 1.02), down(0.13, deep * 0.66)], snow)
      + shape([[x, y], down(0.13, deep * 0.66), down(0.24, deep * 0.94), down(0.34, deep * 0.66), down(0.58, deep * 0.84)], snowShade);
  }
  return picture;
}).join('');

const range = (seed, count, high, wild) => {
  const random = dice(seed);
  return Array.from({ length: count + 1 }, (_, i) => [((i + random() * 0.5 - 0.25) * W) / (count - 1) - 40, high + random() * wild]);
};

// Paper-thin prayer flags on a rope: blue, white, red, green and yellow, always in that order.
const prayerFlags = ([x1, y1], [x2, y2], sag, count) => {
  const on = t => [x1 + (x2 - x1) * t, y1 + (y2 - y1) * t + sag * 4 * t * (1 - t)];
  const colors = ['#3f7fe0', '#f7f7f2', '#e2464b', '#38a169', '#f4c534'];
  let flags = '';
  for (let i = 0; i < count; i++) {
    const [a, b] = [on((i + 0.62) / (count + 0.5)), on((i + 1.28) / (count + 0.5))];
    const drop = 24;
    flags += `<path class="flag" style="animation-delay:-${(i * 0.37).toFixed(2)}s;transform-origin:${a[0].toFixed()}px ${a[1].toFixed()}px" d="M${at([a, b, [b[0] - 1, b[1] + drop], [a[0] - 1, a[1] + drop]])}Z" fill="${colors[i % 5]}"/>`;
  }
  return `<path d="M${x1} ${y1}Q${(x1 + x2) / 2} ${(y1 + y2) / 2 + sag * 2} ${x2} ${y2}" fill="none" stroke="#e9e4da" stroke-width="2"/>${flags}`;
};

const nepal = ([x, y]) => `<g transform="translate(${x.toFixed(1)} ${(y - 74).toFixed(1)})">
  <path d="M0-4V80" stroke="#f3efe6" stroke-width="4" stroke-linecap="round"/>
  <g class="wave"><path d="M3 0 45 25H19L45 54H3Z" fill="#dc143c" stroke="#1f3f94" stroke-width="4" stroke-linejoin="round"/>
  <path d="M10 15a6 6 0 0 0 12 0 6.500 6.500 0 0 1-12 0" fill="#fff"/><circle cx="16" cy="40" r="5" fill="#fff"/></g></g>`;

const themes = {
  dark: {
    sky: ['#0a0f2c', '#23285f', '#6a4a86', '#e58a6b'], ink: '#fbf7ef', soft: '#cfd3f3',
    far: { sun: '#5b5796', shade: '#46457f', snow: '#c9c3e6', snowShade: '#9c98cb' },
    mid: { sun: '#3a3d78', shade: '#2c2f65', snow: '#e6e3f6', snowShade: '#aeb0dc' },
    near: { sun: '#232858', shade: '#171b42', snow: '#ffffff', snowShade: '#b9c2ec' },
    ground: '#0e1230', caption: '#c3c9f2',
  },
  light: {
    sky: ['#8cc8f5', '#bfe1fa', '#ffe9d2', '#ffd0a8'], ink: '#14204a', soft: '#2d3b6d',
    far: { sun: '#b9cbea', shade: '#a2b7df', snow: '#ffffff', snowShade: '#dce7f8' },
    mid: { sun: '#88a3d4', shade: '#6f8bc2', snow: '#ffffff', snowShade: '#d3e0f5' },
    near: { sun: '#3f6b72', shade: '#2d535d', snow: '#ffffff', snowShade: '#c9dbee' },
    ground: '#1e3f49', caption: '#e2f0ee',
  },
};

const draw = (name, { total, weeks }) => {
  const color = themes[name];
  const random = dice(11);
  const ground = H - 92;
  const most = Math.max(...weeks, 1);
  // Quiet weeks are hills, busy ones the high Himalaya. The root keeps the hills visible.
  const tops = weeks.map((count, i) => [24 + (i * (W - 150)) / (weeks.length - 1), ground - 24 - 350 * (count / most) ** 0.75]);
  const summit = tops[weeks.indexOf(most)] ?? tops.at(-1);
  const camp = tops.reduce((best, top) => (Math.abs(top[0] - summit[0]) > 170 && Math.abs(top[0] - summit[0]) < 330 && (!best || top[1] < best[1]) ? top : best), null);

  const stars = Array.from({ length: 90 }, () => {
    const [x, y, r] = [random() * W, random() * 330, 0.9 + random() ** 3 * 2.4];
    if (x > 60 && x < 1040 && y > 70 && y < 310) return '';
    return `<circle class="star" style="animation-delay:-${(random() * 6).toFixed(1)}s" cx="${x.toFixed()}" cy="${y.toFixed()}" r="${r.toFixed(1)}"/>`;
  }).join('');
  const snow = Array.from({ length: 46 }, () => {
    const [x, r, time] = [random() * W, 1.6 + random() ** 2 * 3.4, 12 + random() * 14];
    return `<circle class="snow" style="animation-duration:${time.toFixed(1)}s;animation-delay:-${(random() * time).toFixed(1)}s" cx="${x.toFixed()}" cy="-12" r="${r.toFixed(1)}"/>`;
  }).join('');
  const cloud = (x, y, scale, time) => `<g class="cloud" style="animation-duration:${time}s"><path transform="translate(${x} ${y}) scale(${scale})" d="M20 60a26 26 0 0 1 8-50 44 44 0 0 1 82-8 34 34 0 0 1 52 22 19 19 0 0 1 2 36Z" fill="#fff" opacity=".82"/></g>`;

  const sky = name === 'dark'
    ? `<g fill="#fff">${stars}</g><circle cx="1250" cy="150" r="120" fill="#fff" opacity=".05"/><circle cx="1250" cy="150" r="58" fill="#fdf3d8"/><g fill="#e9dcb8"><circle cx="1230" cy="136" r="12"/><circle cx="1268" cy="168" r="16"/><circle cx="1266" cy="122" r="7"/></g>`
    : `<circle cx="1250" cy="160" r="150" fill="#fff6d6" opacity=".5"/><circle cx="1250" cy="160" r="70" fill="#ffd45e"/>${cloud(1130, 190, 1.1, 90)}${cloud(1400, 90, 0.8, 70)}`;

  const caption = `This range is my last year on GitHub: ${total.toLocaleString('en-US')} contributions, one peak for every week.`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="t">
<title id="t">Sahil Khadka, software engineer in Kathmandu. ${caption}</title>
<style>
.star{animation:twinkle 6s ease-in-out infinite}.snow{fill:#fff;opacity:.8;animation:fall linear infinite}
.cloud{animation:drift ease-in-out infinite alternate}.flag{animation:sway 2.6s ease-in-out infinite alternate}
.wave{transform-origin:2px 26px;animation:wave 1.8s ease-in-out infinite alternate}
@keyframes twinkle{50%{opacity:.25}}@keyframes fall{to{transform:translate(-70px,${H + 30}px)}}
@keyframes drift{to{transform:translateX(90px)}}@keyframes sway{from{transform:skewX(-7deg)}to{transform:skewX(9deg) scaleY(.94)}}
@keyframes wave{from{transform:skewY(-4deg)}to{transform:skewY(5deg) scaleX(.93)}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}.snow{display:none}}
</style>
<defs><linearGradient id="sky" x2="0" y2="1">${color.sky.map((stop, i) => `<stop offset="${[0, 0.36, 0.62, 0.86][i]}" stop-color="${stop}"/>`).join('')}</linearGradient>
<clipPath id="edge"><rect width="${W}" height="${H}" rx="36"/></clipPath></defs>
<g clip-path="url(#edge)"><rect width="${W}" height="${H}" fill="url(#sky)"/>
${sky}
${mountains(range(29, 9, 330, 120), { base: ground, line: 440, ...color.far })}
${mountains(range(83, 13, 430, 110), { base: ground, line: 520, ...color.mid })}
${camp ? prayerFlags([summit[0], summit[1] - 40], camp, 46, 14) : ''}
${weekly(tops, { base: ground, line: ground - 150, ...color.near })}
${nepal(summit)}
<rect y="${ground - 1}" width="${W}" height="${H - ground + 1}" fill="${color.ground}"/>
${name === 'dark' ? snow : ''}
${words('Sahil Khadka', { x: 78, y: 214, size: 172, font: 'title', tight: -22, fill: color.ink })}
${words('Software engineer in Kathmandu, Nepal', { x: 84, y: 288, size: 45, fill: color.soft })}
${words(caption, { x: 84, y: H - 36, size: 29, fill: color.caption })}
</g></svg>
`;
};

const contributions = await year();
await mkdir(folder, { recursive: true });
for (const name of Object.keys(themes)) await writeFile(`${folder}/range-${name}.svg`, draw(name, contributions));
console.log(`Drew ${contributions.weeks.length} weeks, ${contributions.total} contributions`);
