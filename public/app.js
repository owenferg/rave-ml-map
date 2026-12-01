const $ = id => document.getElementById(id);
const EMPTY = { type: 'FeatureCollection', features: [] };

// ---------------------------------------------------------------- map
// Satellite imagery (Esri) with our own labels and lines on top (OpenFreeMap vector tiles).
function satelliteStyle() {
  const name = ['coalesce', ['get', 'name:en'], ['get', 'name']];
  const halo = { 'text-halo-color': 'rgba(0,0,0,0.75)', 'text-halo-width': 1.4, 'text-halo-blur': 0.5 };
  const z = (...stops) => ['interpolate', ['linear'], ['zoom'], ...stops];
  const font = w => [`Noto Sans ${w}`];

  return {
    version: 8,
    glyphs: 'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf',
    sources: {
      satellite: {
        type: 'raster', tileSize: 256, maxzoom: 19,
        tiles: ['https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'],
        attribution: 'Imagery © Esri, Maxar, Earthstar Geographics'
      },
      vector: { type: 'vector', url: 'https://tiles.openfreemap.org/planet' }
    },
    layers: [
      // Slightly muted + darkened so the labels and magenta accents stand out
      { id: 'satellite', type: 'raster', source: 'satellite',
        paint: { 'raster-saturation': -0.2, 'raster-brightness-max': 0.88, 'raster-contrast': 0.05 } },

      // ---- lines
      { id: 'roads', type: 'line', source: 'vector', 'source-layer': 'transportation', minzoom: 9,
        filter: ['match', ['get', 'class'], ['motorway', 'trunk', 'primary', 'secondary'], true, false],
        paint: { 'line-color': '#ffffff', 'line-opacity': z(9, 0.15, 14, 0.3),
                 'line-width': z(9, 0.5, 14, 1.5, 18, 4) } },
      { id: 'state-lines', type: 'line', source: 'vector', 'source-layer': 'boundary', minzoom: 3,
        filter: ['all', ['==', ['get', 'admin_level'], 4], ['!=', ['get', 'maritime'], 1]],
        paint: { 'line-color': '#ffffff', 'line-opacity': 0.3, 'line-width': z(3, 0.5, 8, 1),
                 'line-dasharray': [3, 2] } },
      { id: 'country-lines', type: 'line', source: 'vector', 'source-layer': 'boundary',
        filter: ['all', ['==', ['get', 'admin_level'], 2], ['!=', ['get', 'maritime'], 1], ['!=', ['get', 'disputed'], 1]],
        paint: { 'line-color': '#ffffff', 'line-opacity': 0.55, 'line-width': z(1, 0.6, 6, 1.4) } },
      { id: 'disputed-lines', type: 'line', source: 'vector', 'source-layer': 'boundary',
        filter: ['all', ['==', ['get', 'admin_level'], 2], ['==', ['get', 'disputed'], 1]],
        paint: { 'line-color': '#ffffff', 'line-opacity': 0.45, 'line-width': z(1, 0.6, 6, 1.4),
                 'line-dasharray': [2, 2] } },

      // ---- labels (smallest first, so bigger places draw on top)
      { id: 'water-names', type: 'symbol', source: 'vector', 'source-layer': 'water_name',
        layout: { 'text-field': name, 'text-font': font('Italic'), 'text-size': z(1, 11, 6, 15),
                  'text-letter-spacing': 0.15, 'text-max-width': 6 },
        paint: { 'text-color': '#a9cdf2', ...halo } },
      { id: 'neighbourhoods', type: 'symbol', source: 'vector', 'source-layer': 'place', minzoom: 12,
        filter: ['match', ['get', 'class'], ['suburb', 'neighbourhood', 'quarter'], true, false],
        layout: { 'text-field': name, 'text-font': font('Regular'), 'text-size': 12,
                  'text-transform': 'uppercase', 'text-letter-spacing': 0.1, 'text-max-width': 8 },
        paint: { 'text-color': 'rgba(255,255,255,0.75)', ...halo } },
      { id: 'towns', type: 'symbol', source: 'vector', 'source-layer': 'place', minzoom: 8,
        filter: ['match', ['get', 'class'], ['town', 'village'], true, false],
        layout: { 'text-field': name, 'text-font': font('Regular'), 'text-size': z(8, 11, 14, 14),
                  'text-max-width': 8 },
        paint: { 'text-color': '#ffffff', ...halo } },
      { id: 'cities', type: 'symbol', source: 'vector', 'source-layer': 'place', minzoom: 3,
        filter: ['==', ['get', 'class'], 'city'],
        layout: { 'text-field': name, 'text-font': font('Bold'), 'text-size': z(3, 11, 8, 15, 14, 20),
                  'symbol-sort-key': ['get', 'rank'], 'text-max-width': 8 },
        paint: { 'text-color': '#ffffff', ...halo } },
      { id: 'states', type: 'symbol', source: 'vector', 'source-layer': 'place', minzoom: 4, maxzoom: 9,
        filter: ['==', ['get', 'class'], 'state'],
        layout: { 'text-field': name, 'text-font': font('Regular'), 'text-size': z(4, 10, 8, 13),
                  'text-transform': 'uppercase', 'text-letter-spacing': 0.2, 'text-max-width': 8 },
        paint: { 'text-color': 'rgba(255,255,255,0.7)', ...halo } },
      { id: 'countries', type: 'symbol', source: 'vector', 'source-layer': 'place', maxzoom: 8,
        filter: ['==', ['get', 'class'], 'country'],
        layout: { 'text-field': name, 'text-font': font('Bold'), 'text-size': z(1, 10, 4, 14, 7, 18),
                  'text-transform': 'uppercase', 'text-letter-spacing': 0.25, 'text-max-width': 7 },
        paint: { 'text-color': '#ffffff', ...halo } }
    ]
  };
}

