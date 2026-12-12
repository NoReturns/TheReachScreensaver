// Isolated identity samples only. Read the actually bound position buffer.
(() => {
  const gl = WebGL2RenderingContext.prototype;
  const draw = gl.drawArrays;
  gl.drawArrays = function (mode, first, count) {
    const probe = window.__landmarkProbe;
    if (probe.fields && !probe.subject && mode === this.POINTS) {
      const program = this.getParameter(this.CURRENT_PROGRAM);
      const slot = name => this.getUniformLocation(program, name);
      if (slot('effect') && slot('center') && slot('progress')) {
        const previous = this.getParameter(this.ARRAY_BUFFER_BINDING);
        const loc = this.getAttribLocation(program, 'position');
        const buffer = this.getVertexAttrib(loc, this.VERTEX_ATTRIB_ARRAY_BUFFER_BINDING);
        const positions = new Float32Array(3 * count);
        this.bindBuffer(this.ARRAY_BUFFER, buffer);
        try { this.getBufferSubData(this.ARRAY_BUFFER, 12 * first, positions); }
        finally { this.bindBuffer(this.ARRAY_BUFFER, previous); }
        const bytes = new Uint8Array(positions.buffer);
        let hash = 2166136261;
        for (const byte of bytes) hash = Math.imul(hash ^ byte, 16777619);
        probe.subject = { count, positionFNV: hash >>> 0,
          foreground: Array.from(this.getUniform(program, slot('foreground'))) };
      }
    }
    return draw.call(this, mode, first, count);
  };
})();
