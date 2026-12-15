// Writing-rule checker. Used by the build, the draft generators, and `npm run check`.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const WRITING_RULES = `# Writing rules (must follow)
- Natural, warm, simple English. Avoid jargon; explain any Japanese term in a few words.
- Never promise results. Do NOT write "will cure", "will remove wrinkles", "heals", "treats", "guaranteed", "clinically proven", "anti-aging results", "erase", "fix acne".
- Use modest wording: "may help", "many people like", "in my experience" (the last one ONLY for products marked tried: true).
- Astrology is for fun and self-reflection. Never say a zodiac sign determines skin type, health, or illness.
- Never claim to have used a product unless it is marked tried: true.
- Never invent product names, prices, or ingredients. If something is unknown, write a placeholder like [TODO: product name].
- This is not medical advice. For skin problems, suggest seeing a dermatologist.`;

// [pattern, why]
const NG = [
  [/\bwill (cure|heal|fix|remove|erase|eliminate|get rid of)\b/i, 'promises a result'],
  [/\b(cures?|heals?|treats?)\s+(acne|eczema|rosacea|wrinkles|dermatitis|skin conditions?)\b/i, 'medical claim'],
  [/\bremoves? wrinkles\b/i, 'promises a result'],
  [/\b(guaranteed|clinically proven|miracle|100% effective|permanent(ly)?)\b/i, 'overclaim'],
  [/\breverses? (aging|ageing)\b/i, 'overclaim'],
  [/\byour (sign|zodiac) (determines|decides|causes)\b/i, 'astrology presented as fact'],
  [/\b(aries|taurus|gemini|cancer|leo|virgo|libra|scorpio|sagittarius|capricorn|aquarius|pisces)(es)? (have|has|get) (dry|oily|sensitive|combination) skin\b/i, 'sign decides skin type'],
];

export function findIssues(text) {
  const issues = [];
  for (const line of text.split('\n')) {
    for (const [re, why] of NG) {
      const m = line.match(re);
      if (m) issues.push({ text: m[0], why, line: line.trim().slice(0, 120) });
    }
  }
  return issues;
}

export const hasTodo = (text) => /\[TODO[:\]]|TODO:/i.test(text);

// `npm run check` — scan posts/
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  let bad = 0;
  for (const f of fs.readdirSync('posts').filter((f) => f.endsWith('.md'))) {
    const text = fs.readFileSync(path.join('posts', f), 'utf8');
    const issues = findIssues(text);
    const draft = /^draft:\s*true/m.test(text);
    if (issues.length || (hasTodo(text) && !draft)) {
      bad++;
      console.log(`\n■ ${f}`);
      issues.forEach((i) => console.log(`  - "${i.text}" (${i.why}) → ${i.line}`));
      if (hasTodo(text) && !draft) console.log('  - still contains TODO placeholders but is not a draft');
    }
  }
  console.log(bad ? `\n${bad} file(s) need a look.` : 'All posts look OK ✓');
  process.exitCode = bad ? 1 : 0;
}
