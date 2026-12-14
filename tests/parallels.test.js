import { test } from 'node:test';
import assert from 'node:assert/strict';

// A tiny DOM: enough for h() in ui.js (createElement, attributes, textContent, append).
class FNode { constructor() { this.children = []; } }
class FText extends FNode { constructor(t) { super(); this.t = String(t); } get text() { return this.t; } }
class FEl extends FNode {
  constructor(tag) { super(); this.tag = tag; this.attrs = {}; this.dataset = {}; }
  setAttribute(k, v) { this.attrs[k] = v; }
  addEventListener() {}
  set textContent(t) { this.children = [new FText(t)]; }
  append(...c) { this.children.push(...c); }
  get text() { return this.children.map((c) => c.text).join(''); }
  all(tag) { return this.children.flatMap((c) => (c instanceof FEl ? [...(c.tag === tag ? [c] : []), ...c.all(tag)] : [])); }
}
globalThis.Node = FNode;
globalThis.document = { createElement: (t) => new FEl(t), createTextNode: (t) => new FText(t) };

const { parallelsSection, SHOWN } = await import('../app/js/parallels.js');

const link = (i) => ({ key: `1.${i}~tao:33`, ref: `1.${i}`, title: `Title ${i}`, on: `shared thought ${i}`, href: `https://meditations.windupworkshop.com/#/m/1.${i}` });
const data = (n) => ({ units: { 33: Array.from({ length: n }, (_, i) => link(i + 1)), 7: [link(1)] } });

test('shows the first 5 links and folds the rest in a details', () => {
  const sec = parallelsSection(33, data(8));
  const lists = sec.all('ul');
  assert.equal(lists[0].all('li').length, SHOWN);
  assert.equal(SHOWN, 5);
  const [details] = sec.all('details');
  assert.equal(details.all('summary')[0].text, '3 more');
  assert.equal(details.all('li').length, 3);
  assert.equal(details.all('a')[0].attrs.href, 'https://meditations.windupworkshop.com/#/m/1.6');
  assert.match(lists[0].all('li')[0].text, /1\.1 Title 1shared thought 1/);
  assert.equal(sec.all('h2')[0].text, 'In Meditations');
});

test('5 or fewer links: no details; the credit line links the licence', () => {
  const sec = parallelsSection(33, data(5));
  assert.equal(sec.all('details').length, 0);
  assert.equal(parallelsSection(7, data(5)).all('li').length, 1);
  const credit = sec.all('p').at(-1);
  assert.match(credit.text, /^From the Meditations app’s notes\. CC BY-SA 4\.0\.$/);
  assert.equal(credit.all('a')[0].attrs.href, 'https://creativecommons.org/licenses/by-sa/4.0/');
});

test('a missing file, no unit, or a bad shape renders nothing', () => {
  assert.equal(parallelsSection(33, { units: {} }), null); // what getParallels() gives when the fetch fails
  assert.equal(parallelsSection(33, undefined), null);
  assert.equal(parallelsSection(33, null), null);
  assert.equal(parallelsSection(8, data(3)), null);
  assert.equal(parallelsSection(33, { units: { 33: 'x' } }), null);
  assert.equal(parallelsSection(33, { units: { 33: [{ ref: '1.1', title: 'T', href: 'javascript:alert(1)' }] } }), null);
});

test('getParallels gives an empty file when the fetch fails', async () => {
  globalThis.fetch = async () => ({ ok: false, status: 404 });
  const { getParallels } = await import('../app/js/data.js');
  assert.deepEqual(await getParallels(), { units: {} });
});

test('the data file shipped with the app has the shape the view reads', async () => {
  const { readFileSync } = await import('node:fs');
  const d = JSON.parse(readFileSync(new URL('../app/data/parallels-meditations.json', import.meta.url), 'utf8'));
  for (const [n, list] of Object.entries(d.units)) {
    assert.ok(n >= 1 && n <= 81);
    for (const p of list) assert.match(p.href, /^https:\/\/meditations\.windupworkshop\.com\/#\/m\//);
  }
  assert.ok(parallelsSection(33, d).all('details').length === 1);
});
