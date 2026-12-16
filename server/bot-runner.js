/* The computer partner takes its turn: it "thinks" for a human-ish moment (see bots.js for what it does), then plays
 * through the same actions as a person. act is handed in by actions.js (useAct), so this needs nothing from it. */
import { BOT_DELAY_MS } from './config.js';
import { rooms } from './rooms.js';
import { clone } from './util.js';
import { fightTime, livingFoes, heroHealth, itemHeals } from '../public/shared/battle.js';
import { botMove } from './bots.js';
import { playerDialogue } from './dialogue.js';
import { measurePictures } from './picture-box.js';

let act = null;
/** How the bot plays: act(room, token, body), the very function every request goes through. */
export function useAct(fn) {
  act = fn;
}

const botBusy = new Map(); // code -> the lock of the bot move being thought out: only its owner may lift it

/* If an AI partner holds the current turn, let it "think" for a human-ish moment and then play. */
export function maybeBot(room) {
  if (room.rpg) return; // in dungeon mode the computer side lives in the host's browser
  if (!room.bot || room.ended || room.whose !== room.bot || botBusy.has(room.code)) return;
  if (room.bench && room.bot === 'player') return; // the Director is working on another stage: the turn waits for them (benchClose goes on)
  const lock = {},
    release = () => botBusy.get(room.code) === lock && botBusy.delete(room.code); // a newer move may hold the lock by now
  botBusy.set(room.code, lock);
  const turn = room.turn;
  const fighting = room.bot === 'player' && !!room.scene.battle, // a computer hero fights on, round after round
    seen = fighting && room.fight ? fightTime(room.fight.events, room.fight.dramatic) : 0; // ...once the last round has been watched
  const delay = BOT_DELAY_MS != null ? BOT_DELAY_MS : room.turn === 0 ? 1200 : seen + 2500 + Math.random() * (fighting ? 1000 : 3500);
  setTimeout(async () => {
    try {
      if (room.turn !== turn || room.ended || rooms.get(room.code) !== room) return;
      if (room.bench && room.bot === 'player') return; // the workbench was opened meanwhile: the turn waits for it
      if (fighting) {
        release();
        const b = room.scene.battle,
          foes = b ? livingFoes(room.scene) : [];
        if (!b || b.paused) return void setTimeout(() => maybeBot(room), 3000); // the Director holds the fight: look again later
        const hp = heroHealth(room.scene),
          heal = room.scene.sheet.inv.find(itemHeals); // the same things that heal in the battle's own rules
        const move = hp.get() <= hp.max * 0.3 && heal ? { move: 'item', item: heal.id } : { move: 'attack', id: foes[0] && foes[0].id };
        return void (await act(room, room.tokens[room.bot], { ...move, type: 'battle', turn }));
      }
      room.botMemory = room.botMemory || {};
      measurePictures(room); // it walks round the story's own things as the Player's browser does
      const move = await botMove({
        rules: room.rules,
        role: room.bot,
        scene: clone(room.scene),
        names: room.names,
        turn,
        memory: room.botMemory,
        history: room.history.slice(-6),
        // the conversations it may hold: a computer hero knows what a Player is sent, a computer Director all of them
        trees: clone(room.bot === 'player' ? playerDialogue(room) : (room.camp && room.camp.dialogue) || []),
        assets: room.assets.map((a) => ({ id: a.id, name: a.name })), // what the story's own pictures are called
      });
      release();
      if (room.turn === turn && !room.ended) await act(room, room.tokens[room.bot], { ...move, type: 'submit', turn });
    } catch (e) {
      console.error('Bot turn failed:', e);
    } finally {
      release();
    }
  }, delay);
}
