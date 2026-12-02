/* Preparing a campaign: its name, a copy under another name, another campaign to work on, and its title screen.
 * Everything of it is saved by itself (story/autosave.js): in the story, and in the library on this device. */
import { h, add } from '../../../core/dom.js';
import { short } from '../../guided.js';
import { titleCard } from '../../../build/overview.js';

export function screenCampaign(kit) {
  const { p, c, S, head, note, savedList } = kit,
    cur = c.campaign.current(),
    all = c.campaign.all();
  head('Campaign', 'Everything you prepare is saved by itself: in this story, and in the library on this device.');
  const rename = h('input', { id: 'campRenameName', class: 'grow', value: cur.name, maxlength: 40, placeholder: 'Name of this campaign' }),
    name = h('input', { id: 'campAsName', class: 'grow', placeholder: 'Name for a copy', maxlength: 40 });
  const typed = (el) => el.value.trim().slice(0, 40);
  add(
    p,
    h(
      'div',
      { class: 'card' },
      h('h3', {}, `Working on “${cur.name}”`),
      note(`${(S.scenes || []).length} scene${(S.scenes || []).length === 1 ? '' : 's'} on the map. Every change is saved by itself.`),
      h(
        'div',
        { class: 'row' },
        rename,
        h(
          'button',
          {
            id: 'campRename',
            onclick: () => {
              const n = typed(rename);
              if (!n) return c.toast('Type a name for the campaign first');
              if (n !== cur.name) c.campaign.rename(n);
            },
          },
          'Rename',
        ),
      ),
      h(
        'button',
        { id: 'campSaveCur', class: 'primary', title: 'It is saved by itself; this saves it now, and says so', onclick: () => c.campaign.save() },
        `Save “${short(cur.name, 22)}”`,
      ),
      h(
        'div',
        { class: 'row' },
        name,
        h(
          'button',
          {
            id: 'campSaveAs',
            title: 'A copy of the campaign under this name: this story works on the copy from then on',
            onclick: () => {
              const n = typed(name);
              if (!n) return c.toast('Type a name for the copy first');
              if (n === cur.name) return c.campaign.save();
              const same = all.find((x) => x.name === n && x.id !== cur.id);
              if (same && !confirm(`There is a campaign “${n}” already. Replace it with this one?`)) return;
              c.campaign.save(n, same);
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
        sub: (x) => ` ${x.scenes.length} scenes${c.campaign.hasTitle(x) ? ' · title screen' : ''}`,
        on: (x) => x.id === cur.id,
        openTitle: 'Work on this campaign: its scenes become the map',
        open: (x) => {
          if ((S.scenes || []).length && !confirm(`Load “${x.name}”? The map of this story is replaced by it.`)) return;
          c.campaign.load(x);
        },
        forgetTitle: 'Forget this campaign',
        forget: (x) => {
          if (x.id === cur.id) return c.toast('This is the campaign you are working on: it stays in the library');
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
    note('In a story, the Campaign overview’s map puts a saved campaign on the map — and offers its title screen.'),
  );
}
