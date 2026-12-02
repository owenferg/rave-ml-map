// Proxies the two Last.fm reads the map needs, so the API key (tied to a paid Last.fm Pro
// account) stays on the server. Set it with `wrangler secret put LASTFM_API_KEY`, or in
// .dev.vars for `wrangler dev`. Everything else is served from public/ as static assets.

const METHODS = {
  'user.getinfo': { limit: false, ttl: 3600 },
  'user.getrecenttracks': { limit: true, ttl: 5 }, // short, so viewers following one listener share a call
};

const json = (body, status = 200, ttl = 0) => new Response(JSON.stringify(body), {
  status,
  headers: { 'content-type': 'application/json', 'cache-control': ttl ? `public, max-age=${ttl}` : 'no-store' },
});

async function lastfm(request, env, ctx) {
  const url = new URL(request.url);
  const method = url.searchParams.get('method');
  const user = url.searchParams.get('user') ?? '';
  const rule = METHODS[method];
  if (request.method !== 'GET' || !rule) return json({ error: 3, message: 'Unsupported method.' }, 400);
  if (!/^[\w.-]{1,64}$/.test(user)) return json({ error: 6, message: 'Invalid username.' }, 400);
  if (!env.LASTFM_API_KEY) return json({ error: 10, message: 'Last.fm isn’t set up yet (missing API key).' }, 503);

  // Cache on the canonical query so extra params can't bust it
  const params = new URLSearchParams({ method, user, ...(rule.limit && { limit: '1' }) });
  const cacheKey = new Request(`${url.origin}/api/lastfm?${params}`);
  const cached = await caches.default.match(cacheKey);
  if (cached) return cached;

  params.set('api_key', env.LASTFM_API_KEY);
  params.set('format', 'json');
  const upstream = await fetch('https://ws.audioscrobbler.com/2.0/?' + params);
  const body = await upstream.json().catch(() => ({ error: 8, message: 'Bad response from last.fm.' }));
  const ok = upstream.ok && !body.error;
  const response = json(body, ok ? 200 : (upstream.ok ? 400 : upstream.status), ok ? rule.ttl : 0);
  if (ok) ctx.waitUntil(caches.default.put(cacheKey, response.clone()));
  return response;
}

export default {
  fetch(request, env, ctx) {
    if (new URL(request.url).pathname === '/api/lastfm') return lastfm(request, env, ctx);
    return env.ASSETS.fetch(request);
  },
};
