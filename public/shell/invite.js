/* Bringing the other person in: the link to this story, shared or copied. When both sides are taken (one person plays
 * both, or the computer plays one), whoever opens the link can only watch — the words say so. */
import { toast } from '../core/dom.js';
import { app } from '../core/state.js';
import { askText } from '../core/ask.js';
import { inApp } from './desktop.js';

/** The link that brings someone into this story. */
export const inviteLink = () => location.origin + location.pathname + '#' + app.code;
/** Whoever opens the link can only watch. */
const watchOnly = () => !!app.S && (!!app.S.hotseat || !!app.S.bot || app.S.you === 'spectator');
const copied = () => toast(watchOnly() ? 'Link copied — whoever opens it can watch this story' : 'Invite link copied');
/** The link in a field of its own, to be copied by hand (where the browser lets nothing copy it). */
function showLink(url) {
  const asked = askText(watchOnly() ? 'Copy this link: whoever opens it can watch' : 'Copy this invite link', {
    value: url,
    maxlength: 400,
    yes: 'Done',
    no: 'Close',
  });
  const field = document.querySelector('#askInput');
  if (field) field.select();
  return asked;
}

/** In the desktop app the story is on this computer, and a link would lead nowhere: the story's code is copied. */
function copyCode() {
  if (navigator.clipboard)
    navigator.clipboard.writeText(app.code).then(
      () => toast(`Story code ${app.code} copied`),
      () => {},
    );
}

/** Share the link (a phone's share sheet), or copy it. */
export function shareLink() {
  if (inApp()) return copyCode();
  const url = inviteLink();
  if (navigator.share)
    navigator
      .share({ title: 'Teller & Told', text: watchOnly() ? 'Watch my story in Teller & Told' : 'Join my story in Teller & Told', url })
      .catch(() => {});
  else if (navigator.clipboard) navigator.clipboard.writeText(url).then(copied, () => showLink(url));
  else showLink(url);
}
/** Copy the link, quietly if that cannot be done (the button in the top bar). */
export function copyLink() {
  if (inApp()) return copyCode();
  if (navigator.clipboard) navigator.clipboard.writeText(inviteLink()).then(copied, () => {});
}
