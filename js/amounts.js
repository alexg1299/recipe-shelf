// Finds each ingredient in the steps and says how much of it to use.
// When it isn't sure which ingredient is meant, it shows nothing rather than guess.

const NUM = String.raw`(?:\d+\s+\d+\/\d+|\d+\s*[¼½¾⅓⅔⅛⅜⅝⅞]|\d+\/\d+|\d*\.\d+|\d+|[¼½¾⅓⅔⅛⅜⅝⅞])`;
const RANGE = String.raw`${NUM}(?:\s*(?:-|–|to|or)\s*${NUM})?`;
const UNIT = String.raw`(?:cups?|c|tablespoons?|tbsps?|tbs|teaspoons?|tsps?|fluid ounces?|fl\.? oz|ounces?|oz|pounds?|lbs?|kilograms?|kg|grams?|g|milligrams?|mg|milliliters?|ml|liters?|litres?|l|quarts?|qts?|pints?|pts?|gallons?|cans?|jars?|packages?|packets?|pkgs?|pks?|bags?|boxes|box|bottles?|cloves?|heads?|sticks?|bunch(?:es)?|sprigs?|stalks?|slices?|pieces?|inch(?:es)?|pinch(?:es)?|dash(?:es)?|handfuls?|splash(?:es)?|drops?|knobs?|scoops?)`;
const PAREN = String.raw`(?:\s*\([^)]*\))?`;
const ONE = String.raw`${RANGE}${PAREN}(?:[\s-]*(?:(?:small|medium|large|heaping|level)\s+)?${UNIT}\b\.?${PAREN})?`;
const AMOUNT = new RegExp(String.raw`^(?:about\s+)?((?:${ONE}(?:\s*(?:\+|plus|and)\s*${ONE})?)|(?:an?\s+(?:(?:small|large|big|good)\s+)?${UNIT}\b))\s*(?:of\s+)?(.*)$`, 'i');

const words = (list) => new Set(list.split(' '));
const DESCRIBE = words('small medium large extra big fresh freshly dried dry soft softened melted cold warm warmed hot room temperature whole white long-grain short-grain medium-grain all-purpose plain unsalted salted kosher sea fine finely coarse coarsely granulated chopped diced minced sliced grated shredded crumbled crushed cooked uncooked raw ripe peeled packed boneless skinless bone-in skin-on thinly thin thick roughly lightly heaping toasted sharp good low-sodium of');
// Too vague, or also a verb, to match without the rest of the name.
const VAGUE = words('stick leaf clove sauce powder piece slice mix seed juice paste extract chip wedge stock topping dressing seasoning half strip sheet cube top');
// After an ingredient, these make it a different thing: "tomato mixture".
const COMPOUND = words('mixture sauce paste powder juice broth stock oil butter flour milk water cream soup batter dough vinegar noodle bread seed stick salt sugar syrup puree filling marinade glaze pan pot bowl dish skillet cooker');
const VERBS = words('butter oil flour salt pepper sugar water season');
const MEAT = words('chicken pork beef turkey lamb duck fish shrimp salmon');
const CUT = words('thigh drumstick breast wing leg shoulder belly loin tenderloin chop rib shank ground stew fillet steak whole piece');

