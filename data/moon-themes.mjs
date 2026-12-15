// Content for the Daily Beauty Horoscope. The build combines
// (moon phase) × (moon sign) × (date) into a daily theme — no manual work per day.
// Keep the tone playful and modest: "may", "a nice day to", never promises.

export const PHASES = [
  {
    id: 'new', name: 'New Moon', icon: '🌑',
    theme: 'Fresh starts',
    line: 'A quiet, blank-page kind of day — a nice moment to begin one small new habit.',
    ideas: [
      'Choose one tiny habit to start today (like sunscreen every morning).',
      'Clear out expired or unused products from your shelf.',
      'Write one intention for your skin-care time this month.',
      'Try an early night — rest is the simplest ritual of all.',
      'Wash your makeup brushes and pouch for a clean start.',
    ],
  },
  {
    id: 'waxing-crescent', name: 'Waxing Crescent', icon: '🌒',
    theme: 'Building gently',
    line: 'The moon is growing — a good mood for building consistency, one day at a time.',
    ideas: [
      'Repeat yesterday\'s routine exactly — consistency is the goal.',
      'Pat your lotion in twice with a short pause in between.',
      'Set out tomorrow\'s skincare so mornings feel easier.',
      'Drink a glass of water before your evening routine.',
      'Spend one extra minute massaging your cleanser.',
    ],
  },
  {
    id: 'first-quarter', name: 'First Quarter', icon: '🌓',
    theme: 'Small adjustments',
    line: 'Half-lit and half-dark — a nice day to check what is working and tweak one thing.',
    ideas: [
      'Notice how your skin feels this week and adjust one step.',
      'Swap a heavy step for a lighter one if the day is warm.',
      'Re-read the instructions on one product you use daily.',
      'Try applying sunscreen with two thin layers instead of one thick one.',
      'Tidy your routine down to the steps you actually enjoy.',
    ],
  },
  {
    id: 'waxing-gibbous', name: 'Waxing Gibbous', icon: '🌔',
    theme: 'Nourish and prepare',
    line: 'Almost full — a lovely time for nourishing, comforting steps.',
    ideas: [
      'Add a little extra care to your evening routine tonight.',
      'Use a richer cream on the areas that feel driest.',
      'Give your hands and lips some attention too.',
      'Prepare for the weekend with a sheet mask night.',
      'Slow down your routine and enjoy the textures.',
    ],
  },
  {
    id: 'full', name: 'Full Moon', icon: '🌕',
    theme: 'Pamper night',
    line: 'The moon is at its brightest — a classic night to treat yourself.',
    ideas: [
      'Take a warm bath and let it be your main event tonight.',
      'Enjoy a sheet mask with the lights low.',
      'Do your full evening routine slowly, without your phone.',
      'Celebrate one thing you did for yourself this month.',
      'Go to bed a little earlier than usual.',
    ],
  },
  {
    id: 'waning-gibbous', name: 'Waning Gibbous', icon: '🌖',
    theme: 'Gratitude and sharing',
    line: 'The light begins to soften — a nice time to appreciate what already works.',
    ideas: [
      'Thank your favorite product by actually finishing it.',
      'Share one skincare tip with a friend.',
      'Keep your routine simple and comfortable today.',
      'Notice one thing you like about your face today.',
      'Give your skin a lighter, breezier routine.',
    ],
  },
  {
    id: 'last-quarter', name: 'Last Quarter', icon: '🌗',
    theme: 'Let go of extra steps',
    line: 'Half-light again — a good mood for simplifying.',
    ideas: [
      'Skip any step that feels like a chore and see if you miss it.',
      'Finish up a nearly empty bottle before opening a new one.',
      'Gently double cleanse to wash the day away.',
      'Declutter your makeup pouch.',
      'Choose the gentlest version of your routine tonight.',
    ],
  },
  {
    id: 'waning-crescent', name: 'Waning Crescent', icon: '🌘',
    theme: 'Rest and recharge',
    line: 'The moon is resting — so can you. Keep things soft and easy.',
    ideas: [
      'Do the minimum routine tonight and prioritize sleep.',
      'Try a few slow breaths while you pat in your lotion.',
      'Enjoy a warm cup of tea before bed.',
      'Skip makeup today if you can, and let your skin relax.',
      'Plan one small new habit for the coming new moon.',
    ],
  },
];

// Phase angle (0–360°, 0 = new moon) → phase
export function phaseFromAngle(a) {
  if (a < 10 || a >= 350) return PHASES[0];
  if (a < 80) return PHASES[1];
  if (a < 100) return PHASES[2];
  if (a < 170) return PHASES[3];
  if (a < 190) return PHASES[4];
  if (a < 260) return PHASES[5];
  if (a < 280) return PHASES[6];
  return PHASES[7];
}

// The moon's sign adds a "flavor" to the day.
export const MOON_SIGN_FLAVOR = {
  aries: { focus: 'quick, energizing steps', idea: 'Keep it fast: a five-minute routine done well.', categories: ['sunscreen', 'sheet-mask'] },
  taurus: { focus: 'comforting textures', idea: 'Choose your most comforting texture today and enjoy it slowly.', categories: ['cleansing-balm', 'cream'] },
  gemini: { focus: 'light, playful variety', idea: 'Try one small new thing — a different lip color or mask.', categories: ['lip-care', 'sheet-mask'] },
  cancer: { focus: 'cozy, at-home care', idea: 'Make your routine feel like coming home: warm water, soft towel.', categories: ['hydrating-lotion', 'bath-salts'] },
  leo: { focus: 'a little glow and fun', idea: 'Wear the sunscreen or lip color that makes you smile.', categories: ['sunscreen', 'primer'] },
  virgo: { focus: 'tidy, careful routines', idea: 'Clean your brushes and tidy your shelf.', categories: ['cleansing-oil', 'foaming-wash'] },
  libra: { focus: 'balance and beauty', idea: 'Balance a light morning with a slightly richer evening.', categories: ['milky-emulsion', 'setting-powder'] },
  scorpio: { focus: 'deep, private rituals', idea: 'Make your evening cleanse a quiet, phone-free ritual.', categories: ['serum', 'cleansing-oil'] },
  sagittarius: { focus: 'easy, on-the-go care', idea: 'Pack a mini pouch for wherever today takes you.', categories: ['sunscreen', 'milky-emulsion'] },
  capricorn: { focus: 'steady basics', idea: 'Do your three core steps — no more, no less.', categories: ['hydrating-lotion', 'cream'] },
  aquarius: { focus: 'fresh ideas', idea: 'Experiment with the order or texture of one step.', categories: ['serum', 'foaming-wash'] },
  pisces: { focus: 'dreamy, soothing moments', idea: 'Run a warm bath or pat in lotion while breathing slowly.', categories: ['bath-salts', 'milky-emulsion'] },
};
