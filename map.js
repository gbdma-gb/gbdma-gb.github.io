/* The map on map.html. Lines of roads, rivers and districts come from geo.json, everything else from data.json. */

let G, map, base = 'sat', tiles, mask, fd = PARAMS.get('d') || '';
/* The map opens with active incidents only. A link to one incident shows all of them. */
let fs = PARAMS.get('incident') ? '' : 'a';
let marks = {}, poly = {}, layers = {}, spots = {}, labels = [], movers = [], byDistrict;
const SMALL = innerWidth < 761;

/* Layers that are on when somebody opens the map for the first time. Their own choice is remembered after that. */
const FIRST = ['dist', 'roads', 'inc'];
let on = FIRST;
try { on = JSON.parse(GB.get('gblay')) || FIRST; } catch (e) {}

/* Places for PMD temperatures, used when live weather is not available, and for snow depth. */
const ST = { Gilgit: [35.921, 74.314], Skardu: [35.287, 75.655], Astore: [35.357, 74.857], Hunza: [36.306, 74.617], Gupis: [36.229, 73.448], Chilas: [35.42, 74.096], Bunji: [35.653, 74.629], Babusar: [35.201, 74.047] };
const SP = { 'Astore, upper areas': [35.05, 74.95], 'Shigar, upper areas': [35.8, 75.45], 'Gilgit side valleys': [36.03, 74.5], 'Kharmang, upper areas': [34.76, 76.1], 'Ghaber, Tangir': [35.75, 73.45], Babusar: [35.201, 74.047], 'Kharmang, lower areas': [35.05, 76.05], 'Skardu city': [35.287, 75.655], 'Shigar, lower areas': [35.423, 75.737], 'Chilas city': [35.42, 74.096], 'Gilgit city': [35.921, 74.314], 'Gupis, 24 hours': [36.229, 73.448], 'Nagar, upper areas': [36.18, 74.85], 'Upper Hunza valleys': [36.7, 74.9] };

/* A light colour for each district. */
const DC = { Ghizer: '#e05fb0', Gilgit: '#f2d52e', Hunza: '#7c5cff', Nagar: '#12b5b0', Shigar: '#c29bff', Skardu: '#29a3e0', Ghanche: '#8d6e63', Kharmang: '#4453d6', Astore: '#c6e03a', Diamer: '#6f8fa8' };
let coloured = false;

const show = x => inD(x, fd) && (!fs || (fs === 'a' ? active(x) : is(x) === fs));
const paused = r => /paus|suspend|withheld/i.test(r.detail);
const flip = a => a.map(p => [p[1], p[0]]);
const pop = { maxWidth: 290 };
const photosIn = n => {
  const a = findPhotos(n);
  return a.length ? pics(n) + `<small>${E(a[0][0].cap)}, ${E(a[0][0].date)}</small>` : '';
};
const room = () => ({ paddingTopLeft: [16, 66], paddingBottomRight: [16, 40] });

/* ---------- Setting up ---------- */

