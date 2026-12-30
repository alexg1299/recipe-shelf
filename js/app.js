import { addTimes, COURSES, MEMORY, TOOLS, buildBooks, esc, fromHash, homeBook, memoryOf, photosOf, safeLink, search, sections, toHash } from './lib.js';
import { stepsWithAmounts } from './amounts.js';
import { keepAwake, onAwakeChange } from './awake.js';
import { bouquet, bowls, crock, dish, gadget, garland, keepsakes, pattern, plant, roseMark, screenIcon, toolIcon } from './art.js';

const $ = (s) => document.querySelector(s);
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const wide = matchMedia('(min-width: 821px) and (min-height: 501px)');
let site, recipes, books;
let open = null;       // the book being read
let at = 0;            // 0 closed cover, 1 contents, 2+ recipes
let filter = null;
let flight = null;     // the page turn in progress
let owner = false;
const prefs = { awake: false, amounts: true };
try { Object.assign(prefs, JSON.parse(localStorage.getItem('recipe-shelf-prefs'))); } catch {}
try { owner = !!localStorage.getItem('recipe-shelf-github'); } catch {}

const picture = (r, cls = '') => r.photo
  ? `<img class="${cls}" src="${esc(r.photo)}" alt="${esc(r.title)}" loading="lazy">`
  : `<div class="${cls}">${dish(r)}</div>`;
// A small rose marks each of Grandma's recipes.
const mark = (r) => (r.memory && site.memorial ? ` ${roseMark}` : '');
const portrait = (m, alt) => (m.photo ? `<img src="${esc(m.photo)}" alt="${esc(alt)}">` : bouquet);
const count = (n, word = 'recipe') => `${n} ${word}${n === 1 ? '' : 's'}`;

/* ---------- Shelf ---------- */
// Picture frames show different dishes each visit: real photos once two recipes have them.
// Grandma's photo takes the place of the first one.
function frames() {
  const real = recipes.filter((r) => r.photo);
  const pool = [...(real.length > 1 ? real : recipes)];
  const m = site.memorial;
  return ['f1 rose', 'f2 sky'].map((look, i) => {
    if (!i && m) return `<a class="decor memory" href="#${MEMORY}" aria-label="Remembering ${esc(m.name || m.call)}" title="Remembering ${esc(m.call)}"><span class="gold">${portrait(m, '')}</span>${keepsakes}</a>`;
    const [r] = pool.splice(Math.floor(Math.random() * pool.length), 1);
    if (!r) return '';
    return `<a class="decor frame ${look}" href="${toHash(homeBook(books, r).id, r.id)}" aria-label="Open ${esc(r.title)}" title="${esc(r.title)}">${picture(r, 'frame-pic')}</a>`;
  });
}

// A little shelf of appliances, each with a name sign on the wall above it.
// They take turns hopping. Tapping one shows what works in it.
function gadgets() {
  const tools = usedTools();
  return tools.length ? `<div class="gadgets">${tools.map((t) => `<button type="button" class="gadget ${TOOLS[t].color}" data-tool="${esc(t)}" aria-label="Recipes that work in: ${esc(t)}">
    <span class="sign"><svg viewBox="0 0 28 13" aria-hidden="true"><path d="M1 13L14 1l13 12"/></svg><span>${esc(TOOLS[t].short || t)}</span></span>${gadget(t)}</button>`).join('')}</div>` : '';
}
// One appliance hops (about 1 second), then 2 seconds of rest before the next.
let hopper = 0;
setInterval(() => {
  const all = document.querySelectorAll('.gadget');
  if (!all.length || calm.matches || document.hidden || !all[0].offsetParent) return;
  const g = all[hopper++ % all.length];
  g.classList.add('hop');
  setTimeout(() => g.classList.remove('hop'), 2300);
}, 3000);
$('#shelf').addEventListener('click', (e) => {
  const g = e.target.closest('.gadget');
  if (!g) return;
  setFilter({ tool: g.dataset.tool });
  scrollTo(0, 0);
  $('#results').focus({ preventScroll: true });
});

