// Plain functions with no page access, so they can be tested with `npm test`.

export const COURSES = ['Breakfast', 'Appetizer', 'Snack', 'Soup', 'Salad', 'Main', 'Side', 'Bread', 'Dessert', 'Drink', 'Sauce'];

// Appliances a recipe can be tagged with. `also` holds other words people search for.
export const TOOLS = {
  'Air fryer': { color: 'mint', also: 'airfryer air-fryer' },
  'Ninja Creami': { short: 'Creami', color: 'periwinkle', also: 'ice cream maker' },
  Crockpot: { color: 'coral', also: 'crock pot crock-pot slow cooker' },
  'Rice cooker': { color: 'butter', also: 'ricecooker' },
};

// Ready-made book designs: [color, pattern]. Colors are in css/style.css, patterns in js/art.js.
export const CUISINE_THEMES = {
  Mexican: ['mint', 'papel'], Filipino: ['ube', 'parol'], American: ['sky', 'gingham'],
  Italian: ['trattoria', 'italian'], French: ['tricolor', 'french'], Spanish: ['marigold', 'tiles'], Greek: ['aegean', 'greek'],
  Mediterranean: ['aqua', 'olives'], Indian: ['saffron', 'indian'], Chinese: ['lantern', 'chinese'], Japanese: ['sakura', 'japanese'],
  Korean: ['taegeuk', 'taegeuk'], Thai: ['lilac', 'elephants'], Vietnamese: ['sage', 'hats'], Caribbean: ['turquoise', 'palms'],
  Hawaiian: ['hibiscus', 'hibiscus'], Southern: ['coral', 'gingham'],
};
// These courses get a book of their own as soon as one recipe uses them. Mains and sides stay in their cuisine books.
export const COURSE_THEMES = {
  Breakfast: ['Breakfast', 'peach', 'eggs'], Appetizer: ['Appetizers', 'periwinkle', 'snacks'], Snack: ['Snacks', 'rose', 'dots'],
  Soup: ['Soups', 'aqua', 'bowls'], Salad: ['Salads', 'sage', 'leaves'], Bread: ['Breads', 'marigold', 'wheat'],
  Dessert: ['Desserts', 'butter', 'icing'], Drink: ['Drinks', 'coral', 'citrus'], Sauce: ['Sauces', 'mint', 'chilis'],
};
const SPARE_COLORS = ['peach', 'periwinkle', 'aqua', 'sage', 'orchid', 'marigold', 'coral', 'rose'];
const SPARE_PATTERNS = ['blossoms', 'dots', 'hearts', 'stripes', 'tiles'];

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

const plain = (s) => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

export const slug = (s) =>
  plain(s).replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60).replace(/-+$/, '') || 'recipe';

export function uniqueId(title, taken) {
  const base = slug(title);
  let id = base;
  for (let n = 2; taken.includes(id); n++) id = `${base}-${n}`;
  return id;
}

// Only ever link to normal web addresses.
export function safeLink(url) {
  try {
    const u = new URL(String(url).trim());
    return u.protocol === 'https:' || u.protocol === 'http:' ? u.href : '';
  } catch { return ''; }
}

// A recipe holds up to 4 photos: [{ src, caption }]. `photo` is the one used as the thumbnail.
export const MAX_PHOTOS = 4;
export const photosOf = (r) => (r?.photos?.length ? r.photos : r?.photo ? [{ src: r.photo, caption: '' }] : []);

// The page that remembers Grandma: recipes marked as hers, and photos marked as her handwriting.
export const MEMORY = 'remembering';
export function memoryOf(recipes) {
  const hers = recipes.filter((r) => r.memory).sort((a, b) => a.title.localeCompare(b.title));
  return { recipes: hers, cards: hers.flatMap((r) => photosOf(r).filter((p) => p.card).map((p) => ({ src: p.src, caption: p.caption || r.title }))) };
}

// "1 hr 20 min", "1 1/2 hours" or "45" to minutes. Anything it can't be sure of, like "20-30 min", gives null.
export function toMinutes(text) {
  const t = plain(text).trim().replace(/\s*([¼½¾])/g, (_, f) => ` ${{ '¼': '1/4', '½': '1/2', '¾': '3/4' }[f]}`).trim();
  const n = '(\\d+ \\d/\\d|\\d/\\d|\\d*\\.\\d+|\\d+)';
  const m = t && t.match(new RegExp(`^(?:${n}\\s*(?:hours?|hrs?|h)\\.?)?(?:\\s*(?:and\\s+)?${n}\\s*(?:minutes?|mins?|m)?\\.?)?$`));
  if (!m) return null;
  const value = (s) => (s || '0').split(' ').reduce((sum, p) => { const [a, b = 1] = p.split('/'); return sum + a / b; }, 0);
  return Math.round(value(m[1]) * 60 + value(m[2])) || null;
}
export const sayTime = (min) => [min >= 60 && `${Math.floor(min / 60)} hr`, min % 60 && `${min % 60} min`].filter(Boolean).join(' ');
// Prep, cook and waiting added together, or '' if any of them can't be read.
export function addTimes(...times) {
  const parts = times.filter((t) => String(t ?? '').trim()).map(toMinutes);
  return parts.length && !parts.includes(null) ? sayTime(parts.reduce((a, b) => a + b)) : '';
}

