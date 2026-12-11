// Injected only into the disposable browser. Reuse one point in the real binary
// draw and move it in front of, behind, or clear of the opaque stellar surface.
(() => {
  const proto = WebGL2RenderingContext.prototype;
  const modified = new WeakSet();
  const programs = new WeakSet();
  const locations = new WeakMap();
  const active = new WeakMap();
  const probe = window.__binaryDepthProbe = { mode: 0, draws: 0 };
  const sourceShader = proto.shaderSource;
  proto.shaderSource = function (shader, source) {
    if (source.includes('uniform float motionProgress;') && source.includes('attribute vec3 sampleParams;')) {
      modified.add(shader);
      source = source.replace('uniform float motionProgress;', 'uniform float motionProgress;\nuniform int binaryProbe;');
      const beforeDepth = source.lastIndexOf('vAlpha = sampleParams.y * opacity * gain * min(');
      const end = source.indexOf('#ifdef STAR_POINTS', beforeDepth);
      if (end < 0 || beforeDepth < 0) throw new Error('Binary point shader changed');
      source = source.slice(0, end) + `
        if (gl_VertexID == 0 && (effect == 7 || effect == 21 || effect == 32)) {
          vec3 axis = normalize(center);
          vec3 side = normalize(cross(axis, vec3(0.0, 1.0, 0.0)));
          vec3 testRay = normalize(center + (binaryProbe == 3 ? side * 0.9 : vec3(0.0)));
          float testDistance = length(center) + (binaryProbe == 2 ? -1.3 : 1.3);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(
            testRay * skyRadius * binaryDepth(testDistance, length(center)), 1.0);
          gl_PointSize = 20.0;
          vColor = vec3(0.0, 1.0, 0.0);
          vAlpha = binaryProbe == 0 ? 0.0 : 1.0;
        }
      ` + source.slice(end);
    }
    return sourceShader.call(this, shader, source);
  };
  const attachShader = proto.attachShader;
  proto.attachShader = function (program, shader) {
    if (modified.has(shader)) programs.add(program);
    return attachShader.call(this, program, shader);
  };
  const useProgram = proto.useProgram;
  proto.useProgram = function (program) {
    active.set(this, program);
    return useProgram.call(this, program);
  };
  const drawArrays = proto.drawArrays;
  proto.drawArrays = function (...args) {
    const program = active.get(this);
    if (programs.has(program)) {
      if (!locations.has(program)) locations.set(program, this.getUniformLocation(program, 'binaryProbe'));
      const location = locations.get(program);
      if (location !== null) {
        this.uniform1i(location, probe.mode);
        probe.draws++;
      }
    }
    return drawArrays.apply(this, args);
  };
})();
