/* A character or thing does something in this step: strikes a pose, turns into something else, speaks, moves. */
import { isDoll, poseEditor } from '../../../core/dolls.js';
import { h, clamp, add } from '../../../core/dom.js';
import { EMOTES } from '../../../shared/options.js';
import { G, short } from '../../guided.js';
import { assetLabel } from '../../../core/catalog.js';

/** A paper-doll character: turn its head, arms and legs. Within a step the figure swings from the old pose into the new one. */
export function screenPose(kit) {
  const { p, c, sel, lab, Lab, head, doneBtn } = kit;
  if (!sel || !isDoll(sel.asset)) return kit.reroute(G.path.slice(0, -1), G.sel);
  head(`What ${lab(sel)} does`, 'Choose a feeling and something to do, or drag the limbs. It happens as the step plays.');
  add(
    p,
    poseEditor(
      sel.asset,
      sel.pose,
      (pose) => {
        sel.pose = pose; // the limbs are being dragged: shown at once, like a thing dragged on the stage
        c.changedQuiet();
      },
      {
        feel: sel.feel,
        onFeel: (feel) => {
          sel.feel = feel;
          c.changed();
        },
      },
    ),
    doneBtn(() => (sel.feel ? `${Lab(sel)} is ${sel.feel}` : `${Lab(sel)} strikes a pose`)),
  );
}

export function screenSwap(kit) {
  const { p, c, sel, lab, Lab, setup, head, searchGrid } = kit;
  if (!sel) return kit.reroute(G.path.slice(0, -1), G.sel);
  head(`Turn ${lab(sel)} into…`, 'It keeps its place and size.');
  add(
    p,
    ...searchGrid((i) => {
      const was = Lab(sel);
      sel.asset = i.asset;
      G.path.pop();
      if (!setup) G.log.push(`${was} turns into ${assetLabel(i.asset)}`);
      c.rebuild();
    }, 'Search: frog, statue, skeleton…'),
  );
}

export function screenSpeak(kit) {
  const { p, sel, lab, Lab, head, doneBtn, picker, sayInput, edit, label, chipRow } = kit;
  if (!sel) return picker('Who speaks?');
  head(`What does ${lab(sel)} say?`);
  add(
    p,
    sayInput('Type the line…'),
    label('With a face (optional)'),
    chipRow(
      EMOTES.map((e) => [e, e]),
      sel.emote,
      edit((e) => (sel.emote = sel.emote === e ? '' : e)),
    ),
    doneBtn(() => (sel.say ? `${Lab(sel)} says “${short(sel.say)}”` : `${Lab(sel)} falls silent`)),
  );
}

export function screenMove(kit) {
  const { p, c, sel, me, lab, Lab, enter, done, head, opt, picker, walk, comeIn, edit } = kit;
  if (!sel) return picker('Who or what moves?');
  head(
    `How does ${lab(sel)} move?`,
    'Only a move chosen here is seen travelling across the stage. A thing you simply drag stands in its new place at once when the step plays. Different things move at the same time; one thing’s moves follow each other.',
  );
  const far = sel.x < 0.5 ? 0.92 : 0.08,
    edge = sel.x < 0.5 ? 0 : 1,
    moving = c.trackEnd(sel.id);
  const track = (steps, label) => {
    if (c.autoTrack(sel, steps)) done(`${Lab(sel)} ${label}`);
  };
  add(
    p,
    h(
      'div',
      { class: 'gopts' },
      isDoll(sel.asset) && opt('doll', 'Pose it', 'Turn the head, arms and legs; pick a feeling', () => enter('pose')),
      opt('waving-hand', 'Put it somewhere', 'Drag it; it glides there as the step plays', () => enter('move:drag')),
      opt('button-pressed', 'Record a path', 'Drag it, your timing is kept', () => enter('move:rec')),
      me &&
        sel !== me &&
        opt('hero', 'Walk to the hero', '', () => walk('walks up to the hero', clamp(me.x + (sel.x < me.x ? -0.13 : 0.13), 0.05, 0.95), me.y)),
      opt('runner', 'Cross the stage', '', () => walk('crosses the stage', far, sel.y)),
      opt('door', 'Walk off to the side', '', () => walk('walks off', edge, sel.y)),
      opt('arrow-right', 'Enter from the left', 'Comes in from outside the screen', () => {
        if (comeIn(-0.18)) done(`${Lab(sel)} enters from the left`);
      }),
      opt('arrow-left', 'Enter from the right', 'Comes in from outside the screen', () => {
        if (comeIn(1.18)) done(`${Lab(sel)} enters from the right`);
      }),
      opt('curved-arrow', 'Jump', '', () =>
        track(
          [
            [220, sel.x, sel.y - 0.14],
            [220, sel.x, sel.y],
            [200, sel.x, sel.y - 0.09],
            [200, sel.x, sel.y],
          ],
          'jumps',
        ),
      ),
      opt('dizzy-stars', 'Tremble', '', () => {
        const s = [];
        for (let i = 0; i < 10; i++) s.push([80, sel.x + (i % 2 ? 0.012 : -0.012), sel.y]);
        s.push([80, sel.x, sel.y]);
        track(s, 'trembles');
      }),
      moving > 0 &&
        opt(
          'cross',
          'Forget its moves',
          `${(moving / 1000).toFixed(1)} s recorded in this step`,
          edit(() => c.dropTrack(sel.id)),
        ),
    ),
  );
}

export function screenMoveDrag(kit) {
  const { p, sel, lab, Lab, head, doneBtn } = kit;
  if (!sel) return kit.reroute(['move']);
  head(`Drag ${lab(sel)} to its new place`, 'It glides there from where it stands when the step plays. Drag again to change where it goes.');
  add(
    p,
    doneBtn(() => `${Lab(sel)} moves`),
  );
}

export function screenMoveRec(kit) {
  const { p, c, sel, lab, Lab, head, doneBtn, edit, label } = kit;
  if (!sel) return kit.reroute(['move']);
  const used = c.trackEnd(sel.id);
  head(`Recording ${lab(sel)}`, 'Drag it across the stage now. Release to stop; drag again to continue.');
  add(
    p,
    h('div', { class: 'meter' }, h('i', { style: `width:${used / 100}%` })),
    label(`${(used / 1000).toFixed(1)} of 10 seconds`),
    h(
      'div',
      { class: 'row' },
      h('button', { class: 'grow', onclick: edit(() => c.dropTrack(sel.id)) }, 'x Start over'),
      doneBtn(() => `${Lab(sel)} moves along a path`),
    ),
  );
}
