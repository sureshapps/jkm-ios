// Refreshes public/data/merchants.json and public/logos from the public pages of the live app.
// Usage: npm run sync:merchants
import { mkdir, writeFile, rm } from 'node:fs/promises';
import sharp from 'sharp';

const ORIGIN = process.env.JK_ORIGIN ?? 'https://db.jomkumpul.com';
const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'", '#039': "'", nbsp: ' ', rsquo: '\u2019', lsquo: '\u2018', ldquo: '\u201c', rdquo: '\u201d', ndash: '\u2013', mdash: '\u2014', hellip: '\u2026', bull: '\u2022' };
const decode = (s) =>
  s
    .replace(/&(#?\w+);/g, (m, e) => ENTITIES[e] ?? (/^#\d+$/.test(e) ? String.fromCodePoint(Number(e.slice(1))) : m));
const text = (s = '') => decode(s.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
const pick = (html, re) => html.match(re)?.[1];

/** Rich text becomes plain paragraphs, so no remote markup ever reaches the app. */
function paragraphs(html = '') {
  return decode(
    html
      .replace(/<li[^>]*>/gi, '\n\u2022 ')
      .replace(/<\/(p|div|li|h\d|ul|ol)>|<br\s*\/?>/gi, '\n')
      .replace(/<[^>]+>/g, ''),
  )
    .split('\n')
    .map((p) => p.replace(/\s+/g, ' ').trim())
    .filter((p) => p && p !== '\u2022');
}

async function get(url, init) {
  const res = await fetch(url, init);
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return res;
}

async function pool(items, size, fn) {
  const out = [];
  let i = 0;
  await Promise.all(
    Array.from({ length: size }, async () => {
      while (i < items.length) {
        const n = i++;
        out[n] = await fn(items[n]);
      }
    }),
  );
  return out;
}

const page = await get(`${ORIGIN}/all_stores`);
const cookie = page.headers.getSetCookie().map((c) => c.split(';')[0]).join('; ');
const token = pick(await page.text(), /"X-CSRF-TOKEN":\s*"([^"]+)/);
const list = await (
  await get(`${ORIGIN}/nearby_store`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-CSRF-TOKEN': token, cookie },
    body: JSON.stringify({ latitude: 0, longitude: 0, show: 'all', category: '', halal_status: '' }),
  })
).text();
const ids = [...new Set([...list.matchAll(/details\/(\d+)"/g)].map((m) => Number(m[1])))];
if (ids.length === 0) throw new Error('No merchants found. The live page layout may have changed.');

await rm('public/logos', { recursive: true, force: true });
await mkdir('public/logos', { recursive: true });
await mkdir('public/data', { recursive: true });

const merchants = await pool(ids, 4, async (id) => {
  const html = await (await get(`${ORIGIN}/details/${id}`)).text();
  const info = (label) => pick(html, new RegExp(`<strong>${label}</strong>\\s*<p>([\\s\\S]*?)</p>`));
  const ll = html.match(/waze\.com\/ul\?ll=(-?[\d.]+),(-?[\d.]+)/);
  const rows = [...html.matchAll(/<div class="bh-row[^"]*">\s*<span>\s*(\w+)[^<]*<\/span>\s*<span>([\s\S]*?)<\/span>\s*<\/?(?:div|span)/g)];
  const hours = rows.map((r) => {
    const v = text(r[2]);
    return /^\d/.test(v) ? v.split(/\s*-\s*/) : null;
  });
  const about = pick(html, /about-content[^>]*>([\s\S]*?)<\/div>\s*<\/div>\s*<div class="merchant-card-box">/)
    ?? pick(html, /id="aboutFullText"[^>]*>([\s\S]*?)<\/div>/);
  const src = pick(html, /class="shop-logo">\s*<img src="\s*([^"]+?)\s*"/);
  let logo = null;
  if (src?.startsWith(ORIGIN)) {
    try {
      const buf = Buffer.from(await (await get(encodeURI(decode(src)))).arrayBuffer());
      await sharp(buf).rotate().resize(240, 240, { fit: 'contain', background: '#ffffff' }).flatten({ background: '#ffffff' }).webp({ quality: 82 }).toFile(`public/logos/${id}.webp`);
      logo = `logos/${id}.webp`;
    } catch (e) {
      console.warn(`logo ${id}: ${e.message}`);
    }
  }
  return {
    id,
    name: text(pick(html, /<h2>([\s\S]*?)<\/h2>/)),
    category: text(pick(html, /class="merchant-category">([\s\S]*?)<\/div>/)),
    logo,
    earnback: text(pick(html, /class="cashback-badge">([\s\S]*?)<\/div>/)) || null,
    address: text(info('Address')),
    phone: text(info('Contact')),
    halal: text(info('Halal Status')) || 'Not Specified',
    payment: text(info('Payment')) || null,
    about: paragraphs(about),
    hours,
    lat: ll ? Number(ll[1]) : null,
    lng: ll ? Number(ll[2]) : null,
  };
});
merchants.sort((a, b) => a.name.localeCompare(b.name));
await writeFile('public/data/merchants.json', JSON.stringify({ updatedAt: new Date().toISOString(), merchants }));
console.log(`${merchants.length} merchants, ${merchants.filter((m) => m.logo).length} logos`);
