/* Shared by every page except lite.html: header, page links, search, loading of data.json, cards and photos.
   To change the header, the page links or the footer on all pages, change them here once. */

const $ = id => document.getElementById(id);
const { E, T, old, st: rs, lb } = GB;
const PARAMS = new URLSearchParams(location.search);
const PAGE = document.currentScript.dataset.page;

/* ---------- Pages ---------- */

const ICON = {
  home: 'M3 11 12 4l9 7M5 10v10h5v-6h4v6h5V10',
  roads: 'M8 3 4 21M16 3l4 18M12 4v3M12 10.500v3M12 17v3',
  map: 'M9 4 3 6v14l6-2 6 2 6-2V4l-6 2zM9 4v14M15 6v14',
  incidents: 'M12 4 2.500 20h19zM12 10v4M12 17h.01',
  weather: 'M12 3v18M4.200 7.500l15.600 9M19.800 7.500l-15.600 9',
  response: 'M14 7a4 4 0 0 0 5 5l-8 8a2.800 2.800 0 0 1-4-4l8-8a4 4 0 0 1-1-1zM19 12a4 4 0 0 0 1-5l-3 3-2-2 3-3a4 4 0 0 0-4 2',
  photos: 'M4 7h4l1.500-2h5L16 7h4v12H4zM12 9.500a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7z',
  contacts: 'M6 3h3l2 5-2.500 1.500a11 11 0 0 0 6 6L16 13l5 2v3a3 3 0 0 1-3 3A15 15 0 0 1 3 6a3 3 0 0 1 3-3z',
  more: 'M4 6h16M4 12h16M4 18h16',
  search: 'M10.500 4a6.500 6.500 0 1 0 0 13 6.500 6.500 0 0 0 0-13zM15.500 15.500 21 21',
  district: 'M12 21s-7-6.500-7-12a7 7 0 0 1 14 0c0 5.500-7 12-7 12zM12 6.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5z',
  share: 'M12 15V3M8 7l4-4 4 4M5 12v8h14v-8',
  close: 'M6 6l12 12M18 6 6 18',
  next: 'M9 5l7 7-7 7',
  light: 'M13 2 5 14h6l-1 8 8-12h-6z',
};
const svg = k => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[k]}"/></svg>`;
const PAGES = [
  ['home', './', 'Home'],
  ['roads', 'roads.html', 'Roads'],
  ['map', 'map.html', 'Map'],
  ['incidents', 'incidents.html', 'Incidents'],
  ['weather', 'weather.html', 'Weather'],
  ['response', 'response.html', 'Response'],
  ['photos', 'photos.html', 'Photos'],
  ['contacts', 'contacts.html', 'Contact numbers'],
];
const cur = k => (k === PAGE ? ' aria-current="page"' : '');

/* The header is written straight away, so it shows before the data arrives. */
if (GB.ur) Object.assign(document.documentElement, { lang: 'ur', dir: 'rtl' });
document.currentScript.insertAdjacentHTML('beforebegin', `
<a class="skip" href="#main">Skip to the information</a>
<header class="top"><canvas id="hs" aria-hidden="true"></canvas>
  <a class="brand" href="./"><img src="gov.webp" width="516" height="577" alt="Government of Gilgit-Baltistan"><img src="gbdma.webp" width="192" height="200" alt="GBDMA"><span><b>Gilgit-Baltistan snow emergency</b><span>Gilgit-Baltistan Disaster Management Authority</span></span></a>
  <div class="meta"><div class="upd"><span>Last updated</span> <b id="age"></b> <span id="upd">loading</span></div>
  <div class="tools"><button class="narrow" data-find>${svg('search')}<span class="vh">Search</span></button><button id="lang" data-en></button><a class="btn wide" href="lite.html">Light version</a><button class="wide" data-share>Share</button></div></div>
</header>
<nav class="nav" aria-label="Pages">${PAGES.filter(p => p[0] !== 'contacts').map(p => `<a href="${p[1]}"${cur(p[0])}>${svg(p[0])}<span>${p[2]}</span></a>`).join('')}<button data-find>${svg('search')}<span>Search</span></button><a class="cta" href="contacts.html"${cur('contacts')}>${svg('contacts')}<span>Contact numbers</span></a></nav>
<p class="note" id="off" hidden>No connection. Showing the copy saved on this device.</p>
<p class="note" id="late" hidden><span>This information was last updated more than 24 hours ago. Call the control room to confirm:</span> <a id="latetel"></a></p>`);

