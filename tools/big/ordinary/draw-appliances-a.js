/* Ordinary: appliances, part a — fridges and freezers. Boxy things are drawn with the kit's shapes; the small
 * things inside them (a bottle, a dish) as a pixel or two each. */
module.exports = (kit, add, H) => {
  const { C, hex, blend } = kit;
  const { P, D, L, hollow, dots } = H;

  add('fridge-rounded-mint-1950s', {
    f(c, used) {
      const MINT = hex('#9db8a4'),
        SEAL = hex('#c9c08a');
      /* the body: rounded shoulders, a chrome strip across the top, rust freckles at the foot */
      c.rect(1, 3, 12, 26, MINT);
      c.rect(2, 2, 11, 2, MINT);
      c.rect(3, 1, 10, 1, L(MINT));
      c.col(1, 3, 26, L(MINT));
      c.row(5, 1, 12, P.CHROME);
      c.speckle(1, 22, 12, 26, C.rust, 6, 4);
      c.row(26, 1, 12, D(MINT));
      if (!used) {
        c.col(10, 9, 15, P.CHROME); // the long lever handle
        c.set(10, 9, L(P.CHROME));
        c.set(11, 12, D(P.CHROME));
        return;
      }
      /* open: the door has swung out to the left (the room u gives), the inside is lit */
      hollow(c, 2, 6, 11, 25, MINT);
      c.rect(3, 7, 10, 24, blend(C.glow, MINT, 0.45));
      c.rect(3, 7, 10, 9, hex('#c8d4d2')); // the freezer box, caked with frost
      c.row(9, 3, 10, C.white);
      for (const y of [13, 18, 23]) c.row(y, 3, 10, P.CHROME); // wire shelves
      c.rect(4, 10, 5, 12, C.white); // a milk bottle
      c.set(4, 10, hex('#b9b2a0'));
      c.rect(7, 16, 9, 17, hex('#8a6a4a')); // a covered dish
      c.row(15, 7, 9, C.paper);
      c.set(6, 7, C.glow); // the bulb
      c.rect(-5, 6, 0, 25, MINT); // the door, seen from its inside
      c.frame(-5, 6, 0, 25, SEAL);
      c.rect(-4, 15, -1, 16, D(MINT)); // its shelf
      c.set(-3, 14, hex('#6b2332'));
      c.set(-2, 14, C.white);
    },
    u: [6, 0, 0],
    s(c, used) {
      const MINT = hex('#9db8a4');
      c.rect(1, 3, 10, 26, MINT);
      c.rect(2, 1, 9, 2, L(MINT));
      c.col(1, 3, 26, L(MINT));
      c.row(5, 1, 10, P.CHROME);
      c.col(2, 3, 26, D(MINT)); // the door's edge at the front
      for (let y = 8; y <= 24; y += 2) c.set(10, y, C.ironDark); // the coil grille at the back
      c.speckle(1, 22, 10, 26, C.rust, 6, 4);
      if (!used) {
        c.set(0, 12, P.CHROME); // the handle sticks out at the front edge
        c.set(0, 13, D(P.CHROME));
        return;
      }
      /* the door open towards us: we see its outside swung to the left, light on the hinge side */
      c.rect(-6, 6, 0, 26, MINT);
      c.col(-6, 6, 26, L(MINT));
      c.col(-4, 11, 17, P.CHROME);
      dots(c, C.glow, [1, 8, 1, 14, 1, 20]);
    },
    sw: 12,
    su: [7, 0, 0],
  });
};
