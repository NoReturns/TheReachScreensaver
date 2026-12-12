// Isolated review of the V17 ray-traced sphere, separate from point draws.
(() => {
  const gl = WebGL2RenderingContext.prototype;
  const draw = gl.drawElements;
  window.__landmarkProbe.traces = [];
  gl.drawElements = function (...args) {
    const traces = window.__landmarkProbe.traces;
    if (traces.length < 2) {
      const p = this.getParameter(this.CURRENT_PROGRAM);
      const slot = key => this.getUniformLocation(p, key);
      const get = key => this.getUniform(p, slot(key));
      const vec = key => Array.from(get(key));
      if (slot('grain') && slot('basis') && slot('pxPerRad')) {
        traces.push({ indices: args[1], center: vec('center'), basis: vec('basis'),
          view: vec('modelViewMatrix'), projection: vec('projectionMatrix'),
          opacity: get('opacity'), px: get('pxPerRad'), clockActive: !!slot('clock'),
          depthWrite: this.getParameter(this.DEPTH_WRITEMASK), depthTest: this.isEnabled(this.DEPTH_TEST),
          src: this.getParameter(this.BLEND_SRC_RGB), dst: this.getParameter(this.BLEND_DST_RGB),
          beads: slot('beads[0]') ? Array.from({length: 19}, (_, i) => vec('beads[' + i + ']')) : null });
      }
    }
    if (window.__coverageTest && this.getUniformLocation(this.getParameter(this.CURRENT_PROGRAM), 'grain')) {
      // Diagnostic frames only. A white destination multiplied by the actual
      // remaining transmittance isolates background leakage through traced bodies.
      const clear = this.getParameter(this.COLOR_CLEAR_VALUE);
      const blend = [this.BLEND_SRC_RGB, this.BLEND_DST_RGB, this.BLEND_SRC_ALPHA, this.BLEND_DST_ALPHA]
        .map(key => this.getParameter(key));
      this.clearColor(1, 1, 1, 1);
      this.clear(this.COLOR_BUFFER_BIT);
      this.clearColor(...clear);
      this.blendFunc(this.ZERO, this.ONE_MINUS_SRC_ALPHA);
      try {
        const result = draw.apply(this, args);
        const trace = traces.at(-1);
        if (trace && !trace.samples) {
          // Sample before HDR postprocessing. Derive centers from the probe matrices.
          const mul = (m, v) => v.map((_, i) => v.reduce((s, x, j) => s + x*m[j*v.length+i], 0));
          const type = this.getParameter(this.IMPLEMENTATION_COLOR_READ_TYPE);
          const port = this.getParameter(this.VIEWPORT);
          trace.samples = [[0, 0, 0], [-.115334, -.157281, 0], [.241604, .036215, 0]].map(pos => {
            const tilt = 51.7*Math.PI/180, near = 250.4*Math.PI/180;
            pos[2] = -Math.tan(tilt)*(Math.sin(near)*pos[0]-Math.cos(near)*pos[1]);
            const rel = mul(trace.basis, pos).map((x, i) => x + trace.center[i]);
            const clip = mul(trace.projection, mul(trace.view, [...rel, 1]));
            const [x, y] = [0, 1].map(i => Math.floor((1 + clip[i]/clip[3])*port[i+2]/2));
            const data = type === this.HALF_FLOAT ? new Uint16Array(36) : new Float32Array(36);
            this.readPixels(x-1, y-1, 3, 3, this.RGBA, type, data);
            return { x, y, type, error: this.getError(), red: Array.from(data.filter((_, i) => i%4 === 0), v => {
              if (type !== this.HALF_FLOAT) return v;
              const exponent = v >> 10;
              return exponent ? (1 + (v & 1023)/1024)*2**(exponent-15) : v*2**-24;
            }) };
          });
        }
        return result;
      }
      finally { this.blendFuncSeparate(...blend); }
    }
    return draw.apply(this, args);
  };
})();
