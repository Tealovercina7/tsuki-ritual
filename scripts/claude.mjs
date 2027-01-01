// Shared helper for the draft generators: one Claude call that returns JSON.
import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import Anthropic from '@anthropic-ai/sdk';
import { WRITING_RULES, findIssues } from './compliance.mjs';
import { CATEGORIES } from '../data/categories.mjs';
import { PRODUCTS } from '../data/products.mjs';
import site from '../site.config.mjs';

const MODEL = process.env.CLAUDE_MODEL || 'claude-opus-5-5';
export const MOCK = process.argv.includes('--mock') || !process.env.ANTHROPIC_API_KEY;
const client = MOCK ? null : new Anthropic();

export const ARTICLE_SCHEMA = {
  type: 'object',
  properties: {
    title: { type: 'string', description: 'SEO-friendly title, about 50–65 characters' },
    slug: { type: 'string', description: 'lowercase-words-with-hyphens' },
    description: { type: 'string', description: 'meta description, about 140–155 characters' },
    body: { type: 'string', description: 'Markdown body' },
  },
  required: ['title', 'slug', 'description', 'body'],
  additionalProperties: false,
};

export const SYSTEM = `You write for "${site.title}", an English blog about simple Japanese skincare (J-beauty) and gentle, playful astrology.
The site is run by a 40-year-old woman living in Japan. Readers are women aged 25–45 in English-speaking countries who prefer simple, sustainable habits over 10-step routines.
Tone: warm, calm, friendly, a little poetic about the moon — never hype. Short paragraphs, easy words.

${WRITING_RULES}

# Format
- Markdown. Use "## " headings (never "# ").
- Do not add an affiliate disclosure (the site adds it automatically).
- To show product suggestions, put a category shortcode alone on its own line, e.g. {{category:sunscreen}}. Only use these category ids:
${Object.entries(CATEGORIES).map(([id, c]) => `  - ${id} (${c.name})`).join('\n')}
- Do not write any product names, brand names, prices or ingredients — the category shortcode shows products automatically.
- Do not write in first person about having used something. You may leave ONE placeholder line like "[TODO: a personal note from you about …]" where a personal touch would help; the owner fills it in before publishing.
- Optionally one soft note box:
:::note
text
:::`;

// Product-review articles (weekly automation). First person is allowed ONLY from her own impressions.
export const REVIEW_SYSTEM = `You write for "${site.title}", an English blog about simple Japanese skincare and makeup (J-beauty) with a little playful astrology.
The site is written in the first person by Tsuki, a 40-year-old woman living in Japan. Readers are women aged 25–45 in English-speaking countries.
Tone: warm, calm, honest, short paragraphs, easy words. Never hype.

${WRITING_RULES}

# Honesty rules for reviews (most important)
- You will get each product with "her impression". That is the ONLY source for first-person experience.
- You may rephrase her impression naturally, but never add new experiences, results, feelings, durations, prices or places of purchase that are not in it.
- Never write that she uses/loves/repurchases something unless her impression says so.
- No ingredients, no claims about formulas, no "dermatologist", no efficacy claims. General, widely known how-to tips (e.g. "use a sheet mask after cleansing") are fine.
- Never say a product is on sale, discounted, cheapest, in stock, or available at a particular shop. Never mention Tokyo Found or any shop by name. Never mention other blogs or social accounts.
- Use brand names exactly as given (same capitals and spelling).

# Format
- Markdown. Use "## " headings (never "# "). About 600–900 words.
- Put each product card shortcode alone on its own line, e.g. {{product:orbis-1}}, once per product, near the part that talks about it.
- Do not add an affiliate disclosure (the site adds it).
- End with a short, optional "Which zodiac signs might enjoy this?" section that is clearly just for fun.`;