/* The rest goes at the end of the page. */
function frame() {
  const tab = ['home', 'roads', 'map', 'contacts'];
  document.body.insertAdjacentHTML('beforeend', `
<footer><div class="wrap"><nav aria-label="All pages">${PAGES.map(p => `<a href="${p[1]}">${p[2]}</a>`).join('')}<a href="lite.html">Light version</a></nav>
<p class="m">Compiled from reports of district administrations, DDMAs, GBDMA, FWO and PMD. Some incident locations are approximate, as marked. District boundaries are indicative only. Live weather by Open-Meteo.com (CC BY 4.0). Place locations © OpenStreetMap contributors. Viewers are counted as totals only by a free service, Abacus. Boundaries by geoBoundaries, roads and rivers © OpenStreetMap contributors.</p></div></footer>
<nav class="tabs" aria-label="Main pages">${PAGES.filter(p => tab.includes(p[0])).map(p => `<a href="${p[1]}"${cur(p[0])}>${svg(p[0])}<span>${p[0] === 'contacts' ? 'Contacts' : p[2]}</span></a>`).join('')}<button data-menu${tab.includes(PAGE) ? '' : ' aria-current="true"'}>${svg('more')}<span>More</span></button></nav>
<dialog class="pop" id="menu" aria-label="More"><ul>
<li><button data-find>${svg('search')}<span>Search</span></button></li>
${PAGES.filter(p => !tab.includes(p[0])).map(p => `<li><a href="${p[1]}"${cur(p[0])}>${svg(p[0])}<span>${p[2]}</span></a></li>`).join('')}
<li><a href="district.html"${cur('district')}>${svg('district')}<span>Your district</span></a></li>
<li><a href="lite.html">${svg('light')}<span>Light version</span></a></li>
<li><button data-share>${svg('share')}<span>Share</span></button></li>
<li><button data-close><span>Close</span></button></li></ul></dialog>
<dialog class="pop" id="find" aria-label="Search"><form method="dialog"><input id="fq" type="search" autocomplete="off" placeholder="Search a road, place or district" aria-label="Search a road, place or district"><button data-close type="button">Close</button></form><div id="fr" aria-live="polite"></div></dialog>
<dialog id="lb" aria-label="Photo"><div class="bar"><span id="ln"></span><button data-g="0" data-l="Close">${svg('close')}</button></div>
<div class="stage" id="ls"><img id="li" alt="" draggable="false"><button class="prev" data-g="-1" data-l="Previous">${svg('next')}</button><button class="next" data-g="1" data-l="Next">${svg('next')}</button></div><p id="lc" aria-live="polite"><span></span> <small></small></p></dialog>`);
}

/* ---------- Words and symbols used on several pages ---------- */

const N = { blocked: 'Closed', working: 'In progress', open: 'Open' };
const ORDER = Object.keys(N);
const COLOR = { blocked: '#dc2c30', working: '#ee8410', open: '#1a9a5a' };
const IS = { Responding: 'Response in progress', Closed: 'Resolved', Reported: 'Reported' };
const PN = { blocked: 'Damaged', working: 'Under restoration', open: 'Restored or working' };
const is = x => (Object.hasOwn(IS, x.status) ? x.status : 'Reported');
const active = x => is(x) !== 'Closed';
const HW = 'Major highways';
const TYPE = {
  Avalanche: 'M2 20 9 6l4 7 3-4 6 11zM17 4h.01M20 7h.01',
  Landslide: 'M3 20h18M4 20 12 6l3 5M17 13h.01M20 17h.01M15 16h.01',
  Power: 'M13 2 5 14h6l-1 8 8-12h-6z',
  'Road closure': 'M4 9h16v6H4zM8 9l-2 6M14 9l-2 6M7 15v5M17 15v5',
  Medical: 'M12 5v14M5 12h14',
  Building: 'M4 21V9l8-5 8 5v12M10 21v-6h4v6',
  Rescue: 'M12 21s-8-5-8-11a4.5 4.5 0 0 1 8-2.500 4.500 4.500 0 0 1 8 2.500c0 6-8 11-8 11z',
};
const icon = (t, s) => `<i class="ic ${s}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${Object.hasOwn(TYPE, t) ? TYPE[t] : 'M12 6v7M12 18h.01'}"/></svg></i>`;
const telHref = n => 'tel:' + String(n).replace(/[^\d+]/g, '');
const tel = n => `<a href="${E(telHref(n))}">${E(n)}</a>`;
const to = (page, o) => page + '?' + new URLSearchParams(o);
const districtLink = d => (d === HW ? `<span>${E(d)}</span>` : `<a href="${E(to('district.html', { d }))}">${E(d)}</a>`);
/* A road or incident belongs to a district directly, or because a highway passes over it. */
const inD = (x, d) => !d || x.district === d || (Array.isArray(x.over) && x.over.includes(d));
const districts = () => [...new Set([...D.directory?.divisions.flatMap(v => v.districts.map(x => x.district)) ?? [], ...D.roads.map(r => r.district)])].filter(d => d !== HW).sort();
const machinery = () => (Array.isArray(D.machinery) ? D.machinery : []);
const power = () => (Array.isArray(D.power) ? D.power : []);
const placed = x => isFinite(x.lat) && isFinite(x.lon);

