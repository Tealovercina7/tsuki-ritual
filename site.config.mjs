// Site-wide settings. Change the name / URL here and rebuild.
//
// Name ideas (pick one, or keep the default):
//   1. "Tsuki Ritual"        — tsuki = moon in Japanese. Short, calm, easy to remember.
//   2. "Star & Sakura"       — says "astrology + Japan" at a glance.
//   3. "Washi Moon Beauty"   — soft, paper-and-moonlight mood.
export default {
  title: 'Tsuki Ritual',
  tagline: 'Gentle J-beauty rituals, guided by the moon and your zodiac sign.',
  // Replace with the real URL after publishing on Cloudflare Pages
  url: 'https://jbeauty-horoscope.pages.dev',
  lang: 'en',
  author: {
    name: 'Tsuki', // pen name shown on the site
    bio: 'A 40-year-old woman living in Japan who shares the Japanese skincare and makeup she actually uses.',
  },
  // Default social share image (put a 1200x630 PNG/JPG in public/ and set the path, e.g. '/og.png')
  ogImage: '',

  // Analytics — leave provider empty until you sign up for one.
  //   'plausible' → set domain (custom events work out of the box)
  //   'ga4'       → set id like 'G-XXXXXXX'
  //   'umami'     → set id (website id) and src (script URL)
  //   'cloudflare'→ set token (page views only; no custom events)
  analytics: { provider: '', domain: '', id: '', src: '', token: '' },
};