function drawShelf() {
  const [frame1, frame2] = frames();
  $('#shelf').innerHTML = gadgets() + `<div class="books"><div class="decor d1">${bowls}</div>${frame1}` + books.map((b, i) => `
    <a class="spine ${esc(b.color)}" href="${toHash(b.id)}" style="--h:${[286, 304, 274, 296][i % 4]}px" aria-label="Open the ${esc(b.name)} book, ${count(b.recipes.length)}">
      ${pattern(b.pattern, 100, 300, 40)}
      <span class="spine-name${b.name.length > 11 ? ' long' : b.name.length > 8 ? ' slim' : b.name.length > 7 ? ' mid' : ''}">${esc(b.name)}</span>
      <span class="spine-count"><svg viewBox="-24 -22 48 45" aria-hidden="true"><path d="M0 19L-16 3q-8-10 1-18 9-6 15 3 6-9 15-3 9 8 1 18z"/></svg><b>${b.recipes.length}</b></span>
    </a>`).join('') + `<div class="decor d2">${crock}</div><div class="decor d3">${plant}</div>${frame2}</div><div class="trinkets"></div>`;
  new ResizeObserver(fitDecor).observe($('#shelf'));
}

// Decorations sit beside the books if everything fits on one shelf.
// Otherwise they get a shelf of their own underneath.
let fitted = 0;
function fitDecor() {
  const width = $('#shelf').clientWidth;
  if (!width || width === fitted) return;
  fitted = width;
  const row = $('.books'), pick = (...all) => all.map($).filter(Boolean);
  const left = pick('.d1', '.f1', '.memory'), right = pick('.d2', '.d3', '.f2'), extra = $('.f2');
  const bottom = (el) => el.getBoundingClientRect().bottom;
  const fits = (end) => Math.abs(bottom(left[0]) - bottom(end)) < 20; // the round frame sits a little higher
  row.prepend(...left); row.append(...right);
  if (extra) extra.hidden = false;
  if (fits(right.at(-1))) return;
  if (extra) {
    extra.hidden = true; // one frame may fit where two don't
    if (fits($('.d3'))) return;
    extra.hidden = false;
  }
  $('.trinkets').append(...left, ...right);
}

// Decorations sway under the mouse and toss when clicked or tapped.
const decorOf = (e) => e.target.closest?.('.decor:not(.frame, .memory)');
$('#shelf').addEventListener('pointerover', (e) => { if (e.pointerType === 'mouse') decorOf(e)?.classList.add('dance'); });
$('#shelf').addEventListener('click', (e) => { if (!calm.matches) decorOf(e)?.classList.add('toss'); });
// Finish the sway before stopping, so nothing snaps back.
$('#shelf').addEventListener('animationiteration', (e) => { const d = decorOf(e); if (d && !d.matches(':hover')) d.classList.remove('dance'); });
$('#shelf').addEventListener('animationend', (e) => {
  const d = decorOf(e);
  if (!d || d.getAnimations({ subtree: true }).some((a) => a.playState === 'running')) return;
  d.classList.remove('toss');
  if (!d.matches(':hover')) d.classList.remove('dance');
});