const map = new maplibregl.Map({
  container: 'map',
  style: satelliteStyle(),
  center: [-98.5795, 39.8283],
  zoom: 2.5,
  attributionControl: { compact: true }
});

map.on('style.load', () => {
  map.setProjection({ type: 'globe' });
  map.setSky({
    'sky-color': '#199EF3',
    'horizon-color': '#ffffff',
    'fog-color': '#ffffff',
    'sky-horizon-blend': 0.5,
    'horizon-fog-blend': 0.5,
    'fog-ground-blend': 0.5,
    'atmosphere-blend': ['interpolate', ['linear'], ['zoom'], 0, 1, 5, 1, 7, 0]
  });
  // Places from earlier songs stay on the map in grey (drawn under the current one)
  map.addSource('visited', { type: 'geojson', data: visitedData() });
  map.addLayer({ id: 'visited-fill', type: 'fill', source: 'visited', filter: ['in', 'Polygon', ['geometry-type']],
    paint: { 'fill-color': '#c4c7cc', 'fill-opacity': 0.1 } });
  map.addLayer({ id: 'visited-line', type: 'line', source: 'visited', filter: ['in', 'Polygon', ['geometry-type']],
    paint: { 'line-color': '#c4c7cc', 'line-opacity': 0.75, 'line-width': 1.5 } });
  map.addLayer({ id: 'visited-point', type: 'circle', source: 'visited', filter: ['==', ['geometry-type'], 'Point'],
    paint: { 'circle-radius': 6, 'circle-color': '#9aa0a6', 'circle-stroke-color': '#ffffff',
             'circle-stroke-width': 2, 'circle-stroke-opacity': 0.8 } });

  map.addSource('area', { type: 'geojson', data: EMPTY });
  map.addLayer({ id: 'area-fill', type: 'fill', source: 'area',
    paint: { 'fill-color': '#e0218a', 'fill-opacity': 0.12 } });
  map.addLayer({ id: 'area-line', type: 'line', source: 'area',
    paint: { 'line-color': '#e0218a', 'line-width': 2.5 } });
  if (currentOutline) map.getSource('area').setData(currentOutline);
});

// ---------------------------------------------------------------- locating places
// Each song resolves to { center, bbox?, outline?, fallbackZoom? }.
let lastLookup = Promise.resolve();
function nominatim(query) {
  // Nominatim allows ~1 request/second, so lookups are queued
  const run = lastLookup.then(async () => {
    const url = 'https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1' +
      '&polygon_geojson=1&polygon_threshold=0.005&q=' + encodeURIComponent(query);
    const res = await fetch(url).then(r => r.json()).catch(() => []);
    await new Promise(r => setTimeout(r, 1100));
    return res[0] || null;
  });
  lastLookup = run;
  return run;
}

