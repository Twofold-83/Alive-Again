/* Bringing the other person in: the link to this story, shared or copied. */
import { toast } from '../core/dom.js';
import { app } from '../core/state.js';

/** The link that brings someone into this story. */
export const inviteLink = () => location.origin + location.pathname + '#' + app.code;

/** Share the link (a phone's share sheet), or copy it. */
export function shareLink() {
  const url = inviteLink();
  if (navigator.share) navigator.share({ title: 'Twofold', text: 'Join my story on Twofold', url }).catch(() => {});
  else if (navigator.clipboard)
    navigator.clipboard.writeText(url).then(
      () => toast('Invite link copied'),
      () => prompt('Copy this invite link', url),
    );
  else prompt('Copy this invite link', url);
}
/** Copy the link, quietly if that cannot be done (the button in the top bar). */
export function copyLink() {
  if (navigator.clipboard)
    navigator.clipboard.writeText(inviteLink()).then(
      () => toast('Invite link copied'),
      () => {},
    );
}