// Kinds of food are the books, so the chips only cover what the books can't.
const usedTools = () => Object.keys(TOOLS).filter((t) => recipes.some((r) => r.tools?.includes(t)));
function drawChips() {
  const tools = usedTools();
  $('#chips').innerHTML = `<button type="button" class="chip" id="all" aria-pressed="false">All recipes</button>
    <button type="button" class="chip" id="family" aria-pressed="false"><svg class="heart" viewBox="-19 -18 38 38" aria-hidden="true"><path d="M0 19L-16 3q-8-10 1-18 9-6 15 3 6-9 15-3 9 8 1 18z"/></svg>Family recipes</button>` + (tools.length ? `
    <span class="tool-pick"><select class="chip" id="tool" aria-label="Works in"><option value="" selected disabled hidden>Works in</option>${tools.map((t) => `<option value="${esc(t)}">${toolIcon(t)}${esc(t)}</option>`).join('')}</select><button type="button" id="tool-clear" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></span>` : '');
  $('#all').onclick = () => setFilter(filter?.all ? null : { all: true });
  $('#family').onclick = () => setFilter({ tool: filter?.tool, origin: filter?.origin ? '' : 'family' });
  if (!tools.length) return;
  $('#tool').onchange = (e) => setFilter({ origin: filter?.origin, tool: e.target.value });
  $('#tool-clear').onclick = () => { setFilter({ origin: filter?.origin }); $('#tool').focus({ preventScroll: true }); };
}
function setFilter(next) {
  filter = next?.all || next?.origin || next?.tool ? next : null;
  $('#all').setAttribute('aria-pressed', String(!!filter?.all));
  $('#family').setAttribute('aria-pressed', String(!!filter?.origin));
  if ($('#tool')) { $('#tool').value = filter?.tool || ''; $('#tool').classList.toggle('on', !!filter?.tool);
    $('#tool-clear').hidden = !filter?.tool; $('#tool-clear').setAttribute('aria-label', `Clear ${filter?.tool || 'appliance'}`);
    } // All recipes and Back to shelf clear a pick
  drawResults();
}

// One line of a contents page, for results and Grandma's page
function row(r, facts) {
  const b = homeBook(books, r), page = pageNo(b.recipes.indexOf(r) + 2);
  return `<li><a class="toc hit" href="${toHash(b.id, r.id)}">${picture(r, 'toc-pic')}<span><strong>${esc(r.title)}${mark(r)}</strong><small>${esc(facts.filter(Boolean).join(', '))}</small></span><i></i><b aria-label="page ${page}">${page}</b></a></li>`;
}

function drawResults() {
  const q = $('#q').value.trim();
  const active = !!(q || filter);
  $('#shelf').hidden = active;
  $('#results').hidden = !active;
  $('#clear').hidden = !active;
  if (!active) { $('#found').textContent = ''; return; }
  const hits = search(recipes, q, filter);
  $('#found').textContent = hits.length ? `${count(hits.length)} found` : 'No recipes found';

  // Browsing a tab groups recipes by book. Searching keeps the best matches first.
  const list = q
    ? `<ul>${hits.map((r) => row(r, [r.cuisine, r.course, r.time])).join('')}</ul>`
    : books.map((b) => {
      const mine = b.recipes.filter((r) => hits.includes(r) && homeBook(books, r) === b);
      return mine.length ? `<section class="${esc(b.color)}"><h3>${esc(b.name)}</h3><ul>${mine.map((r) => row(r, [r.course, r.time])).join('')}</ul></section>` : '';
    }).join('');
  const tab = filter?.tool ? filter.tool + (filter.origin ? ' family recipes' : '') : filter?.origin ? 'Family recipes' : 'All recipes';
  const title = !q ? tab : filter && !filter.all ? `“${q}” in ${tab}` : `“${q}”`;
  const color = TOOLS[filter?.tool]?.color || 'rose';
  const empty = filter?.origin && !filter.tool && !q
    ? 'No family recipes yet. Mark one as a family recipe when you add it, and it will show up here.'
    : 'Nothing matches. Try an ingredient, like “chicken”, or go back to the shelf to see the books.';
  $('#results').className = color;
  $('#results').innerHTML = `<div class="page"><h2>${esc(title)}</h2><p class="hits">${count(hits.length)}</p>${hits.length ? list : `<p class="none">${empty}</p>`}</div>`;
}

/* ---------- Pages ---------- */
const listed = (lines, tag, cls, show = esc) => sections(lines).map((s) =>
  `${s.title ? `<h4>${esc(s.title)}</h4>` : ''}${s.items.length ? `<${tag} class="${cls}">${s.items.map((i) => `<li>${show(i)}</li>`).join('')}</${tag}>` : ''}`).join('');
