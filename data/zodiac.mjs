// The 12 zodiac signs. Astrology here is for fun and self-reflection:
// signs describe self-care *preferences*, never skin type or health.
export const SIGNS = [
  {
    id: 'aries', name: 'Aries', glyph: '♈', dates: 'Mar 21 – Apr 19', element: 'Fire', modality: 'Cardinal', ruler: 'Mars',
    tagline: 'Fast, bold, and ready to go',
    personality: 'Aries energy loves a fresh start and a quick win. You would rather do something now than plan it for an hour.',
    selfCare: 'Long routines can feel like a chore to you, so a short, energizing routine you can finish in five minutes is more likely to stick. You may enjoy products that feel instantly refreshing.',
    rituals: [
      { title: 'The 5-minute morning', text: 'Cleanse, lotion, sunscreen — done. Keep everything in one spot so you never have to think about it.' },
      { title: 'Cool-down splash', text: 'After a workout or a hectic day, a splash of cool water and a pat of lotion can feel like hitting a reset button.' },
      { title: 'One weekly "power" mask', text: 'Pick one evening a week for a sheet mask. It is quick, it feels like an event, and it fits your energy.' },
    ],
    categories: ['sunscreen', 'sheet-mask', 'milky-emulsion'],
  },
  {
    id: 'taurus', name: 'Taurus', glyph: '♉', dates: 'Apr 20 – May 20', element: 'Earth', modality: 'Fixed', ruler: 'Venus',
    tagline: 'Slow, sensory, and loyal',
    personality: 'Taurus energy savors comfort, texture, and beautiful things. Once you find something you love, you stay with it.',
    selfCare: 'You may enjoy rituals that feel luxurious to the touch — melting balms, rich creams, warm baths. You are likely to keep a routine for years once it feels good.',
    rituals: [
      { title: 'The slow balm cleanse', text: 'Warm a cleansing balm in your hands and take a full minute to massage it in. Treat it as the start of your evening, not a task.' },
      { title: 'Bath-time skincare', text: 'Bring your lotion to the bathroom and pat it in right after a warm bath, while the room is still steamy.' },
      { title: 'One "forever" favorite', text: 'Choose one product you truly love and make it the anchor of your routine. Repurchasing it can be part of the joy.' },
    ],
    categories: ['cleansing-balm', 'cream', 'bath-salts'],
  },
  {
    id: 'gemini', name: 'Gemini', glyph: '♊', dates: 'May 21 – Jun 20', element: 'Air', modality: 'Mutable', ruler: 'Mercury',
    tagline: 'Curious, playful, always trying something new',
    personality: 'Gemini energy loves variety and new information. You read the reviews, compare the options, and enjoy the hunt.',
    selfCare: 'Strict routines may bore you, so a simple base routine plus one "fun slot" for trying new things can be the sweet spot. Travel sizes and minis may suit you well.',
    rituals: [
      { title: 'A fixed base + one fun slot', text: 'Keep cleanse–lotion–sunscreen the same every day, and rotate only one step (like a mask or lip product) for variety.' },
      { title: 'Mini-size testing', text: 'Try new things in small sizes first. You get to explore without a cupboard full of half-used bottles.' },
      { title: 'A two-minute lip ritual', text: 'Keep a lip balm by your laptop or phone. Tiny repeatable habits fit a busy, buzzing mind.' },
    ],
    categories: ['lip-care', 'sheet-mask', 'milky-emulsion'],
  },
  {
    id: 'cancer', name: 'Cancer', glyph: '♋', dates: 'Jun 21 – Jul 22', element: 'Water', modality: 'Cardinal', ruler: 'Moon',
    tagline: 'Nurturing, cozy, moon-ruled',
    personality: 'Cancer energy cares deeply for others — and sometimes forgets to care for itself. Home and comfort matter a lot to you.',
    selfCare: 'You may find skincare most rewarding when it feels like a comforting home ritual. Following the moon phases can be a fun way to remind yourself to slow down.',
    rituals: [
      { title: 'A moonlit evening routine', text: 'Dim the lights, cleanse slowly, and pat in your lotion with your palms. Let it be your "coming home" moment.' },
      { title: 'Full-moon pamper night', text: 'Mark each full moon for a longer routine: a warm bath, a sheet mask, and an early night.' },
      { title: 'Gentle hands, gentle skin', text: 'Press products in rather than rubbing. It is a small act of kindness toward yourself.' },
    ],
    categories: ['hydrating-lotion', 'bath-salts', 'cream'],
  },
  {
    id: 'leo', name: 'Leo', glyph: '♌', dates: 'Jul 23 – Aug 22', element: 'Fire', modality: 'Fixed', ruler: 'Sun',
    tagline: 'Warm, expressive, made to shine',
    personality: 'Leo energy loves to glow and to be seen. You enjoy beauty as a form of self-expression and joy.',
    selfCare: 'You may enjoy routines that feel a little glamorous, and makeup that lasts from morning to evening plans. Because you are sun-ruled, a sunscreen you actually like wearing is a great match.',
    rituals: [
      { title: 'Daily sun ritual', text: 'Find a sunscreen with a texture you love so applying it feels like a treat, not a rule.' },
      { title: 'Prep for the spotlight', text: 'Before an event, give your skin a few minutes with lotion and a light primer so your makeup goes on smoothly.' },
      { title: 'A golden-hour selfie check', text: 'Celebrate your routine. Enjoying the result is part of why habits stick.' },
    ],
    categories: ['sunscreen', 'primer', 'long-wear-eye'],
  },
  {
    id: 'virgo', name: 'Virgo', glyph: '♍', dates: 'Aug 23 – Sep 22', element: 'Earth', modality: 'Mutable', ruler: 'Mercury',
    tagline: 'Thoughtful, precise, quietly devoted',
    personality: 'Virgo energy notices details and loves a system that works. You like to know why each step is there.',
    selfCare: 'A clean, minimal routine with a clear purpose for each step may suit you. You might enjoy tracking how your skin feels over a few weeks before judging a product.',
    rituals: [
      { title: 'The edited shelf', text: 'Keep only what you use. A tidy, small lineup makes your routine calm and easy to follow.' },
      { title: 'A two-week skin diary', text: 'When you try something new, jot down a few words each day. Patterns become clear without guesswork.' },
      { title: 'The thorough double cleanse', text: 'Oil first, gentle foam second. A careful, methodical cleanse may feel deeply satisfying to you.' },
    ],
    categories: ['cleansing-oil', 'foaming-wash', 'hydrating-lotion'],
  },
  {
    id: 'libra', name: 'Libra', glyph: '♎', dates: 'Sep 23 – Oct 22', element: 'Air', modality: 'Cardinal', ruler: 'Venus',
    tagline: 'Graceful, balanced, aesthetic',
    personality: 'Libra energy is drawn to harmony and beauty. Pretty packaging and a pleasant texture can genuinely make your day.',
    selfCare: 'You may enjoy a routine that balances skincare and makeup, and products that look lovely on your vanity. Balance is your theme — not too much, not too little.',
    rituals: [
      { title: 'A pretty vanity corner', text: 'Arrange your everyday products in one beautiful spot. When it looks good, you will want to use it.' },
      { title: 'Balanced AM / PM', text: 'Light and protective in the morning, slightly richer at night. Simple balance, every day.' },
      { title: 'Soft-focus finish', text: 'A light dusting of powder can give a soft, balanced look without heavy layers.' },
    ],
    categories: ['milky-emulsion', 'setting-powder', 'lip-care'],
  },
  {
    id: 'scorpio', name: 'Scorpio', glyph: '♏', dates: 'Oct 23 – Nov 21', element: 'Water', modality: 'Fixed', ruler: 'Pluto & Mars',
    tagline: 'Deep, private, transformative',
    personality: 'Scorpio energy is intense and private. You prefer depth over trends and rituals that feel personal.',
    selfCare: 'You may enjoy an evening routine that feels like a quiet, private ritual. Once you commit, you tend to stay consistent — which is great for skincare.',
    rituals: [
      { title: 'The candle-lit cleanse', text: 'Turn your evening cleanse into a quiet ritual: low light, slow movements, no phone.' },
      { title: 'A focused serum step', text: 'Choose one concern that matters most to you and give it one focused step, consistently.' },
      { title: 'New-moon reset', text: 'At each new moon, review your shelf. Keep what works, let go of what does not.' },
    ],
    categories: ['serum', 'cleansing-oil', 'cream'],
  },
  {
    id: 'sagittarius', name: 'Sagittarius', glyph: '♐', dates: 'Nov 22 – Dec 21', element: 'Fire', modality: 'Mutable', ruler: 'Jupiter',
    tagline: 'Adventurous, optimistic, always on the move',
    personality: 'Sagittarius energy loves freedom, travel, and discovery. You would rather be outside than in front of a mirror.',
    selfCare: 'A packable, multi-tasking routine may fit your life best. Sunscreen you can reapply on the go is your best travel buddy.',
    rituals: [
      { title: 'The travel-pouch routine', text: 'Keep a small pouch ready with travel sizes so your routine comes with you anywhere.' },
      { title: 'Sunscreen on the go', text: 'Pick a light sunscreen you can reapply outdoors without fuss.' },
      { title: 'Onsen-style unwind', text: 'After an adventurous day, a warm bath with bath salts can be a lovely Japanese-style wind-down.' },
    ],
    categories: ['sunscreen', 'milky-emulsion', 'bath-salts'],
  },
  {
    id: 'capricorn', name: 'Capricorn', glyph: '♑', dates: 'Dec 22 – Jan 19', element: 'Earth', modality: 'Cardinal', ruler: 'Saturn',
    tagline: 'Steady, practical, in it for the long run',
    personality: 'Capricorn energy values reliability and long-term results. You like quality and are happy to be patient.',
    selfCare: 'You may enjoy a dependable routine you can follow even on your busiest days. Consistency, not novelty, is your superpower.',
    rituals: [
      { title: 'The non-negotiable three', text: 'Choose three steps you do every single day, no matter what. Consistency beats complexity.' },
      { title: 'A Sunday check-in', text: 'Once a week, take five minutes to restock and refresh your routine — like a small meeting with yourself.' },
      { title: 'Invest in your base', text: 'Spend where it matters most to you — often the step you use every day, like lotion or sunscreen.' },
    ],
    categories: ['hydrating-lotion', 'sunscreen', 'cream'],
  },
  {
    id: 'aquarius', name: 'Aquarius', glyph: '♒', dates: 'Jan 20 – Feb 18', element: 'Air', modality: 'Fixed', ruler: 'Uranus & Saturn',
    tagline: 'Original, curious, a little unconventional',
    personality: 'Aquarius energy enjoys doing things its own way. You are drawn to clever ideas and new formats.',
    selfCare: 'You may enjoy interesting textures and unusual product formats, and you probably do not care what the "rules" say. A routine designed around your own logic is the one you will keep.',
    rituals: [
      { title: 'Build your own order', text: 'Thin to thick is the classic rule — but within that, arrange your routine in a way that makes sense to you.' },
      { title: 'Texture experiments', text: 'Japanese beauty has gels, jellies, milks, and foams. Explore textures to find what you enjoy using.' },
      { title: 'Screen-break mist', text: 'Every few hours, step away from your screen, stretch, and pat on a little lotion.' },
    ],
    categories: ['serum', 'hydrating-lotion', 'foaming-wash'],
  },
  {
    id: 'pisces', name: 'Pisces', glyph: '♓', dates: 'Feb 19 – Mar 20', element: 'Water', modality: 'Mutable', ruler: 'Neptune & Jupiter',
    tagline: 'Dreamy, intuitive, gently sensitive',
    personality: 'Pisces energy is soft, imaginative, and emotionally attuned. You feel the mood of a moment — and of a product.',
    selfCare: 'You may love dreamy, calming rituals with soothing scents or textures. Keeping things gentle and simple may help you feel your best.',
    rituals: [
      { title: 'A dreamy bath night', text: 'Run a warm bath, add bath salts, play soft music. Let it be a small escape.' },
      { title: 'Gentle-first routine', text: 'Keep steps few and soft-feeling. Patch-test new products and listen to how your skin responds.' },
      { title: 'Breathe while you pat', text: 'As you pat in your lotion, take three slow breaths. Skincare can be a tiny meditation.' },
    ],
    categories: ['bath-salts', 'milky-emulsion', 'sheet-mask'],
  },
];

for (const s of SIGNS) {
  s.seo = {
    title: `${s.name} Skincare Ritual: J-Beauty Self-Care for ${s.name} (${s.glyph})`,
    description: `${s.name} self-care tendencies, three simple J-beauty rituals, and product categories that may suit ${s.name} energy. For fun and self-reflection, not medical advice.`,
  };
}

// Force text-style glyphs (otherwise Windows/Android show colorful emoji boxes)
for (const s of SIGNS) s.glyph += '\uFE0E';

export const SIGN_BY_ID = Object.fromEntries(SIGNS.map((s) => [s.id, s]));

// Element mood used for moon-sign daily themes
export const ELEMENTS = {
  Fire: 'energizing',
  Earth: 'grounding',
  Air: 'light and fresh',
  Water: 'soothing',
};
