// Draws every picture of the readme. .github/workflows/main.yml runs it twice a day, so that the stars follow the
// contributions, and puts the result on the branch "output". Nothing to install.
//
//   GITHUB_TOKEN=... node scripts/draw.js sahilxkhadka dist

import { mkdir, writeFile } from 'node:fs/promises';
import { hero } from './hero.js';
import { tiles } from './tiles.js';
import { work } from './work.js';

const [user, folder] = process.argv.slice(2);

const query = `query($user: String!) { user(login: $user) { contributionsCollection { contributionCalendar {
  weeks { contributionDays { contributionCount } } } } } }`;
const response = await fetch('https://api.github.com/graphql', {
  method: 'POST',
  headers: { Authorization: `Bearer ${process.env.GITHUB_TOKEN}`, 'User-Agent': user },
  body: JSON.stringify({ query, variables: { user } }),
});
const { data, errors } = await response.json();
if (!data?.user) throw new Error(`GitHub gave no contributions: ${JSON.stringify(errors)}`);
const days = data.user.contributionsCollection.contributionCalendar.weeks.flatMap(week => week.contributionDays.map(day => day.contributionCount));

await mkdir(folder, { recursive: true });
const save = (name, svg) => writeFile(`${folder}/${name}.svg`, svg);
for (const time of ['night', 'day']) for (const layout of ['wide', 'phone']) await save(`hero-${layout === 'wide' ? layout : 'narrow'}-${time}`, await hero(days, time, layout));
const [dark, light] = [tiles('dark'), tiles('light')];
for (const name of ['valley', 'snow', 'crowd', 'home', 'pets']) await save(name, dark[name]);
for (const name of ['tools', 'terminal']) await Promise.all([save(`${name}-dark`, dark[name]), save(`${name}-light`, light[name])]);
for (const [name, svg] of Object.entries({ ...work('dark'), ...work('light') })) await save(name, svg);
console.log(`Drew the lake under ${days.filter(Boolean).length} stars, the grid and the work`);
