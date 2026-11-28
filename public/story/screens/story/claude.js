/* "Tell Claude": the step described in words; Claude sets it up on the stage. */
import { h, add } from '../../../core/dom.js';
import { G, short } from '../../guided.js';

export function screenClaude(kit) {
  const { p, c, S, done, head, note } = kit;
  head('Tell Claude what happens', 'Describe this step in your own words. Claude sets it up on the stage; you can still change it.');
  if (!S.claude)
    return void add(
      p,
      h(
        'div',
        { class: 'card' },
        h('b', {}, 'Claude is not connected yet'),
        note('Whoever hosts this game needs to add an Anthropic API key (ANTHROPIC_API_KEY) to the server. Everything else works without it.'),
      ),
    );
  /* what is typed stays for the session: a reply that did not please can be asked again, worded better */
  const ta = h(
    'textarea',
    {
      rows: 4,
      maxlength: 600,
      placeholder: 'e.g. “A dragon crashes through the wall, the wizard screams and runs off to the left, and it starts to rain.”',
      oninput: () => (G.keep.claude = ta.value),
    },
    G.keep.claude,
  );
  const ask = async () => {
    const text = ta.value.trim();
    if (!text) return ta.focus();
    /* the step it is asked for: a new step, Reset, Undo or a new turn makes another, and the reply is not put there */
    const step = G.step,
      draft = c.draft;
    step.busy = true;
    c.rebuild();
    try {
      const r = await c.act('claude', { text, scene: { ...draft, steps: [] } }, 1);
      if (step !== G.step || draft !== c.draft) return void c.toast('The step changed while Claude was busy — nothing was put on the stage');
      for (const k of Object.keys(r.scene)) if (!['steps', 'action', 'target', 'use', 'roll'].includes(k)) draft[k] = r.scene[k];
      step.busy = false;
      c.toast('' + (r.note || 'Done.'));
      return done(short(text, 40));
    } catch (e) {
      c.toast(e.message);
    }
    if (step !== G.step) return;
    step.busy = false;
    c.rebuild();
  };
  add(
    p,
    ta,
    h('button', { class: 'primary gdone', disabled: G.step.busy, onclick: ask }, G.step.busy ? 'Claude is setting the stage…' : 'Make it happen'),
    note('Not happy with the result? “Reset step” at the top undoes it.'),
  );
}
