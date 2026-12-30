import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import * as L from '../js/lib.js';
import { pattern } from '../js/art.js';
import { Repo, base64ToText, textToBase64 } from '../js/github.js';

const read = (p) => JSON.parse(readFileSync(new URL('../' + p, import.meta.url)));
const site = read('data/site.json'), { recipes } = read('data/recipes.json');

const books = (...r) => L.buildBooks(site, r);
const filled = (list) => list.filter((b) => b.recipes.length).map((b) => b.id);
test('a dessert sits in its cuisine book and the Desserts book', () => {
  assert.deepEqual(filled(books({ title: 'Flan', cuisine: 'Filipino', course: 'Dessert' })), ['filipino', 'desserts']);
});
test('a new cuisine gets its own book once, ignoring case', () => {
  const b = books({ title: 'A', cuisine: 'Italian', course: 'Main' }, { title: 'B', cuisine: 'italian', course: 'Side' });
  assert.equal(b.length, site.books.length + 1);
  const it = b.find((x) => x.id === 'italian');
  assert.equal(it.recipes.length, 2);
  assert.deepEqual([it.color, it.pattern], ['trattoria', 'italian']);
});
test('category books appear only when a recipe needs one, after the cuisines', () => {
  assert.equal(books().length, site.books.length);
  assert.deepEqual(books({ title: 'S', cuisine: 'Thai', course: 'Soup' }).map((b) => b.id), ['mexican', 'filipino', 'american', 'thai', 'desserts', 'soups']);
  assert.deepEqual(filled(books({ title: 'M', cuisine: 'Mexican', course: 'Main' })), ['mexican']);
});
test('every design has a pattern and a color, and unknown cuisines keep theirs', () => {
  const css = readFileSync(new URL('../css/style.css', import.meta.url), 'utf8');
  const all = [...Object.values(L.CUISINE_THEMES), ...Object.values(L.COURSE_THEMES).map((t) => t.slice(1)), ...['Polish', 'Cuban', 'Turkish', 'Persian'].map(L.themeFor)];
  for (const [color, name] of all) {
    assert.ok(css.includes(`.${color}{--c:`), color);
    assert.ok(name === 'dots' || pattern(name, 100, 300, 40) !== pattern('dots', 100, 300, 40), name);
  }
  assert.deepEqual(L.themeFor('Polish'), L.themeFor('polish'));
  for (const c of Object.keys(L.COURSE_THEMES)) assert.ok(L.COURSES.includes(c), c);
});
test('search ignores accents and looks in ingredients', () => {
  const r = [{ title: 'Café de olla', ingredients: ['piloncillo'] }, { title: 'Soup', ingredients: [] }];
  assert.equal(L.search(r, 'cafe').length, 1);
  assert.equal(L.search(r, 'PILONCILLO').length, 1);
  assert.equal(L.search(r, 'cafe soup').length, 0);
});
test('appliance tags filter, and other spellings find them', () => {
  const r = [{ title: 'Lumpia', tools: ['Air fryer'] }, { title: 'Stew', tools: ['Crockpot'] }, { title: 'Toast' }];
  assert.deepEqual(L.search(r, '', { tool: 'Air fryer' }).map((x) => x.title), ['Lumpia']);
  assert.equal(L.search(r, 'airfryer').length, 1);
  assert.equal(L.search(r, 'slow cooker').length, 1);
  for (const x of recipes) for (const t of x.tools || []) assert.ok(L.TOOLS[t], t);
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

test('the remembering page gathers her recipes and only the photos marked as her handwriting', () => {
  const m = L.memoryOf([{ title: 'B', memory: true, photos: [{ src: 'dish.jpg' }, { src: 'card.jpg', card: true }] }, { title: 'A', memory: true }, { title: 'C', photos: [{ src: 'x.jpg', card: true }] }]);
  assert.deepEqual(m.recipes.map((r) => r.title), ['A', 'B']);
  assert.deepEqual(m.cards, [{ src: 'card.jpg', caption: 'B' }]);
});

test('prep and cook times add up, and unclear times are left alone', () => {
  for (const [t, n] of [['45', 45], ['45 min', 45], ['1 hr 20 min', 80], ['1 hour and 5 minutes', 65], ['1 1/2 hrs', 90], ['1½ hr', 90], ['½ hour', 30], ['1.5 h', 90], ['1h30m', 90], ['20-30 min', null], ['overnight', null], ['1 hr, plus chilling', null], ['', null]]) assert.equal(L.toMinutes(t), n, t);
  assert.equal(L.addTimes('15 min', '45 min'), '1 hr');
  assert.equal(L.addTimes('20 min', '1 hr 30 min'), '1 hr 50 min');
  assert.equal(L.addTimes('15 min', '45 min', '4 hr'), '5 hr');
  assert.equal(L.addTimes('10 min', ''), '10 min');
  assert.equal(L.addTimes('10 min', 'overnight'), '');
  for (const r of recipes) if (r.prep) assert.ok(r.time.startsWith(L.addTimes(r.prep, r.cook, r.wait)), r.title);
});
