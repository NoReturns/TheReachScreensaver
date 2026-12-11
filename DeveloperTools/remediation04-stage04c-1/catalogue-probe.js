// Disposable headless probe. Read the live catalogue draw without changing its shaders or uniforms.
(() => {
  const prototypes = WebGL2RenderingContext.prototype;
  const shaders = new WeakSet(), programs = new WeakSet();
  const active = new WeakMap(), locations = new WeakMap();
  const source = window.__catalogueSource;
  const shaderSource = prototypes.shaderSource;
  prototypes.shaderSource = function (shader, code) {
    if (code.includes('uniform float uReachSecondIndex;') && code.includes('attribute float starIndex;')) shaders.add(shader);
    return shaderSource.call(this, shader, code);
  };
  const attachShader = prototypes.attachShader;
  prototypes.attachShader = function (program, shader) {
    if (shaders.has(shader)) programs.add(program);
    return attachShader.call(this, program, shader);
  };
  const useProgram = prototypes.useProgram;
  prototypes.useProgram = function (program) {
    active.set(this, program);
    return useProgram.call(this, program);
  };

  const transform = (matrix, vector) => vector.map((_, i) => vector.reduce(
    (sum, coordinate, j) => sum + matrix[j * 4 + i] * coordinate, 0));
  const draw = prototypes.drawArrays;
  prototypes.drawArrays = function (...args) {
    const program = active.get(this);
    if (programs.has(program) && args[0] === this.POINTS) {
      if (!locations.has(program)) {
        const names = ['uCamPc', 'uSkyRadius', 'uHideIndex', 'uMagLimit', 'uReachTargetIndex', 'uReachTargetOpacity',
          'uReachTargetDirection', 'uReachSecondIndex', 'uReachSecondOpacity', 'uReachSecondDirection',
          'uReachBinaryRange', 'modelViewMatrix', 'projectionMatrix'];
        locations.set(program, Object.fromEntries(names.map(name => [name, this.getUniformLocation(program, name)])));
      }
      const uniform = name => this.getUniform(program, locations.get(program)[name]);
      const cam = uniform('uCamPc');
      const relative = source.position.map((value, i) => value - cam[i]);
      const distancePc = Math.hypot(...relative);
      const magnitude = source.earthMagnitude + 5 * Math.log10(distancePc / Math.hypot(...source.position));
      const target = uniform('uReachTargetIndex') === source.index;
      const second = uniform('uReachSecondIndex') === source.index;
      const direction = target ? uniform('uReachTargetDirection') : second ? uniform('uReachSecondDirection')
        : relative.map(value => value / distancePc);
      const [range, radius] = uniform('uReachBinaryRange');
      const layer = radius > 0 ? (distancePc - range) / radius : Infinity;
      const depth = layer < 1.5 ? .977 + .0025 * Math.max(-1.5, layer) : 1;
      const sky = uniform('uSkyRadius') * depth;
      const clip = transform(uniform('projectionMatrix'), transform(uniform('modelViewMatrix'),
        [...direction].map(value => value * sky).concat(1)));
      const ndc = [clip[0] / clip[3], clip[1] / clip[3]];
      const inView = clip[3] > 0 && ndc.every(value => Math.abs(value) <= 1);
      const masked = uniform('uHideIndex') === source.index;
      const opacity = target ? uniform('uReachTargetOpacity') : second ? uniform('uReachSecondOpacity') : 1;
      const drawable = !masked && opacity > 0 && (target || second || magnitude <= uniform('uMagLimit'));
      window.__catalogueProbe = { hip: source.hip, target, second, masked, opacity, magnitude, distancePc,
        inView, drawable, projectedVisible: inView && drawable, ndc, clipW: clip[3] };
    }
    return draw.apply(this, args);
  };
})();
