// Stage 02 Red Rectangle evidence: record changes to the StarPoints duplicate-suppression uniforms.
// three.js uploads a uniform only when its value changes, so this is a transition log.
(() => {
  const names = new Set(['uReachSecondIndex', 'uReachSecondOpacity', 'uReachTargetIndex', 'uHideIndex']);
  const log = window.__s2uniforms = [];
  const tag = new WeakMap();
  for (const Ctx of [WebGL2RenderingContext, WebGLRenderingContext]) {
    const proto = Ctx.prototype;
    const get = proto.getUniformLocation;
    proto.getUniformLocation = function (program, name) {
      const loc = get.call(this, program, name);
      if (loc && names.has(name)) tag.set(loc, name);
      return loc;
    };
    for (const fn of ['uniform1i', 'uniform1f']) {
      const original = proto[fn];
      proto[fn] = function (loc, value) {
        const name = loc && tag.get(loc);
        if (name && log.length < 4000) log.push([+performance.now().toFixed(1), name, value]);
        return original.call(this, loc, value);
      };
    }
  }
})();
