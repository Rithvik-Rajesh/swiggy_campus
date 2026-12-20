import 'server-only';
import fs from 'node:fs';
import { SESSION_FILE } from './config';

export interface Session { client_id?: string; access_token?: string; refresh_token?: string; expires_at?: number }

interface Runtime {
  pendingLogins: Map<string, string>; // OAuth state -> code verifier
  mcpSessionId: string | null; initialized: boolean; rpcId: number;
  addressId: string | null; refreshing: Promise<void> | null;
  cache: Map<string, { expires: number; value: unknown }>;
}

// Route handlers can be bundled separately, so shared state lives on globalThis.
const holder = globalThis as unknown as { __swiggy?: Runtime };
export const runtime: Runtime = (holder.__swiggy ??= {
  pendingLogins: new Map(), mcpSessionId: null, initialized: false, rpcId: 1,
  addressId: null, refreshing: null, cache: new Map(),
});

export function resetRuntime() {
  Object.assign(runtime, { mcpSessionId: null, initialized: false, addressId: null });
  runtime.cache.clear();
}

export function readSession(): Session {
  try { return JSON.parse(fs.readFileSync(SESSION_FILE, 'utf8')); } catch { return {}; }
}
export function writeSession(session: Session) {
  fs.writeFileSync(SESSION_FILE, JSON.stringify(session, null, 2), { mode: 0o600 });
}