const locations = PLAYLIST.map(async p => {
  if (p.coords) return { center: p.coords };
  if (p.bbox) return { center: [(p.bbox[0] + p.bbox[2]) / 2, (p.bbox[1] + p.bbox[3]) / 2], bbox: p.bbox };

  const q = p.geocode ?? p.place;
  const r = await nominatim(q);
  if (!r) { console.warn(`No match for "${q}". Add coords or bbox.`); return null; }
  const [s, n, w, e] = r.boundingbox.map(Number);
  const center = [Number(r.lon), Number(r.lat)];
  console.log(`"${q}" →`, r.display_name, { center, bbox: [w, s, e, n] });
  const wraps = e - w >= 180; // USA, Russia, Fiji… boxes span the whole world
  return {
    center,
    bbox: wraps ? null : [w, s, e, n],
    fallbackZoom: wraps ? 3 : 10,
    outline: r.geojson && r.geojson.type.includes('Polygon') ? r.geojson : null
  };
});

// ---------------------------------------------------------------- song info lookups
const cache = {};
function once(key, fn) { return cache[key] ??= fn().catch(() => null); }

const wikiSummary = title => once('wiki:' + title, () =>
  fetch('https://en.wikipedia.org/api/rest_v1/page/summary/' + encodeURIComponent(title))
    .then(r => r.ok ? r.json() : null));

// Album name + cover from the iTunes Search API (no key needed)
const albumInfo = p => once('album:' + p.artist + p.song, async () => {
  const url = 'https://itunes.apple.com/search?entity=song&limit=5&term=' +
    encodeURIComponent(`${p.artist} ${p.song}`);
  const { results = [] } = await fetch(url).then(r => r.json());
  const hit = results.find(r => norm(r.trackName) === norm(p.song)) ?? results[0];
  return hit && {
    album: hit.collectionName.replace(/ - (Single|EP)$/, ''),
    cover: hit.artworkUrl100.replace('100x100bb', '600x600bb')
  };
});

// Wikipedia "page preview" card. The whole card links to the article, like on Wikipedia.
function wikiCard(data, fallback) {
  const h = (tag, cls) => Object.assign(document.createElement(tag), cls ? { className: cls } : {});
  const card = h(data ? 'a' : 'div', 'wp-card' + (data ? '' : ' wp-empty'));
  const body = h('div', 'wp-body');
  const extract = h('p', 'wp-extract');
  body.append(extract);

  if (!data) {
    extract.textContent = fallback;
    card.append(body);
    return card;
  }

  card.href = data.content_urls.desktop.page;
  card.target = '_blank';
  card.rel = 'noopener';

  // Keep Wikipedia's bold/italic, drop any other markup
  const doc = new DOMParser().parseFromString(data.extract_html ?? '', 'text/html');
  (function copy(from, to) {
    for (const n of from.childNodes) {
      if (n.nodeType === Node.TEXT_NODE) to.append(n.textContent);
      else if (n.nodeType === Node.ELEMENT_NODE) {
        const keep = ['B', 'I', 'STRONG', 'EM'].includes(n.tagName) ? h(n.tagName.toLowerCase()) : null;
        copy(n, keep ?? to);
        if (keep) to.append(keep);
      }
    }
  })(doc.body, extract);
  if (!extract.textContent.trim()) extract.textContent = data.extract;

  // Landscape images go across the top, portrait ones down the side (as Wikipedia does)
  if (data.thumbnail) {
    const img = h('img');
    img.src = data.thumbnail.source;
    img.alt = '';
    const landscape = data.thumbnail.width >= data.thumbnail.height;
    img.className = landscape ? 'wp-thumb-top' : 'wp-thumb-side';
    if (landscape) card.append(img); else body.append(img);
  }

  const footer = h('div', 'wp-footer');
  footer.append(Object.assign(h('span', 'wp-brand'), { textContent: 'Wikipedia' }),
                Object.assign(h('span', 'wp-more'), { textContent: 'Read more' }));
  card.append(body, footer);
  return card;
}

// ---------------------------------------------------------------- the story
const marker = new maplibregl.Marker({ element: Object.assign(document.createElement('div'), { className: 'dot' }) });
let current = -1;
let target = null;      // [lng, lat] the leader line points to
let leaderOn = false;
let currentOutline = null;

