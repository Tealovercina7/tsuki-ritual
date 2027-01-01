// Article queue for the weekly automation (scripts/weekly.mjs).
// Each week up to 3 READY items become draft posts on the preview site.
//
// An item is READY when every product in `products` exists in data/products.mjs, is tried: true
// and has her impression (note), and `needs` is empty.
//   needs: [{ ja, en, kind }]
//     kind 'impression' → something she uses but hasn't described yet. The weekly report asks
//                         her for ONE line about it (only the product name is shown to her).
//     kind 'research'   → Claude's job (official name / product entry). Never asked to her.
// Status is worked out automatically: a post with `queue: <id>` in its front matter = drafted / published.
//
// Rules: first-person ("I actually use") only from her own impressions. Never invent one.
export const QUEUE = [
  {
    id: 'hair-routine',
    title: 'My Japanese Hair Care Routine for Long, Dry Hair',
    angle: 'existing draft',
    products: ['rohto-2', 'rohto-1', 'orbis-2', 'lovechrome-1', 'lovechrome-2'],
    needs: [],
  },
  {
    id: 'long-wear-makeup',
    title: 'Japanese drugstore makeup that lasts all day: my mascara and lipstick',
    angle: 'Staying power for busy days: a 20-year mascara and a lip color that is gentle on rough lips.',
    products: ['majolica-1', 'kate-1'],
    signs: ['virgo', 'capricorn', 'gemini'],
    needs: [],
  },
  {
    id: 'pore-care',
    title: 'My pore care at 40: oil cleansing and a pore serum oil',
    angle: 'Two steps from a long search for pore care since her twenties; an everyday oil + one splurge.',
    products: ['orbis-1', 'decorte-1'],
    signs: ['scorpio', 'virgo', 'aries'],
    needs: [],
  },
  {
    id: 'lululun-over45',
    title: 'LuLuLun OVER45 Camellia Pink sheet mask: an honest review',
    angle: 'One sheet mask made for skin over 45, the morning-after surprise, how to fit it into a week.',
    products: ['lululun-1'],
    signs: ['cancer', 'pisces', 'taurus'],
    needs: [],
  },
  {
    id: 'drugstore-makeup',
    title: 'Affordable Japanese drugstore makeup I actually use',
    angle: 'Budget makeup from Japanese drugstores: brow pencil, highlighters, eyeliner.',
    products: ['cezanne-1', 'andbe-1'],
    signs: ['gemini', 'libra', 'leo'],
    needs: [
      { ja: 'ヴィセ ハイライト', en: 'VISEE highlighter', kind: 'impression' },
      { ja: 'キャンメイク クリーミータッチライナー', en: 'CANMAKE Creamy Touch Liner', kind: 'impression' },
    ],
  },
  {
    id: 'splurge-vs-everyday',
    title: 'Splurge vs. everyday: my Clé de Peau Beauté and ELIXIR skincare at 40',
    angle: 'Luxury line vs drugstore line, honest notes on each.',
    products: ['elixir-1'],
    signs: ['taurus', 'libra', 'capricorn'],
    needs: [
      { ja: 'クレ・ド・ポー ボーテ 化粧水', en: 'Clé de Peau Beauté lotion', kind: 'impression' },
      { ja: 'クレ・ド・ポー ボーテ 乳液', en: 'Clé de Peau Beauté emulsion', kind: 'impression' },
      { ja: 'クレ・ド・ポー ボーテ 導入美容液', en: 'Clé de Peau Beauté booster serum', kind: 'impression' },
      { ja: 'エリクシール 美容液', en: 'ELIXIR serum', kind: 'impression' },
    ],
  },
  {
    id: 'elixir-anti-aging-trial',
    title: 'Trying ELIXIR retinol and firming cream at 40',
    angle: 'Trial sizes: first impressions (label as trial size).',
    products: [],
    signs: ['capricorn', 'scorpio'],
    needs: [
      { ja: 'エリクシール レチノール（トライアル）', en: 'ELIXIR retinol cream (trial)', kind: 'impression' },
      { ja: 'エリクシール ファーミングクリーム（トライアル）', en: 'ELIXIR firming cream (trial)', kind: 'impression' },
    ],
  },
  {
    id: 'decorte-liposome',
    title: 'COSME DECORTÉ Liposome serum: my honest notes',
    angle: 'One famous Japanese serum, from someone who uses it.',
    products: [],
    signs: ['pisces', 'cancer'],
    needs: [{ ja: 'コスメデコルテ リポソーム', en: 'COSME DECORTÉ Liposome Advanced Repair Serum', kind: 'impression' }],
  },
];
