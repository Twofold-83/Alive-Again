// Runs the browser suites and prints a summary. `npm run test:e2e`, or:
//   node test/run-e2e.js [--jobs N] [name ...]     e.g. node test/run-e2e.js --jobs 2 rpg phone
// Every suite has a port of its own (plus E2E_PORT_SHIFT), so several can run at once: --jobs (or E2E_JOBS) says
// how many. A suite that fails is run once more on its own before it counts as failed; its output is shown then.
const { spawn } = require('child_process');
const path = require('path');

const ALL = [
  'play',
  'steps',
  'adventure',
  'rpg',
  'rpg-api',
  'phone',
  'dolls',
  'battle',
  'drama',
  'clickables',
  'prep',
  'sets',
  'closeup',
  'ordinary',
  'haunts',
  'browse',
  'stage',
  'actionbar',
  'look',
  'cutscene',
  'tinker',
  'sharp',
  'beings',
  'roomtiles',
  'library',
  'campaign',
  'overview',
  'saveload',
  'bench',
  'endings',
  'dialogue',
  'prepsync',
  'backup',
  'turn',
  'hitbox',
  'shapes',
  'desktop',
];
const args = process.argv.slice(2),
  j = args.indexOf('--jobs');
const jobs = Math.max(1, Number(j >= 0 ? args.splice(j, 2)[1] : process.env.E2E_JOBS) || 1);
const names = args.length ? args : ALL;
for (const n of names) if (!ALL.includes(n)) throw new Error(`no suite called ${n} (there are: ${ALL.join(', ')})`);

/** One run of a suite: resolves to { ok, out, secs }. */
function once(name) {
  const t0 = Date.now();
  return new Promise((done) => {
    const child = spawn(process.execPath, [path.join(__dirname, `e2e-${name}.js`)], { env: process.env });
    let out = '';
    child.stdout.on('data', (d) => (out += d));
    child.stderr.on('data', (d) => (out += d));
    child.on('close', (code) => done({ ok: code === 0 && /^E2E-[A-Z-]+ OK$/m.test(out), out, secs: (Date.now() - t0) / 1000 }));
  });
}

(async () => {
  const queue = [...names],
    results = new Map(),
    retry = [];
  const lane = async () => {
    for (let name; (name = queue.shift());) {
      const r = await once(name);
      results.set(name, { ...r, tries: 1 });
      console.log(`${r.ok ? 'ok    ' : 'FAILED'} ${name} (${r.secs.toFixed(0)}s)${r.ok ? '' : ' — once more after the others'}`);
      if (!r.ok) retry.push(name);
    }
  };
  await Promise.all(Array.from({ length: Math.min(jobs, names.length) }, lane));
  for (const name of retry) {
    const r = await once(name); // alone this time: some suites are sensitive to a busy machine
    results.set(name, { ...r, tries: 2 });
    console.log(`${r.ok ? 'ok    ' : 'FAILED'} ${name} (${r.secs.toFixed(0)}s, second try)`);
    if (!r.ok) console.log(r.out.split('\n').slice(-40).join('\n'));
  }
  const failed = names.filter((n) => !results.get(n).ok),
    secs = [...results.values()].reduce((a, r) => a + r.secs, 0);
  console.log(
    '\n' + names.map((n) => `  ${n.padEnd(12)} ${results.get(n).ok ? (results.get(n).tries > 1 ? 'OK (second try)' : 'OK') : 'FAILED'}`).join('\n'),
  );
  console.log(
    failed.length
      ? `E2E: ${failed.length} of ${names.length} failed (${failed.join(', ')})`
      : `E2E: all ${names.length} suites OK (${secs.toFixed(0)}s of work)`,
  );
  process.exitCode = failed.length ? 1 : 0;
})();
