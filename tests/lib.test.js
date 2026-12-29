import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import * as L from '../js/lib.js';
import { Repo, base64ToText, textToBase64 } from '../js/github.js';

const read = (p) => JSON.parse(readFileSync(new URL('../' + p, import.meta.url)));
const site = read('data/site.json'), { recipes } = read('data/recipes.json');

test('a dessert sits in its cuisine book and the Desserts book', () => {
  const books = L.buildBooks(site, recipes);
  const flan = { title: 'Flan', cuisine: 'Filipino', course: 'Dessert', id: 'flan' };
  const held = L.buildBooks(site, [flan]).filter((b) => b.recipes.length).map((b) => b.id);
  assert.deepEqual(held, ['filipino', 'desserts']);
  assert.equal(books.length, site.books.length);
});
test('a new cuisine gets its own book once, ignoring case', () => {
  const books = L.buildBooks(site, [{ title: 'A', cuisine: 'Italian' }, { title: 'B', cuisine: 'italian' }]);
  assert.equal(books.length, site.books.length + 1);
  assert.equal(books.at(-1).recipes.length, 2);
});
test('search ignores accents and looks in ingredients', () => {
  const r = [{ title: 'Café de olla', ingredients: ['piloncillo'] }, { title: 'Soup', ingredients: [] }];
  assert.equal(L.search(r, 'cafe').length, 1);
  assert.equal(L.search(r, 'PILONCILLO').length, 1);
  assert.equal(L.search(r, 'cafe soup').length, 0);
});
test('ids are safe in links and never repeat', () => {
  assert.equal(L.uniqueId("Tía's Jalapeño Dip!", []), 'tias-jalapeno-dip');
  assert.equal(L.uniqueId('Flan', ['flan', 'flan-2']), 'flan-3');
  assert.deepEqual(L.fromHash(L.toHash('filipino', 'leche-flan')), { book: 'filipino', recipe: 'leche-flan' });
});
test('unsafe text and links are neutralised', () => {
  assert.equal(L.esc('<img onerror="x">'), '&lt;img onerror=&quot;x&quot;&gt;');
  assert.equal(L.safeLink('javascript:alert(1)'), '');
  assert.equal(L.safeLink('https://example.com/a'), 'https://example.com/a');
});
test('pasted lists are cleaned without losing amounts', () => {
  assert.deepEqual(L.toIngredients('- 1 cup rice\n\n1.5 lb pork\nSauce:'), ['1 cup rice', '1.5 lb pork', 'Sauce:']);
  assert.deepEqual(L.toSteps('1. Boil\n2) Stir\nStep 3: Eat\n10 minutes later, serve'), ['Boil', 'Stir', 'Eat', '10 minutes later, serve']);
});
test('accents survive saving', () => assert.equal(base64ToText(textToBase64('jalapeño 🍮')), 'jalapeño 🍮'));
test('a save that collides retries on the newest copy', async () => {
  let puts = 0; const saved = [];
  const reply = (status, body) => ({ ok: status < 300, status, json: async () => body });
  const repo = new Repo({ owner: 'a', repo: 'b', token: 't' }, async (url, o) => {
    if (o.method === 'GET') return reply(200, { sha: 's' + puts, content: textToBase64(JSON.stringify({ recipes: puts ? [{ id: 'x' }] : [] })) });
    if (!puts++) return reply(409, {});
    saved.push(JSON.parse(o.body)); return reply(200, {});
  });
  const out = await repo.changeRecipes((r) => [...r, { id: 'new' }], 'm');
  assert.deepEqual(out.map((r) => r.id), ['x', 'new']);
  assert.equal(saved[0].sha, 's1');
});
test('recipes saved with a single photo still work', () => {
  assert.deepEqual(L.photosOf({ photo: 'photos/a.jpg' }), [{ src: 'photos/a.jpg', caption: '' }]);
  assert.deepEqual(L.photosOf({ photo: '', photos: [] }), []);
});
test('saved recipes are complete', () => {
  assert.equal(new Set(recipes.map((r) => r.id)).size, recipes.length);
  for (const r of recipes) {
    assert.ok(r.id && r.title && r.cuisine && r.ingredients.length && r.steps.length, r.title);
    for (const p of L.photosOf(r)) assert.ok(existsSync(new URL('../' + p.src, import.meta.url)), p.src);
    if (r.photo) assert.ok(L.photosOf(r).some((p) => p.src === r.photo), r.title);
    assert.ok(L.photosOf(r).length <= L.MAX_PHOTOS);
  }
});
