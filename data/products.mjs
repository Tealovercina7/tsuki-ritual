// ★ All affiliate links live in this ONE file. Edit here → every page updates on the next build.
//
// Rules (please keep):
//   - Never invent product names, prices or ingredients. Leave a TODO until you have checked them.
//   - tried: true  → only for products you have really used ("Tried it" badge).
//     tried: false → shown as "Not tried yet" so readers know.
//   - sample: true → only tried as a free sample / tester ("Tried it (free sample)" badge).
//   - url: ''      → the button shows "Link coming soon" (nothing breaks).
//   - image: only your OWN photos (put them in public/img/). Do not copy shop/brand images.
//   - priceBand: 'under25' | '25to50' | 'over50' — check on the shop page (prices change).

// Shops / affiliate programs. Check each program's terms, payout method,
// minimum payout and whether public blog links are allowed before applying.
export const PARTNERS = {
  kokoro: { name: 'Kokoro Japan', status: 'not applied' }, // 20%, 60-day tracking, no minimum, paid 5th monthly (bank or PayPal). Text links only.
  smikie: { name: 'SmikieJapan', status: 'not applied' },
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
  // Copy a block above to add more. Example of a product you have NOT used yet:
  // { id: 'xxx-1', brand: 'TODO', name: 'TODO', category: 'cleansing-oil', priceBand: '', concerns: ['pores'],
  //   tried: false, partner: 'smikie', url: '', note: '', image: '' },
];

// One "astrology service" slot on the result page (e.g. a birth-chart reading affiliate).
export const ASTROLOGY_SERVICE = {
  name: '', // e.g. a birth-chart reading service (set when you join one)
  text: 'Curious about your Moon and Rising signs too? A full birth-chart reading goes deeper than your Sun sign.',
  url: '',
  partner: 'astro',
  button: 'Explore a birth-chart reading',
};
