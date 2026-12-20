// Local server: static files + Swiggy MCP OAuth + JSON proxy. No dependencies (Node 18+).
//   node server.js            -> http://localhost:5173  (connect at /auth/login)
// Real orders are BLOCKED unless you start with ALLOW_REAL_ORDERS=1 (Cash on delivery, max Rs 1000).
const http = require('http'), fs = require('fs'), path = require('path'), crypto = require('crypto');

const PORT = +process.env.PORT || 5173;
const BASE = 'https://mcp.swiggy.com';
const FOOD = BASE + '/food';
const CB = `http://localhost:${PORT}/callback`;
const FILE = path.join(__dirname, '.swiggy-session.json'); // tokens; git-ignored, owner-only
const ALLOW_REAL = process.env.ALLOW_REAL_ORDERS === '1';

let store = fs.existsSync(FILE) ? JSON.parse(fs.readFileSync(FILE, 'utf8')) : {};
const save = () => fs.writeFileSync(FILE, JSON.stringify(store, null, 2), { mode: 0o600 });
const b64 = (b) => Buffer.from(b).toString('base64url');
const pending = {}; // state -> code_verifier
let sessionId = null, rpcId = 1, dry = 0;

const post = (url, body) => fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });

async function register() {
  if (store.client_id) return store.client_id;
  // RFC 7591 dynamic client registration (body shape is the standard one; docs don't show it).
  const r = await post(BASE + '/auth/register', {
    client_name: 'Swiggy Campus prototype', redirect_uris: [CB], grant_types: ['authorization_code', 'refresh_token'],
    response_types: ['code'], token_endpoint_auth_method: 'none', scope: 'mcp:tools',
  });
  const j = await r.json();
  if (!j.client_id) throw new Error('Client registration failed: ' + JSON.stringify(j));
  store.client_id = j.client_id; save();
  return j.client_id;
}

function storeTokens(j) {
  store.access_token = j.access_token;
  if (j.refresh_token) store.refresh_token = j.refresh_token; // rotates on every refresh
  store.expires_at = Date.now() + (j.expires_in || 3600) * 1000;
  save();
}
async function refresh() {
  if (!store.refresh_token) throw new Error('Not connected. Open /auth/login');
  const r = await post(BASE + '/auth/token', { grant_type: 'refresh_token', refresh_token: store.refresh_token });
  const j = await r.json();
  if (!r.ok) { delete store.access_token; delete store.refresh_token; save(); throw new Error('Session expired. Reconnect at /auth/login'); }
  storeTokens(j);
}

