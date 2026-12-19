/* Settings and limits, in one place. Environment variables: PORT, DATA_DIR, CLAUDE_MAX_PER_STORY, BOT_DELAY_MS, and the
 * desktop app's own (desktop/main.js sets them): DESKTOP, DESKTOP_KEY, MODS_DIR. */
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
export const MAX_AI_CALLS = Number(process.env.CLAUDE_MAX_PER_STORY) || 150; // per story, to keep API spending bounded

export const PORT = /^\d+$/.test(process.env.PORT || '') ? Number(process.env.PORT) : 3000; // 0: any free port (the desktop app's choice)
export const DATA_DIR = process.env.DATA_DIR || path.join(ROOT, 'data');
export const PUBLIC = path.join(ROOT, 'public');

/* The desktop app runs this same server on the player's own computer: it listens there only (127.0.0.1), answers only
 * the app's own window (every request carries the key the app made up at launch), keeps every story for good and lets
 * the files of a mods folder stand in for the game's own. */
export const DESKTOP = process.env.DESKTOP === '1';
export const DESKTOP_KEY = process.env.DESKTOP_KEY || '';
export const MODS_DIR = process.env.MODS_DIR ? path.resolve(process.env.MODS_DIR) : '';

export const GRACE_MS = 4000; // slack after the deadline for a client's auto-submit to arrive
export const MAX_BODY = 2 * 1024 * 1024;
export const MAX_RESTORE = 24 * 1024 * 1024; // a saved game, with every picture of its own
export const MAX_HISTORY = 1000;
export const MAX_ROOMS = 5000;
export * from '../public/shared/limits.js'; // how much one story may hold
export const ROOM_TTL_MS = DESKTOP ? Infinity : 14 * 24 * 3600 * 1000; // a story nobody opened for two weeks leaves the web server
export const BOT_DELAY_MS = process.env.BOT_DELAY_MS != null ? Number(process.env.BOT_DELAY_MS) : null;

export const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
  '.json': 'application/json',
  '.ico': 'image/x-icon',
  '.webmanifest': 'application/manifest+json',
};