export const REVIEW_SCHEMA = {
  type: 'object',
  properties: {
    title: { type: 'string', description: 'SEO-friendly title, 50–65 characters' },
    slug: { type: 'string', description: 'lowercase-words-with-hyphens' },
    description: { type: 'string', description: 'meta description, 140–155 characters' },
    body: { type: 'string', description: 'Markdown body' },
    pins: {
      type: 'array',
      description: 'Exactly 3 Pinterest pin ideas for this post',
      items: {
        type: 'object',
        properties: {
          eyebrow: { type: 'string', description: 'tiny label, 2–4 words' },
          headline: { type: 'string', description: 'big text, max 7 words; wrap ONE key phrase in *asterisks* for italics' },
          sub: { type: 'string', description: 'one short line' },
          items: { type: 'array', items: { type: 'object', properties: { t: { type: 'string' }, s: { type: 'string' } }, required: ['t', 's'], additionalProperties: false }, description: '0–4 short list rows' },
          tag: { type: 'string', description: 'button text, e.g. "Read my notes →"' },
          title: { type: 'string', description: 'Pinterest title, max 100 characters' },
          description: { type: 'string', description: 'Pinterest description, 200–400 characters, ends with 4–5 hashtags' },
        },
        required: ['eyebrow', 'headline', 'sub', 'items', 'tag', 'title', 'description'],
        additionalProperties: false,
      },
    },
  },
  required: ['title', 'slug', 'description', 'body', 'pins'],
  additionalProperties: false,
};

// Second pass: list any first-person claim that her impressions do not support.
export const VERIFY_SCHEMA = {
  type: 'object',
  properties: {
    unsupported: { type: 'array', items: { type: 'object', properties: { sentence: { type: 'string' }, reason: { type: 'string' } }, required: ['sentence', 'reason'], additionalProperties: false } },
  },
  required: ['unsupported'],
  additionalProperties: false,
};

export async function askJson(user, schema = ARTICLE_SCHEMA, { system = SYSTEM } = {}) {
  const res = await client.beta.messages.create({
    model: MODEL,
    max_tokens: 16000,
    betas: ['server-side-fallback-2026-07-01'],
    fallbacks: 'default',
    output_config: { effort: 'medium', format: { type: 'json_schema', schema } },
    system,
    messages: [{ role: 'user', content: user }],
  });
  if (res.stop_reason === 'refusal') throw new Error('Claude declined to write this draft');
  if (res.stop_reason === 'max_tokens') throw new Error('The draft was cut off (max_tokens)');
  const text = res.content.filter((b) => b.type === 'text').map((b) => b.text).join('');
  return JSON.parse(text);
}

// Write posts/<date>-<slug>.md, and the PR body for GitHub Actions.
export function writeDraft(article, front) {
  const slug = (article.slug || 'post').toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 70);
  const file = path.join('posts', `${front.date}-${slug}.md`);
  // Unknown category ids would show nothing — drop them
  const body = article.body.replace(/^\{\{category:([\w-]+)\}\}\s*$/gm, (m, id) => (CATEGORIES[id] ? m : ''));
  fs.writeFileSync(file, matter.stringify(`\n${body.trim()}\n`, { title: article.title, slug, description: article.description, ...front }));
  const issues = findIssues(`${article.title}\n${article.description}\n${body}`);
  const todos = (body.match(/\[TODO[^\]]*\]/g) || []).length;
  const pr = `## New draft: ${article.title}

**Before you merge, please check:**
- [ ] Read it once on the preview — does it sound like you?
- [ ] Fill in or delete every \`[TODO]\` (${todos} found)
- [ ] No promises of results, no claims you used something you haven't
${issues.length ? `\n⚠ **The checker flagged:**\n${issues.map((i) => `- "${i.text}" (${i.why})`).join('\n')}\n` : '\n✓ The automatic wording check found nothing.\n'}
Merging this pull request publishes the post. Closing it throws the draft away.
`;
  fs.writeFileSync('.pr-body.md', pr);
  if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `slug=${slug}\ntitle=${article.title.replace(/\n/g, ' ')}\n`);
  console.log(`Wrote ${file}${issues.length ? ` — ${issues.length} wording issue(s) flagged` : ''}`);
  return file;
}

export const triedProducts = () => PRODUCTS.filter((p) => p.tried).map((p) => `${p.brand} (${p.category})`);
