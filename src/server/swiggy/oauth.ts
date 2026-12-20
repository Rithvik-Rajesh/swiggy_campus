import 'server-only';
import crypto from 'node:crypto';
import { REDIRECT_URI, SWIGGY } from './config';
import { readSession, resetRuntime, runtime, writeSession } from './session';

const post = (path: string, body: unknown) =>
  fetch(SWIGGY + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), cache: 'no-store' });

interface TokenResponse { access_token: string; refresh_token?: string; expires_in?: number }

function storeTokens(t: TokenResponse) {
  const session = readSession();
  writeSession({
    ...session, access_token: t.access_token,
    refresh_token: t.refresh_token ?? session.refresh_token, // rotates on every refresh
    expires_at: Date.now() + (t.expires_in ?? 3600) * 1000,
  });
}

/** RFC 7591 dynamic client registration, done once. */
async function clientId() {
  const session = readSession();
  if (session.client_id) return session.client_id;
  const res = await post('/auth/register', {
    client_name: 'Swiggy Campus prototype', redirect_uris: [REDIRECT_URI], grant_types: ['authorization_code', 'refresh_token'],
    response_types: ['code'], token_endpoint_auth_method: 'none', scope: 'mcp:tools',
  });
  const json = await res.json();
  if (!json.client_id) throw new Error('Swiggy did not accept the app registration');
  writeSession({ ...session, client_id: json.client_id });
  return json.client_id as string;
}

export async function startLogin() {
  const verifier = crypto.randomBytes(32).toString('base64url');
  const state = crypto.randomBytes(16).toString('base64url');
  const id = await clientId();
  runtime.pendingLogins.set(state, verifier);
  const query = new URLSearchParams({
    response_type: 'code', client_id: id, redirect_uri: REDIRECT_URI, state, scope: 'mcp:tools',
    code_challenge: crypto.createHash('sha256').update(verifier).digest('base64url'), code_challenge_method: 'S256',
  });
  return `${SWIGGY}/auth/authorize?${query}`;
}

export async function finishLogin(code: string | null, state: string | null) {
  const verifier = state ? runtime.pendingLogins.get(state) : undefined;
  if (!code || !state || !verifier) throw new Error('Login failed or expired. Please try again.');
  runtime.pendingLogins.delete(state);
  const res = await post('/auth/token', { grant_type: 'authorization_code', code, code_verifier: verifier, redirect_uri: REDIRECT_URI });
  if (!res.ok) throw new Error('Swiggy rejected the login. Please try again.');
  storeTokens(await res.json());
  resetRuntime();
}

async function refresh() {
  const { refresh_token, ...rest } = readSession();
  if (!refresh_token) throw new Error('Not connected to Swiggy');
  const res = await post('/auth/token', { grant_type: 'refresh_token', refresh_token });
  if (!res.ok) {
    writeSession({ client_id: rest.client_id });
    throw new Error('Swiggy session expired. Please reconnect.');
  }
  storeTokens(await res.json());
}

/** Refresh tokens are single-use, so parallel requests share one refresh. */
export function refreshTokens() {
  runtime.refreshing ??= refresh().finally(() => { runtime.refreshing = null; });
  return runtime.refreshing;
}

export function logout() {
  writeSession({ client_id: readSession().client_id });
  resetRuntime();
}