/* ---------- Photos ---------- */

let PH = [], shown = [], at = 0;
const newest = (a, b) => GB.hours(a[0].date) - GB.hours(b[0].date);
const findPhotos = n => PH.map((p, i) => [p, i]).filter(([p]) => p.for.some(k => n.includes(k))).sort(newest).slice(0, 3);
const pics = n => {
  const a = findPhotos(n);
  return a.length ? `<div class="ph">${a.map(([p, i]) => `<button data-p="${i}"><img loading="lazy" src="photos/${E(p.src)}_t.jpg" alt="${E(p.cap)}"></button>`).join('')}</div>` : '';
};
const tile = ([p, i]) => `<button data-p="${i}"><img loading="lazy" src="photos/${E(p.src)}_t.jpg" alt=""><span>${E(p.cap)}<small>${E(p.date)}</small></span></button>`;
/* The small photo shows at once, then the large one takes its place. */
function showPhoto() {
  const p = PH[shown[at]], img = $('li'), big = new Image(), many = shown.length > 1;
  img.src = `photos/${p.src}_t.jpg`;
  img.alt = T(p.cap);
  big.onload = () => { if (PH[shown[at]] === p) img.src = big.src; };
  big.src = `photos/${p.src}.jpg`;
  $('lc').children[0].textContent = p.cap;
  $('lc').children[1].textContent = p.date;
  $('ln').textContent = many ? `${at + 1} of ${shown.length}` : '';
  document.querySelectorAll('#lb [data-l]').forEach(b => { b.setAttribute('aria-label', T(b.dataset.l)); b.hidden = !many && b.dataset.g !== '0'; });
  if (!$('lb').open) $('lb').showModal();
  /* Loads the next photo in advance */
  if (many) new Image().src = `photos/${PH[shown[(at + 1) % shown.length]].src}.jpg`;
}
const turn = n => { at = (at + n + shown.length) % shown.length; showPhoto(); };
/* Swipe on phones: the photo follows the finger. */
function swipe() {
  const box = $('ls'), img = $('li');
  let from = null, dx = 0;
  const end = () => {
    if (from === null) return;
    from = null;
    img.style.transition = '';
    img.style.transform = '';
    if (Math.abs(dx) > 50) turn((dx < 0) !== GB.ur ? 1 : -1);
  };
  box.onpointerdown = e => { if (e.isPrimary && shown.length > 1 && !e.target.closest('button')) { from = e.clientX; dx = 0; } };
  box.onpointermove = e => { if (from !== null) { dx = e.clientX - from; img.style.transition = 'none'; img.style.transform = `translateX(${dx}px)`; } };
  box.onpointerup = end;
  box.onpointercancel = () => { dx = 0; end(); };
  /* A click on the dark area closes the photo, a swipe does not. */
  box.onclick = e => { if (e.target === box && Math.abs(dx) < 8) $('lb').close(); };
}

/* ---------- Cards ---------- */

/* 1 road, 2 roads */
const many = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
const steps = (n, s) => `<div class="steps ${s}" aria-hidden="true">${[1, 2, 3].map(i => `<i class="${i <= n ? 'y' : ''}"></i>`).join('')}</div>`;
const by = (d, when) => `<div class="by">${districtLink(d)} <span>${E(when)}</span> ${old(when)}</div>`;
const onMap = (kind, name) => `<a class="lnk" href="${E(to('map.html', { [kind]: name }))}">Show on map</a>`;

