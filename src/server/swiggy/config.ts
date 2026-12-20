import 'server-only';
import path from 'node:path';

export const SWIGGY = 'https://mcp.swiggy.com';
export const FOOD_MCP = `${SWIGGY}/food`;
/** The Swiggy login was registered with this exact address, so it stays fixed. */
export const REDIRECT_URI = process.env.SWIGGY_REDIRECT_URI ?? 'http://localhost:5173/callback';
/** Holds Swiggy tokens: git-ignored and readable only by the owner. */
export const SESSION_FILE = path.join(process.cwd(), '.swiggy-session.json');
/** Real orders are blocked unless the server starts with ALLOW_REAL_ORDERS=1. */
export const ALLOW_REAL_ORDERS = process.env.ALLOW_REAL_ORDERS === '1';
export const MAX_REAL_ORDER = 1000;
