/* Dungeon mode: what just happened in the game, heard and seen: a sound for every event, sparks and a shake for some. */
import { audio } from '../core/audio.js';
import { D } from './state.js';

const EV_SFX = {
  swing: 'swish',
  hit: 'hit',
  hurt: 'ouch',
  dead: 'fail',
  win: 'fanfare',
  levelup: 'levelup',
  coin: 'coin',
  heal: 'heal',
  key: 'pickup',
  pickup: 'pickup',
  door: 'steps',
  unlock: 'unlock',
  locked: 'lock',
  chest: 'magic',
  plate: 'lock',
  gate: 'unlock',
  slam: 'slam',
  dark: 'spell',
  quake: 'thunder',
  shoot: 'twang',
  spawn: 'teleport',
  boom: 'boom',
  fuse: 'tick',
  break: 'hit',
  fall: 'fall',
  wind: 'tick',
  roar: 'growl',
  whisper: 'ghost',
  mend: 'heal',
  click: 'lock',
};
/** One event of the game (see ev() in the rules): { k, x, y, v }. */
export function onEv(e) {
  const a = audio,
    spark = (o) => D.fxs.push({ t: D.clock, len: 0.45, c: '#fff', x: e.x, y: e.y, ...o });
  if (e.k === 'spook') a.sfx(e.v);
  else if (e.k === 'kill') a.sfx(e.v ? 'boom' : 'pop');
  else if (e.k === 'lordturn' || e.k === 'heroturn') a.blip();
  else if (e.k !== 'step' && EV_SFX[e.k]) a.sfx(EV_SFX[e.k]);
  if (e.k === 'step' && e.n % 2) a.sfx('step');
  if (e.k === 'swing') D.swingAt = D.clock;
  if (e.k === 'hit') {
    spark({ c: '#ffd75a' });
    spark({ text: '-' + e.v, c: '#ffd75a', len: 0.7 });
  }
  if (e.k === 'hurt') {
    spark({ c: '#f0445a' });
    spark({ text: '-' + e.v, c: '#ff6a7a', len: 0.8 });
    D.shake = 0.22;
  }
  if (e.k === 'kill') spark({ sprite: 'explosion', scale: e.v ? 2.4 : 1, len: 0.4 });
  if (e.k === 'boom') {
    spark({ sprite: 'explosion-big', scale: 2.6, len: 0.5 });
    D.shake = 0.35;
  }
  if (e.k === 'spawn') spark({ c: '#b98cff', len: 0.7 });
  if (e.k === 'break') spark({ c: '#b08d5a' });
  if (e.k === 'heal' || e.k === 'mend') spark({ c: '#6be08a', len: 0.7 });
  if (e.k === 'coin' || e.k === 'key' || e.k === 'pickup' || e.k === 'chest') spark({ c: '#ffe45c' });
  if (e.k === 'levelup') spark({ text: 'LEVEL UP', c: '#8ff0a6', len: 1.4 });
  if (e.k === 'quake' || e.k === 'slam') D.shake = 0.6;
  if (e.k === 'spook' && e.v === 'thunder') D.shake = 0.4;
}
