// Distinguish the galaxy point pass from the instanced landmark quads.
(() => {
  const gl = WebGL2RenderingContext.prototype;
  for (const method of ['drawArrays', 'drawElementsInstanced']) {
    const draw = gl[method];
    gl[method] = function (...args) {
      const program = this.getParameter(this.CURRENT_PROGRAM);
      const get = name => this.getUniformLocation(program, name);
      const hide = program && get('uHideIndex');
      if (hide) {
        const probe = window.__landmarkProbe;
        if (get('uTierFade') && get('uBoost')) probe.galaxyHide = this.getUniform(program, hide);
        if (get('uCloudOn')) probe.landmarkHide = this.getUniform(program, hide);
      }
      return draw.apply(this, args);
    };
  }
})();