// Steps with "(1/2 cup)" after each ingredient. The checkbox shows or hides them.
function stepList(r) {
  const parts = stepsWithAmounts(r.ingredients, r.steps);
  const byText = new Map(r.steps.map((s, i) => [s, parts[i]]));
  return listed(r.steps, 'ol', 'steps', (s) => byText.get(s).map((p) => esc(p.text) + (p.amount ? `<small class="amt"> (${esc(p.amount)})</small>` : '')).join(''));
}
const tick = (key, label) => `<label class="tick"><input type="checkbox" data-pref="${key}"${prefs[key] ? ' checked' : ''}> ${label}</label>`;
// The phone dozes when the screen may sleep, and is wide awake when it stays on.
const awakeLook = () => `${screenIcon(prefs.awake)}<span><small>Screen</small>${prefs.awake ? 'Stays on' : 'Can sleep'}</span>`;
const awakeButton = () => `<button type="button" class="awake" aria-label="Keep screen on" aria-pressed="${prefs.awake}">${awakeLook()}</button>`;
const pageNo = (i) => i * 2;

function cover(b) {
  return `<div class="cover ${esc(b.color)}">${pattern(b.pattern, 560, 700, 56)}<div class="plate"><span${b.name.length > 11 ? ' class="long"' : ''}>${esc(b.name)}</span><small>${count(b.recipes.length)}</small></div></div>`;
}

// Photos are a little stack of taped-in prints: one on top, the rest peeking out.
function prints(r) {
  const list = photosOf(r), n = list.length;
  if (!n) return `<div class="prints"><div class="print" data-pos="0"><div class="shot">${dish(r)}</div></div></div>`;
  const top = Math.max(0, list.findIndex((p) => p.src === r.photo));
  return `<div class="prints" data-top="${top}">${list.map((p, i) => {
    const pos = (i - top + n) % n;
    return `<button type="button" class="print" data-pos="${pos}"${pos ? ' tabindex="-1" aria-hidden="true"' : ''} aria-label="See the whole photo${p.caption ? `: ${esc(p.caption)}` : ''}"><img class="shot" src="${esc(p.src)}" alt=""><span class="cap">${esc(p.caption || '')}</span></button>`;
  }).join('')}${n > 1 ? `<button type="button" class="flip" aria-label="Next photo"><span>${top + 1} of ${n}</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>` : ''}</div>`;
}

const facts = (list) => list.filter(([, v]) => v).map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('');
// Under the boxes: "(20 min prep + 30 min cook)". Some recipes only have a total.
function timeParts(r) {
  const parts = [r.prep && `${esc(r.prep)} prep`, r.cook && `${esc(r.cook)} cook`, r.wait && `${esc(r.wait)} waiting`].filter(Boolean);
  return parts.length ? `<small class="parts">${parts.map((p, i) => `<span>${i ? '+ ' : '('}${p}${i === parts.length - 1 ? ')' : ''}</span>`).join(' ')}</small>` : '';
}

