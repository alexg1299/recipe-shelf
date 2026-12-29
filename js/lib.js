// Plain functions with no page access, so they can be tested with `npm test`.

export const COURSES = ['Breakfast', 'Appetizer', 'Soup', 'Main', 'Side', 'Dessert', 'Drink', 'Sauce'];
const SPARE_COLORS = ['peach', 'rose', 'mint', 'ube', 'sky', 'butter'];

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

const courseRank = (c) => { const i = COURSES.indexOf(c); return i < 0 ? 99 : i; };

// A book is a cuisine or a course, so one recipe can sit in two books.
// A cuisine that has no book in site.json gets one automatically.
export function buildBooks(site, recipes) {
  const books = site.books.map((b) => ({ ...b }));
  const known = new Set(books.filter((b) => b.cuisine).map((b) => plain(b.cuisine)));
  const ids = books.map((b) => b.id);
  let extra = 0;
  for (const r of recipes) {
    if (!r.cuisine || known.has(plain(r.cuisine))) continue;
    known.add(plain(r.cuisine));
    const id = uniqueId(r.cuisine, ids);
    ids.push(id);
    books.push({ id, name: r.cuisine, cuisine: r.cuisine, color: SPARE_COLORS[extra++ % SPARE_COLORS.length], pattern: 'dots' });
  }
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
    const text = plain([r.title, r.cuisine, r.course, r.from, r.note, ...(r.ingredients || [])].join(' '));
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