// Songs already shown (index → location). Everything except the current song is drawn grey.
const visited = new Map();
function visitedData() {
  const features = [];
  for (const [i, loc] of visited) {
    if (i === current) continue;
    // Areas keep their outline; point places get a grey dot
    const geometry = loc.outline ?? { type: 'Point', coordinates: loc.center };
    features.push({ type: 'Feature', geometry, properties: { song: i } });
  }
  return { type: 'FeatureCollection', features };
}

function padding() {
  const place = $('place').getBoundingClientRect();
  const player = $('player').getBoundingClientRect();
  if (window.innerWidth > 700) {
    // Panels are on the left: keep the place to their right
    return { top: 60, right: 60, bottom: 60, left: Math.max(place.right, player.right) + 60 };
  }
  return { top: place.bottom + 24, right: 24, bottom: window.innerHeight - player.top + 24, left: 24 };
}

async function go(i) {
  if (i < 0 || i >= PLAYLIST.length) return;
  current = i;
  const p = PLAYLIST[i];
  const still = () => PLAYLIST[current] === p; // false if the user moved on while loading

  // Player
  $('song').textContent = p.song;
  $('artist').textContent = p.artist;
  $('album').textContent = p.album ?? '';
  $('cover').removeAttribute('src');
  if (p.cover) $('cover').src = p.cover;
  $('counter').textContent = `${i + 1} / ${PLAYLIST.length}`;
  $('prev').disabled = i === 0;
  $('next').disabled = i === PLAYLIST.length - 1;
  if (!p.album || !p.cover) albumInfo(p).then(info => {
    if (!info || !still()) return;
    if (!p.album) $('album').textContent = info.album;
    if (!p.cover) $('cover').src = info.cover;
  });

  // Place panel
  $('place-name').textContent = p.place;
  $('wiki').replaceChildren(wikiCard(null, 'Loading…'));
  if (p.wiki) wikiSummary(p.wiki).then(data => {
    if (still()) $('wiki').replaceChildren(wikiCard(data, 'No Wikipedia summary found.'));
  });
  else $('wiki').replaceChildren();

  // Map: hide the pointer while flying, show it once we arrive
  setLeader(false);
  const loc = await locations[i];
  if (!still()) return;
  if (!loc) { $('place-name').textContent = p.place + ' (couldn’t locate)'; return; }

  target = loc.center;
  currentOutline = loc.outline ? { type: 'Feature', geometry: loc.outline, properties: {} } : EMPTY;
  map.getSource('area')?.setData(currentOutline);
  visited.set(i, loc);
  map.getSource('visited')?.setData(visitedData());
  marker.setLngLat(loc.center).addTo(map);

  const opts = { padding: padding(), duration: 5000, essential: true };
  if (loc.bbox) {
    map.fitBounds([[loc.bbox[0], loc.bbox[1]], [loc.bbox[2], loc.bbox[3]]], { ...opts, maxZoom: p.zoom ?? 16 });
  } else {
    map.flyTo({ ...opts, center: loc.center, zoom: p.zoom ?? loc.fallbackZoom ?? 10 });
  }
  map.once('moveend', () => { if (still()) setLeader(true); });
}

// ---------------------------------------------------------------- leader line
// From the bottom-right of the place panel: across, then angled down to the place.
function setLeader(on) {
  leaderOn = on;
  const opacity = on ? 1 : 0;
  document.querySelector('#leader polyline').style.opacity = opacity;
  marker.getElement().style.opacity = opacity;
  drawLeader();
}

function drawLeader() {
  const line = document.querySelector('#leader polyline');
  if (!leaderOn || !target) return line.setAttribute('points', '');
  const panel = $('place').getBoundingClientRect();
  const pt = map.project(target);
  const sx = panel.right + 12, sy = panel.bottom - 16;
  const dy = pt.y - sy;
  // Elbow so the last stretch is a ~45° diagonal (like the sketch), but never behind the panel
  const elbowX = Math.max(sx + 30, pt.x - Math.abs(dy));
  const points = pt.x > sx + 30
    ? [[sx, sy], [elbowX, sy], [pt.x, pt.y]]
    : [[sx, sy], [pt.x, pt.y]];
  line.setAttribute('points', points.map(p => p.join(',')).join(' '));
}
map.on('move', drawLeader);
window.addEventListener('resize', drawLeader);

