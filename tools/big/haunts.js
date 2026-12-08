/*
 * The ten haunted settings at paper-doll scale: two thousand pieces of furniture and household fixtures, twenty of
 * each of ten kinds in each setting, every one with the library's four pictures (front, side, used, used from the
 * side). The plans are in tools/big/haunts/plan-<setting>.js, the drawing routines in haunts/eng-*.js, materials,
 * wear and small things in haunts/_kit.js; haunts/index.js says what the settings and kinds are.
 *
 * HAUNTS_FILES=<regex of setting ids> and HAUNTS_KINDS=<regex of kinds> in the environment draw only those (for
 * looking at work in progress: node tools/sheet-haunts.js).
 */
const { SETTINGS, KINDS, catOf, catLabel, loadPlans } = require('./haunts/index.js');

module.exports = (kit) => {
  const H = require('./haunts/_kit.js')(kit);
  const ENG = {};
  for (const f of ['seat', 'chair', 'table', 'case', 'bed', 'bath', 'misc']) {
    let mod;
    try {
      mod = require('./haunts/eng-' + f + '.js');
    } catch (e) {
      if (e.code === 'MODULE_NOT_FOUND' && e.message.includes('eng-' + f)) continue;
      throw e;
    }
    for (const [k, fn] of Object.entries(mod(kit, H))) {
      if (ENG[k]) throw new Error('haunts: engine ' + k + ' twice');
      ENG[k] = fn;
    }
  }
  const shared = require('./haunts/mats.js')(H);
  const only = process.env.HAUNTS_FILES ? new RegExp(process.env.HAUNTS_FILES) : null,
    kinds = process.env.HAUNTS_KINDS ? new RegExp(process.env.HAUNTS_KINDS) : null;
  const out = {};
  for (const { setting, plan } of loadPlans(only)) {
    const mats = { ...shared, ...(plan.mats ? plan.mats(H) : {}) };
    const res = (v) => {
      if (typeof v === 'string' && v[0] === '@') {
        const m = mats[v.slice(1)];
        if (!m) throw new Error(`haunts/${setting.id}: no material ${v}`);
        return m;
      }
      if (Array.isArray(v)) return v.map(res);
      if (v && typeof v === 'object' && !v.c) return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, res(x)])); // a chair's own params
      return v;
    };
    const seen = new Set();
    for (const it of plan.items) {
      const [kind, tail, eng, params, name] = it;
      if (!KINDS.some((k) => k.id === kind)) throw new Error(`haunts/${setting.id}: ${tail}: no kind ${kind}`);
      if (kinds && !kinds.test(kind)) continue;
      const slug = setting.id + '-' + tail;
      if (seen.has(slug) || out[slug]) throw new Error(`haunts: ${slug} twice`);
      seen.add(slug);
      if (!ENG[eng]) throw new Error(`haunts: ${slug}: no engine ${eng}`);
      const p = {};
      for (const [k, v] of Object.entries(params || {})) p[k] = k === 'x' ? v : res(v);
      p.seed = H.seedOf(slug);
      p.mats = mats;
      let spec;
      try {
        spec = ENG[eng](p);
      } catch (e) {
        e.message = `haunts: ${slug}: ${e.message}`;
        throw e;
      }
      const wear = p.nowear ? p.wear || [] : [...(plan.wear || []), ...(p.wear || [])];
      out[slug] = H.build(spec, {
        slug,
        cat: catOf(setting.id, kind),
        catLabel: catLabel(setting.id, kind),
        name,
        seed: p.seed,
        wear,
        usedWear: p.nowear ? p.usedWear || [] : [...(plan.usedWear || []), ...(p.usedWear || [])],
        deco: [...(plan.deco || []), ...(p.deco || [])],
        usedDeco: p.nodeco ? p.usedDeco || [] : [...(plan.usedDeco || []), ...(p.usedDeco || [])],
      });
    }
  }
  void SETTINGS;
  return out;
};
