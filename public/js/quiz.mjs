// Zodiac quiz. Everything is calculated in this browser tab:
// the birth date is never sent anywhere, never saved, and never put in the URL.
import { track } from './track.mjs';

const SIGN_IDS = ['aries', 'taurus', 'gemini', 'cancer', 'leo', 'virgo', 'libra', 'scorpio', 'sagittarius', 'capricorn', 'aquarius', 'pisces'];
// Fallback for years outside the pre-computed table: [month, day sign starts, sign index]
const SIMPLE = [[1, 20, 10], [2, 19, 11], [3, 21, 0], [4, 20, 1], [5, 21, 2], [6, 21, 3], [7, 23, 4], [8, 23, 5], [9, 23, 6], [10, 23, 7], [11, 22, 8], [12, 22, 9]];

function simpleSign(m, d) {
  let idx = 9; // Capricorn (early January)
  for (const [mm, dd, i] of SIMPLE) if (m > mm || (m === mm && d >= dd)) idx = i;
  return idx;
}

let table = null;
const loadTable = () => (table ??= fetch('/data/sun-ingress.json').then((r) => r.json()).catch(() => []));

function signAt(minutes, ing) {
  let idx = -1;
  for (const [t, s] of ing) {
    if (t > minutes) break;
    idx = s;
  }
  return idx;
}

async function sunSign(dateStr, timeStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  const ing = await loadTable();
  const inRange = ing.length && y >= 1920 && y <= 2030;
  if (!inRange) return { sign: SIGN_IDS[simpleSign(m, d)], cusp: '' };

  // Local time of birth in this browser's time zone (good enough for most people)
  const [hh, mm] = timeStr ? timeStr.split(':').map(Number) : [12, 0];
  const at = new Date(y, m - 1, d, hh, mm).getTime() / 60000;
  const idx = signAt(at, ing);
  let cusp = '';
  if (!timeStr) {
    const start = new Date(y, m - 1, d, 0, 0).getTime() / 60000;
    const end = start + 24 * 60;
    const change = ing.find(([t]) => t >= start && t < end);
    if (change) {
      const other = change[1] === idx ? signAt(start - 1, ing) : change[1];
      cusp = SIGN_IDS[other];
    }
  }
  return { sign: SIGN_IDS[idx], cusp };
}

const form = document.getElementById('quiz');
const err = document.getElementById('quiz-error');
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const f = new FormData(form);
  const date = f.get('birthdate');
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    err.textContent = 'Please enter your birth date.';
    return;
  }
  const concern = f.get('concern') || '';
  const budget = f.get('budget') || '';
  const { sign, cusp } = await sunSign(date, f.get('birthtime') || '');
  track('quiz_complete', { sign, concern, budget });
  const q = new URLSearchParams({ sign, concern, budget });
  if (cusp) q.set('cusp', cusp);
  form.reset(); // clear the birth date from the page before leaving
  location.href = `/result/?${q}`;
});
