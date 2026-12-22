import 'server-only';
import { FOOD_MCP } from './config';
import { refreshTokens } from './oauth';
import { readSession, runtime } from './session';

interface RpcMessage { id?: number; result?: unknown; error?: { message?: string } }
interface ToolResult { isError?: boolean; structuredContent?: unknown; content?: { text?: string }[] }

function parseBody(contentType: string, text: string): RpcMessage | undefined {
  if (!contentType.includes('event-stream')) return JSON.parse(text);
  return text.split('\n').filter((l) => l.startsWith('data:'))
    .flatMap((l) => { try { return [JSON.parse(l.slice(5)) as RpcMessage]; } catch { return []; } })
    .filter((m) => m.id !== undefined).pop();
}

async function rpc(method: string, params: unknown, notify = false, retry = true): Promise<unknown> {
  const { access_token } = readSession();
  if (!access_token) throw new Error('Not connected to Swiggy');
  const headers: Record<string, string> = {
    'Content-Type': 'application/json', Accept: 'application/json, text/event-stream', Authorization: `Bearer ${access_token}`,
  };
  if (runtime.mcpSessionId) headers['mcp-session-id'] = runtime.mcpSessionId;
  const res = await fetch(FOOD_MCP, {
    method: 'POST', headers, cache: 'no-store',
    body: JSON.stringify({ jsonrpc: '2.0', method, params, ...(notify ? {} : { id: runtime.rpcId++ }) }),
  });
  if (res.status === 401 && retry) { await refreshTokens(); return rpc(method, params, notify, false); }
  if (res.status === 404 && runtime.mcpSessionId && retry) {
    Object.assign(runtime, { mcpSessionId: null, initialized: false });
    await ensureInitialized();
    return rpc(method, params, notify, false);
  }
  if (res.status === 429) throw new Error('Swiggy is limiting requests. Try again in a minute.');
  runtime.mcpSessionId = res.headers.get('mcp-session-id') ?? runtime.mcpSessionId;
  if (notify) return null;
  const text = await res.text();
  let message: RpcMessage | undefined;
  try { message = parseBody(res.headers.get('content-type') ?? '', text); } catch { /* handled below */ }
  if (!message) throw new Error(`Swiggy returned an unreadable response (HTTP ${res.status})`);
  if (message.error) throw new Error(message.error.message ?? 'Swiggy returned an error');
  return message.result;
}

let starting: Promise<void> | null = null;
/** Shared by parallel calls, so only one MCP session is opened. */
function ensureInitialized(): Promise<void> {
  if (runtime.initialized) return Promise.resolve();
  return (starting ??= (async () => {
    await rpc('initialize', { protocolVersion: '2025-03-26', capabilities: {}, clientInfo: { name: 'swiggy-campus-prototype', version: '0.2.0' } });
    await rpc('notifications/initialized', {}, true);
    runtime.initialized = true;
  })().finally(() => { starting = null; }));
}

/** Calls a Swiggy MCP tool and unwraps its response envelope. */
export async function callTool<T>(name: string, args: Record<string, unknown>): Promise<T> {
  await ensureInitialized();
  const res = (await rpc('tools/call', { name, arguments: args })) as ToolResult;
  const text = res.content?.[0]?.text;
  if (res.isError) throw new Error(text || `${name} failed`);
  let out = res.structuredContent as Record<string, unknown> | undefined;
  if (out === undefined && text) { try { out = JSON.parse(text); } catch { out = { text }; } }
  if (out?.success === false) throw new Error((out.error as { message?: string })?.message ?? `${name} failed`);
  return (out?.success !== undefined && out.data !== undefined ? out.data : out) as T;
}
