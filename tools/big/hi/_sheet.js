// node sheet.js <dir from --only --out> <out.png> [regex]
// Each thing: its OLD pictures (public/px, enlarged) above its NEW ones, both at 6 screen pixels per doll pixel, then
// the new front once more at stage size beside a doll. Views in the order front, side, used, sideUsed.
const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const [dir, out, re] = process.argv.slice(2);
  const sizes = JSON.parse(fs.readFileSync(dir + '/sizes.json'));
  const ix = JSON.parse(fs.readFileSync(require('path').join(__dirname, '../../../public/px/index.json')));
  const old = new Map(ix.categories.flatMap((c) => c.items.map((i) => [i.slug, i])));
  const slugs = Object.keys(sizes).filter((s) => !s.includes('.') && (!re || new RegExp(re).test(s)));
  const Z = 6, V = ['', '.side', '.used', '.side.used'], K = { '': '', '.side': 'side', '.used': 'used', '.side.used': 'sideUsed' };
  const PX = require('path').join(__dirname, '../../../public/px/');
  const D = require('path').join(__dirname, '../../../public/doll/'), part = (f, x, y, w, h, m) => `<img src="file://${D}${f}.png" style="position:absolute;left:${x * 3}px;top:${y * 3}px;width:${w * 3}px;height:${h * 3}px;image-rendering:pixelated;${m ? 'transform:scaleX(-1)' : ''}">`;
  const doll = `<span style="display:inline-block;position:relative;width:48px;height:99px;margin-right:4px">${part('l001', 3, 21, 6, 12, 1)}${part('l001', 7, 21, 6, 12)}${part('t001', 2, 11, 12, 11)}${part('a001', 0, 12, 5, 12)}${part('a001', 11, 12, 5, 12, 1)}${part('h001', 1, 0, 14, 13)}</span>`;
  const cell = (s) => {
    const o = old.get(s) || {}, res = sizes[s].res || 1;
    const ow = (v) => (v === '' ? o.w : o.v && o.v[K[v]] && o.v[K[v]][0]);
    const oldRow = V.map((v) => (ow(v) && fs.existsSync(PX + s + v + '.png') ? `<img src="file://${PX}${s}${v}.png" style="image-rendering:pixelated;width:${ow(v) * Z}px;margin:0 4px">` : '')).join('');
    const newRow = V.map((v) => (sizes[s + v] ? `<img src="file://${dir}/${s}${v}.png" style="image-rendering:pixelated;width:${(sizes[s + v].w / res) * Z}px;margin:0 4px">` : ow(v) ? '<b style="color:#f66">MISSING</b>' : '')).join('');
    const stage = `<img src="file://${dir}/${s}.png" style="width:${(sizes[s].w / res) * 3}px;margin-left:4px">`;
    return `<div style="margin:6px 8px;padding:4px;border:1px solid #7a6050;text-align:left"><div style="display:flex;align-items:flex-end;opacity:.9">${oldRow}<span style="color:#ca8;margin-left:6px">old</span></div><div style="display:flex;align-items:flex-end;margin-top:6px">${newRow}<span style="margin-left:6px">new ×${res}</span></div><div style="display:flex;align-items:flex-end;margin-top:6px">${doll}${stage}</div>${s}</div>`;
  };
  const html = `<body style="margin:0;background:#5a4030;font:11px monospace;color:#eee;display:flex;flex-wrap:wrap;align-items:flex-start;width:1560px">${slugs.map(cell).join('')}</body>`;
  fs.writeFileSync(dir + '/sheet.html', html);
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1560, height: 800 } });
  await p.goto('file://' + dir + '/sheet.html'); await p.screenshot({ path: out, fullPage: true }); await b.close();
  console.log(slugs.length, 'things →', out);
})();
