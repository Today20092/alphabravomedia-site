// Run after pnpm run build. Verify the public resource and gear destinations.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { load } from 'cheerio';

const page = route => load(readFileSync(`dist/${route}/index.html`, 'utf8'));
const gear = page('gear');
assert.match(gear('main').text(), /As an Amazon Associate I earn from qualifying purchases/);
assert.equal(gear('[data-gear-item]').length, readdirSync('src/content/gear').filter(file => file.endsWith('.md')).length);
assert.equal(gear('[data-kit]').length, 4, 'Keep all four task-based kits');
assert.equal(gear('#gear-sigma-28-105mm').closest('[data-gear-group]').find('h3').text(), 'On my wishlist');
assert.equal(gear('#gear-sigma-85mm').closest('[data-gear-group]').find('h3').text(), 'What I use');
for (const file of readdirSync('src/content/gear').filter(file => file.endsWith('.md'))) {
  const source = readFileSync(`src/content/gear/${file}`, 'utf8');
  const slug = file.replace(/\.md$/, '').toLowerCase();
  assert.equal(gear(`main a[href="/gear/${slug}"]`).length, 1, `Missing gear ${slug}`);
  const detail = page(`gear/${slug}`);
  const amazon = source.match(/^amazonLink:\s*["']?([^\s"']+)/m)?.[1];
  assert.ok(amazon, `${file}: missing source destination`);
  const buy = gear(`main a[href="${amazon}"]`);
  assert.equal(buy.length, 1, `${slug}: missing direct retailer link`);
  assert.ok(buy.attr('rel').split(/\s+/).includes('sponsored'), `${slug}: qualify paid links`);
  assert.equal(detail(`main a[href="${amazon}"]`).length, 1, `${slug}: changed affiliate destination`);
  assert.match(detail('main').text(), /As an Amazon Associate I earn from qualifying purchases/);
  assert.equal(detail('h1').length, 1);
  for (const anchor of detail('main a[href^="/gear/"]').toArray()) page(detail(anchor).attr('href').replace(/^\//, '').replace(/\/$/, ''));
}
console.log('Gear routes, and affiliate destinations passed.');
