/*
 * One clock for everything that plays on the stage: a cut scene, a battle round.
 *
 *   const tl = createTimeline({ speed })     speed > 1 plays faster (the simulations and tests use it)
 *   tl.at(ms, fn)            a step: fn runs once the timeline reaches ms (steps at the same ms run in the order given)
 *   tl.span(from, to, fn)    fn(ms) runs on every frame from `from` to `to`; it returns true when it changed something
 *   tl.later(ms, fn)         a loose timer that is not part of the film (a burst fading, a stinger going): ms of
 *                            timeline time, on its own clock, so it may outlast the timeline; skipping runs it at once
 *   tl.flush()               run every loose timer that is still waiting, now
 *   tl.run({ total, draw, end, catchUp }) -> { skip, total }
 *       draw()               the stage is drawn: at the start and after every frame in which something changed
 *       end(skipped)         once, when the timeline is over (played to the end, or skipped)
 *       catchUp              when it ends early (skipped, or a background tab held it up), the steps that had not
 *                            played yet are played at once (tl.skipping is true meanwhile, so they can leave out
 *                            sounds and flourishes) and the stage is drawn as it stands at the end
 *
 * Time is counted in timeline ms: with speed 2, a step at 1000 plays after half a second.
 */
export function createTimeline({ speed } = {}) {
  const sp = speed || 1,
    steps = [],
    spans = [],
    loose = new Set();
  const tl = {
    speed: sp,
    skipping: false,
    at(ms, fn) {
      steps.push({ ms, fn });
    },
    span(from, to, fn) {
      spans.push({ from, to, fn });
    },
    later(ms, fn) {
      const job = { fn, t: 0 };
      job.t = setTimeout(() => {
        loose.delete(job);
        fn();
      }, ms / sp);
      loose.add(job);
    },
    flush() {
      for (const job of [...loose]) {
        clearTimeout(job.t);
        loose.delete(job);
        job.fn();
      }
    },
    run({ total, draw, end, catchUp = false }) {
      steps.sort((a, b) => a.ms - b.ms); // a stable sort: same-time steps keep their order
      let i = 0,
        raf = 0,
        finished = false;
      const start = performance.now();
      const finish = (skipped) => {
        if (finished) return;
        finished = true;
        cancelAnimationFrame(raf);
        clearTimeout(guard);
        if (catchUp && i < steps.length) {
          // skipped, or cut short by the guard: the rest happens at once, quietly
          tl.skipping = true;
          while (i < steps.length) steps[i++].fn();
          tl.skipping = false;
          draw();
        }
        if (skipped) tl.flush();
        if (end) end(skipped);
      };
      const frame = () => {
        if (finished) return;
        const t = (performance.now() - start) * sp;
        let dirty = false;
        while (i < steps.length && steps[i].ms <= t) {
          steps[i++].fn();
          dirty = true;
        }
        for (const s of spans) if (t >= s.from && t <= s.to && s.fn(t)) dirty = true;
        if (dirty) draw();
        if (t >= total) return finish(false);
        raf = requestAnimationFrame(frame);
      };
      const guard = setTimeout(() => finish(false), total / sp + 1500); // background tabs pause animation frames
      draw();
      raf = requestAnimationFrame(frame);
      return { skip: () => finish(true), total };
    },
  };
  return tl;
}
