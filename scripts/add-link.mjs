// Put a product link she sends onto every card of that product (saved in data/links.json).
//   node scripts/add-link.mjs <product-id> <yesstyle|stylevana> "<Awin link>"
//   node scripts/add-link.mjs <product-id> <shop> --remove
// Then open the printed product page and compare name / shade / size with data/products.mjs before building.
import fs from 'node:fs';
import { PRODUCTS, PARTNERS } from '../data/products.mjs';
import { inspectAwin } from './awin.mjs';

const [id, partner, url] = process.argv.slice(2);
const fail = (m) => { console.error('✗ ' + m); process.exit(1); };
const product = PRODUCTS.find((p) => p.id === id);
if (!product) fail(`unknown product "${id}". Use one of: ${PRODUCTS.map((p) => p.id).join(', ')}`);
if (!PARTNERS[partner]) fail(`unknown shop "${partner}"`);
if (!url) fail('no link given');

const file = 'data/links.json';
const links = JSON.parse(fs.readFileSync(file, 'utf8'));
if (url === '--remove') {
  if (links[id]) { delete links[id][partner]; if (!Object.keys(links[id]).length) delete links[id]; }
} else {
  const r = inspectAwin(partner, url);
  if (!r.ok) fail(r.error);
  links[id] = { ...links[id], [partner]: url };
  console.log(r.short ? '! Short link: the product page cannot be checked without counting a click. Prefer the long link.' : `Product page: ${r.dest}`);
}
fs.writeFileSync(file, JSON.stringify(links, null, 2) + '\n');
console.log(`✓ ${product.brand} ${product.name} / ${PARTNERS[partner].name}: saved`);
