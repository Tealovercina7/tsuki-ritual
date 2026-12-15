// Weekly moon-ritual draft for NEXT week (Mon–Sun). Run by GitHub Actions every Thursday;
// the result becomes a pull request you review before it goes live.
//   npm run draft:weekly            (uses ANTHROPIC_API_KEY)
//   npm run draft:weekly -- --mock  (no API call — test the pipeline)
import { dailyEntry, quartersBetween } from '../src/astro.mjs';
import { askJson, writeDraft, MOCK } from './claude.mjs';

const pad = (n) => String(n).padStart(2, '0');
const ymd = (d) => `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
const now = new Date();
const monday = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + ((8 - now.getUTCDay()) % 7 || 7)));
const days = [...Array(7)].map((_, i) => dailyEntry(ymd(new Date(monday.getTime() + i * 86400000))));
const quarters = quartersBetween(monday, new Date(monday.getTime() + 7 * 86400000));
const label = monday.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });

const facts = days
  .map((d) => `- ${d.date}: ${d.phaseName}, Moon in ${d.moonSignName} — theme "${d.theme}"; categories: ${d.categories.join(', ')}`)
  .join('\n');

let article;
if (MOCK) {
  article = {
    title: `Moon Rituals for the Week of ${label} (sample)`,
    slug: `moon-rituals-week-${ymd(monday)}`,
    description: 'A sample weekly draft generated without the API.',
    body: `## This week's moon\n\n${facts}\n\n{{category:${days[0].categories[0]}}}\n\n[TODO: a personal note from you]\n`,
  };
} else {
  article = await askJson(`Write this week's "Weekly Moon Ritual" post for the week starting Monday ${label}.
About 700–1,000 words. Structure:
1. A short, cozy intro about this week's moon.
2. One "##" section per key moon moment listed below (phase changes), each with 2–3 simple self-care ideas.
3. A short "Your week at a glance" list: one line per day.
4. Two or three category shortcodes placed where they fit naturally (choose from the categories in the data).
5. A gentle closing line. Mention once that this is for fun and self-reflection.

# Moon phases this week (UTC)
${quarters.map((q) => `- ${q.name} on ${q.date.slice(0, 10)}, Moon in ${q.moonSign}`).join('\n') || '- no major phase change this week'}

# Day-by-day data
${facts}

Slug should start with "moon-rituals-week-${ymd(monday)}".`);
}

writeDraft(article, { date: ymd(now), type: 'weekly', signs: [...new Set(days.map((d) => d.moonSign))] });
