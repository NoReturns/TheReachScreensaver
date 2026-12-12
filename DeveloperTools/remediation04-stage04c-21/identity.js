// Headless review only. Identify the HYG and galaxy passes by distinct live uniforms.
(() => {
  const gl = WebGL2RenderingContext.prototype;
  const draw = gl.drawArrays;
  gl.drawArrays = function (mode, first, count) {
    const fields = window.__landmarkProbe.fields;
    if (fields && fields.length < 24 && mode === this.POINTS) {
      const program = this.getParameter(this.CURRENT_PROGRAM);
      const slot = name => this.getUniformLocation(program, name);
      const value = name => this.getUniform(program, slot(name));
      if (slot('uHideIndex') && slot('uReachTargetIndex') && slot('uReachSecondIndex'))
        fields.push({ kind: 'stars', count, hide: value('uHideIndex'),
          target: value('uReachTargetIndex'), second: value('uReachSecondIndex') });
      if (slot('uTierFade') && slot('uBoostMag') && slot('uHideIndex'))
        fields.push({ kind: 'galaxies', count, fade: value('uTierFade'),
          boost: value('uBoostMag'), hide: value('uHideIndex') });
    }
    return draw.call(this, mode, first, count);
  };
})();