function initMap() {
  map = L.map('map', { zoomSnap: 0.25, minZoom: 6, maxZoom: 17, zoomControl: false, wheelPxPerZoomLevel: 110, wheelDebounceTime: 25, bounceAtZoomLimits: false });
  L.control.zoom({ position: 'bottomright', zoomInTitle: T('Zoom in'), zoomOutTitle: T('Zoom out') }).addTo(map);
  map.attributionControl.setPrefix('');
  const u = 'https://server.arcgisonline.com/ArcGIS/rest/services/';
  tiles = {
    sat: L.tileLayer(u + 'World_Imagery/MapServer/tile/{z}/{y}/{x}', { maxNativeZoom: 16, maxZoom: 18, attribution: 'Imagery © Esri, Maxar, Earthstar Geographics' }),
    ter: L.tileLayer(u + 'World_Shaded_Relief/MapServer/tile/{z}/{y}/{x}', { maxNativeZoom: 13, maxZoom: 18, attribution: 'Terrain © Esri' }),
    st: L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 18, attribution: 'Map © OpenStreetMap contributors' }),
    pl: null,
  };
  tiles.sat.addTo(map);

  /* Everything outside Gilgit-Baltistan is faded. */
  const rings = G.districts.flatMap(d => d.c.map(p => flip(p[0])));
  mask = L.polygon([[[-85, -180], [-85, 180], [85, 180], [85, -180]], ...rings], { stroke: false, fillColor: '#fff', fillOpacity: 0.86, interactive: false }).addTo(map);
  map.createPane('dist').style.zIndex = 340;
  for (const d of G.districts) {
    const g = L.featureGroup();
    let big, m = 0;
    for (const p of d.c) {
      const q = L.polygon(p.map(flip), { color: '#fff', weight: 1.3, opacity: 0.75, fillColor: '#e9c46a', pane: 'dist', fillOpacity: 0, smoothFactor: 0.6 }).addTo(g);
      if (p[0].length > m) { m = p[0].length; big = q; }
    }
    g.on('mouseover', () => d.n !== fd && g.setStyle({ fillOpacity: coloured ? 0.42 : 0.14 })).on('mouseout', paint).on('click', () => { if (d.n !== fd && map.getZoom() < 9.5) pick(d.n); }).addTo(map);
    g.lb = L.tooltip({ permanent: true, direction: 'center', className: 'dl', interactive: false }).setLatLng(big.getBounds().getCenter()).setContent(E(d.n)).addTo(map);
    poly[d.n] = g;
  }

  const pane = map.createPane('lines');
  pane.style.zIndex = 350;
  pane.style.pointerEvents = 'none';
  const renderer = L.canvas({ pane: 'lines', padding: 0.3 });
  layers.riv = L.layerGroup([
    L.polyline((G.rivers || []).map(flip), { renderer, interactive: false, color: '#2b9be0', weight: 2, opacity: 0.9 }),
    ...(G.rnames || []).map(n => L.tooltip({ permanent: true, direction: 'center', className: 'rl', interactive: false }).setLatLng([n[2], n[1]]).setContent(E(n[0]))),
  ]);
  layers.min = L.layerGroup([L.polyline((G.minor || []).map(flip), { renderer, interactive: false, color: '#ffd98a', weight: 1.6, opacity: 0.95 })]);
  for (const k of ['roads', 'link', 'mach', 'pow', 'inc', 'snow', 'wx']) layers[k] = L.layerGroup();
  for (const k of on) turnOn(k, true);
  map.on('zoomend', () => { if (D && grouped() !== byDistrict) machines(); });
  map.on('zoomend moveend', declash);
  map.on('popupopen', () => { if (SMALL) $('lg').open = false; });
  L.Popup.mergeOptions({ autoPanPaddingTopLeft: [12, 66], autoPanPaddingBottomRight: [12, 20] });
  /* The map cannot be dragged away from Gilgit-Baltistan. */
  const all = L.featureGroup(Object.values(poly)).getBounds();
  home();
  map.setMinZoom(Math.max(6, Math.floor(map.getZoom() * 4 - 2) / 4));
  map.setMaxBounds(all.pad(0.6));
}
function turnOn(k, yes) {
  if (k === 'dist') {
    coloured = yes;
    document.querySelector('[data-l=dist]').checked = yes;
    return paint();
  }
  if (!layers[k]) return;
  const add = l => (yes ? l.addTo(map) : l.remove());
  add(layers[k]);
  if (k === 'link') add(layers.min);
  document.querySelector(`[data-l=${k}]`).checked = yes;
}
const home = () => map.fitBounds(L.featureGroup(Object.values(poly)).getBounds(), room());
function paint() {
  const sat = base === 'sat';
  for (const [n, g] of Object.entries(poly)) {
    const fillColor = DC[n] || '#888';
    g.setStyle(n === fd ? { color: '#ffb703', weight: 3.5, opacity: 1, fillColor, fillOpacity: coloured ? 0.36 : 0.08 } : { color: sat ? '#fff' : '#2f4a3f', weight: 2.2, opacity: 0.95, fillColor, fillOpacity: coloured ? (sat ? 0.27 : 0.24) : 0 });
  }
  if (fd) poly[fd]?.bringToFront();
}

