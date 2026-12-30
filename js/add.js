import { addTimes, toMinutes, COURSES, TOOLS, CUISINE_THEMES, MAX_PHOTOS, buildBooks, esc, homeBook, photosOf, safeLink, slug, toHash, toIngredients, toSteps, uniqueId } from './lib.js';
import { DISH_NAMES, dish } from './art.js';
import { Repo, toBase64 } from './github.js';

const $ = (id) => document.getElementById(id);
const KEY = 'recipe-shelf-github', DRAFT = 'recipe-shelf-draft';
const FIELDS = ['title', 'cuisine', 'course', 'from', 'link', 'serves', 'prep', 'cook', 'wait', 'time', 'ingredients', 'steps', 'note', 'art'];
const NEW_CUISINE = '__new__';
const store = {
  get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } },
  drop(k) { try { localStorage.removeItem(k); } catch {} },
};

let recipes = [], site = { books: [] };
let editing = null;      // the recipe being changed
let shots = [];          // up to 4 photos
let thumb = null;        // the one in `shots` used as the thumbnail
let conn = store.get(KEY);

const say = (id, text, bad = false) => { $(id).textContent = text; $(id).classList.toggle('bad', bad); };

/* Connecting */
function showConnection() {
  $('connect-title').textContent = conn ? `Connected to ${conn.owner}/${conn.repo}` : 'Connect to your site';
  $('connect').open = !conn;
  $('forget').hidden = !conn;
  if (conn) { $('owner').value = conn.owner; $('repo').value = conn.repo; $('branch').value = conn.branch; }
}
$('connect-form').onsubmit = async (e) => {
  e.preventDefault();
  const next = { owner: $('owner').value.trim(), repo: $('repo').value.trim(), branch: $('branch').value.trim(), token: $('token').value.trim() };
  say('connect-msg', 'Checking...');
  try {
    const repo = new Repo(next);
    await repo.check();
    recipes = (await repo.read('data/recipes.json')).json.recipes;
    conn = next;
    $('token').value = '';
    const kept = store.set(KEY, conn);
    say('connect-msg', kept ? '' : 'Connected, but this browser won’t remember it after you close the page.');
    showConnection(); drawList(); drawCuisines();
  } catch (err) { say('connect-msg', err.message, true); }
};
$('forget').onclick = () => { conn = null; store.drop(KEY); showConnection(); say('connect-msg', 'Disconnected. You can also delete the key on GitHub.'); };

/* Photos */
// Each is { src, caption } once saved, or { url, bytes, caption } when newly picked.
function drawPreview() { $('preview').innerHTML = dish({ art: $('art').value, course: $('course').value }); }
function drawShots() {
  const hers = isHers();
  $('shots').innerHTML = shots.map((p, i) => `<li data-i="${i}"><img src="${esc(p.url || p.src)}" alt="Photo ${i + 1}">
    <label>Caption (optional) <input id="cap-${i}" maxlength="60" value="${esc(p.caption)}"></label>
    ${hers ? `<label class="pick"><input type="checkbox" name="card" id="card-${i}"${p.card ? ' checked' : ''}> Her handwriting</label>` : ''}
    <div class="bar"><label class="pick"><input type="radio" name="thumb" id="thumb-${i}"${p === thumb ? ' checked' : ''}> Thumbnail</label><button type="button" class="btn" aria-label="Remove photo ${i + 1}">Remove</button></div></li>`).join('');
  $('no-shots').hidden = shots.length > 0;
  $('photo').hidden = shots.length >= MAX_PHOTOS;
}
function setShots(list, thumbSrc) {
  for (const p of shots) if (p.url) URL.revokeObjectURL(p.url);
  shots = list.map((p) => ({ src: p.src, caption: p.caption || '', card: !!p.card }));
  thumb = shots.find((p) => p.src === thumbSrc) || shots[0] || null;
  $('photo').value = ''; say('photo-msg', '');
  drawShots();
}
const shotOf = (el) => shots[el.closest('li').dataset.i];
$('shots').addEventListener('input', (e) => {
  if (e.target.name === 'thumb') thumb = shotOf(e.target);
  else if (e.target.name === 'card') shotOf(e.target).card = e.target.checked;
  else shotOf(e.target).caption = e.target.value;
});
$('shots').onclick = (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  const p = shotOf(b);
  if (p.url) URL.revokeObjectURL(p.url);
  shots = shots.filter((x) => x !== p);
  if (thumb === p) thumb = shots[0] || null;
  say('photo-msg', ''); drawShots(); drawPreview();
};