function spread(b, i) {
  if (i === 0) return { left: '', right: cover(b) };
  if (i === 1) {
    let last = null;
    const rows = b.recipes.map((r, n) => {
      const g = b.group(r);
      const head = g !== last ? `<h3>${esc(b.cuisine && COURSES.includes(g) ? plural(g) : g)}</h3>` : '';
      last = g;
      return `${head}<a class="toc" href="${toHash(b.id, r.id)}">${picture(r, 'toc-pic')}<span>${esc(r.title)}${mark(r)}</span><i></i><b>${pageNo(n + 2)}</b></a>`;
    }).join('');
    const star = b.recipes.find((r) => r.photo) || b.recipes[0];
    return {
      left: `<div class="page front"><h2>${esc(b.name)}</h2>${star ? picture(star, 'front-pic') : dish({ course: b.course }).replace('class="dish"', 'class="dish front-pic"')}<p>From ${esc(site.name)}</p></div>`,
      right: `<div class="page"><h2 class="toc-title">Contents</h2>${rows || '<p>This book is empty. Recipes you add will be listed here.</p>'}<span class="no">3</span></div>`,
    };
  }
  const r = b.recipes[i - 2];
  const link = safeLink(r.link);
  const hers = r.memory && site.memorial;
  const from = r.origin === 'family' ? `Family recipe${r.from ? ` from ${esc(r.from)}` : ''}` : r.from ? `Found: ${esc(r.from)}` : link ? 'A good find' : '';
  return {
    left: `<div class="page recipe-left">${prints(r)}<h2 tabindex="-1">${esc(r.title)}</h2>
      <div class="facts"><div><dl>${facts([['Serves', r.serves], [r.prep || r.cook || r.wait ? 'Total time' : 'Time', addTimes(r.prep, r.cook, r.wait) || r.time], ['Course', r.course]])}</dl>${timeParts(r)}</div>${awakeButton()}</div><p class="awake-msg" role="status" hidden></p>
      ${r.tools?.length ? `<p class="works"><b>Works in</b>${r.tools.map((t) => `<span>${toolIcon(t)}${esc(t)}</span>`).join('')}</p>` : ''}
      ${r.note ? `<p class="note">${esc(r.note)}</p>` : ''}
      ${from || link || hers ? `<p class="from">${hers ? `<a class="tag hers" href="#${MEMORY}">${roseMark}From ${esc(site.memorial.call)}, with love</a>` : from ? `<span class="tag">${from}</span>` : ''}${link ? ` <a href="${esc(link)}" target="_blank" rel="noopener noreferrer">See the original</a>` : ''}</p>` : ''}
      <span class="no">${pageNo(i)}</span></div>`,
    right: `<div class="page"><h3>Ingredients</h3>${listed(r.ingredients, 'ul', 'ing')}<div class="row"><h3>Steps</h3>${tick('amounts', 'Show amounts')}</div>${stepList(r)}<span class="no">${pageNo(i) + 1}</span></div>`,
  };
}
const plural = (c) => ({ Main: 'Mains', Side: 'Sides', Soup: 'Soups', Dessert: 'Desserts', Drink: 'Drinks', Sauce: 'Sauces', Appetizer: 'Appetizers', Snack: 'Snacks', Salad: 'Salads', Bread: 'Breads' })[c] || c;

/* ---------- Remembering Grandma ---------- */
function drawMemory() {
  const m = site.memorial, hers = memoryOf(recipes);
  $('#memory-page').innerHTML = `<div class="her"><div class="gold">${portrait(m, m.name || m.call)}</div>${garland}
      <p>In loving memory of</p><h1 tabindex="-1">${esc(m.name || m.call)}</h1>${m.years ? `<p>${esc(m.years)}</p>` : ''}</div>
    <div>${m.words ? `<p class="words">${esc(m.words)}</p>` : ''}
      <h2>Her recipes</h2>${hers.recipes.length ? `<ul>${hers.recipes.map((r) => row(r, [r.cuisine, r.course])).join('')}</ul>` : '<p>Recipes marked as hers will show up here.</p>'}
      <h2>In her handwriting</h2>${hers.cards.length ? `<div class="cards">${hers.cards.map((p, i) => `<button type="button" data-i="${i}" aria-label="See the whole card: ${esc(p.caption)}"><img src="${esc(p.src)}" alt="" loading="lazy"><span class="cap">${esc(p.caption)}</span></button>`).join('')}</div>` : '<p>Photos of her recipe cards will show up here.</p>'}</div>`;
}
$('#memory').addEventListener('click', (e) => {
  const card = e.target.closest('.cards button');
  if (card) { big = memoryOf(recipes).cards; showBig(Number(card.dataset.i)); $('#viewer').showModal(); }
});

/* ---------- Turning pages ---------- */
function put(s) { $('#left').innerHTML = s.left; $('#right').innerHTML = s.right; showPrefs(); }

