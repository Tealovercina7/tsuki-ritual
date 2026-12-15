// Astronomy helpers (build time only — the browser never runs this).
import * as A from 'astronomy-engine';
import { SIGNS } from '../data/zodiac.mjs';
import { phaseFromAngle, MOON_SIGN_FLAVOR } from '../data/moon-themes.mjs';
import { SIGN_BY_ID } from '../data/zodiac.mjs';

const norm = (x) => ((x % 360) + 360) % 360;
export const signIndexFromLon = (lon) => Math.floor(norm(lon) / 30); // 0 = Aries

export function moonAt(date) {
  const lon = A.EclipticGeoMoon(date).lon;
  const angle = A.MoonPhase(date);
  return {
    sign: SIGNS[signIndexFromLon(lon)],
    degree: norm(lon) % 30,
    angle,
    illumination: (1 - Math.cos((angle * Math.PI) / 180)) / 2,
    phase: phaseFromAngle(angle),
  };
}

// Times when the Sun enters each sign, for the quiz's sun-sign lookup.
// Returns [[minutesSinceEpochUTC, signIndex], ...] sorted.
export function sunIngresses(fromYear, toYear) {
  const out = [];
  let t = A.MakeTime(new Date(Date.UTC(fromYear - 1, 11, 1)));
  const end = new Date(Date.UTC(toYear + 1, 0, 1)).getTime();
  // Start with the sign boundary just after t
  let lon = Math.ceil(A.SunPosition(t).elon / 30) * 30;
  for (;;) {
    const target = norm(lon);
    const hit = A.SearchSunLongitude(target, t, 40);
    if (!hit || hit.date.getTime() > end) break;
    out.push([Math.round(hit.date.getTime() / 60000), signIndexFromLon(target + 0.5)]);
    t = hit.AddDays(1);
    lon += 30;
  }
  return out;
}

// Pick deterministic, rotating items so consecutive days differ.
const pick = (arr, seed, n) => {
  const res = [];
  for (let i = 0; res.length < Math.min(n, arr.length); i++) {
    const item = arr[(seed + i * 2) % arr.length];
    if (!res.includes(item)) res.push(item);
  }
  return res;
};

// One day of the Daily Beauty Horoscope (evaluated at 12:00 UTC).
export function dailyEntry(dateStr) {
  const d = new Date(`${dateStr}T12:00:00Z`);
  const m = moonAt(d);
  const flavor = MOON_SIGN_FLAVOR[m.sign.id];
  const day = Math.floor(d.getTime() / 86400000);
  const ideas = [...pick(m.phase.ideas, day, 2), flavor.idea];
  const cats = [...new Set([...flavor.categories, ...SIGN_BY_ID[m.sign.id].categories])].slice(0, 3);
  return {
    date: dateStr,
    moonSign: m.sign.id,
    moonSignName: m.sign.name,
    glyph: m.sign.glyph,
    phase: m.phase.id,
    phaseName: m.phase.name,
    phaseIcon: m.phase.icon,
    angle: Math.round(m.angle),
    illum: Math.round(m.illumination * 100),
    theme: `${m.phase.theme} · ${flavor.focus}`,
    line: m.phase.line,
    ideas,
    categories: cats,
  };
}

// Upcoming phase changes (new / first quarter / full / last quarter) — used by weekly drafts.
export function quartersBetween(start, end) {
  const names = ['New Moon', 'First Quarter', 'Full Moon', 'Last Quarter'];
  const out = [];
  let q = A.SearchMoonQuarter(start);
  while (q.time.date < end) {
    const m = moonAt(q.time.date);
    out.push({ name: names[q.quarter], date: q.time.date.toISOString(), moonSign: m.sign.name });
    q = A.NextMoonQuarter(q);
  }
  return out;
}
