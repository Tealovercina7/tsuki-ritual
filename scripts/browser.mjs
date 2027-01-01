// Finds a headless-capable browser: $CHROME, Edge on Windows, or Chrome/Chromium on Linux/macOS (GitHub Actions has google-chrome).
import fs from 'node:fs';
const CANDIDATES = [
  process.env.CHROME,
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium-browser', '/usr/bin/chromium',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
].filter(Boolean);
export const browserPath = () => CANDIDATES.find((p) => fs.existsSync(p)) || null;
export const HEADLESS = ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-sandbox', '--no-first-run'];
