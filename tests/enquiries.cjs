// Run with node tests/enquiries.cjs. No network requests or real submissions.
const assert = require('node:assert/strict');
const read = file => require('node:fs').readFileSync(require('node:path').join(__dirname, '..', file), 'utf8');
const pages = ['index', 'lessons', 'about', 'join', '404', 'teachers', 'model'];
const urls = new Set();
for (const page of pages) {
  const html = read(page + '.html');
  assert.doesNotMatch(html, /data-teacher-previews-slot|js\/teachers(-data)?\.js|calendly\.com|calendar\.app\.google/);
  assert.match(html, /href="\/?teachers\.html"/);
  const frames = [...html.matchAll(/<iframe [^>]*src="([^"]+)"/g)];
  assert.equal(frames.length, Number(['teachers', 'model'].includes(page)));
  for (const [, src] of frames) {
    assert.match(src, /^https:\/\/docs\.google\.com\/forms\/d\/e\/[\w-]+\/viewform\?embedded=true$/);
    assert(html.includes('href="' + src.split('?')[0] + '"'));
    assert.doesNotMatch(html, /docs\.google\.com\/spreadsheets|\/edit#?responses/);
    urls.add(src);
  }
}
assert.equal(urls.size, 2);
assert.match(read('model.html'), /id="consultation"/);
let load, scrolls = 0;
const frame = {
  addEventListener(type, fn) { assert.equal(type, 'load'); load = fn; },
  getBoundingClientRect: () => ({top: -1300, bottom: 620}),
  classList: new Set(),
  scrollIntoView() { scrolls++; }
};
require('node:vm').runInNewContext(read('js/enquiries.js'), {
  document: {querySelectorAll: () => [frame]}, window: {innerHeight: 800}
});
load();
assert.equal(scrolls, 0);
load();
assert.equal(scrolls, 1);
assert(frame.classList.has('has-navigated'));
frame.getBoundingClientRect = () => ({top: 900, bottom: 2000});
load();
assert.equal(scrolls, 1);
console.log('Enquiry routing, public form URLs, direct links and frame navigation passed.');
