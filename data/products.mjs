import IMPRESSIONS from './impressions.json' with { type: 'json' };
import LINKS from './links.json' with { type: 'json' };
// ★ All affiliate links live in this ONE file. Edit here → every page updates on the next build.
//
// Rules (please keep):
//   - Never invent product names, prices or ingredients. Leave a TODO until you have checked them.
//   - tried: true  → only for products you have really used ("Tried it" badge).
//     tried: false → shown as "Not tried yet" so readers know.
//   - sample: true → only tried as a free sample / tester ("Tried it (free sample)" badge).
//   - Awin shops (YesStyle, Stylevana): links live in data/links.json — add them with scripts/add-link.mjs, one button per shop.
//   - url: ''      → the button shows "Link coming soon" (nothing breaks).
//   - image: your own photo (public/img/), or the image the affiliate program's own link tool supplies,
//            used exactly as the program provides it and only if its terms allow images (Kokoro Japan: text links only).
//            Never download/copy images from brand or shop pages.
//   - draft: true → hidden on the public site until a PUBLISHED post uses it (shown on the preview).
//   - note: her real impression only. Impressions she sends later are stored in data/impressions.json
//           (filled in automatically by the weekly job) and used when note is empty.
//   - priceBand: 'under25' | '25to50' | 'over50' — check on the shop page (prices change).

// Shops / affiliate programs. Check each program's terms, payout method,
// minimum payout and whether public blog links are allowed before applying.
export const PARTNERS = {
  kokoro: { name: 'Kokoro Japan', status: 'not applied' }, // 20%, 60-day tracking, no minimum, paid 5th monthly (bank or PayPal). Text links only.
  smikie: { name: 'SmikieJapan', status: 'not applied' },
  yesstyle: { name: 'YesStyle', status: 'applied via Awin, waiting (2027-01-02)' },
  stylevana: { name: 'Stylevana', status: 'applied via Awin, waiting (2027-01-02)' },
};

