/* Weapons for a hand, as text pictures (see rest.js for the letters). Each stands upright with its grip at the foot,
 * as the ways of holding expect (shared/scene-model.js HOLDS: "forward" turns a sword or a gun to point ahead — so a
 * gun stands on its breech, muzzle up, its grip to the right). The words of each name hold the word the battle rules
 * tell its kind by (shared/stats.js KIND_LOOKS). */
module.exports = ({ T: T0, V }) => {
  const R = {};
  const arm = (slug, name, rows, o) => ((R[slug] = rows), T0(slug, rows, { cat: 'arms', catLabel: 'Weapons', name, ...o }));
  /** The same rows with some changed: put = [[x, y, 'text'], ...] (a space leaves what is there). */
  const put = (rows, changes) => {
    const out = rows.map((r) => [...r]);
    for (const [x, y, text] of changes) for (let i = 0; i < text.length; i++) if (text[i] !== ' ') out[y][x + i] = text[i];
    return out.map((r) => r.join(''));
  };

  /* ---------- blades ---------- */
  arm('sword-iron', 'iron sword longsword knight blade weapon', [
    '..T...',
    '..Tt..',
    '..Tt..',
    '..Tt..',
    '..Tt..',
    '..Tt..',
    '..Tt..',
    '..Tt..',
    '..Tt..',
    '..Tt..',
    '..Tt..',
    '..Tt..',
    'IiiiiI',
    '..OO..',
    '..oO..',
    '..OO..',
    '..GG..',
  ]);
  V('sword-iron', {
    used: put(R['sword-iron'], [
      [2, 0, 'r'],
      [2, 1, 'rr'],
      [2, 2, 'rR'],
      [2, 3, 'Tr'],
      [3, 5, 'r'],
    ]),
  });
  arm('sword-rusty', 'rusty sword old notched blade weapon', [
    '......',
    '..u...',
    '..uU..',
    '..tU..',
    '..ut..',
    '..u...',
    '..uU..',
    '..tU..',
    '..uU..',
    '..ut..',
    '..uU..',
    '..uU..',
    'UuuuI.',
    '..OO..',
    '..EO..',
    '..OO..',
    '..II..',
  ]);
  /* used: snapped off above the guard */
  V('sword-rusty', { used: ['..U...', '..uU..', '..ut..', '..uU..', '..uU..', 'UuuuI.', '..OO..', '..EO..', '..OO..', '..II..'] });
  arm('sabre-cavalry', 'cavalry sabre curved sword officer blade weapon', [
    'T......',
    'Tt.....',
    '.Tt....',
    '.Tt....',
    '..Tt...',
    '..Tt...',
    '..Tt...',
    '...Tt..',
    '...Tt..',
    '...Tt..',
    '...Tt..',
    '...Tt..',
    '..GGGG.',
    '...OO.G',
    '...oO.G',
    '...OOG.',
    '...GG..',
  ]);
  V('sabre-cavalry', {
    used: put(R['sabre-cavalry'], [
      [0, 0, 'r'],
      [0, 1, 'rr'],
      [1, 2, 'rR'],
      [1, 3, 'Tr'],
      [3, 5, 'r'],
    ]),
  });

  /* ---------- staff, wand, club, spear ---------- */
  arm('staff-wooden', 'wooden staff walking wizard quarterstaff weapon', [
    '.pp..',
    'pooO.',
    'po.oO',
    '.poO.',
    '..oO.',
    '..oO.',
    '..oO.',
    '..yY.',
    '..oO.',
    '..oO.',
    '..oO.',
    '..oO.',
    '..oO.',
    '..oO.',
    '..oO.',
    '..oO.',
    '..oO.',
    '..oO.',
    '..oO.',
    '..oO.',
    '..oO.',
    '..oO.',
    '..OO.',
  ]);
  /* used: something wakes in the crook of its head */
  V('staff-wooden', { used: ['.222.', '22h22', 'p222O', '.poO.', ...R['staff-wooden'].slice(4)] });
  arm('wand-hazel', 'hazel wand magic sorcerer witch weapon', ['.c.', '.o.', '.o.', '.o.', '.o.', '.o.', '.O.', '.G.', '.O.', '.O.']);
  V('wand-hazel', { used: ['.F.', 'F2F', '.F.', ...R['wand-hazel']] });
  arm('club-wooden', 'wooden club cudgel studded nails weapon', [
    '.pooO.',
    'pootoO',
    'poooOO',
    'ptoooO',
    'poootO',
    '.pooO.',
    '.pooO.',
    '..oO..',
    '..oO..',
    '..oO..',
    '..oO..',
    '..yY..',
    '..yY..',
    '..oO..',
  ]);
  V('club-wooden', {
    used: put(R['club-wooden'], [
      [1, 0, 'rr'],
      [0, 1, 'rr'],
      [0, 2, 'r r'],
      [4, 3, 'r'],
      [1, 5, 'r'],
    ]),
  });
  arm('spear-hunting', 'hunting spear iron leaf head pole weapon', [
    '.T.',
    '.T.',
    'TTt',
    'TTt',
    '.t.',
    '.y.',
    '.o.',
    '.o.',
    '.o.',
    '.o.',
    '.o.',
    '.o.',
    '.o.',
    '.o.',
    '.o.',
    '.o.',
    '.o.',
    '.o.',
    '.o.',
    '.o.',
    '.o.',
    '.o.',
    '.o.',
    '.O.',
  ]);
  V('spear-hunting', {
    used: put(R['spear-hunting'], [
      [1, 0, 'r'],
      [1, 1, 'r'],
      [0, 2, 'rR'],
      [0, 3, 'T r'],
    ]),
  });

  /* ---------- guns: muzzle up, the grip to the right ---------- */
  arm('pistol-flintlock', 'flintlock pistol duelling gun weapon', [
    '.tT...',
    '.tT...',
    '.tTo..',
    '.tTo..',
    '.tTo..',
    'ItTo..',
    'IiTo.G',
    '.ooooG',
    '..OooG',
    '...OoO',
    '....GG',
  ]);
  /* used: just fired — smoke off the muzzle and the pan */
  V('pistol-flintlock', {
    used: ['..PP..', '.PPa..', '.Fa...', ...R['pistol-flintlock'].slice(0, 4), 'PtTo..', 'afTo..', ...R['pistol-flintlock'].slice(6)],
  });
  arm('revolver-service', 'service revolver six shooter handgun gun weapon', [
    '.Tt...',
    '.Tt...',
    '.Tt...',
    '.Tt...',
    'ITttI.',
    'ItTtI.',
    'IiiiIG',
    '.IiOoG',
    '...OoO',
    '...OOO',
  ]);
  V('revolver-service', { used: ['..PP..', '.PPa..', '.Fa...', ...R['revolver-service']] });
  arm('rifle-hunting', 'hunting rifle bolt action gun weapon', [
    '.I....',
    '.Tt...',
    '.Tt...',
    '.Tt...',
    '.Tt...',
    '.Tt...',
    '.Tt...',
    '.Tto..',
    '.Tto..',
    '.Tto..',
    '.Tto..',
    '.Tto..',
    'IiIo..',
    '.iIo.G',
    '.oooG.',
    '..ooo.',
    '..oooo',
    '..ooOO',
    '...oOO',
    '...OOO',
  ]);
  V('rifle-hunting', { used: ['..PP..', '.PPa..', '.Fa...', ...R['rifle-hunting']] });
  arm('crossbow-hand', 'hand crossbow small bolt weapon', [
    '....T....',
    '.III.III.',
    'I...o...I',
    'c...o...c',
    '.c..o..c.',
    '..ccocc..',
    '....o....',
    '....oG...',
    '....o....',
    '....O....',
  ]);
  /* used: shot — the string forward, the bolt gone */
  V('crossbow-hand', { used: ['.III.III.', 'I...o...I', 'IcccocccI', '....o....', '....o....', '....o....', '....oG...', '....o....', '....O....'] });
  arm('bow-yew', 'yew bow longbow archer weapon', [
    '.pc..',
    '..pc.',
    '..oc.',
    '...oc',
    '...oc',
    '...oc',
    '...oc',
    '...Yc',
    '...Yc',
    '...oc',
    '...oc',
    '...oc',
    '...oc',
    '..oc.',
    '..pc.',
    '.pc..',
  ]);
  V('bow-yew', {
    used: [
      '.pc...',
      '..pc..',
      '..oc..',
      '...o.c',
      '...o.c',
      '...o..c',
      '...o..c',
      'TiiYiic',
      '...Y..c',
      '...o..c',
      '...o..c',
      '...o.c',
      '...o.c',
      '..oc..',
      '..pc..',
      '.pc...',
    ],
  });
};