async function turn(to, animate = true) {
  if (flight) { flight.finish(); flight = null; }
  const from = at, b = open;
  at = to;
  drawNav();
  const next = spread(b, to);
  const book = $('#book');
  book.classList.toggle('closed', to === 0);
  if (!animate || calm.matches || from === to) { put(next); resetScroll(); return; }

  const cur = spread(b, from), fwd = to > from, leaf = $('#leaf');
  const [front, back] = leaf.children;
  if (wide.matches) {
    front.innerHTML = fwd ? cur.right : next.right;
    back.innerHTML = fwd ? next.left : cur.left;
    put({ left: fwd ? cur.left : next.left, right: fwd ? next.right : cur.right });
  } else {
    const [top, under] = fwd ? [cur, next] : [next, cur];
    front.innerHTML = top.left + top.right;
    back.innerHTML = '<div class="page"></div>';
    put(under);
  }
  resetScroll();
  leaf.hidden = false;
  const frames = [{ transform: 'rotateY(0deg)' }, { transform: 'rotateY(-180deg)' }];
  const a = leaf.animate(fwd ? frames : frames.reverse(), { duration: from === 0 ? 950 : 650, easing: 'cubic-bezier(.45,.05,.3,1)', fill: 'both' });
  flight = a;
  const done = () => { leaf.hidden = true; a.cancel(); };
  a.onfinish = () => { if (flight === a) { flight = null; put(next); } done(); };
}
function resetScroll() {
  $('#left').scrollTop = $('#right').scrollTop = 0;
  if (!wide.matches) scrollTo(0, 0);
}

function drawNav() {
  const last = open.recipes.length + 1;
  const name = (i) => (i === 1 ? 'Contents' : open.recipes[i - 2]?.title);
  const prev = at > 1 ? at - 1 : 0, next = at < last ? at + 1 : 0;
  const link = (i) => (i === 1 ? toHash(open.id) : toHash(open.id, open.recipes[i - 2].id));
  const set = (el, i, arrow) => { el.hidden = !i; if (i) { el.href = link(i); el.querySelector('span').textContent = name(i); el.setAttribute('aria-label', `${arrow} page: ${name(i)}`); } };
  set($('#prev'), prev, 'Previous');
  set($('#next'), next, 'Next');
  $('#end').hidden = !!next; // the last page offers the way out instead
  const r = open.recipes[at - 2];
  $('#contents').hidden = at < 2;
  $('#contents').href = toHash(open.id);
  sayShare('Share', r ? 'Share recipe' : 'Share book');
  $('#edit').hidden = !(owner && r);
  if (r) $('#edit').href = 'add.html#' + r.id;
  document.title = `${r ? r.title : open.name} | ${site.name}`;
}

/* ---------- Photos ---------- */
function flipPhoto(pile, step) {
  const all = [...pile.querySelectorAll('.print')], n = all.length;
  if (n < 2) return;
  const old = all[pile.dataset.top], top = (Number(pile.dataset.top) + step + n) % n;
  const was = getComputedStyle(old).transform;
  pile.dataset.top = top;
  all.forEach((el, i) => {
    const pos = (i - top + n) % n;
    el.dataset.pos = pos; el.tabIndex = pos ? -1 : 0;
    if (pos) el.setAttribute('aria-hidden', 'true'); else el.removeAttribute('aria-hidden');
  });
  pile.querySelector('.flip span').textContent = `${top + 1} of ${n}`;
  if (!calm.matches) old.animate([
    { transform: was, zIndex: 9 },
    { transform: `translateX(${step > 0 ? -38 : 38}%) rotate(${step > 0 ? -9 : 9}deg)`, zIndex: 9, offset: 0.5 },
    { transform: `translateX(${step > 0 ? -38 : 38}%) rotate(${step > 0 ? -9 : 9}deg)`, zIndex: 0, offset: 0.501 },
    { zIndex: 0 },
  ], { duration: 420, easing: 'ease-in-out' });
  $('#where').textContent = `Photo ${top + 1} of ${n}`;
}
let big = [], bigAt = 0;
function showBig(i) {
  bigAt = (i + big.length) % big.length;
  $('#big').src = big[bigAt].src;
  $('#big').alt = big[bigAt].caption || 'Recipe photo';
  $('#big-cap').textContent = big[bigAt].caption || '';
  $('#big-no').textContent = big.length > 1 ? `${bigAt + 1} of ${big.length}` : '';
  for (const id of ['#big-prev', '#big-next']) $(id).hidden = big.length < 2;
}
$('#big-prev').onclick = () => showBig(bigAt - 1);
$('#big-next').onclick = () => showBig(bigAt + 1);
$('#big-close').onclick = () => $('#viewer').close();
$('#viewer').onclick = (e) => { if (e.target === $('#viewer')) $('#viewer').close(); };
$('#book').addEventListener('click', (e) => {
  const pile = e.target.closest('.prints');
  if (!pile || !open) return;
  const print = e.target.closest('button.print');
  if (e.target.closest('.flip') || (print && print.dataset.pos !== '0')) return flipPhoto(pile, 1);
  if (print) { big = photosOf(open.recipes[at - 2]); showBig(Number(pile.dataset.top)); $('#viewer').showModal(); }
});

