// Monthly "J-beauty picks by sign" draft for NEXT month. Run by GitHub Actions on the 20th;
// becomes a pull request you review. Product cards come from data/products.mjs automatically.
//   npm run draft:monthly            (uses ANTHROPIC_API_KEY)
//   npm run draft:monthly -- --mock
import { SIGNS } from '../data/zodiac.mjs';
import { CATEGORIES } from '../data/categories.mjs';
import { quartersBetween } from '../src/astro.mjs';
import { askJson, writeDraft, MOCK } from './claude.mjs';

const now = new Date();
const first = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1));
const next = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 2, 1));
const monthName = first.toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' });
const ym = first.toISOString().slice(0, 7);
const sunSign = SIGNS[(first.getUTCMonth() + 9) % 12]; // sign the Sun is in at the start of the month
const moments = quartersBetween(first, next).filter((q) => /New|Full/.test(q.name));

// One category per sign, rotating each month so the page changes
const monthIdx = first.getUTCFullYear() * 12 + first.getUTCMonth();
const picks = SIGNS.map((s, i) => ({ sign: s, category: s.categories[(monthIdx + i) % s.categories.length] }));

let article;
if (MOCK) {
  article = {
    title: `J-Beauty Picks for Every Zodiac Sign — ${monthName} (sample)`,
    slug: `j-beauty-picks-by-sign-${ym}`,
    description: 'A sample monthly draft generated without the API.',
    body: picks.map((p) => `## ${p.sign.glyph} ${p.sign.name}\n\nFocus: ${CATEGORIES[p.category].name}.\n\n{{category:${p.category}}}`).join('\n\n'),
  };
} else {
  article = await askJson(`Write the monthly post "J-Beauty Picks for Every Zodiac Sign — ${monthName}".
About 900–1,300 words.
- Intro (3–4 sentences): the season, and the month's new and full moons listed below.
- Then one "## <glyph> <Sign>" section per sign, in the order given, each with 2–3 sentences on a self-care focus for this month that fits the sign's style, followed by its category shortcode on its own line.
- Close with one line inviting readers to take the quiz at /quiz/ and a reminder that this is for fun and self-reflection.

# New & full moons in ${monthName} (UTC)
${moments.map((q) => `- ${q.name} on ${q.date.slice(0, 10)} in ${q.moonSign}`).join('\n')}
The Sun is in ${sunSign.name} at the start of the month.

# Signs (use this order and exactly this category for each)
${picks.map((p) => `- ${p.sign.glyph} ${p.sign.name} — style: ${p.sign.tagline}; category: {{category:${p.category}}}`).join('\n')}

Slug: "j-beauty-picks-by-sign-${ym}".`);
}

writeDraft(article, { date: now.toISOString().slice(0, 10), type: 'monthly', signs: ['all'] });
