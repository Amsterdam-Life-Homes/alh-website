// Tells Bing and the search engines that share with it which pages changed.
// Only after the site is live on the real domain, and only when pages changed:
//   node scripts/indexnow.mjs /blog/some-article /renting
// The key is not a secret: the same text is public in public/f855f11a83a0d25bff83e97d9b1fb3fe.txt.
import fs from 'node:fs';

const KEY = 'f855f11a83a0d25bff83e97d9b1fb3fe';
const { host } = JSON.parse(fs.readFileSync(new URL('../site.config.json', import.meta.url), 'utf8'));
const paths = process.argv.slice(2);
if (!paths.length || !paths.every((p) => p.startsWith('/'))) {
  console.log('Give the paths that changed, for example: node scripts/indexnow.mjs /renting');
  process.exit(1);
}
const check = await fetch(`https://${host}/${KEY}.txt`);
if (!check.ok) {
  console.log('The key file is not on the real domain yet. Nothing sent.');
  process.exit(1);
}
const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host, key: KEY, urlList: paths.map((p) => `https://${host}${p}`) }),
});
console.log(res.status, res.ok ? 'received' : await res.text());