export const PRODUCTS = [
  // Based on the owner's own reviews. ELIXIR and MAJOLICA variants confirmed by the owner.
  {
    id: 'orbis-1',
    brand: 'ORBIS',
    name: "The Cleansing Oil",
    category: 'cleansing-oil',
    priceBand: '',
    concerns: ['pores'],
    tried: true,
    partner: '',
    url: '',
    note: "I keep repurchasing this one. It takes everything off so nicely, and the next morning my skin somehow looks brighter.",
    image: '',
  },
  {
    id: 'elixir-1',
    brand: 'ELIXIR',
    name: "Lift Moist Lotion — Very Moist (とてもしっとり)",
    category: 'hydrating-lotion',
    priceBand: '',
    concerns: ['dryness'],
    tried: true,
    partner: '',
    url: '',
    note: "A thick, silky texture that feels lovely to use. When I put it on at night, my skin still feels moist the next morning.",
    image: '',
  },
  {
    id: 'sofina-1',
    brand: 'SOFINA iP',
    name: "Golden Time Repair night cream",
    category: 'cream',
    priceBand: '',
    concerns: ['dryness'],
    tried: true,
    partner: '',
    url: '',
    note: "Soft, spreads easily, and very moisturizing for under ¥3,000 in Japan. I've repurchased it many times — and I use it in the morning too.",
    image: '',
  },
  {
    id: 'majolica-1',
    brand: 'MAJOLICA MAJORCA',
    name: "Lash Expander Dolly Curl mascara (brown)",
    category: 'long-wear-eye',
    priceBand: '',
    concerns: ['makeup-longevity'],
    tried: true,
    partner: '',
    url: '',
    note: "My mascara for 20 years. A friend recommended it when I was a student because my mascara kept smudging under my eyes. I love it in brown.",
    image: '',
  },
  {
    id: 'lululun-1',
    brand: 'LuLuLun',
    name: "OVER45 Camellia Pink (Moist) sheet mask",
    category: 'sheet-mask',
    priceBand: '',
    concerns: ['dullness','dryness'],
    tried: true,
    partner: '',
    url: '',
    note: "The next morning I looked in the mirror and thought, “Wait — my skin looks fresher?” A nice surprise.",
    image: '',
  },
  {
    id: 'decorte-1',
    brand: 'COSME DECORTÉ',
    name: "AQ pore serum oil",
    category: 'serum',
    priceBand: '',
    concerns: ['pores'],
    tried: true,
    partner: '',
    url: '',
    note: "Pricier than what I usually buy, but after trying so much pore care since my twenties, this might be the one for me.",
    image: '',
  },
  {
    id: 'kate-1',
    brand: 'KATE',
    name: "Lip Monster Q",
    category: 'lip-care',
    priceBand: '',
    concerns: ['makeup-longevity','sensitivity'],
    tried: true,
    partner: '',
    url: '',
    note: "My lips get rough easily, but this one didn't bother them — and the color stays until evening.",
    image: '',
  },
  // Hair (2026-12-21). Impressions from the owner's own reviews. Names checked on official JP pages 2026-12-21 (no official English names exist: romanized). Silver comb model not identifiable from official pages (no silver comb listed at ~¥7,000) → described by color. Eevee comb identified on Pokémon Center Online (only Eevee model, ¥14,446).
  {
    id: 'lovechrome-1',
    draft: true,
    brand: 'LOVECHROME',
    name: "comb (silver)",
    category: 'hair-comb',
    priceBand: '',
    concerns: [],
    tried: true,
    partner: '',
    url: '',
    note: "About ¥7,000 in Japan, which felt like a lot — but it's so sturdy that it hasn't broken once. I use it while blow-drying, and my hair comes together nicely.",
    image: '',
  },
  {
    id: 'lovechrome-2',
    draft: true,
    brand: 'LOVECHROME',
    name: "Pokémon 30th Anniversary K24GP Bangs Comb Gold (Eevee)",
    category: 'hair-comb',
    priceBand: '',
    concerns: [],
    tried: true,
    partner: '',
    url: '',
    note: '', // impression: waiting for the owner (asked in the weekly report)
    ja: 'ラブクロム ポケモン30周年 イーブイ（ゴールドのバングスコーム）',
    image: '',
  },
  {
    id: 'rohto-1',
    draft: true,
    brand: 'ROHTO Gyutto',
    name: "Corset Hair Milk",
    category: 'hair-milk',
    priceBand: '',
    concerns: [],
    tried: true,
    partner: '',
    url: '',
    note: "One of my best buys of the year. Once the dryer's warm air hits it, my hair turns smooth — no waiting time. About ¥1,600 in Japan.",
    image: '',
  },
  {
    id: 'rohto-2',
    draft: true,
    brand: 'ROHTO Gyutto',
    name: "Corset Hair Mask (rinse-off)",
    category: 'hair-mask',
    priceBand: '',
    concerns: [],
    tried: true,
    partner: '',
    url: '',
    note: "No waiting time needed. After using it, my hair stays together better than usual and falls straight down to the ends.",
    image: '',
  },
  {
    id: 'orbis-2',
    draft: true,
    brand: 'ORBIS',
    name: "Essence In Hair Milk",
    category: 'hair-milk',
    priceBand: '',
    concerns: [],
    tried: true,
    partner: '',
    url: '',
    note: "I trust ORBIS, so I keep repurchasing it and use it with their hair oil. To be honest, I still wonder if something could make my hair even silkier.",
    image: '',
  },
  // Drugstore makeup (2027-01-01). Impressions from the owner's own reviews. No official English names exist:
  // romanized from the Japanese names (CEZANNE 超細芯アイブロウ 03 ナチュラルブラウン, 0.9mm, ¥550 / &be グロウハイライター 3g).
  {
    id: 'cezanne-1',
    draft: true,
    brand: 'CEZANNE',
    name: "Ultra-Fine Eyebrow Pencil (03 Natural Brown)",
    category: 'brow-pencil',
    priceBand: 'under25',
    concerns: ['makeup-longevity'],
    tried: true,
    partner: '',
    url: '',
    note: "About ¥550 in Japan. I keep repurchasing it — after this one, other pencils feel too thick to draw with.",
    image: '',
  },
  {
    id: 'andbe-1',
    draft: true,
    brand: '&be',
    name: "Glow Highlighter",
    category: 'highlighter',
    priceBand: '',
    concerns: ['dullness'],
    tried: true,
    partner: '',
    url: '',
    note: "A really noticeable glow — not pearly, but a wet-looking shine.",
    image: '',
  },
  // Copy a block above to add more. Example of a product you have NOT used yet:
  // { id: 'xxx-1', brand: 'TODO', name: 'TODO', category: 'cleansing-oil', priceBand: '', concerns: ['pores'],
  //   tried: false, partner: 'smikie', url: '', note: '', image: '' },
];

// Impressions she sent later (weekly job → data/impressions.json) fill empty notes.
for (const p of PRODUCTS) if (!p.note && IMPRESSIONS[p.id]?.en) p.note = IMPRESSIONS[p.id].en;

// Every shop link of a product, in PARTNERS order: [{ partner, url }]
for (const p of PRODUCTS) {
  p.links = Object.keys(PARTNERS).filter((k) => LINKS[p.id]?.[k]).map((k) => ({ partner: k, url: LINKS[p.id][k] }));
  if (p.url) p.links.unshift({ partner: p.partner, url: p.url });
}

// One "astrology service" slot on the result page (e.g. a birth-chart reading affiliate).
export const ASTROLOGY_SERVICE = {
  name: '', // e.g. a birth-chart reading service (set when you join one)
  text: 'Curious about your Moon and Rising signs too? A full birth-chart reading goes deeper than your Sun sign.',
  url: '',
  partner: 'astro',
  button: 'Explore a birth-chart reading',
};
