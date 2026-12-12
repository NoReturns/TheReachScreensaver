// Headless review only. Inspect local catalogue geometry separately from authored samples.
(() => {
  const gl = WebGL2RenderingContext.prototype;
  const draw = gl.drawArrays;
  const cache = new WeakMap();
  gl.drawArrays = function (mode, first, count) {
    const probe = window.__landmarkProbe;
    if (probe.clouds && mode === this.POINTS) {
      const program = this.getParameter(this.CURRENT_PROGRAM);
      const uniform = name => this.getUniformLocation(program, name);
      const get = name => this.getUniform(program, uniform(name));
      if (uniform('uBlobRadius') && uniform('uFade') && uniform('uCenterRel'))
        probe.clouds.push({ fade: get('uFade'), center: Array.from(get('uCenterRel')) });
      if (!probe.local && uniform('uBoostMag') && get('uBoostMag') === 0 && uniform('uTierFade')) {
        const vao = this.getParameter(this.VERTEX_ARRAY_BINDING);
        if (!cache.has(vao)) {
          const read = (name, size) => {
            const loc = this.getAttribLocation(program, name);
            const previous = this.getParameter(this.ARRAY_BUFFER_BINDING);
            const data = new Float32Array(Math.min(count, 128) * size);
            this.bindBuffer(this.ARRAY_BUFFER, this.getVertexAttrib(loc, this.VERTEX_ATTRIB_ARRAY_BUFFER_BINDING));
            try { this.getBufferSubData(this.ARRAY_BUFFER, 0, data); }
            finally { this.bindBuffer(this.ARRAY_BUFFER, previous); }
            return Array.from(data);
          };
          cache.set(vao, { positions: read('position', 3), radii: read('radius', 1) });
        }
        probe.local = { ...cache.get(vao), hide: get('uHideIndex'), camera: Array.from(get('uCamPc')) };
      }
    }
    return draw.call(this, mode, first, count);
  };
})();