/* ---------- Cooking settings, remembered on this device ---------- */
let awakeNote = '';
function showPrefs() {
  $('#book').classList.toggle('no-amounts', !prefs.amounts);
  for (const box of document.querySelectorAll('#right [data-pref]')) box.checked = prefs[box.dataset.pref];
  const btn = $('#left .awake'), msg = $('#left .awake-msg');
  if (btn) { btn.innerHTML = awakeLook(); btn.setAttribute('aria-pressed', String(prefs.awake)); }
  if (msg) { msg.textContent = awakeNote; msg.hidden = !awakeNote; }
  floatAwake();
}
$('#book').addEventListener('change', (e) => {
  const key = e.target.dataset.pref;
  if (!key) return;
  setPref(key, e.target.checked);
});
function setPref(key, on) {
  prefs[key] = on;
  try { localStorage.setItem('recipe-shelf-prefs', JSON.stringify(prefs)); } catch {}
  if (key === 'awake') { awakeNote = ''; keepAwake(on); }
  showPrefs();
}
$('#reader').addEventListener('click', (e) => { if (e.target.closest('.awake')) setPref('awake', !prefs.awake); });

// On one-page screens, a small awake phone waits in the corner while its button is
// scrolled out of view. It steps aside for the page buttons at the bottom.
function floatAwake() {
  const btn = $('#left .awake');
  $('#awake-float').hidden = !(open && prefs.awake && btn && !wide.matches &&
    btn.getBoundingClientRect().bottom < 0 && $('.turnbar').getBoundingClientRect().top > innerHeight);
}
addEventListener('scroll', floatAwake, { passive: true });
addEventListener('resize', floatAwake);
$('#awake-float').innerHTML = screenIcon(true);
onAwakeChange((state) => {
  awakeNote = !prefs.awake || state === 'on' ? '' : state === 'unsupported'
    ? 'This browser can’t keep the screen on. Updating your phone or tablet may fix it.'
    : 'The screen can still turn off. If Low Power Mode is on, turn it off, then tap the page to try again.';
  showPrefs();
});

