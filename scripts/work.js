// The products under "Selected work": one small card each, so that each can be a link. The wide card is for a computer
// and the short one, without the line of text, fits twice on the width of a phone.
// Icons: Lucide (ISC license), https://lucide.dev

import { n, pen } from './pen.js';

const colors = {
  dark: { edge: '#2b3442', ink: '#f0f3f6', soft: '#9aa4b2', card: '#131a24', tint: 0.16 },
  light: { edge: '#d8dee6', ink: '#1a2029', soft: '#5b6675', card: '#ffffff', tint: 0.1 },
};
// name: [title, what it is, color in the dark, color in the light, icon, how the icon moves now and then]
const products = {
  fitapp: ['FitApp', 'Coaching platform', '#5ea8ff', '#1f6fe0', '<path d="M17.596 12.768a2 2 0 1 0 2.829-2.829l-1.768-1.767a2 2 0 0 0 2.828-2.829l-2.828-2.828a2 2 0 0 0-2.829 2.828l-1.767-1.768a2 2 0 1 0-2.829 2.829zM2.5 21.5l1.4-1.4M20.1 3.9l1.4-1.4M5.343 21.485a2 2 0 1 0 2.829-2.828l1.767 1.768a2 2 0 1 0 2.829-2.829l-6.364-6.364a2 2 0 1 0-2.829 2.829l1.768 1.767a2 2 0 0 0-2.828 2.829zM9.6 14.4l4.8-4.8"/>', 'lift'],
  rentalbux: ['RentalBux', 'UK tax software', '#ff8389', '#d02c3b', '<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>', 'hop'],
  peeringo: ['Peeringo', 'Cloud phone system', '#56d38a', '#178a48', '<path d="M13 2a9 9 0 0 1 9 9M13 6a5 5 0 0 1 5 5M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384"/>', 'ring'],
  consultmarg: ['ConsultMarg', 'Education consultancies', '#4fd1b5', '#0c8068', '<path d="M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0zM22 10v6M6 12.5V16a6 3 0 0 0 12 0v-3.5"/>', 'hop'],
  ielts: ['IELTS Test Nepal', 'Mock tests online', '#5cc4e0', '#0d7a9c', '<path d="M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3"/>', 'ring'],
  zippyplan: ['ZippyPlan', 'Appointment scheduling', '#a99bff', '#5a45d6', '<path d="M8 2v3M16 2v3M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM3 9h18M9 15l2 2 4-4"/>', 'lift'],
};
const moves = {
  lift: '3%{transform:rotate(-16deg)}6%{transform:rotate(8deg)}9%,100%{transform:none}',
  hop: '3%{transform:translateY(-3px)}6%{transform:none}8%{transform:translateY(-1px)}10%,100%{transform:none}',
  ring: '1.5%,4.5%,7.5%{transform:rotate(-11deg)}3%,6%{transform:rotate(11deg)}9%,100%{transform:none}',
};

export const work = theme => {
  const color = colors[theme];
  return Object.fromEntries(Object.entries(products).flatMap(([name, [title, text, dark, light, icon, move]], i) => ['wide', 'phone'].map(layout => {
    const wide = layout === 'wide';
    const [w, h, box] = wide ? [279, 68, 40] : [165, 52, 28];
    const accent = theme === 'dark' ? dark : light;
    const { words, glyphs } = pen();
    const [x, y] = [wide ? 14 : 10, (h - box) / 2];
    const at = x + box + (wide ? 13 : 9);
    const room = w - at - 8;
    const label = wide
      ? words(title, { x: at, y: 31, size: 16.5, font: 'title', fill: color.ink, room }) + words(text, { x: at, y: 50, size: 13.5, fill: color.soft, room })
      : words(title, { x: at, y: 30.5, size: 13, font: 'title', fill: color.ink, room });
    const size = box * 0.55;
    return [`work-${name}-${layout}-${theme}`, `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
<style>.icon{transform-origin:12px 12px;animation:move 12s ${n(2 + i * 1.7)}s ease-in-out infinite}@keyframes move{0%{transform:none}${moves[move]}}@media (prefers-reduced-motion:reduce){.icon{animation:none}}</style>
<rect x=".75" y=".75" width="${w - 1.5}" height="${h - 1.5}" rx="${wide ? 14 : 12}" fill="${color.card}" stroke="${color.edge}" stroke-width="1.5"/>
<rect x="${x}" y="${y}" width="${box}" height="${box}" rx="${wide ? 11 : 9}" fill="${accent}" fill-opacity="${color.tint}"/>
<g transform="translate(${n(x + (box - size) / 2)} ${n(y + (box - size) / 2)}) scale(${size / 24})"><g class="icon" fill="none" stroke="${accent}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${icon}</g></g>
${label}${glyphs()}
</svg>
`];
  })));
};
