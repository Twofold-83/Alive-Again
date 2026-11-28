/* Talking to the server: JSON requests going out, one event stream coming in (the whole state on every change).
 * The stream reconnects by itself; the checks below also catch a stream that died silently.
 * What to do with what comes in is given once, by main.js (initNet): this module knows no screen. */
import { app } from './state.js';
import { toast } from './dom.js';

const handlers = { state() {}, rpg() {}, gone() {}, status() {} };

export async function api(path, body) {
  const r = await fetch(path, body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {});
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(j.error || 'Something went wrong'), { status: r.status });
  return j;
}
/** POST an action; network hiccups and 5xx are retried, real refusals (4xx) are thrown. */
export async function act(type, data = {}, tries = 1) {
  for (let i = 0; ; i++) {
    try {
      return await api(`/api/rooms/${app.code}/act`, { token: app.token, type, ...data });
    } catch (e) {
      if ((e.status && e.status < 500) || i >= tries - 1) throw e.status ? e : new Error('No connection — please try again');
      await new Promise((ok) => setTimeout(ok, Math.min(4000, 500 * 2 ** i)));
    }
  }
}
/** Send an action and let the toast say if it failed (then onFail(error) runs too). Resolves to the answer, or undefined. */
export function send(type, data = {}, tries = 3, onFail) {
  return act(type, data, tries).catch((e) => {
    if (onFail) onFail(e);
    toast(e.message);
  });
}

/** Listen to the story app.code. `on` (once is enough) says what to do: { state(s), rpg(event), gone(), status() }. */
export function connect(on) {
  if (on) Object.assign(handlers, on);
  if (app.es) app.es.close();
  app.lastMsg = Date.now();
  const mine = (app.es = new EventSource(`/api/rooms/${app.code}/events?token=${app.token}`));
  mine.onopen = () => {
    app.connected = true;
    handlers.status();
  };
  mine.onmessage = (e) => {
    app.lastMsg = Date.now();
    app.connected = true;
    handlers.state(JSON.parse(e.data));
  };
  mine.addEventListener('ping', () => {
    app.lastMsg = Date.now();
  });
  mine.addEventListener('rpg', (e) => {
    app.lastMsg = Date.now();
    handlers.rpg(JSON.parse(e.data));
  });
  mine.addEventListener('gone', () => {
    mine.close();
    handlers.gone();
  });
  mine.onerror = () => {
    if (app.es !== mine) return;
    app.connected = false;
    handlers.status();
    if (mine.readyState === 2)
      setTimeout(() => {
        if (app.es === mine && app.code) connect();
      }, 1500);
  };
}
/** What to do with what comes in, and the watch over a stream that went quiet. */
export function initNet(on) {
  Object.assign(handlers, on);
  setInterval(() => {
    if (app.code && Date.now() - app.lastMsg > 40000) connect();
  }, 5000);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && app.code && (!app.es || app.es.readyState !== 1 || Date.now() - app.lastMsg > 20000)) connect();
  });
  window.addEventListener('online', () => {
    if (app.code) connect();
  });
}