/* ---------- Moving around ---------- */
let cameFrom = 0;
function route() {
  const { book, recipe } = fromHash(location.hash);
  const b = books.find((x) => x.id === book);
  $('#viewer').close();
  const memory = !!site.memorial && book === MEMORY;
  if (!$('#home').hidden) cameFrom = scrollY;
  if (!b || memory) {
    if (flight) { flight.cancel(); flight = null; $('#leaf').hidden = true; }
    const was = open ? `.spine[href="${toHash(open.id)}"]` : $('#memory').hidden ? '' : '.memory';
    keepAwake(false);
    open = null; at = 0;
    $('#reader').hidden = true; $('#home').hidden = memory; $('#memory').hidden = !memory;
    if (memory) {
      drawMemory();
      document.title = `Remembering ${site.memorial.call} | ${site.name}`;
      scrollTo(0, 0);
      $('#memory h1').focus({ preventScroll: true });
      return;
    }
    document.title = site.name;
    if (was) { scrollTo(0, cameFrom); document.querySelector(was)?.focus({ preventScroll: true }); }
    return;
  }
  const n = b.recipes.findIndex((r) => r.id === recipe);
  const to = n < 0 ? 1 : n + 2;
  if (open === b) { turn(to); }
  else {
    open = b; at = 0;
    $('#home').hidden = $('#memory').hidden = true; $('#reader').hidden = false;
    $('#book').className = `book ${b.color}`;
    keepAwake(prefs.awake);
    put(spread(b, 0));
    turn(to);
  }
  $('#where').textContent = to === 1 ? `${b.name} book, contents` : b.recipes[to - 2].title;
}

// The button just says Share. Screen readers also hear what is being shared.
function sayShare(text, label = text) { $('#share span').textContent = text; $('#share').setAttribute('aria-label', label); }
async function share() {
  const url = location.href;
  if (navigator.share && matchMedia('(pointer: coarse)').matches) {
    try { await navigator.share({ title: document.title, url }); return; } catch (e) { if (e.name === 'AbortError') return; }
  }
  try { await navigator.clipboard.writeText(url); sayShare('Link copied'); }
  catch { sayShare('Copy the address above'); }
  setTimeout(() => { if (open) drawNav(); }, 2000);
}

addEventListener('keydown', (e) => {
  if ($('#viewer').open) {
    if (e.key === 'ArrowRight') showBig(bigAt + 1);
    if (e.key === 'ArrowLeft') showBig(bigAt - 1);
    return;
  }
  if (e.key === 'Escape' && !$('#memory').hidden) $('#memory .home').click();
  if (!open || e.altKey || e.ctrlKey || e.metaKey) return;
  if (e.key === 'ArrowRight' && !$('#next').hidden) $('#next').click();
  if (e.key === 'ArrowLeft' && !$('#prev').hidden) $('#prev').click();
  if (e.key === 'Escape') $('#back').click();
});
let sx, sy;
$('#book').addEventListener('touchstart', (e) => { sx = e.touches.length === 1 ? e.touches[0].clientX : null; sy = e.touches[0].clientY; }, { passive: true });
$('#book').addEventListener('touchend', (e) => {
  if (sx == null) return;
  const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
  if (Math.abs(dx) < 60 || Math.abs(dy) > Math.abs(dx) * 0.6) return;
  const pile = e.target.closest?.('.prints');
  if (pile?.querySelector('.flip')) return flipPhoto(pile, dx < 0 ? 1 : -1); // on a stack, swipe through photos
  const b = dx < 0 ? $('#next') : $('#prev');
  if (!b.hidden) b.click();
}, { passive: true });
$('#share').onclick = share;
$('#q').oninput = drawResults;
$('#search').onsubmit = (e) => { e.preventDefault(); $('#q').blur(); };
$('#clear').onclick = () => { $('#q').value = ''; setFilter(null); scrollTo(0, 0); $('.spine')?.focus({ preventScroll: true }); };

async function load(path) {
  const res = await fetch(path, { cache: 'no-cache' });
  if (!res.ok) throw new Error(`${path}: ${res.status}`);
  return res.json();
}
try {
  [site, { recipes }] = await Promise.all([load('data/site.json'), load('data/recipes.json')]);
  books = buildBooks(site, recipes);
  $('#name').textContent = site.name;
  $('#tagline').textContent = site.tagline;
  drawShelf(); drawChips(); drawResults(); route();
  addEventListener('hashchange', route);
} catch (e) {
  console.error(e);
  $('#tagline').textContent = location.protocol === 'file:'
    ? 'Opening the file directly doesn’t work. Run "npm start" in this folder, then go to http://localhost:4173.'
    : 'The recipes didn’t load. Refresh the page to try again.';
}