function machinesOn(road) {
  const a = machinery().flatMap(m => m.sites || []).filter(s => s.road === road);
  return a.length ? `<p><b>Machinery: ${a.reduce((t, s) => t + (+s.n || 0), 0)}</b>. ${a.map(s => `<span>${E(s.kind)}</span>`).join('. ')}.</p>` : '';
}
function roadCard(r) {
  const s = rs(r);
  const photos = findPhotos(r.name).map(x => x[1]);
  return `<article class="road"><div><h3>${E(r.name)}</h3>${by(r.district, r.asof)}</div><div><span class="st tag ${s}">${lb(r)}</span>${steps(ORDER.indexOf(s) + 1, s)}</div>
<div class="tx"><p>${E(r.detail)}</p>${r.eta ? `<p class="eta">Expected time: ${E(r.eta)}</p>` : ''}${machinesOn(r.name)}</div>
<div class="do2">${r.line || placed(r) ? onMap('road', r.name) : ''}${photos.length ? `<button class="linkb" data-ps="${photos}">Photos</button>` : ''}</div></article>`;
}
function incidentCard(x) {
  const s = is(x);
  return `<article class="card"><div class="h">${icon(x.type, s)}<div><h3>${E(x.title)}</h3><div class="by"><span>${E(x.place)}</span> ${districtLink(x.district)} <span>${E(x.when)}</span></div></div></div>
${steps({ Reported: 1, Responding: 2, Closed: 3 }[s], s)}<span class="st tag ${s}">${IS[s]}</span><div><h4>What happened</h4><p>${E(x.detail)}</p></div><div><h4>What is being done</h4><p>${E(x.response)}</p></div>${pics(x.title + ' ' + x.place)}${placed(x) ? `<div class="ft">${onMap('incident', x.title)}</div>` : ''}</article>`;
}
function powerCard(p) {
  const s = rs(p);
  return `<article class="card"><h3>${E(p.name)}</h3><span class="st tag ${s}">${PN[s]}</span><p>${E(p.detail)}</p>${pics(p.name)}<div class="ft">${by(p.district, p.asof)}${placed(p) ? onMap('power', p.name) : ''}</div></article>`;
}
function officeCard(x, link = true) {
  const row = (label, n) => (n ? `<div><span>${label}</span>${tel(n)}</div>` : '');
  return `<div class="card"><h3>${link ? districtLink(x.district) : E(x.district)}</h3><div class="nums">${row('DC office', x.dc)}${row('District control room', x.control)}${row('Police control room', x.police)}</div></div>`;
}
const callList = () => D.contacts.map(c => `<li><a href="${E(telHref(c[1]))}">${svg('contacts')}<span><span>${E(c[0])}</span><b>${E(c[1])}</b></span></a></li>`).join('');
/* Bar with one part for each road status. */
const bar = (roads, max) => `<span class="sg" aria-hidden="true">${ORDER.map(s => {
  const n = roads.filter(r => rs(r) === s).length;
  return n ? `<i class="${s}" style="width:${(100 * n) / max}%"></i>` : '';
}).join('')}</span>`;
function districtRows() {
  const g = districts().map(d => [d, D.roads.filter(r => r.district === d)]), max = Math.max(1, ...g.map(x => x[1].length));
  return g.map(([d, v]) => {
    const n = s => v.filter(r => rs(r) === s).length;
    return `<li><a href="${E(to('district.html', { d }))}"><b>${E(d)}</b>${bar(v, max)}<span class="n">${n('open')} of ${v.length} roads open</span></a></li>`;
  }).join('');
}
const fillDistricts = (sel, value) => {
  sel.length = 1;
  for (const d of districts()) sel.add(new Option(T(d), d));
  sel.value = districts().includes(value) ? value : '';
};
const press = (box, b) => box.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b));
/* Keeps the chosen filters in the address, so a filtered list can be shared. */
function keep(o) {
  const p = new URLSearchParams(Object.entries(o).filter(x => x[1]));
  history.replaceState(null, '', location.pathname + (p.size ? '?' + p : ''));
}

/* ---------- Weather ---------- */

