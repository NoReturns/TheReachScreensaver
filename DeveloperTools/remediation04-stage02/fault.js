// Stage 02 closeout: deterministic lifecycle fault injection (development harness only).
// Controlled by the page query parameter s2fault (comma-separated):
//   noparallel  - hide KHR_parallel_shader_compile, as on a GPU without parallel compilation.
//   hold=<ms>   - programs linked in the first <ms> of the page report COMPLETION_STATUS false
//                 until <ms> after page start, so every prepared compile stays pending (timeouts).
// Exposes window.__s2fault: { lose(ms) - lose the WebGL context and restore it after ms;
//   hold(on) - while on, newly linked programs report COMPLETION_STATUS false until hold(false); log }.
(() => {
  const params = new URLSearchParams(location.search);
  const faults = new Set((params.get('s2fault') || '').split(',').filter(Boolean));
  const holdMs = Number([...faults].find(f => f.startsWith('hold='))?.slice(5) || 0);
  const log = [];
  const note = (event, detail) => log.push([Math.round(performance.now()), event, detail ?? null]);
  const contexts = [];
  const getContext = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (kind, options) {
    const context = getContext.call(this, kind, options);
    if (context && /webgl/.test(kind) && !contexts.includes(context)) {
      contexts.push(context);
      this.addEventListener('webglcontextlost', () => note('contextlost'));
      this.addEventListener('webglcontextrestored', () => note('contextrestored'));
    }
    return context;
  };
  const proto = WebGL2RenderingContext.prototype;
  if (faults.has('noparallel')) {
    const getExtension = proto.getExtension;
    proto.getExtension = function (name) { return name === 'KHR_parallel_shader_compile' ? null : getExtension.call(this, name); };
    const supported = proto.getSupportedExtensions;
    proto.getSupportedExtensions = function () { return (supported.call(this) || []).filter(n => n !== 'KHR_parallel_shader_compile'); };
    note('noparallel');
  }
  // Runtime hold (deterministic lifecycle tests): programs linked while holding stay pending until released.
  let holding = false;
  const runtimeHeld = new WeakSet();
  {
    const link = proto.linkProgram;
    proto.linkProgram = function (program) {
      if (holding) runtimeHeld.add(program);
      return link.call(this, program);
    };
    const parameter = proto.getProgramParameter;
    proto.getProgramParameter = function (program, name) {
      if (name === 0x91B1 && holding && runtimeHeld.has(program)) return false;
      return parameter.call(this, program, name);
    };
  }
  if (holdMs > 0) {
    const held = new WeakSet();
    const link = proto.linkProgram;
    proto.linkProgram = function (program) {
      if (performance.now() < holdMs) held.add(program);
      return link.call(this, program);
    };
    const parameter = proto.getProgramParameter;
    let reported = 0;
    proto.getProgramParameter = function (program, name) {
      if (name === 0x91B1 && held.has(program) && performance.now() < holdMs) {
        if (!reported++) note('hold-active', holdMs);
        return false;
      }
      return parameter.call(this, program, name);
    };
  }
  window.__s2fault = {
    log,
    hold(on) { holding = !!on; note(on ? 'hold-on' : 'hold-off'); },
    lose(ms) {
      const context = contexts.find(c => c instanceof WebGL2RenderingContext);
      const extension = context?.getExtension('WEBGL_lose_context');
      if (!extension) return 'no WEBGL_lose_context';
      note('lose-requested', ms);
      extension.loseContext();
      setTimeout(() => { note('restore-requested'); extension.restoreContext(); }, ms);
      return 'lost';
    },
  };
})();