/* ---------- Drawing ---------- */

function drawMap() {
  if (!map) return;
  for (const k in layers) if (k !== 'riv' && k !== 'min') layers[k].clearLayers();
  paint();
  marks = {};
  spots = { road: {}, incident: {}, power: {} };
  D.roads.forEach(drawRoad);
  machines();
  drawPower();
  D.incidents.forEach(drawIncident);
  for (const s of D.snow) {
    const p = Object.hasOwn(SP, s[0]) && SP[s[0]], v = +s[1] || 0;
    if (p) L.circleMarker(p, { radius: 5 + v / 4, color: '#fff', weight: 1.5, fillColor: '#8cc8f2', fillOpacity: 0.6 }).bindPopup(`<b>${E(s[0])}</b><p>Snow depth ${E(s[2])}</p><small>Up to 27 December</small>`).addTo(layers.snow);
  }
  drawWeather();
  declash();
}
function drawRoad(r) {
  const s = rs(r), line = G.roads[r.line];
  const text = more => `<b>${E(r.name)}</b><p class="${s} st">${lb(r)}</p><p>${E(r.detail)}</p>${machinesOn(r.name)}${r.eta ? `<p>Expected time: ${E(r.eta)}</p>` : ''}<small>${more}</small> ${old(r.asof)}${photosIn(r.name)}`;
  if (!line) {
    if (!inD(r, fd) || !placed(r)) return;
    const layer = s === 'blocked' ? 'roads' : 'link';
    const work = s !== 'open' && !paused(r);
    const m = L.marker([r.lat, r.lon], { title: T(r.name), icon: L.divIcon(work ? { className: 'ws ' + s, iconSize: [21, 21], html: '<i></i>' } : { className: 'gd ' + s, iconSize: [13, 13] }) }).bindPopup(text(`${E(r.district)}. ${E(r.asof)}. Approximate location.`), pop).addTo(layers[layer]);
    spots.road[r.name] = { m, layer };
    return;
  }
  const valley = isFinite(r.lat), layer = valley && s !== 'blocked' ? 'link' : 'roads', box = layers[layer], a = flip(line); /* a closed road always shows */
  L.polyline(a, { color: '#fff', weight: valley ? 6 : 8, opacity: 0.9, interactive: false }).addTo(box);
  L.polyline(a, { color: COLOR[s], weight: valley ? 3.5 : 5 }).bindPopup(text(E(r.asof)), pop).addTo(box);
  /* Moving dashes mean work is going on. */
  if (s !== 'open' && !paused(r)) L.polyline(a, { color: '#fff', weight: valley ? 2 : 3, dashArray: '9 17', className: 'flow', interactive: false }).addTo(box);
  /* A wide invisible line makes the road easy to touch. */
  const m = L.polyline(a, { color: '#000', weight: 22, opacity: 0 }).bindPopup(text(E(r.asof)), pop).addTo(box);
  spots.road[r.name] = { m, layer, line: a };
}
function drawIncident(x, i) {
  if (!show(x) || !placed(x)) return;
  const s = is(x);
  marks[i] = L.marker([x.lat, x.lon], { title: T(x.title), zIndexOffset: s === 'Closed' ? 0 : 500, icon: L.divIcon({ className: 'pin ' + s, iconSize: [30, 30], html: icon(x.type, s) }) })
    .bindPopup(`<b>${E(x.title)}</b><p class="${s} st">${IS[s]}</p><p>${E(x.detail)}</p><p>${E(x.response)}</p><small>${E(x.place)}, ${E(x.district)}. ${E(x.when)}.${x.approx ? ' Approximate location.' : ''}</small>${photosIn(x.title + ' ' + x.place)}`, pop)
    .on('click', () => mark(i)).addTo(layers.inc);
  spots.incident[x.title] = { m: marks[i], layer: 'inc', i };
  if (s !== 'Closed') L.tooltip({ permanent: true, direction: 'right', offset: [15, 0], className: 'il', interactive: false }).setLatLng([x.lat, x.lon]).setContent(E(String(x.place).split(/ and |,/)[0])).addTo(layers.inc);
}
function drawPower() {
  for (const x of power()) {
    if (!inD(x, fd) || !placed(x)) continue;
    const s = rs(x);
    const m = L.marker([x.lat, x.lon], { zIndexOffset: 300, title: T(x.name), icon: L.divIcon({ className: 'pw ' + s, iconSize: [26, 26], html: '<i><svg viewBox="0 0 24 24"><path d="M13 2 5 14h6l-1 8 8-12h-6z"/></svg></i>' }) })
      .bindPopup(`<b>${E(x.name)}</b><p class="${s} st">${PN[s]}</p><p>${E(x.detail)}</p><small>${E(x.district)}. ${E(x.asof)}. Approximate location.</small> ${old(x.asof)}${photosIn(x.name)}`, pop).addTo(layers.pow);
    spots.power[x.name] = { m, layer: 'pow' };
  }
}
function drawWeather() {
  layers.wx.clearLayers();
  if (W) for (const w of W) {
    const p = WP[w.i], k = wk(w.c, w.d);
    L.marker([p[1], p[2]], { zIndexOffset: 400, title: T(p[0]) + ', ' + T(k[1]), icon: L.divIcon({ className: 'wx', iconSize: null, iconAnchor: [SMALL ? 26 : 44, -13], html: ws(k[0]) + `<span>${p[0]}</span>` + deg(w.t) }) })
      .bindPopup(`<b>${p[0]}</b><p>${k[1]}, ${deg(w.t)}C</p><p>Wind ${Math.round(w.w)} km/h${w.s > 0 ? `. Snowfall ${w.s} cm in the last hour` : ''}</p><small>${E(w.h)}. Model estimate, Open-Meteo.</small>`).addTo(layers.wx);
  } else for (const r of D.weather.rows) {
    const p = Object.hasOwn(ST, r[0]) && ST[r[0]];
    if (p) L.marker(p, { interactive: false, zIndexOffset: 900, icon: L.divIcon({ className: 'wx', iconSize: [56, 25], iconAnchor: [28, -13], html: E(r[1]).replace('-', '−') + ' °C' }) }).addTo(layers.wx);
  }
}

