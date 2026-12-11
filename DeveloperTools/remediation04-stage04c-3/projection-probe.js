// Read the submitted uniforms in disposable headless review sessions.
(() => {
  const gl = WebGL2RenderingContext.prototype;
  const active = new WeakMap();
  const locations = new WeakMap();
  const useProgram = gl.useProgram;
  gl.useProgram = function (program) {
    active.set(this, program);
    return useProgram.call(this, program);
  };
  const drawArrays = gl.drawArrays;
  gl.drawArrays = function (mode, first, count) {
    const frame = window.__projectionProbe;
    const program = active.get(this);
    if (frame && program && mode === this.POINTS) {
      if (!locations.has(program)) {
        const names = ['uHideIndex', 'uBoostMag', 'effect', 'center', 'basis'];
        locations.set(program, Object.fromEntries(names.map(name => [name, this.getUniformLocation(program, name)])));
      }
      const slots = locations.get(program);
      const get = name => this.getUniform(program, slots[name]);
      if (slots.uHideIndex && slots.uBoostMag && get('uBoostMag') === 0)
        (frame.galaxyDraws ??= {})[count] = get('uHideIndex');
      if (slots.effect && slots.center && slots.basis && get('effect') === 53) {
        const center = get('center');
        const basis = get('basis');
        frame.overlapObserver = [0, 3, 6].map(i =>
          -(basis[i] * center[0] + basis[i + 1] * center[1] + basis[i + 2] * center[2]));
      }
    }
    return drawArrays.call(this, mode, first, count);
  };
})();