// Redrawing shrinks big phone photos and leaves out their hidden location data.
async function shrink(file) {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const k = Math.min(1, 1400 / Math.max(img.naturalWidth, img.naturalHeight));
    const c = document.createElement('canvas');
    c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
    const g = c.getContext('2d');
    g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
    g.drawImage(img, 0, 0, c.width, c.height);
    const blob = await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.84));
    return { bytes: new Uint8Array(await blob.arrayBuffer()), url: URL.createObjectURL(blob) };
  } finally { URL.revokeObjectURL(url); }
}
$('photo').onchange = async () => {
  const picked = [...$('photo').files], room = MAX_PHOTOS - shots.length, into = shots;
  let bad = 0;
  $('save').disabled = true;
  say('photo-msg', picked.length ? 'Getting the photos ready...' : '');
  for (const file of picked.slice(0, room)) {
    try { into.push({ ...(await shrink(file)), caption: '' }); } catch { bad++; }
  }
  $('save').disabled = false;
  if (into !== shots) return; // another recipe was opened meanwhile
  thumb ||= shots[0] || null;
  $('photo').value = '';
  const notes = [];
  if (picked.length > room) notes.push(`A recipe holds ${MAX_PHOTOS} photos, so the extra ones were left out.`);
  if (bad) notes.push('This browser can’t open one of those photos. Save it as a JPG or PNG and pick it again.');
  say('photo-msg', notes.join(' '), notes.length > 0);
  drawShots();
};

/* Form */
const toolBoxes = () => [...document.querySelectorAll('[name=tool]')];
const tools = () => toolBoxes().filter((b) => b.checked).map((b) => b.value);
const origin = () => document.querySelector('[name=origin]:checked').value;
// Grandma's recipes get a rose and show on her page. Only family recipes can be hers.
const isHers = () => !!site.memorial && origin() === 'family' && $('memory').checked;
function drawOrigin() {
  $('memory-row').hidden = !site.memorial || origin() !== 'family';
  if (site.memorial) $('memory-label').textContent = `One of ${site.memorial.call}’s recipes`;
  $('from-label').textContent = origin() === 'family' ? 'Whose recipe is it?' : 'Where did you find it?'; $('from').placeholder = origin() === 'family' ? 'Grandma, Tía, Tita...' : 'A website, book or friend';
}

// The total is always the sum of its parts. It can only be typed when all the parts are empty.
const PARTS = ['prep', 'cook', 'wait'];
let typed = ''; // a total typed by hand, put back if the parts are cleared
function drawTime() {
  const box = $('time'), split = PARTS.some((id) => $(id).value.trim());
  for (const id of PARTS) {
    const v = $(id).value.trim();
    $(id).setCustomValidity(v && toMinutes(v) === null ? 'Write this like 20 min or 1 hr 30 min, or leave it empty.' : '');
  }
  if (split) box.value = addTimes(...PARTS.map((id) => $(id).value));
  else if (box.readOnly) box.value = typed;
  else typed = box.value;
  box.readOnly = split;
  $('time-hint').textContent = split
    ? 'The total adds itself up. Write times like 20 min or 1 hr 30 min. Waiting is for things like chilling or marinating.'
    : 'Fill in prep, cook or waiting (like chilling or marinating) and the total adds itself up. If you only know the total, fill in just that.';
}
for (const id of [...PARTS, 'time']) $(id).onchange = () => { if (/^\d+$/.test($(id).value.trim())) $(id).value = $(id).value.trim() + ' min'; drawTime(); };