async function rpc(method, params, { notify = false, retry = true } = {}) {
  if (!store.access_token) throw new Error('Not connected. Open /auth/login');
  const headers = { 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream', Authorization: 'Bearer ' + store.access_token };
  if (sessionId) headers['mcp-session-id'] = sessionId;
  const body = notify ? { jsonrpc: '2.0', method, params } : { jsonrpc: '2.0', id: rpcId++, method, params };
  const r = await fetch(FOOD, { method: 'POST', headers, body: JSON.stringify(body) });
  if (r.status === 401 && retry) { await refresh(); return rpc(method, params, { notify, retry: false }); }
  if (r.status === 404 && sessionId && retry) { sessionId = null; await ensureSession(); return rpc(method, params, { notify, retry: false }); }
  const sid = r.headers.get('mcp-session-id'); if (sid) sessionId = sid;
  if (notify) return null;
  const text = await r.text();
  let msg;
  if ((r.headers.get('content-type') || '').includes('event-stream')) {
    const lines = text.split('\n').filter((l) => l.startsWith('data:')).map((l) => l.slice(5).trim());
    msg = lines.map((l) => { try { return JSON.parse(l); } catch { return null; } }).filter((m) => m && m.id !== undefined).pop();
  } else { try { msg = JSON.parse(text); } catch { throw new Error(`HTTP ${r.status}: ${text.slice(0, 200)}`); } }
  if (!msg) throw new Error(`HTTP ${r.status}: empty MCP response`);
  if (msg.error) throw new Error(msg.error.message || JSON.stringify(msg.error));
  return msg.result;
}
let inited = false;
async function ensureSession() {
  if (inited && sessionId !== null) return;
  await rpc('initialize', { protocolVersion: '2025-03-26', capabilities: {}, clientInfo: { name: 'swiggy-campus-prototype', version: '0.1.0' } });
  await rpc('notifications/initialized', {}, { notify: true });
  inited = true;
}

async function callTool(name, args) {
  await ensureSession();
  const res = await rpc('tools/call', { name, arguments: args || {} });
  if (res.isError) throw new Error((res.content && res.content[0] && res.content[0].text) || 'Tool error');
  let out = res.structuredContent;
  if (out === undefined && res.content && res.content[0] && res.content[0].text) { try { out = JSON.parse(res.content[0].text); } catch { out = { text: res.content[0].text }; } }
  if (out && out.success === false) throw new Error((out.error && out.error.message) || 'Tool failed');
  return out && out.data !== undefined && out.success !== undefined ? out.data : out;
}

// Real orders are guarded. Default: validate the cart for real, but do not place the order.
async function guardedPlace(args) {
  const cart = await callTool('get_food_cart', { addressId: args.addressId });
  const toPay = (cart.data && cart.data.pricing && cart.data.pricing.to_pay) ?? (cart.data && cart.data.data && cart.data.data.pricing && cart.data.data.pricing.to_pay);
  if (!ALLOW_REAL) return { dryRun: true, orderId: 'DRY' + (4200 + ++dry), status: 'DRY_RUN', normalizedStatus: 'dry_run', totalAmount: toPay ?? null, note: 'Cart validated on real Swiggy. Not placed (start server with ALLOW_REAL_ORDERS=1 to place).' };
  if (toPay == null || toPay > 1000) throw new Error('Refusing: cart total unknown or above Rs 1000');
  return callTool('place_food_order', { ...args, paymentMethod: 'Cash' });
}

const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' };
const json = (res, code, obj) => { res.writeHead(code, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(obj)); };

http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${PORT}`);
  try {
    if (url.pathname === '/auth/login') {
      const cid = await register();
      const verifier = b64(crypto.randomBytes(32)), state = b64(crypto.randomBytes(16));
      pending[state] = verifier;
      const q = new URLSearchParams({ response_type: 'code', client_id: cid, redirect_uri: CB, code_challenge: b64(crypto.createHash('sha256').update(verifier).digest()), code_challenge_method: 'S256', state, scope: 'mcp:tools' });
      res.writeHead(302, { Location: `${BASE}/auth/authorize?${q}` }); return res.end();
    }
    if (url.pathname === '/callback') {
      const verifier = pending[url.searchParams.get('state')];
      if (!verifier || !url.searchParams.get('code')) { res.writeHead(400); return res.end('Login failed or state mismatch'); }
      const r = await post(BASE + '/auth/token', { grant_type: 'authorization_code', code: url.searchParams.get('code'), code_verifier: verifier, redirect_uri: CB });
      const j = await r.json();
      if (!r.ok) { res.writeHead(400); return res.end('Token exchange failed: ' + JSON.stringify(j)); }
      storeTokens(j); inited = false; sessionId = null;
      res.writeHead(302, { Location: '/' }); return res.end();
    }
    if (url.pathname === '/auth/status') return json(res, 200, { connected: !!store.access_token, realOrders: ALLOW_REAL });
    if (url.pathname === '/auth/logout') { store = { client_id: store.client_id }; save(); return json(res, 200, { ok: true }); }
    if (url.pathname === '/call' && req.method === 'POST') {
      let raw = ''; for await (const c of req) raw += c;
      const { tool, args } = JSON.parse(raw);
      try {
        const result = tool === 'place_food_order' ? await guardedPlace(args) : await callTool(tool, args);
        return json(res, 200, { ok: true, result });
      } catch (e) { return json(res, 502, { ok: false, error: e.message }); }
    }
    // static files (no dotfiles, no server code)
    let p = url.pathname === '/' ? '/index.html' : url.pathname;
    const f = path.join(__dirname, path.normalize(p));
    if (!f.startsWith(__dirname) || path.basename(f).startsWith('.') || path.basename(f) === 'server.js' || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end('Not found'); }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' });
    fs.createReadStream(f).pipe(res);
  } catch (e) { json(res, 500, { ok: false, error: e.message }); }
}).listen(PORT, () => console.log(`Swiggy Campus on http://localhost:${PORT}  (real orders ${ALLOW_REAL ? 'ENABLED' : 'blocked / dry-run'})`));