// ---------------------------------------------------------------- manual controls
$('prev').onclick = () => go(current - 1);
$('next').onclick = () => go(current + 1);
document.addEventListener('keydown', e => {
  if ($('splash').style.display !== 'none' || e.target.tagName === 'INPUT') return;
  if (e.key === 'ArrowRight') go(current + 1);
  if (e.key === 'ArrowLeft') go(current - 1);
});

// ---------------------------------------------------------------- last.fm sync
// Strip remaster tags, "feat." credits, punctuation etc. so names from different services match
function norm(s = '') {
  return s.toLowerCase()
    .replace(/\s[-–]\s.*$/, '')        // "Song - 2014 Remaster"
    .replace(/[([].*?[)\]]/g, '')      // "(feat. X)", "[Live]"
    .replace(/\bfeat\.?.*$|\bft\..*$/, '')
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]/g, '');
}

function findSong(artist, track) {
  const la = norm(artist), lt = norm(track);
  // `lastfm` names are extra aliases: the display names still match too
  return PLAYLIST.findIndex(p => {
    const titles = [p.song, p.lastfm?.track].filter(Boolean).map(norm);
    const artists = [p.artist, p.lastfm?.artist].filter(Boolean).map(norm);
    return titles.includes(lt) && artists.some(a => a === la || la.includes(a) || a.includes(la));
  });
}

const lastfm = (method, params) => fetch('https://ws.audioscrobbler.com/2.0/?' + new URLSearchParams({
  method, api_key: LASTFM_API_KEY, format: 'json', ...params
})).then(r => r.json());

let pollTimer = null;
let lastSeen = null; // only react when the playing track *changes*, so manual skips aren't undone

async function poll(user) {
  try {
    const data = await lastfm('user.getrecenttracks', { user, limit: 1 });
    const t = data.recenttracks?.track?.[0];
    if (!t || t['@attr']?.nowplaying !== 'true') return;
    const key = t.artist['#text'] + '|' + t.name;
    if (key === lastSeen) return;
    lastSeen = key;
    const i = findSong(t.artist['#text'], t.name);
    if (i >= 0 && i !== current) go(i);
  } catch (err) {
    console.warn('Last.fm poll failed', err);
  }
}

function startSync(user) {
  $('user-name').textContent = user;
  $('user').href = 'https://www.last.fm/user/' + encodeURIComponent(user);
  $('user').style.display = 'flex';
  poll(user);
  pollTimer = setInterval(() => poll(user), LASTFM_POLL_MS);
}

// ---------------------------------------------------------------- splash
try { $('username').value = localStorage.getItem('lastfmUser') ?? ''; } catch {}

function closeSplash() {
  $('splash').style.display = 'none';
  if (current < 0) go(0); // first time only; re-opening the splash later keeps your place
}

$('skip').onclick = () => {
  closeSplash();
  if (pollTimer) return; // already synced (splash can't normally reopen then, but be safe)
  $('user-name').textContent = 'Login to Last.fm';
  $('user').removeAttribute('href');
  $('user').style.display = 'flex';
};

// Logged out: the user card re-opens the splash instead of linking to a profile
$('user').onclick = e => {
  if (pollTimer) return;
  e.preventDefault();
  $('splash-error').textContent = '';
  $('splash').style.display = 'flex';
  $('username').focus();
};

$('splash').querySelector('form').onsubmit = async e => {
  e.preventDefault();
  const user = $('username').value.trim();
  const error = $('splash-error');
  if (!user) return (error.textContent = 'Enter your last.fm username, or skip.');
  if (!LASTFM_API_KEY) return (error.textContent = 'Last.fm isn’t set up yet (missing API key in config.js).');

  $('use').disabled = true;
  error.textContent = '';
  const info = await lastfm('user.getinfo', { user }).catch(() => null);
  $('use').disabled = false;
  if (!info || info.error) return (error.textContent = info?.message ?? 'Couldn’t reach last.fm. Try again.');

  try { localStorage.setItem('lastfmUser', user); } catch {}
  closeSplash();
  startSync(user);
};