/* Moves or hides labels that would cover each other. */
function declash() {
  const m = $('map'), M = m.getBoundingClientRect(), box = e => e.getBoundingClientRect();
  const hit = (a, b) => a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1;
  const k = [...m.querySelectorAll('.pin, .mp'), ...m.parentElement.querySelectorAll('.ov')].map(box);
  const tries = {
    '.il': [[0, 0], [0, -20], [0, 20], [-1, 0]],
    '.wx': [[0, 0], [0, -54], [-62, -26], [62, -26], [-60, 8], [60, 8], [-60, -56], [60, -56], [0, 26], [0, -80], [-60, 30], [60, 30], [95, -26], [-95, -26]],
    '.dl': [[0, 0]],
    '.rl': [[0, 0], [0, -16], [0, 16]],
  };
  for (const q in tries) for (const e of m.querySelectorAll(q)) {
    e.dataset.m ??= (parseFloat(e.style.marginLeft) || 0) + ',' + (parseFloat(e.style.marginTop) || 0);
    const [a, c] = e.dataset.m.split(',').map(Number);
    let ok = 0;
    for (const [x, y] of tries[q]) {
      e.style.marginLeft = a + (x === -1 ? -e.offsetWidth - 32 : x) + 'px';
      e.style.marginTop = c + y + 'px';
      const b = box(e);
      if (b.left < M.left || b.right > M.right || b.top < M.top || b.bottom > M.bottom || k.some(o => hit(o, b))) continue;
      k.push(b);
      ok = 1;
      break;
    }
    e.style.visibility = ok ? '' : 'hidden';
  }
  labels = [...m.querySelectorAll('.wx, .il')].filter(e => e.style.visibility !== 'hidden').map(e => { const b = box(e); return [b.left - M.left, b.top - M.top, b.width, b.height]; });
}