function fill(r = {}) {
  for (const f of FIELDS) $(f).value = Array.isArray(r[f]) ? r[f].join('\n') : r[f] || '';
  if (!$('course').value) $('course').value = 'Main';
  $(r.origin === 'found' ? 'o-found' : 'o-family').checked = true;
  for (const box of toolBoxes()) box.checked = !!r.tools?.includes(box.value);
  $('memory').checked = !!r.memory;
  setShots(photosOf(r), r.photo);
  typed = ''; $('time').readOnly = false;
  drawOrigin(); drawPreview(); syncCuisine(); drawTime();
}
function start(r) {
  editing = r || null;
  $('heading').textContent = r ? 'Edit recipe' : 'Add a recipe';
  $('save').textContent = r ? 'Save changes' : 'Save recipe';
  $('fresh').hidden = !r;
  fill(r || store.get(DRAFT) || {});
  say('save-msg', '');
}
$('recipe').addEventListener('input', (e) => {
  drawTime();
  drawOrigin(); drawPreview();
  if (!editing) store.set(DRAFT, { ...Object.fromEntries(FIELDS.map((f) => [f, $(f).value])), origin: origin(), tools: tools(), memory: isHers() });
});
$('recipe').addEventListener('change', (e) => { if (e.target.id === 'memory' || e.target.name === 'origin') drawShots(); });
$('fresh').onclick = () => { history.replaceState(null, '', location.pathname); start(); scrollTo(0, 0); };

$('recipe').onsubmit = async (e) => {
  e.preventDefault();
  if (!conn) { $('connect').open = true; $('connect').scrollIntoView(); return say('connect-msg', 'Connect first, then save. What you typed is still here.', true); }
  const v = Object.fromEntries(FIELDS.map((f) => [f, $(f).value.trim()]));
  if (v.link && !safeLink(v.link)) return say('save-msg', 'That link doesn’t look right. It should start with https://', true);
  const known = [...site.books.map((b) => b.cuisine), ...recipes.map((r) => r.cuisine)].find((c) => c && slug(c) === slug(v.cuisine));
  const entry = { ...v, cuisine: known || v.cuisine, origin: origin(), tools: tools(), ingredients: toIngredients(v.ingredients), steps: toSteps(v.steps) };
  const hers = isHers();
  if (hers) { entry.memory = true; entry.from ||= site.memorial.call; }
  const repo = new Repo(conn), old = editing;
  $('save').disabled = true;
  try {
    const list = [...shots], top = thumb;
    for (const [i, p] of list.entries()) {
      if (p.src) continue; // already on GitHub, maybe from an earlier try
      say('save-msg', `Uploading photo ${i + 1} of ${list.length}...`);
      const path = `photos/${slug(v.title)}-${Date.now().toString(36)}${i}.jpg`;
      await repo.write(path, toBase64(p.bytes), `Add photo for ${v.title}`);
      p.src = path;
    }
    entry.photos = list.map((p) => ({ src: p.src, caption: p.caption.trim(), ...(hers && p.card ? { card: true } : {}) }));
    entry.photo = top?.src || '';
    say('save-msg', 'Saving the recipe...');
    let id;
    recipes = await repo.changeRecipes((now) => {
      if (old && now.some((r) => r.id === old.id)) {
        id = old.id;
        return now.map((r) => (r.id === id ? { id, ...entry } : r));
      }
      id = uniqueId(v.title, now.map((r) => r.id));
      return [...now, { id, ...entry }];
    }, `${old ? 'Update' : 'Add'} ${v.title}`);
    tidy(repo, photosOf(old).filter((p) => !entry.photos.some((x) => x.src === p.src)), v.title);
    if (!old) store.drop(DRAFT);
    history.replaceState(null, '', location.pathname);
    start(); drawList(); drawCuisines();
    $('save-msg').innerHTML = `Saved ${esc(v.title)}. It will be on the site in a minute or two: <a href="index.html${toHash(homeBook(buildBooks(site, recipes), recipes.find((r) => r.id === id)).id, id)}">see it on the shelf</a>.`;
  } catch (err) {
    say('save-msg', err.message + ' Nothing you typed was lost.', true);
  } finally { $('save').disabled = false; }
};

// Clear out photos the recipe no longer uses. One at a time, because GitHub refuses overlapping commits.
async function tidy(repo, photos, title) {
  for (const p of photos) await repo.remove(p.src, `Remove old photo of ${title}`).catch(() => {});
}