const singular = (w) => {
  if (w === 'leaves') return 'leaf';
  if (w === 'halves') return 'half';
  if (/ies$/.test(w) && w.length > 4) return w.slice(0, -3) + 'y';
  if (/(?:oes|shes|ches|xes)$/.test(w)) return w.slice(0, -2);
  return /[^su]s$/.test(w) ? w.slice(0, -1) : w;
};
const norm = (w) => singular(w.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/['’]s$/, ''));
const WORD = /[\p{L}\p{M}]+(?:['’-][\p{L}\p{M}]+)*/gu;
const split = (s) => (s.match(WORD) || []).map(norm);

export function parseIngredient(line) {
  const m = line.trim().match(AMOUNT);
  if (!m || /^x\s/i.test(m[2])) return null;
  let amount = m[1].trim().replace(/\s*\(([^)]*)\)/g, ', $1 ').replace(/\s+/g, ' ').replace(/ ,/g, ',').trim();
  let name = m[2];
  const aside = (name.match(/\(([^)]*)\)/) || [])[1];
  name = name.replace(/\([^)]*\)/g, ' ').split(',')[0];
  // "4 garlic cloves" reads better as "4 cloves"
  const tail = name.match(/^(.*\S)\s+(cloves?)$/i);
  if (tail) { amount += ' ' + tail[2]; name = tail[1]; }
  if (!name.trim()) return null;
  return { amount, name, aside: aside && !/\d/.test(aside) ? aside : '', divided: /\bdivided\b/i.test(line) };
}

// Every way a step might name this ingredient. rank 0 is its plain name.
function namesFor(ing) {
  const out = new Map();
  const add = (list, rank) => {
    if (!list.length || (list.length === 1 && (VAGUE.has(list[0]) || DESCRIBE.has(list[0]) || list[0].length < 3))) return;
    const k = list.join(' ');
    if (!out.has(k) || out.get(k) > rank) out.set(k, rank);
  };
  const both = /\sand\s/i.test(ing.name); // one amount for two things: "peas and carrots"
  const parts = both ? [ing.name] : ing.name.split(/\sor\s/i);
  if (ing.aside && !both) parts.push(ing.aside);
  for (const part of parts) {
    const all = split(part);
    add(all, 0);
    if (!both) {
      add(all.filter((w) => !DESCRIBE.has(w)), 0);
      for (let i = 1; i < all.length; i++) add(all.slice(i), 1);
      // "mango chunks" is just "mango" once it's in the steps
      if (/^(?:chunk|cube|piece|wedge)$/.test(all.at(-1))) add(all.slice(0, -1).filter((w) => !DESCRIBE.has(w)), 1);
    }
    const meat = all.find((w) => MEAT.has(w));
    if (meat && all.some((w) => CUT.has(w))) add([meat], 1);
  }
  return out;
}

const HAS_AMOUNT = new RegExp(String.raw`(?:${NUM}|\b(?:one|two|three|four|a|an))[\s-]*(?:(?:small|medium|large)\s+)?(?:${UNIT}\b\.?)?\s*(?:of\s+)?(?:the\s+)?$`, 'i');
const LEFTOVER = /\b(?:rest|remaining|remainder|leftover|reserved|last|more)\s+(?:of\s+)?(?:the\s+)?$/i;
const PARTIAL = /\b(?:half|third|quarter|some|most|part|little|bit|handful|splash|pinch)\s+(?:of\s+)?(?:the\s+)?$/i;

// Returns one list per step: [{ text, amount? }]
export function stepsWithAmounts(ingredients, steps) {
  const items = (ingredients || []).map(parseIngredient).filter(Boolean);
  const lookup = new Map();
  for (const it of items) for (const [name, rank] of namesFor(it)) {
    if (!lookup.has(name)) lookup.set(name, []);
    lookup.get(name).push({ it, rank });
  }
  const find = (name) => {
    const hits = lookup.get(name) || [];
    const exact = hits.filter((h) => h.rank === 0);
    const pick = exact.length ? exact : hits;
    return pick.length === 1 ? pick[0].it : null;
  };
  const used = new Set();

  return (steps || []).map((step) => {
    const toks = [...step.matchAll(WORD)].map((m) => ({ w: norm(m[0]), a: m.index, b: m.index + m[0].length }));
    const out = [];
    let from = 0;
    for (let i = 0; i < toks.length; i++) {
      for (let n = Math.min(6, toks.length - i); n > 0; n--) {
        const run = toks.slice(i, i + n);
        if (run.some((t, k) => k && !/^[\s-]+$/.test(step.slice(run[k - 1].b, t.a)))) continue;
        const name = run.map((t) => t.w).join(' ');
        if (!lookup.has(name)) continue;
        const it = find(name), end = run.at(-1).b, before = step.slice(0, run[0].a), after = step.slice(end);
        const next = after.match(/^[\s-]+/) && toks[i + n];
        i += n - 1;
        if (!it || used.has(it)) break;
        if (next && COMPOUND.has(next.w)) break;
        if (n === 1 && VERBS.has(name) && /^\s+(?:an?|the|your|both|each)\b/i.test(after)) break;
        if (/\b(?:both|all)\s+(?:the\s+)?$/i.test(before) && items.filter((x) => split(x.name).at(-1) === run.at(-1).w).length > 1) break;
        if (name === 'water' && /\b(?:warm|hot|cold|ice|iced|boiling|simmering|salted|pasta|running|tap)\s+$/i.test(before)) break;
        used.add(it);
        if (HAS_AMOUNT.test(before) && !PARTIAL.test(before)) break; // the step already says how much
        if (LEFTOVER.test(before)) break;
        out.push({ text: step.slice(from, end), amount: it.amount + (it.divided || PARTIAL.test(before) ? ' total' : '') });
        from = end;
        break;
      }
    }
    if (from < step.length) out.push({ text: step.slice(from) });
    return out;
  });
}
