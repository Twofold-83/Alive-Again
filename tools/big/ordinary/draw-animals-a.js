/* Ordinary: animals, part a — the dogs. Drawn as pixel art in text (H.art): at this size every pixel counts. */
module.exports = (kit, add, H) => {
  const { C, K, hex, mix } = kit;
  const { P, D, L, art } = H;

  {
    const pal = { f: P.FAWN, l: L(P.FAWN), d: D(P.FAWN), b: P.BRINDLE, r: hex('#8a3a34'), R: hex('#a8504a'), p: C.paper, s: C.steel, k: K, n: K };
    add('greyhound-racing-muzzled', {
      f(c, used) {
        if (used)
          return art(
            c,
            1,
            1,
            [
              '........RRRRRlll........',
              '.lff.lffrrpprffffff.....',
              'skffffbfrrpprfbfffffff..',
              'ssff..ffffrrfffff...ffff',
              '.....ff..ffff..fff......',
              '...fff.........d.ffd....',
              '.ff...........d....dd...',
              '....................fd..',
            ],
            pal,
          );
        art(
          c,
          1,
          1,
          [
            '......lllll.....',
            '.....fRRRRfff...',
            '....ffrpprffff..',
            '.lffffrpprfbfff.',
            'fkfbffrrrrf.fff.',
            'sffs.ffffd...ff.',
            '.ss..ff.d....ffd',
            '.....f..d....f.d',
            '.....f..d...f..d',
            '....f...d...f.d.',
            '....f...d...f...',
            '...ff..dd..ff...',
          ],
          pal,
        );
      },
      us: [26, 10],
      s(c, used) {
        if (used)
          return art(c, 1, 1, ['..sfs..', '..fkf..', '.kfffk.', 'rRfffRr', 'rrRRRrr', '.rrprr.', '.frrrf.', '.f.f.f.', '.f...f.', 'f.....f'], pal);
        art(
          c,
          1,
          1,
          ['..lfl..', '..kfk..', '..fff..', '..sss..', '.RsfsR.', '.rRRRr.', '.rrprr.', '.frrrf.', '.f.f.f.', '.f...f.', '.f...f.', '.f...f.'],
          pal,
        );
      },
      sw: 9,
      sus: [9, 12],
    });
  }
};
