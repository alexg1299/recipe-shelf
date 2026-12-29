import test from 'node:test';
import assert from 'node:assert/strict';
import { parseIngredient, stepsWithAmounts } from '../js/amounts.js';

const run = (ing, ...steps) => stepsWithAmounts(ing, steps).map((s) => s.map((p) => p.text + (p.amount ? ` (${p.amount})` : '')).join(''));
const amount = (s) => parseIngredient(s)?.amount;

test('reads amounts', () => {
  assert.equal(amount('1 1/2 lb tomatillos, husked'), '1 1/2 lb');
  assert.equal(amount('1½ cups flour'), '1½ cups');
  assert.equal(amount('200g flour'), '200g');
  assert.equal(amount('2-3 tbsp oil'), '2-3 tbsp');
  assert.equal(amount('1 can (14 oz) coconut milk'), '1 can, 14 oz');
  assert.equal(amount('1 (15 oz) can black beans'), '1, 15 oz can');
  assert.equal(amount('4 garlic cloves, minced'), '4 cloves');
  assert.equal(amount('a pinch of salt'), 'a pinch');
  assert.equal(amount('1 cup plus 2 tbsp sugar'), '1 cup plus 2 tbsp');
  assert.equal(amount('2 green onions'), '2');
  assert.equal(amount('Salt to taste'), undefined);
});
test('adds the amount once, at the first mention', () =>
  assert.deepEqual(run(['1/2 cup soy sauce'], 'Add the soy sauce.', 'Stir the soy sauce.'), ['Add the soy sauce (1/2 cup).', 'Stir the soy sauce.']));
test('stays quiet when two ingredients share a name', () => {
  assert.deepEqual(run(['3/4 cup brown sugar', '1/2 cup coconut sugar'], 'Add the sugar.'), ['Add the sugar.']);
  assert.deepEqual(run(['6 tbsp butter', '2 tbsp melted butter'], 'Melt the butter.'), ['Melt the butter.']);
  assert.deepEqual(run(['3/4 cup brown sugar', '3/4 cup white sugar'], 'Beat in both sugars.'), ['Beat in both sugars.']);
});
test('does not mistake other things for the ingredient', () => {
  assert.deepEqual(run(['2 tomatoes'], 'Pour in the tomato mixture.'), ['Pour in the tomato mixture.']);
  assert.deepEqual(run(['6 tbsp butter'], 'Butter a dish.', 'Melt the butter.'), ['Butter a dish.', 'Melt the butter (6 tbsp).']);
  assert.deepEqual(run(['1 cup water'], 'Soak in warm water.', 'Add the water.'), ['Soak in warm water.', 'Add the water (1 cup).']);
  assert.deepEqual(run(['1 cinnamon stick'], 'Stir so it does not stick.'), ['Stir so it does not stick.']);
});
test('respects amounts already written, and parts', () => {
  assert.deepEqual(run(['1 cup sugar'], 'Add 1/4 cup sugar.', 'Add the rest of the sugar.'), ['Add 1/4 cup sugar.', 'Add the rest of the sugar.']);
  assert.deepEqual(run(['1 head garlic'], 'Add half the garlic.'), ['Add half the garlic (1 head total).']);
});
test('chunks and scoops', () => {
  assert.deepEqual(run(['2 cups ripe mango chunks'], 'Blend the mango.'), ['Blend the mango (2 cups).']);
  assert.equal(amount('4 scoops ube ice cream'), '4 scoops');
});
test('never changes the words of a step', () => {
  const s = 'Añade the jalapeños, then <stir> & rest.';
  assert.equal(stepsWithAmounts(['2 jalapeños'], [s])[0].map((p) => p.text).join(''), s);
});
