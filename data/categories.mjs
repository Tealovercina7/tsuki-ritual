// J-beauty product categories. Products (data/products.mjs) point to these ids.
// Descriptions are general and modest on purpose — no efficacy promises.
export const CATEGORIES = {
  'cleansing-oil': {
    name: 'Cleansing oil',
    emoji: '🫧',
    blurb: 'A Japanese staple for melting off sunscreen and makeup. Many people like it as the first step of a double cleanse.',
  },
  'cleansing-balm': {
    name: 'Cleansing balm',
    emoji: '🍯',
    blurb: 'A solid balm that turns silky on warm skin. A cozy, slow way to start your evening routine.',
  },
  'foaming-wash': {
    name: 'Foaming face wash',
    emoji: '☁️',
    blurb: 'Whipped into a soft foam, the Japanese way. Gentle-feeling foam is a nice second cleanse.',
  },
  'hydrating-lotion': {
    name: 'Hydrating lotion (kesho-sui)',
    emoji: '💧',
    blurb: 'The watery "lotion" step most Japanese routines are built around. Patting it in may help skin feel more comfortable.',
  },
  'milky-emulsion': {
    name: 'Milky emulsion',
    emoji: '🥛',
    blurb: 'A light milk that sits between lotion and cream. Many people like it on busy mornings.',
  },
  serum: {
    name: 'Serum / essence',
    emoji: '✨',
    blurb: 'A small, focused step for the concern you care about most. Pick one and keep it simple.',
  },
  cream: {
    name: 'Night cream',
    emoji: '🌙',
    blurb: 'A richer last step for the evening. A gentle way to close your day.',
  },
  'sheet-mask': {
    name: 'Sheet mask',
    emoji: '🎭',
    blurb: 'An easy "me time" ritual. Ten quiet minutes can feel like a small reset.',
  },
  sunscreen: {
    name: 'Sunscreen (UV milk / gel)',
    emoji: '☀️',
    blurb: 'Japanese sunscreens are loved for their light, everyday textures. Always check the SPF/PA on the package.',
  },
  primer: {
    name: 'Makeup primer',
    emoji: '🎨',
    blurb: 'A base layer that many people like for a smoother-looking finish under makeup.',
  },
  'setting-powder': {
    name: 'Setting powder',
    emoji: '🌸',
    blurb: 'A soft finishing powder that may help makeup stay put through a long day.',
  },
  'long-wear-eye': {
    name: 'Long-wear eye makeup',
    emoji: '👁️',
    blurb: 'Japanese mascaras and liners are known for staying power in humid weather.',
  },
  'lip-care': {
    name: 'Lip care',
    emoji: '💋',
    blurb: 'A tiny ritual you can repeat all day. Easy to keep in any bag.',
  },
  'bath-salts': {
    name: 'Bath salts',
    emoji: '♨️',
    blurb: 'Inspired by Japanese onsen culture. A warm bath is a lovely wind-down ritual.',
  },
  'hair-milk': {
    name: 'Leave-in hair milk',
    emoji: '🪮',
    blurb: 'A light, milky leave-in for towel-dried hair. Many people in Japan use one before blow-drying.',
  },
  'hair-mask': {
    name: 'In-shower hair mask',
    emoji: '🚿',
    blurb: 'A rinse-off treatment for the bath or shower. A small extra step on nights when your ends feel dry.',
  },
  'hair-comb': {
    name: 'Hair comb',
    emoji: '💇‍♀️',
    blurb: 'A good comb is a quiet everyday tool. Many people like using one while blow-drying.',
  },
  'brow-pencil': {
    name: 'Eyebrow pencil',
    emoji: '✏️',
    blurb: 'Japanese drugstores have many very fine brow pencils for drawing soft, natural hair-like strokes.',
  },
  highlighter: {
    name: 'Highlighter',
    emoji: '✨',
    blurb: 'A touch of glow on the high points of the face. Japanese highlighters often aim for a soft, dewy look.',
  },
};

// Skin / makeup concerns asked in the quiz
export const CONCERNS = {
  dryness: {
    label: 'Dryness',
    tip: 'Layer thin, not thick: pat in a hydrating lotion twice before your cream instead of one heavy layer.',
    ritual: { title: 'The two-pat lotion layer', text: 'Pat a hydrating lotion into your skin, wait a breath, then pat in a second thin layer. Many people in Japan swear by this simple habit.' },
    categories: ['hydrating-lotion', 'cream', 'cleansing-balm'],
  },
  pores: {
    label: 'Pores',
    tip: 'Keep cleansing gentle and thorough — a cleansing oil followed by a soft foam is a classic Japanese double cleanse.',
    ritual: { title: 'A gentle double cleanse', text: 'Massage an oil cleanser over dry skin for about a minute, rinse, then follow with a soft, well-whipped foam. No scrubbing needed.' },
    categories: ['cleansing-oil', 'foaming-wash', 'primer'],
  },
  dullness: {
    label: 'Dullness',
    tip: 'Small daily habits add up: daily sunscreen and a relaxed sheet-mask night may help skin look fresher.',
    ritual: { title: 'Sunscreen, every single morning', text: 'Make sunscreen the one step you never skip — even on cloudy days. It is the most "boring" habit, and many people find it the most worth it.' },
    categories: ['sunscreen', 'serum', 'sheet-mask'],
  },
  sensitivity: {
    label: 'Sensitivity',
    tip: 'Fewer steps, fewer new products at once. Patch-test anything new and introduce one item at a time.',
    ritual: { title: 'One new thing at a time', text: 'Add only one new product at a time, patch-test it first, and give it a couple of weeks. If something stings, stop using it and ask a professional.' },
    categories: ['milky-emulsion', 'hydrating-lotion', 'sunscreen'],
  },
  'makeup-longevity': {
    label: 'Makeup longevity',
    tip: 'Thin layers last longer than thick ones. A light primer and a soft powder can make a big difference.',
    ritual: { title: 'Thin layers, then set', text: 'Let skincare sink in for a few minutes, use thin layers of base, and finish with a light dusting of powder where you tend to shine.' },
    categories: ['primer', 'setting-powder', 'long-wear-eye'],
  },
};

export const BUDGETS = {
  under25: { label: 'Under $25' },
  '25to50': { label: '$25–$50' },
  over50: { label: 'Over $50' },
};