/* ---------- Machinery. One total for each district from far, single sites from near. ---------- */

const grouped = () => map.getZoom() < 8.3 && !fd;
function machines() {
  layers.mach.clearLayers();
  movers = [];
  byDistrict = grouped();
  const dz = '<svg viewBox="0 0 24 16"><use href="#dz"/></svg>';
  for (const m of machinery()) {
    const highway = m.district === HW, total = +m.total || 0;
    if (byDistrict && !highway && poly[m.district]) {
      L.marker(poly[m.district].lb.getLatLng(), { zIndexOffset: 600, title: T(m.district) + ', ' + T('Machinery'), icon: L.divIcon({ className: 'dzr', iconSize: null, iconAnchor: SMALL ? [25, 10] : [45, 12], html: `<b class="mp">${SMALL ? '' : E(m.district) + ' '}${dz}${total}</b>` }) })
        .bindPopup(`<b>${E(m.district)}, machinery</b><p><b>${total}</b> ${E(m.basis)}</p>${m.sites.length > 1 ? `<ul>${m.sites.map(s => `<li>${E(s.place)}: ${+s.n || 0}</li>`).join('')}</ul>` : ''}<small>${E(m.asof)}</small> ${old(m.asof)}`, pop).addTo(layers.mach);
      continue;
    }
    for (const s of m.sites || []) {
      const r = D.roads.find(r => r.name === s.road);
      if (fd && m.district !== fd && !(highway && r && inD(r, fd))) continue;
      const l = r && G.roads[r.line], html = `<b class="mp">${dz}${+s.n || 0}</b>`;
      const text = `<b>${E(s.place)}</b><p><b>${+s.n || 0}</b> ${+s.n === 1 ? 'machine' : 'machines'}. ${E(s.kind)}.</p><p>${highway ? 'Total' : E(m.district) + ' total'}: ${total}, ${E(m.basis)}</p><small>${E(m.asof)}</small> ${old(m.asof)}${photosIn(s.road || s.place)}`;
      if (l) addMover(flip(l), rs(r), html, text);
      else {
        const a = r || s;
        if (placed(a)) L.marker([a.lat, a.lon], { zIndexOffset: 600, title: T(s.place) + ', ' + T('Machinery'), icon: L.divIcon({ className: 'dzr', iconSize: null, iconAnchor: [22, 31], html }) }).bindPopup(text, pop).addTo(layers.mach);
      }
    }
  }
}
/* The symbol moves along the road, or stays near the incident when the road is closed. */
function addMover(p, s, html, text) {
  const d = [0];
  for (let i = 1; i < p.length; i++) d.push(d[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], (p[i][1] - p[i - 1][1]) * 0.81));
  const len = d.at(-1);
  if (!len) return;
  let a = 0.08 * len, b = 0.92 * len;
  if (s === 'blocked') {
    let near = 0.09, spot = len / 2;
    for (const x of D.incidents) if (active(x)) p.forEach((q, i) => { const e = Math.hypot(q[0] - x.lat, (q[1] - x.lon) * 0.81); if (e < near) { near = e; spot = d[i]; } });
    a = Math.max(0, spot - 0.05);
    b = Math.min(len, spot + 0.05);
  }
  const m = L.marker(p[0], { zIndexOffset: 700, icon: L.divIcon({ className: 'dzr', iconSize: null, iconAnchor: [22, 12], html }) }).bindPopup(text, pop).addTo(layers.mach);
  const o = { p, d, a, b, m, o: Math.random() * 6 };
  movers.push(o);
  move(o, 0);
}
function move(o, t) {
  const c = (t / (o.b - o.a > 0.3 ? 16000 : 9000) + o.o) % 2, x = o.a + (o.b - o.a) * (c < 1 ? c : 2 - c);
  let i = 1;
  while (i < o.d.length - 1 && o.d[i] < x) i++;
  const f = (x - o.d[i - 1]) / (o.d[i] - o.d[i - 1] || 1), A = o.p[i - 1], B = o.p[i];
  o.m.setLatLng([A[0] + (B[0] - A[0]) * f, A[1] + (B[1] - A[1]) * f]);
}