const WP = [['Gilgit', 35.921, 74.314], ['Gahkuch', 36.18, 73.768, 'Ghizer'], ['Aliabad', 36.306, 74.617, 'Hunza'], ['Nagar', 36.262, 74.74], ['Chilas', 35.42, 74.096, 'Diamer'], ['Astore', 35.357, 74.857], ['Skardu', 35.287, 75.655], ['Shigar', 35.423, 75.737], ['Khaplu', 35.163, 76.344, 'Ghanche'], ['Tolti', 35.028, 76.093, 'Kharmang'], ['Babusar', 35.201, 74.047, 'Diamer'], ['Khunjerab', 36.85, 75.42, 'Hunza']];
const WI = {
  sun: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.500 1.500M17.500 17.500 19 19M19 5l-1.500 1.500M6.500 17.500 5 19',
  moon: 'M20 14.500A8.500 8.500 0 1 1 9.500 4a7 7 0 0 0 10.500 10.500z',
  cloud: 'M7 18a4.500 4.500 0 0 1 0-9 6 6 0 0 1 11.300 1.700A3.700 3.700 0 0 1 18 18z',
  fog: 'M4 8h16M4 12h16M6 16h12',
  rain: 'M7 14a4 4 0 0 1 0-8 5.500 5.500 0 0 1 10.500 1.500A3.300 3.300 0 0 1 17 14M8 17l-1 3M12 17l-1 3M16 17l-1 3',
  snow: 'M12 3v18M4.200 7.500l15.600 9M19.800 7.500l-15.600 9M9.500 4.500 12 7l2.500-2.500M9.500 19.500 12 17l2.500 2.500',
};
const wk = (c, d) => c <= 1 ? [d ? 'sun' : 'moon', 'Clear'] : c <= 2 ? ['cloud', 'Partly cloudy'] : c === 3 ? ['cloud', 'Cloudy'] : c <= 48 ? ['fog', 'Fog'] : c <= 67 || (c >= 80 && c <= 82) ? ['rain', 'Rain'] : c <= 77 || c === 85 || c === 86 ? ['snow', 'Snow'] : ['rain', 'Thunderstorm'];
const ws = k => `<svg class="wi" viewBox="0 0 24 24" aria-hidden="true"><path d="${WI[k]}"/></svg>`;
const deg = v => String(Math.round(v)).replace('-', '−') + '°';
const sky = v => v === 'snow' ? `<span class="sn">${ws('snow')}<span>Snow</span></span>` : v === 'cloud' ? `<span>${ws('cloud')}<span>Cloudy</span></span>` : `<span>${E(v)}</span>`;
let W = null, wtry = 0;
async function liveWeather(done) {
  try {
    const q = i => WP.map(p => p[i]).join(',');
    const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${q(1)}&longitude=${q(2)}&current=temperature_2m,weather_code,wind_speed_10m,snowfall,is_day&timezone=Asia%2FKarachi`);
    W = (await r.json()).map((x, i) => ({ i, t: +x.current.temperature_2m, c: +x.current.weather_code, w: +x.current.wind_speed_10m, s: +x.current.snowfall, d: +x.current.is_day, h: x.current.time.replace('T', ', ') })).filter(w => isFinite(w.t));
    wtry = 0;
  } catch (e) {
    if (wtry++ < 5) setTimeout(() => liveWeather(done), 15000);
  }
  done();
}
const weatherNow = a => a?.length
  ? a.map(w => { const k = wk(w.c, w.d); return `<div>${ws(k[0])}<span>${WP[w.i][0]}<small><span>${k[1]}</span>, <span>Wind ${Math.round(w.w)} km/h</span></small></span><b>${deg(w.t)}</b></div>`; }).join('')
  : '<p class="m">Live weather is not available now. See the PMD forecast.</p>';

/* ---------- Loading data.json ---------- */

let D, last = '', draw = () => {};
const getText = async (u, ms) => {
  const r = await fetch(u, { cache: 'no-store', signal: AbortSignal.timeout(ms) });
  if (!r.ok) throw Error(r.status);
  return r.text();
};
function stamp() {
  if (!D) return;
  $('upd').textContent = new Date(D.updated).toLocaleString('en-GB', { timeZone: 'Asia/Karachi', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', hour12: true }) + ' PKT';
  const m = Math.max(0, Math.round((Date.now() - new Date(D.updated)) / 6e4));
  $('age').textContent = m < 60 ? m + ' min ago' : m < 1440 ? Math.floor(m / 60) + ' h ' + (m % 60) + ' min ago' : Math.floor(m / 1440) + ' days ago';
  $('late').hidden = m < 1440;
  $('latetel').href = telHref(D.contacts[1][1]);
  $('latetel').textContent = D.contacts[1][1];
}
function use(t) {
  if (t === last) return;
  D = JSON.parse(t);
  last = t;
  stamp();
  draw();
}
async function load() {
  try {
    const t = await getText('data.json?t=' + Date.now(), 20000);
    JSON.parse(t);
    GB.put('gbdata', t);
    GB.put('gbdatat', Date.now());
    $('off').hidden = true;
    use(t);
  } catch (e) {
    console.error(e);
    const t = GB.get('gbdata');
    if (!D && t) use(t);
    $('off').hidden = !D;
    if (!D) $('main').innerHTML = '<div class="wrap"><p class="empty">The latest position could not be loaded. Please refresh the page.</p></div>';
  }
}
/* Every page calls this once. render() runs again whenever data.json changes. */
async function start(render, { photos = false } = {}) {
  frame();
  events();
  snow();
  await GB.start();
  document.title = T(document.title);
  if (photos) try { PH = JSON.parse(await getText('photos.json?t=' + Date.now(), 8000)).filter(p => Array.isArray(p.for)); } catch (e) { PH = []; }
  draw = render;
  /* Moving between pages: show the copy that is a few minutes old, then check for a newer one. */
  if (Date.now() - GB.get('gbdatat') < 3e5) try { use(GB.get('gbdata')); } catch (e) { last = ''; }
  await load();
  setInterval(load, 300000);
  setInterval(stamp, 60000);
}

/* ---------- Search ---------- */

function results(q) {
  const plain = s => String(s).toLowerCase().replace(/[-–]/g, ' ');
  const words = plain(q).split(/\s+/).filter(Boolean);
  const has = (...a) => { const s = a.map(x => plain(x) + ' ' + plain(T(String(x)))).join(' '); return words.every(w => s.includes(w)); };
  const row = (href, title, sub, end = '') => `<a href="${E(href)}"><span><span>${E(title)}</span>${sub ? `<small>${E(sub)}</small>` : ''}</span>${end}</a>`;
  const group = (name, a) => (a.length ? `<h3>${name}</h3><div>${a.join('')}</div>` : '');
  const pages = PAGES.concat([['district', 'district.html', 'Your district'], ['lite', 'lite.html', 'Light version']]);
  if (!words.length) return `<div class="duo">${group('Districts', districts().map(d => row(to('district.html', { d }), d)))}</div>`;
  return group('Districts', districts().filter(d => has(d)).map(d => row(to('district.html', { d }), d, 'Roads, incidents, weather and contact numbers')))
    + group('Roads', D.roads.filter(r => has(r.name, r.district, r.detail)).sort((a, b) => has(b.name) - has(a.name)).map(r => row(to('roads.html', { q: r.name }), r.name, r.district, `<span class="st ${rs(r)}">${lb(r)}</span>`)))
    + group('Can I travel?', GB.RT.filter(r => has(r[0])).map(r => row(to('./', { route: r[0] }), r[0])))
    + group('Incidents', D.incidents.filter(x => has(x.title, x.place, x.district, x.type)).map(x => row(to('map.html', { incident: x.title }), x.title, x.place, `<span class="st ${is(x)}">${IS[is(x)]}</span>`)))
    + group('Power supply', power().filter(p => has(p.name, p.district)).map(p => row(to('response.html', { d: p.district }) + '#power', p.name, p.district, `<span class="st ${rs(p)}">${PN[rs(p)]}</span>`)))
    + group('Pages', pages.filter(p => has(p[2])).map(p => row(p[1], p[2])))
    || '<p>Nothing found. Try the name of a valley, town or district.</p>';
}
function openFind() {
  $('menu').close();
  if (!D) return;
  $('fr').innerHTML = results($('fq').value);
  $('find').showModal();
  $('fq').select();
}

/* ---------- Buttons ---------- */

function events() {
  document.addEventListener('click', async e => {
    const t = e.target, b = t.closest?.('button, dialog');
    if (!b) return;
    if (b.dataset.p || b.dataset.ps) {
      shown = b.dataset.ps ? b.dataset.ps.split(',').map(Number) : [...b.parentElement.querySelectorAll('[data-p]')].map(x => +x.dataset.p);
      at = b.dataset.ps ? 0 : shown.indexOf(+b.dataset.p);
      showPhoto();
    } else if ('find' in b.dataset) openFind();
    else if ('menu' in b.dataset) $('menu').showModal();
    else if ('close' in b.dataset || t.matches('dialog')) b.closest('dialog').close();
    else if (b.dataset.g) b.dataset.g === '0' ? $('lb').close() : turn(+b.dataset.g);
    else if ('share' in b.dataset) share(b);
  }, true);
  swipe();
  $('fq').oninput = () => ($('fr').innerHTML = results($('fq').value));
  $('find').querySelector('form').onsubmit = e => { e.preventDefault(); $('fr').querySelector('a')?.click(); };
  document.addEventListener('keydown', e => {
    if ($('lb').open && (e.key === 'ArrowLeft' || e.key === 'ArrowRight') && shown.length > 1) turn((e.key === 'ArrowRight') !== GB.ur ? 1 : -1);
    if (e.key === '/' && !e.target.closest('input, select, textarea') && !document.querySelector('dialog[open]')) { e.preventDefault(); openFind(); }
  });
}
async function share(b) {
  const url = location.href, s = b.querySelector('span') || b;
  try {
    if (navigator.share) await navigator.share({ title: document.title, text: D ? T(D.headline) : '', url });
    else {
      await navigator.clipboard.writeText(url);
      s.textContent = 'Link copied';
      setTimeout(() => (s.textContent = 'Share'), 2000);
    }
  } catch (e) {
    if (e.name !== 'AbortError') s.textContent = url;
  }
}

/* ---------- Falling snow in the header ---------- */

const flakes = n => Array.from({ length: n }, () => ({ x: Math.random(), y: Math.random(), r: 0.8 + Math.random() * 1.9, v: 0.5 + Math.random(), a: Math.random() * 6 }));
function fit(c) {
  const q = Math.min(2, devicePixelRatio || 1), w = c.clientWidth, h = c.clientHeight;
  if (c.width !== Math.round(w * q) || c.height !== Math.round(h * q)) { c.width = Math.round(w * q); c.height = Math.round(h * q); }
  const x = c.getContext('2d');
  x.setTransform(q, 0, 0, q, 0, 0);
  x.clearRect(0, 0, w, h);
  x.fillStyle = '#fff';
  return [x, w, h];
}
const extraFrames = []; /* map.js adds its own drawing here */

/* Flakes are drawn once as small pictures and then only moved, so the animation stays smooth on slow phones. */
function flakePictures() {
  const make = (size, paint) => {
    const c = document.createElement('canvas');
    c.width = c.height = size;
    const x = c.getContext('2d');
    x.translate(size / 2, size / 2);
    paint(x, size / 2);
    return c;
  };
  const soft = make(48, (x, r) => {
    const g = x.createRadialGradient(0, 0, 0, 0, 0, r);
    g.addColorStop(0, '#fff');
    g.addColorStop(0.35, '#ffffffe0');
    g.addColorStop(1, '#fff0');
    x.fillStyle = g;
    x.fillRect(-r, -r, 2 * r, 2 * r);
  });
  /* Six equal arms. Each branch is [distance from the centre, length]. */
  const crystal = (branches, heart) => make(96, (x, r) => {
    x.strokeStyle = '#fff';
    x.lineCap = 'round';
    for (let i = 0; i < 6; i++) {
      x.lineWidth = 5;
      x.beginPath();
      x.moveTo(0, 0);
      x.lineTo(0, -r * 0.9);
      x.stroke();
      x.lineWidth = 4;
      for (const [from, len] of branches) for (const side of [-1, 1]) {
        x.beginPath();
        x.moveTo(0, -r * from);
        x.lineTo(side * r * len * 0.87, -r * (from + len * 0.5));
        x.stroke();
      }
      if (heart) {
        x.beginPath();
        x.moveTo(0, -r * heart);
        x.lineTo(r * heart * 0.87, -r * heart * 0.5);
        x.stroke();
      }
      x.rotate(Math.PI / 3);
    }
  });
  return { soft, crystals: [crystal([[0.35, 0.3], [0.6, 0.22]], 0), crystal([[0.5, 0.34]], 0.26), crystal([[0.28, 0.2], [0.48, 0.28], [0.7, 0.16]], 0)] };
}
function snow() {
  const c = $('hs'), still = matchMedia('(prefers-reduced-motion:reduce)').matches, pic = flakePictures();
  const R = (a, b) => a + Math.random() * (b - a);
  let x, w, h, all = [], quiet = [], seen = true, prev = 0, slow = 0, wind = 0;

  /* Far flakes are small, faint and slow. Near ones are larger, faster and show their six arms. */
  const flake = kind => ({
    far: { s: R(1.8, 3.2), v: R(6, 10), o: R(0.4, 0.65), sway: 3 },
    mid: { s: R(3.4, 5.4), v: R(12, 18), o: R(0.55, 0.85), sway: 6 },
    near: { s: R(7, 12), v: R(17, 26), o: R(0.6, 0.9), sway: 9, pic: pic.crystals[Math.floor(R(0, 3))], turn: R(-0.5, 0.5) },
  })[kind];
  function layout() {
    [x, w, h] = fit(c);
    const n = Math.min(1.6, (w * h) / 100000); /* the same thickness of snow on every screen */
    all = [['far', 60], ['mid', 28], ['near', 12]].flatMap(([k, m]) => Array.from({ length: Math.max(4, Math.round(m * n)) }, () => ({ ...flake(k), x: R(0, w), y: R(-20, h), a: R(0, 6.3), k: R(0.4, 0.9) })));
    const box = c.getBoundingClientRect();
    quiet = [...document.querySelectorAll('.brand > span, .upd')].map(e => { const b = e.getBoundingClientRect(); return [b.left - box.left - 6, b.top - box.top - 4, b.right - box.left + 6, b.bottom - box.top + 4]; });
  }
  function paint(t, dt) {
    x.clearRect(0, 0, w, h);
    /* Wind that rises and drops slowly */
    wind = 9 * Math.sin(t / 7000) + 5 * Math.sin(t / 2900 + 1);
    for (const f of all) {
      f.y += f.v * dt;
      f.x += wind * (f.v / 22) * dt;
      if (f.y > h + f.s) { f.y = -f.s; f.x = R(0, w); }
      if (f.x > w + 30) f.x = -20;
      if (f.x < -30) f.x = w + 20;
      const X = f.x + Math.sin((t / 1000) * f.k + f.a) * f.sway;
      /* Snow fades behind the words, so they stay easy to read */
      const near = quiet.some(b => X > b[0] && X < b[2] && f.y > b[1] && f.y < b[3]);
      f.dim = (f.dim ?? 1) + ((near ? 0.22 : 1) - (f.dim ?? 1)) * Math.min(1, dt * 5 + (still ? 1 : 0));
      x.globalAlpha = f.o * f.dim;
      if (f.pic) {
        x.save();
        x.translate(X, f.y);
        x.rotate(f.a + (t / 1000) * f.turn);
        x.drawImage(f.pic, -f.s / 2, -f.s / 2, f.s, f.s);
        x.restore();
      } else x.drawImage(pic.soft, X - f.s / 2, f.y - f.s / 2, f.s, f.s);
    }
  }
  new ResizeObserver(() => { layout(); paint(prev, 0); }).observe(c);
  if (still) return;
  new IntersectionObserver(l => (seen = l.at(-1).isIntersecting)).observe(c);
  const go = t => {
    const dt = Math.min(0.05, (t - prev) / 1000);
    prev = t;
    if (seen && x && !document.hidden) paint(t, dt);
    if (t - slow > 40 && !document.hidden) { slow = t; for (const f of extraFrames) f(t); }
    requestAnimationFrame(go);
  };
  requestAnimationFrame(go);
}

/* ---------- Viewer count. A visit counts once, not again for every page opened inside the site. ---------- */

const AB = 'https://abacus.jasoncameron.dev/', NS = 'gbdma-gb.github.io';
async function CQ(o, k) {
  const r = await fetch(`${AB}${o}/${NS}/${k}`, { cache: 'no-store' });
  if (r.status === 404) return 0;
  if (!r.ok) throw Error(r.status);
  const v = +(await r.json()).value;
  if (!isFinite(v)) throw Error('count');
  return v;
}
const pday = n => new Date(Date.now() - n * 864e5).toLocaleDateString('en-CA', { timeZone: 'Asia/Karachi' });
let au = {}, slot = 0, vday = '';
async function watching() {
  const b = Math.floor(Date.now() / 3e5), first = b !== slot && GB.get('gbw') !== String(b);
  slot = b;
  GB.put('gbw', b);
  const [c, p] = await Promise.all([CQ(first ? 'hit' : 'get', 'w-' + b), CQ('get', 'w-' + (b - 1))]);
  au.now = Math.max(1, c, p);
}
async function history7() {
  au.h = [];
  for (let n = 6; n >= 1; n--) {
    const d = pday(n);
    if (d < '2026-12-31') { au.h.push([d, 0]); continue; }
    const s = GB.get('gbv-' + d);
    let v;
    if (s !== null) v = +s || 0;
    else { v = await CQ('get', 'v-' + d); GB.put('gbv-' + d, v); }
    au.h.push([d, v]);
  }
}
async function viewers(first) {
  if (!first && document.hidden && Math.floor(Date.now() / 3e5) === slot) return;
  try {
    const d = pday(0), newToday = GB.get('gbu') !== d, box = $('aud');
    await watching();
    if (first || d !== vday) {
      const inside = document.referrer.startsWith(location.origin + '/');
      const o = first && (inside || GB.get('gbsk') === '1') ? 'get' : 'hit';
      GB.put('gbsk', '0');
      vday = d;
      if (o === 'hit' || box) { au.v = await CQ(o, 'v-' + d); au.t = await CQ(o, 'total'); }
      if (newToday || box) au.u = await CQ(newToday ? 'hit' : 'get', 'u-' + d);
      GB.put('gbu', d);
      if (box) await history7();
    } else if (box) [au.v, au.t, au.u] = await Promise.all([CQ('get', 'v-' + d), CQ('get', 'total'), CQ('get', 'u-' + d)]);
    if (!box) return;
    const nf = n => n.toLocaleString('en-GB');
    $('a0').textContent = nf(au.now);
    $('a1').textContent = nf(Math.max(1, au.u));
    $('a2').textContent = nf(au.v);
    $('a3').textContent = nf(au.t);
    const a = [...au.h, [d, au.v]], m = Math.max(1, ...a.map(x => x[1]));
    $('a4').innerHTML = a.map(([k, v]) => `<div><strong>${k < '2026-12-31' ? '' : nf(v)}</strong><i style="height:${Math.round((62 * v) / m)}px"></i><em>${new Date(k + 'T12:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</em></div>`).join('');
    box.hidden = false;
  } catch (e) {
    console.warn('Viewer count not available', e.message);
  }
}
if (location.hostname === NS) addEventListener('load', () => { viewers(true); setInterval(viewers, 60000); });
