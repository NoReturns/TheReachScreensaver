// Inspect the authored point draw and its VAO in isolated headless review.
(() => {
  const gl = WebGL2RenderingContext.prototype;
  const programs = new WeakMap();
  const locations = new WeakMap();
  const arrays = new WeakMap();
  let nextArray = 0;
  window.__landmarkProbe = { draws: [], deleted: [] };

  const useProgram = gl.useProgram;
  gl.useProgram = function (program) {
    programs.set(this, program);
    return useProgram.call(this, program);
  };
  const deleteVertexArray = gl.deleteVertexArray;
  gl.deleteVertexArray = function (array) {
    if (arrays.has(array)) window.__landmarkProbe.deleted.push(arrays.get(array));
    return deleteVertexArray.call(this, array);
  };
  const drawArrays = gl.drawArrays;
  gl.drawArrays = function (mode, first, count) {
    const program = programs.get(this);
    const frame = window.__landmarkProbe;
    if (mode === this.POINTS && program && frame.draws.length < 8) {
      if (!locations.has(program)) {
        const names = ['effect', 'center', 'basis', 'opacity', 'progress', 'projectionMatrix', 'modelViewMatrix',
          'uHideIndex', 'uBoostMag', 'uCamPc', 'transientCue'];
        locations.set(program, Object.fromEntries(names.map(name => [name, this.getUniformLocation(program, name)])));
      }
      const slots = locations.get(program);
      const get = name => this.getUniform(program, slots[name]);
      const vec = name => Array.from(get(name));
      if (slots.uBoostMag && slots.uHideIndex && get('uBoostMag') === 0)
        frame.catalogue = { hideIndex: get('uHideIndex'), cameraPc: vec('uCamPc') };
      if (slots.effect && slots.center && slots.basis && slots.opacity && slots.progress) {
        const array = this.getParameter(this.VERTEX_ARRAY_BINDING);
        if (!arrays.has(array)) arrays.set(array, ++nextArray);
        const draw = { vao: arrays.get(array), count, effect: get('effect'),
          center: vec('center'), basis: vec('basis'), opacity: get('opacity'), progress: get('progress'),
          view: vec('modelViewMatrix'), projection: vec('projectionMatrix') };
        if (draw.effect === 61 || draw.effect === 62) draw.bandMix = vec('transientCue')[0];
        frame.draws.push(draw);
      }
    }
    return drawArrays.call(this, mode, first, count);
  };
})();
