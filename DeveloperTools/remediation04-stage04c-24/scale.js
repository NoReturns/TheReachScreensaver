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
        const params = new Float32Array(3 * count);
        const attr = this.getAttribLocation(program, 'sampleParams');
        this.bindBuffer(this.ARRAY_BUFFER, this.getVertexAttrib(attr, this.VERTEX_ATTRIB_ARRAY_BUFFER_BINDING));
        try { this.getBufferSubData(this.ARRAY_BUFFER, 12 * first, params); }
        finally { this.bindBuffer(this.ARRAY_BUFFER, previous); }
        const runs = [];
        for (let i = 0; i < count; i++) {
          const channel = params[3*i+2];
          if (channel !== runs.at(-1)?.channel) runs.push({ channel, start: i, n: 0 });
          runs.at(-1).n++;
        }
        function mean(start, n) {
          const xyz = [0, 0, 0];
          for (let i = start; i < start+n; i++)
            for (let j = 0; j < 3; j++) xyz[j] += positions[3*i+j]/n;
          return xyz;
        }
        const effect = this.getUniform(program, slot('effect'));
        const samples = [];
        if (effect === 55) for (let i = 0; i < 26; i++) samples.push(mean(10600+i*22, 22));
        if (effect === 0) for (let i = 0; i < 6; i++) samples.push(mean(2*i, 2));
        if (effect === 56) for (const run of runs.filter(r => r.channel < 2))
          samples.push(mean(run.start, run.n));
        if (effect === 59) {
          let at = runs.find(r => r.channel === 1).start;
          for (const n of [1164,1080,1680,1392,720,684]) {
            samples.push(mean(at, n));
            at += n;
          }
        }
        probe.subject = { count, positionFNV: hash >>> 0, runs, samples };
      }
    }
    return draw.call(this, mode, first, count);
  };
  const elements = gl.drawElements;
  gl.drawElements = function (...args) {
    const probe = window.__landmarkProbe;
    if (probe.fields && args[1] === 6) {
      const p = this.getParameter(this.CURRENT_PROGRAM);
      const get = name => this.getUniformLocation(p, name);
      if (get('map') && get('opacity') && get('modelViewMatrix'))
        (probe.planes ??= []).push({ opacity: this.getUniform(p, get('opacity')),
          view: Array.from(this.getUniform(p, get('modelViewMatrix'))) });
    }
    return elements.apply(this, args);
  };
})();
