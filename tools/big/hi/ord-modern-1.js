/* Ordinary: modern appliances, part 1 — computers and what stands on the desk with them, the boxes of the home
 * network, phones and the things of the pocket, cameras, speakers and consoles, drawn again finer than the stage's
 * pixels (see _kit.js). Every thing stands on the bottom edge of its canvas. A screen that is on is a cold glow with
 * a paler patch or two, never anything to read; light in the air is drawn after the outline so that it stays soft. */
module.exports = (kit) => {
  const { add, done } = require('./_kit.js')(kit);
  const { C, hex, mix, blend, dark, lite, canvas, rnd } = kit;
  const drawn = new Set(),
    put = (slug, d) => (drawn.add(slug), add(slug, d));

  /*STUBS*/
  const STUBS = [
    ['laptop-gaming-rgb', 3, 36, 24, 36, 24, [36, 30], [36, 30]],
    ['laptop-sticker-covered', 3, 30, 21, 30, 21, [30, 24], [30, 21]],
    ['mechanical-keyboard-rgb', 3, 36, 15, 15, 15, [36, 15], [15, 15]],
    ['webcam-clip', 4, 24, 20, 20, 20, [24, 20], [20, 20]],
    ['graphics-tablet-pen', 3, 30, 18, 27, 18, [30, 24], [27, 24]],
    ['nas-home-server', 3, 18, 24, 21, 24, [18, 24], [30, 24]],
    ['wifi-router-antennas', 3, 33, 21, 24, 21, [33, 27], [24, 27]],
    ['mesh-wifi-node', 4, 20, 24, 20, 24, [20, 32], [20, 32]],
    ['fibre-modem-box', 3, 21, 24, 12, 24, [21, 24], [12, 24]],
    ['network-switch-cables', 3, 30, 18, 21, 18, [30, 18], [21, 18]],
    ['shredder-cross-cut', 3, 24, 33, 18, 33, [24, 42], [18, 42]],
    ['smartphone-cracked-screen', 4, 20, 28, 12, 28, [36, 36], [16, 28]],
    ['foldable-phone', 4, 20, 20, 16, 20, [20, 36], [24, 36]],
    ['e-reader', 4, 24, 28, 16, 28, [32, 36], [24, 28]],
    ['smartwatch-charging-dock', 4, 24, 24, 24, 24, [24, 24], [24, 24]],
    ['earbuds-case', 4, 20, 20, 16, 20, [20, 28], [20, 28]],
    ['power-bank-cables', 3, 30, 15, 21, 12, [48, 15], [21, 12]],
    ['wireless-charger-pad', 3, 30, 18, 21, 12, [30, 21], [21, 12]],
    ['action-camera-mount', 4, 20, 28, 20, 28, [20, 32], [20, 28]],
    ['instant-camera-retro', 4, 28, 24, 24, 24, [36, 44], [32, 28]],
    ['kids-tablet-rubber-case', 3, 24, 27, 24, 27, [30, 30], [30, 27]],
    ['digital-photo-frame', 3, 27, 24, 18, 24, [33, 30], [24, 24]],
    ['contactless-card-reader', 4, 20, 28, 20, 28, [20, 40], [20, 40]],
    ['mini-projector', 4, 24, 24, 24, 24, [32, 32], [64, 36]],
    ['smart-speaker-cylinder', 3, 15, 24, 15, 24, [15, 27], [15, 27]],
    ['smart-speaker-puck', 4, 28, 16, 28, 16, [28, 28], [28, 28]],
    ['smart-display-kitchen', 3, 24, 18, 18, 18, [30, 21], [24, 18]],
    ['games-console-tower', 3, 27, 33, 24, 33, [27, 39], [24, 39]],
    ['handheld-console-docked', 3, 30, 18, 15, 18, [36, 24], [24, 18]],
    ['streaming-mic-boom-arm', 3, 33, 36, 36, 36, [39, 36], [42, 36]],
  ];
  for (const [slug, res, w, h, sw, sh, u, su] of STUBS)
    if (!drawn.has(slug)) {
      const f = (c) => c.rect(2, 2, c.w - 3, c.h - 3, C.stone);
      add(slug, { res, w, h, sw, sh, u, su, need: 'side used sideUsed', f, s: f });
    }
  /*END STUBS*/
  return done();
};
