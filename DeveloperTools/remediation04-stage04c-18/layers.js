// Read actual shell and strand draws independently of the point pass.
(() => {
  const gl = WebGL2RenderingContext.prototype;
  for (const name of ['drawElements', 'drawElementsInstanced']) {
    const draw = gl[name];
    gl[name] = function (...args) {
      const layers = window.__landmarkProbe.layers;
      if (layers && layers.length < 6) {
        const p = this.getParameter(this.CURRENT_PROGRAM);
        const slot = key => this.getUniformLocation(p, key);
        if (slot('gain') && slot('center') && slot('basis')) {
          layers.push({ indices: args[1], instances: args[4] ?? 1,
            gain: this.getUniform(p, slot('gain')), opacity: this.getUniform(p, slot('opacity')) });
        }
      }
      return draw.apply(this, args);
    };
  }
})();
