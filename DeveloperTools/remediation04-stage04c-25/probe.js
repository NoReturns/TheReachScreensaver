// Review-only WebGL evidence. Keep depth-writing surfaces separate from emission.
(() => {
  const gl = WebGL2RenderingContext.prototype;
  for (const method of ['drawArrays', 'drawElements']) {
    const draw = gl[method];
    gl[method] = function (...args) {
      const frame = window.__landmarkProbe;
      const program = this.getParameter(this.CURRENT_PROGRAM);
      const get = key => {
        const location = this.getUniformLocation(program, key);
        if (!location) return null;
        const v = this.getUniform(program, location);
        return ArrayBuffer.isView(v) ? Array.from(v) : v;
      };
      if (method === 'drawElements' && args[0] === this.TRIANGLES && !frame.surface) {
        const shadow = get('shadowSize'), offset = get('donorOffset');
        if (shadow || offset) frame.surface = { indices: args[1], shadow, offset,
          sun: get('sunLocal'), model: get('modelMatrix'), light: get('toLight'),
          depth: this.isEnabled(this.DEPTH_TEST), write: this.getParameter(this.DEPTH_WRITEMASK),
          blend: this.isEnabled(this.BLEND), opacity: get('opacity') };
      }
      if (method === 'drawArrays' && args[0] === this.POINTS && [23,57].includes(get('effect'))) {
        frame.emission = { motion: get('motionProgress'), depth: this.isEnabled(this.DEPTH_TEST),
          write: this.getParameter(this.DEPTH_WRITEMASK), blend: this.isEnabled(this.BLEND) };
      }
      return draw.apply(this, args);
    };
  }
})();