/* Falling snow at places where it is snowing now, and moving machinery. */
const mf = flakes(34);
extraFrames.push(t => {
  if (!map) return;
  if (map.hasLayer(layers.mach) && !map._animatingZoom) for (const o of movers) if (!o.m.isPopupOpen()) move(o, t);
  const [x, w, h] = fit($('ms'));
  if (!W || !map.hasLayer(layers.wx)) return;
  const R = Math.min(150, 34 * 2 ** (map.getZoom() - 6.6));
  for (const k of W) {
    if (wk(k.c, 1)[0] !== 'snow') continue;
    const p = map.latLngToContainerPoint([WP[k.i][1], WP[k.i][2]]);
    if (p.x < -R || p.y < -R || p.x > w + R || p.y > h + R) continue;
    for (const f of mf) {
      const y = (f.y + (t * f.v) / 5200 + k.i * 0.13) % 1, X = f.x * 2 - 1;
      x.globalAlpha = 0.95 * Math.sin(Math.PI * y);
      x.beginPath();
      x.arc(p.x + X * R + Math.sin(t / 900 + f.a) * 4, p.y + (y * 2 - 1) * R * Math.sqrt(1 - X * X), f.r * 1.15, 0, 7);
      x.fill();
    }
  }
  for (const b of labels) x.clearRect(...b);
});

/* ---------- List beside the map ---------- */

function list() {
  const a = D.incidents.map((x, i) => [x, i]).filter(([x]) => show(x));
  $('n').textContent = many(a.length, 'incident');
  $('inc').innerHTML = a.map(([x, i]) => {
    const s = is(x);
    return `<li><button data-i="${i}"><span class="h">${icon(x.type, s)}<span><b>${E(x.title)}</b><span class="m">${E(x.place)}, ${E(x.district)}. ${E(x.when)}</span></span></span>${steps({ Reported: 1, Responding: 2, Closed: 3 }[s], s)}<span class="st ${s}">${IS[s]}</span></button></li>`;
  }).join('') || '<li style="padding:16px">No incidents here for this filter.</li>';
}
function summary() {
  const box = $('dc');
  box.hidden = !fd;
  if (!fd) return;
  const roads = D.roads.filter(r => inD(r, fd));
  box.innerHTML = `<div class="h"><h2>${E(fd)}</h2><button id="clr">Clear</button></div><p>${many(D.incidents.filter(x => inD(x, fd) && active(x)).length, 'active incident')}, ${roads.filter(r => rs(r) === 'open').length} of ${roads.length} roads open, including highways</p><a class="more" href="${E(to('district.html', { d: fd }))}">See all information of this district</a>`;
  $('clr').onclick = () => pick('');
}
function mark(i) {
  document.querySelectorAll('#inc .on').forEach(b => b.classList.remove('on'));
  const b = document.querySelector(`#inc [data-i="${i}"]`);
  if (!b) return;
  b.classList.add('on');
  if (innerWidth > 900) $('inc').scrollTop = b.offsetTop - $('inc').offsetTop - 8;
}
function pick(d) {
  fd = d;
  $('dist').value = d;
  keep({ d });
  list();
  summary();
  drawMap();
  if (!map) return;
  map.closePopup();
  if (poly[d]) map.flyToBounds(poly[d].getBounds(), { ...room(), duration: 0.8, maxZoom: 10 });
  else home();
}
/* Goes to one road, incident or power site and opens its details. */
function go(kind, name) {
  const s = spots[kind]?.[name];
  if (!s || !map) return;
  if (!map.hasLayer(layers[s.layer])) turnOn(s.layer, true);
  if (s.line) {
    map.fitBounds(s.line, { ...room(), animate: false });
    s.m.openPopup(s.line[Math.floor(s.line.length / 2)]);
  } else {
    map.setView(s.m.getLatLng(), Math.max(map.getZoom(), 10), { animate: false });
    s.m.openPopup();
  }
  if (s.i != null) mark(s.i);
}

