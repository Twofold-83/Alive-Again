/* Preparing a campaign: the whole map and the stage being worked on, kept on this device under a name. */
import { h, add } from '../../../core/dom.js';
import { short } from '../../guided.js';
import { titleCard } from './settings.js';

export function screenCampaign(kit) {
  const { p, c, S, head, note, savedList } = kit,
    cur = c.campaign.current(),
    all = c.campaign.all();
  head('Campaign', 'The whole map and the stage you are working on, kept on this device under a name.');
  const name = h('input', { id: 'campAsName', class: 'grow', placeholder: 'Name for a new campaign', maxlength: 40 });
  add(
    p,
    h(
      'div',
      { class: 'card' },
      h('h3', {}, cur ? `Working on “${cur.name}”` : 'Not saved yet'),
      note(`${(S.scenes || []).length} scenes on the map. Saving puts the stage on the map too.`),
      h(
        'button',
        { id: 'campSaveCur', class: 'primary', disabled: !cur, title: cur ? '' : 'Give it a name first: Save as', onclick: () => c.campaign.save() },
        cur ? `Save “${short(cur.name, 22)}”` : 'Save',
      ),
      h(
        'div',
        { class: 'row' },
        name,
        h(
          'button',
          {
            id: 'campSaveAs',
            onclick: () => {
              const n = name.value.trim().slice(0, 40);
              if (!n) return c.toast('Type a name for the new campaign first');
              if (all.some((x) => x.name === n) && !confirm(`There is a campaign “${n}” already. Save over it?`)) return;
              c.campaign.save(n);
            },
          },
          'Save as',
        ),
      ),
    ),
    h(
      'div',
      { class: 'card', id: 'campList' },
      h('h3', {}, 'Load a campaign'),
      savedList(all, {
        name: (x) => x.name,
        sub: (x) => ` ${x.scenes.length} scenes${c.campaign.hasTitle(x.title) ? ' · title screen' : ''}`,
        on: (x) => cur && cur.id === x.id,
        openTitle: 'Work on this campaign: its scenes become the map',
        open: (x) => {
          if ((S.scenes || []).length && !confirm(`Load “${x.name}”? The map of this story is replaced by it.`)) return;
          c.campaign.load(x);
        },
        forgetTitle: 'Forget this campaign',
        forget: (x) => {
          if (confirm(`Forget the campaign “${x.name}”?`)) c.campaign.forget(x);
        },
        empty: 'No campaigns on this device yet.',
      }),
    ),
    titleCard(
      kit,
      'Title screen of this campaign',
      'Saved with the campaign. A story that opens with this campaign opens on this title, and the Player keeps the instructions in their side panel.',
    ),
    note('In a story, “Map & campaigns” puts a saved campaign on the map — and offers its title screen.'),
  );
}