const courseRank = (c) => { const i = COURSES.indexOf(c); return i < 0 ? 99 : i; };

// Any cuisine without a ready-made design gets one from its name, so it always looks the same.
export function themeFor(cuisine) {
  const ready = Object.keys(CUISINE_THEMES).find((c) => plain(c) === plain(cuisine));
  if (ready) return CUISINE_THEMES[ready];
  let n = 0;
  for (const ch of plain(cuisine)) n = (n * 31 + ch.charCodeAt(0)) >>> 0;
  return [SPARE_COLORS[n % SPARE_COLORS.length], SPARE_PATTERNS[Math.floor(n / 8) % SPARE_PATTERNS.length]];
}

// A book is a cuisine or a course, so one recipe can sit in two books.
// Books in site.json always show. The rest appear once a recipe needs them.
export function buildBooks(site, recipes) {
  const books = site.books.map((b) => ({ ...b }));
  const ids = books.map((b) => b.id);
  const add = (book) => { const id = uniqueId(book.name, ids); ids.push(id); books.push({ id, ...book }); };
  const known = new Set(books.filter((b) => b.cuisine).map((b) => plain(b.cuisine)));
  for (const r of recipes) {
    if (!r.cuisine || known.has(plain(r.cuisine))) continue;
    known.add(plain(r.cuisine));
    const [color, pattern] = themeFor(r.cuisine);
    add({ name: r.cuisine, cuisine: r.cuisine, color, pattern });
  }
  for (const [course, [name, color, pattern]] of Object.entries(COURSE_THEMES)) {
    if (!books.some((b) => b.course === course) && recipes.some((r) => r.course === course)) add({ name, course, color, pattern });
  }
  books.sort((a, b) => Number(!a.cuisine) - Number(!b.cuisine)); // cuisines first, then categories
  return books.map((b) => {
    const mine = recipes.filter((r) => b.cuisine ? plain(r.cuisine) === plain(b.cuisine) : r.course === b.course);
    const group = (r) => (b.cuisine ? r.course : r.cuisine) || 'Other';
    mine.sort((x, y) =>
      (b.cuisine ? courseRank(x.course) - courseRank(y.course) : group(x).localeCompare(group(y))) ||
      x.title.localeCompare(y.title));
    return { ...b, recipes: mine, group };
  });
}

export function homeBook(books, recipe) {
  return books.find((b) => b.cuisine && b.recipes.includes(recipe)) || books.find((b) => b.recipes.includes(recipe));
}

export function search(recipes, query, filter) {
  const words = plain(query).split(/\s+/).filter(Boolean);
  return recipes.filter((r) => {
    if (filter?.course && r.course !== filter.course) return false;
    if (filter?.origin && r.origin !== filter.origin) return false;
    if (filter?.tool && !r.tools?.includes(filter.tool)) return false;
    const text = plain([r.title, r.cuisine, r.course, r.from, r.note, ...(r.ingredients || []), ...(r.tools || []).flatMap((t) => [t, TOOLS[t]?.also])].join(' '));
    return words.every((w) => text.includes(w));
  }).sort((a, b) => {
    const hit = (r) => (words.length && words.every((w) => plain(r.title).includes(w)) ? 0 : 1);
    return hit(a) - hit(b) || a.title.localeCompare(b.title);
  });
}

// Form text to list. A line ending in ":" stays as a small heading.
export const toIngredients = (text) =>
  text.split('\n').map((l) => l.replace(/^\s*[-•*]\s+/, '').trim()).filter(Boolean);
export const toSteps = (text) =>
  text.split('\n').map((l) => l.replace(/^\s*(?:[-•*]\s+|(?:step\s*)?\d+\s*[.):]\s+)/i, '').trim()).filter(Boolean);

export const isHeading = (line) => /:$/.test(line) && line.length < 50;

// Split into sections: [{ title, items }]
export function sections(lines) {
  const out = [];
  for (const line of lines || []) {
    if (isHeading(line)) out.push({ title: line.slice(0, -1), items: [] });
    else {
      if (!out.length) out.push({ title: '', items: [] });
      out.at(-1).items.push(line);
    }
  }
  return out;
}

// #book  or  #book--recipe
export const toHash = (book, recipe) => '#' + book + (recipe ? '--' + recipe : '');
export function fromHash(hash) {
  const [book, recipe] = decodeURIComponent(hash.replace(/^#/, '')).split('--');
  return { book: book || '', recipe: recipe || '' };
}