/* ---------- Start ---------- */

let opened = false;
start(async () => {
  fillDistricts($('dist'), fd);
  fd = $('dist').value;
  list();
  summary();
  if (window.L && !G) {
    G = {};
    try { G = await (await fetch('geo.json')).json(); } catch (e) { G = null; }
    if (G && !map) initMap();
  }
  if (!window.L || !G) {
    $('map').innerHTML = '<div class="nomap"><p>The map could not be loaded. The road list works without it.</p><a class="btn" href="roads.html">See the road list</a></div>';
    $('lg').hidden = $('reset').hidden = true;
    return;
  }
  if (!map) return;
  drawMap();
  if (opened) return;
  opened = true;
  for (const k of ['road', 'incident', 'power']) if (PARAMS.get(k)) go(k, PARAMS.get(k));
  const route = GB.RT.find(r => r[0] === PARAMS.get('route'));
  if (route) map.fitBounds(route[1].flatMap(k => flip(G.roads[k] || [])), { ...room(), animate: false });
  if (fd && poly[fd]) map.fitBounds(poly[fd].getBounds(), { ...room(), maxZoom: 10, animate: false });
}, { photos: true });
/* Only the weather is drawn again, so an open popup stays open. */
const live = () => liveWeather(() => { if (D && map && spots.road) { drawWeather(); declash(); } });
live();
setInterval(live, 900000);

$('inc').onclick = e => {
  const b = e.target.closest('button');
  if (!b) return;
  mark(b.dataset.i);
  if (innerWidth < 901) $('map').scrollIntoView({ block: 'center' });
  go('incident', D.incidents[b.dataset.i].title);
};
$('chips').onclick = e => {
  const b = e.target.closest('button');
  if (!b || !D) return;
  fs = b.dataset.s;
  press($('chips'), b);
  list();
  drawMap();
};
$('dist').onchange = e => D && pick(e.target.value);
$('reset').onclick = () => D && pick('');
$('lg').ontoggle = () => map && declash();
$('base').onclick = e => {
  const b = e.target.closest('button');
  if (!b || !map) return;
  press($('base'), b);
  tiles[base]?.remove();
  base = b.dataset.b;
  tiles[base]?.addTo(map);
  mask.setStyle({ fillOpacity: base === 'st' ? 1 : 0.86 });
  layers.min.eachLayer(l => l.setStyle({ color: base === 'sat' ? '#ffd98a' : '#8a7a5c' }));
  $('map').classList.toggle('lt', base !== 'sat');
  paint();
};
$('lay').onchange = e => {
  if (!map) return;
  turnOn(e.target.dataset.l, e.target.checked);
  GB.put('gblay', JSON.stringify([...document.querySelectorAll('#lay input:checked')].map(x => x.dataset.l)));
  declash();
};
/* The position stays on this phone or computer. It is not sent anywhere. */
let me;
$('loc').onclick = () => {
  if (!map) return;
  const say = t => {
    $('locs').textContent = t;
    $('loc').classList.add('say');
    setTimeout(() => { $('locs').textContent = 'My location'; $('loc').classList.remove('say'); }, 4000);
  };
  if (!navigator.geolocation) return say('Location not available');
  navigator.geolocation.getCurrentPosition(p => {
    const at = [p.coords.latitude, p.coords.longitude];
    if (!map.options.maxBounds.contains(at)) return say('You are outside Gilgit-Baltistan');
    me?.remove();
    me = L.circleMarker(at, { radius: 9, color: '#fff', weight: 3, fillColor: '#1767c9', fillOpacity: 1 }).bindPopup(T('My location')).addTo(map);
    map.flyTo(at, 11, { duration: 0.8 });
  }, () => say('Location not available'), { timeout: 15000 });
};