/* List */
function drawList() {
  $('list').innerHTML = [...recipes].sort((a, b) => a.title.localeCompare(b.title)).map((r) =>
    `<li data-id="${esc(r.id)}"><span>${esc(r.title)}<small>${esc([r.cuisine, r.course].filter(Boolean).join(', '))}${r.sample ? ' (sample)' : ''}</small></span><button type="button" class="btn" data-do="edit" aria-label="Edit ${esc(r.title)}">Edit</button><button type="button" class="btn" data-do="delete" aria-label="Delete ${esc(r.title)}">Delete</button></li>`).join('');
}
$('list').onclick = async (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  const r = recipes.find((x) => x.id === b.closest('li').dataset.id);
  if (b.dataset.do === 'edit') { start(r); return scrollTo(0, 0); }
  if (b.dataset.do === 'delete') {
    b.dataset.do = 'sure'; b.textContent = 'Really delete?'; b.setAttribute('aria-label', `Really delete ${r.title}?`);
    return setTimeout(() => { if (b.isConnected && !b.disabled) drawList(); }, 5000);
  }
  if (!conn) { $('connect').open = true; $('connect').scrollIntoView(); return say('connect-msg', 'Connect first, then delete.', true); }
  b.disabled = true; say('list-msg', `Deleting ${r.title}...`);
  try {
    const repo = new Repo(conn);
    recipes = await repo.changeRecipes((now) => now.filter((x) => x.id !== r.id), `Delete ${r.title}`);
    tidy(repo, photosOf(r), r.title);
    if (editing?.id === r.id) start();
    say('list-msg', `Deleted ${r.title}. It will leave the site in a minute or two.`);
  } catch (err) { say('list-msg', err.message, true); }
  drawList();
};

function drawCuisines() {
  const names = new Set([...site.books.map((b) => b.cuisine), ...recipes.map((r) => r.cuisine)].filter(Boolean));
  const have = new Set([...names].map(slug));
  const more = Object.keys(CUISINE_THEMES).filter((n) => !have.has(slug(n))).sort();
  const list = (all) => [...all].map((n) => `<option value="${esc(n)}">${esc(n)}</option>`).join('');
  $('cuisine-pick').innerHTML = '<option value="">Pick a cuisine</option>' + list(names) + `<optgroup label="More, each with its own book design">${list(more)}</optgroup>` + `<option value="${NEW_CUISINE}">Add a new cuisine...</option>`;
  syncCuisine();
}
// #cuisine holds the value that is saved. It only shows when naming a new cuisine.
function showNewCuisine(on) { $('cuisine').hidden = !on; $('cuisine').required = on; }
function syncCuisine() {
  const v = $('cuisine').value.trim();
  const match = v && [...$('cuisine-pick').options].find((o) => o.value && o.value !== NEW_CUISINE && slug(o.value) === slug(v));
  $('cuisine-pick').value = match ? match.value : v ? NEW_CUISINE : '';
  showNewCuisine(!!v && !match);
}
$('cuisine-pick').oninput = () => {
  const pick = $('cuisine-pick').value, isNew = pick === NEW_CUISINE;
  $('cuisine').value = isNew ? '' : pick;
  showNewCuisine(isNew);
  if (isNew) $('cuisine').focus();
};

/* Start */
$('tools').insertAdjacentHTML('beforeend', Object.keys(TOOLS).map((t) => `<label class="pick"><input type="checkbox" name="tool" id="tool-${slug(t)}" value="${t}"> ${t}</label>`).join(''));
$('course').innerHTML = COURSES.map((c) => `<option>${c}</option>`).join('');
$('art').innerHTML = '<option value="">Match the course</option>' + Object.entries(DISH_NAMES).map(([k, n]) => `<option value="${k}">${n}</option>`).join('');
// On GitHub Pages the address already says whose repo this is.
const gh = location.hostname.match(/^(.+)\.github\.io$/);
if (gh) { $('owner').value = gh[1]; if (location.pathname.split('/')[1]) $('repo').value = location.pathname.split('/')[1]; }
showConnection();
try {
  site = await (await fetch('data/site.json', { cache: 'no-cache' })).json();
  recipes = conn
    ? await new Repo(conn).read('data/recipes.json').then((f) => f.json.recipes)
    : (await (await fetch('data/recipes.json', { cache: 'no-cache' })).json()).recipes;
} catch (err) {
  if (conn) { say('connect-msg', err.message, true); $('connect').open = true; }
  try { recipes = (await (await fetch('data/recipes.json')).json()).recipes; } catch {}
}
drawCuisines(); drawList();
start(recipes.find((r) => r.id === location.hash.slice(1)));
