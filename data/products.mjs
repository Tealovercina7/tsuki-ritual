// ★ All affiliate links live in this ONE file. Edit here → every page updates on the next build.
//
// Rules (please keep):
//   - Never invent product names, prices or ingredients. Leave a TODO until you have checked them.
//   - tried: true  → only for products you have really used ("Tried it" badge).
//     tried: false → shown as "Not tried yet" so readers know.
//   - url: ''      → the button shows "Link coming soon" (nothing breaks).
//   - image: only your OWN photos (put them in public/img/). Do not copy shop/brand images.
//   - priceBand: 'under25' | '25to50' | 'over50' — check on the shop page (prices change).

// Shops / affiliate programs. Check each program's terms, payout method,
// minimum payout and whether public blog links are allowed before applying.
export const PARTNERS = {
  kokoro: { name: 'Kokoro Japan', status: 'not applied' },
  smikie: { name: 'SmikieJapan', status: 'not applied' },
};

export const PRODUCTS = [
  {
    id: 'elixir-1',
    brand: 'ELIXIR',
    name: 'TODO: exact product name',
    category: 'hydrating-lotion',
    priceBand: '',
    concerns: ['dryness'],
    tried: true,
    partner: 'kokoro',
    url: '',
    note: 'TODO: one or two sentences in your own words about using it.',
    image: '',
  },
  {
    id: 'orbis-1',
    brand: 'ORBIS',
    name: 'TODO: exact product name',
    category: 'milky-emulsion',
    priceBand: '',
    concerns: ['dryness', 'sensitivity'],
    tried: true,
    partner: 'smikie',
    url: '',
    note: 'TODO: your own words.',
    image: '',
  },
  {
    id: 'majolica-1',
    brand: 'MAJOLICA MAJORCA',
    name: 'TODO: exact product name',
    category: 'long-wear-eye',
    priceBand: '',
    concerns: ['makeup-longevity'],
    tried: true,
    partner: 'kokoro',
    url: '',
    note: 'TODO: your own words.',
    image: '',
  },
  // Copy a block above to add more. Example of a product you have NOT used yet:
  // { id: 'xxx-1', brand: 'TODO', name: 'TODO', category: 'cleansing-oil', priceBand: '', concerns: ['pores'],
  //   tried: false, partner: 'smikie', url: '', note: '', image: '' },
];

// One "astrology service" slot on the result page (e.g. a birth-chart reading affiliate).
export const ASTROLOGY_SERVICE = {
  name: 'TODO: astrology service name',
  text: 'Curious about your Moon and Rising signs too? A full birth-chart reading goes deeper than your Sun sign.',
  url: '',
  partner: 'astro',
  button: 'Explore a birth-chart reading',
};
