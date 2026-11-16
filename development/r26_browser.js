// R26: R24 replay with R25 synchronous GPU completion and lossless control retention.
// Q/Z/X and nh/rh are the retained fixture's engine/display/bootstrap/hole.
(() => {
  const half = v => {
    const sign = v & 32768 ? -1 : 1, exp = (v >> 10) & 31, frac = v & 1023;
    return exp === 0 ? sign * 2 ** -14 * frac / 1024 :
      exp === 31 ? (frac ? NaN : sign * Infinity) : sign * 2 ** (exp - 15) * (1 + frac / 1024);
  };
  const pack = values => {
    const bytes = new Uint8Array(values.buffer, values.byteOffset, values.byteLength);
    let text = '';
    for (let i = 0; i < bytes.length; i += 8192) text += String.fromCharCode(...bytes.subarray(i, i + 8192));
    return btoa(text);
  };
  const hash = values => {
    const bytes = new Uint8Array(values.buffer, values.byteOffset, values.byteLength);
    let h = 2166136261;
    for (const b of bytes) h = Math.imul(h ^ b, 16777619);
    return (h >>> 0).toString(16).padStart(8, '0');
  };
  const compare = (a, b, encoded = false) => {
    if (a.length !== b.length) throw Error('R24 comparison length differs');
    let peak = 0, failed = 0, invalid = 0;
    for (let i = 0; i < a.length; i++) {
      if (i % 4 === 3) continue;
      const x = encoded === 'half' ? half(a[i]) * 255 : encoded ? a[i] : half(a[i]);
      const y = encoded === 'half' ? half(b[i]) * 255 : encoded ? b[i] : half(b[i]);
      if (!Number.isFinite(x) || !Number.isFinite(y)) { invalid++; continue; }
      const d = Math.abs(x - y);
      peak = Math.max(peak, d);
      if (d > (encoded ? 1 : Math.max(.002, .01 * Math.max(Math.abs(x), Math.abs(y))))) failed++;
    }
    return { peak, failedChannels: failed, invalidChannels: invalid, pass: failed === 0 && invalid === 0 };
  };
  const summary = (bits, encoded = false) => {
    let peak = 0, sum = 0, above20 = 0, invalid = 0, peakPixel = 0;
    for (let i = 0; i < bits.length; i += 4) {
      const rgb = [0, 1, 2].map(k => encoded ? bits[i + k] / 255 : half(bits[i + k]));
      if (!rgb.every(Number.isFinite)) invalid++;
      const mean = (rgb[0] + rgb[1] + rgb[2]) / 3;
      if (mean > peak) { peak = mean; peakPixel = i / 4; }
      sum += mean;
      if (rgb.some(v => v * 255 > 20)) above20++;
    }
    return { peakMeanRGB: peak, sumMeanRGB: sum, pixelsOver20: above20, peakPixelBottomUp: peakPixel, invalidPixels: invalid, hash: hash(bits) };
  };
  const cloneLive = (original, enabled) => {
    const material = original.clone();
    material.uniforms = { ...original.uniforms,
      uBHEnabled: { value: enabled },
      uDisplayRect: { value: original.uniforms.uDisplayRect.value.clone() } };
    return material;
  };
  const traceShader = original => {
    let shader = original.fragmentShader;
    const replace = (from, to) => {
      if (!shader.includes(from)) throw Error('R24 shader anchor missing: ' + from.slice(0, 70));
      shader = shader.replace(from, to);
    };
    replace('uniform float uBHEnabled;', `uniform float uBHEnabled;
uniform float uR24Mode;
vec3 r24Incoming=vec3(0.0), r24Deflected=vec3(0.0), r24Source=vec3(0.0), r24Emission=vec3(0.0);
vec2 r24UV=vec2(0.0); float r24Chosen=0.0, r24Center=0.0, r24Branch=0.0;
float r24HasSource=0.0, r24Trans=1.0, r24Atten=1.0; vec4 r24Result=vec4(0.0);`);
    replace('vec3 background(vec3 v) { return lookupDirection(v, uCount, true); }',
      'vec3 background(vec3 v) { r24Deflected=v; r24HasSource=1.0; r24Source=lookupDirection(v,uCount,true); return r24Source; }');
    replace('  if (abs(delta) > 0.6108652382)', '  r24UV=uv; r24Chosen=float(chosen); r24Center=uCenters[chosen]; r24Branch=0.0;\n  if (abs(delta) > 0.6108652382)');
    for (const [reason, color] of [[1, '1.0, 0.0, 0.0'], [2, '0.0, 1.0, 0.0'], [3, '0.0, 0.0, 1.0']]) {
      replace(`return fallbackBackground(v, vec3(${color}));`, `{ r24Branch=${reason}.0; return fallbackBackground(v,vec3(${color})); }`);
    }
    replace('vec3 d = rayDir(vUv);', 'vec3 d = rayDir(vUv); r24Incoming=d;');
    replace('vec3 base = baseBackground(d);', 'vec3 base = baseBackground(d); r24HasSource=0.0;');
    replace('bg *= 1.0 - 0.7 * smoothstep(1.4 * PI, 2.2 * PI, phi);',
      'r24Atten=1.0 - 0.7 * smoothstep(1.4 * PI, 2.2 * PI, phi); bg *= r24Atten;');
    replace('gl_FragColor = vec4(col + trans * bg, 1.0);',
      'r24Emission=col; r24Trans=trans; gl_FragColor = vec4(col + trans * bg, 1.0);');
    replace('void main() {', 'void r24LensMain() {');
    shader = shader.replaceAll('gl_FragColor', 'r24Result');
    shader += `
void main(){
 r24LensMain();
 vec3 cubeRGB=r24HasSource>0.5?textureCube(uFallbackCube,normalize(uCameraRotation*r24Deflected)).rgb:vec3(0.0);
 gl_FragColor=r24Result;
 if(uR24Mode>0.5&&uR24Mode<1.5)gl_FragColor=vec4(r24Incoming,1.0);
 else if(uR24Mode<2.5&&uR24Mode>1.5)gl_FragColor=vec4(r24Deflected,r24HasSource);
 else if(uR24Mode<3.5&&uR24Mode>2.5)gl_FragColor=vec4(r24Source,r24HasSource);
 else if(uR24Mode<4.5&&uR24Mode>3.5)gl_FragColor=vec4(cubeRGB,r24HasSource);
 else if(uR24Mode<5.5&&uR24Mode>4.5)gl_FragColor=vec4(r24Emission,1.0);
 else if(uR24Mode<6.5&&uR24Mode>5.5)gl_FragColor=vec4(r24Trans,r24Atten,r24HasSource,1.0);
 else if(uR24Mode<7.5&&uR24Mode>6.5)gl_FragColor=vec4(r24Chosen,r24Center,r24Branch,r24HasSource);
 else if(uR24Mode>7.5)gl_FragColor=vec4(r24UV,0.0,r24HasSource);
}`;
    return shader;
  };
  window.__r24Step = request => {
    const started = performance.now();
    let controlled = false, error = null, result = {};
    const e = Q.cylindrical, renderer = Q.renderer, gl = renderer.getContext();
    const originalRender = renderer.render;
    const finish = () => gl.finish();
    const readTargetPixels = (...args) => {
      finish();
      renderer.readRenderTargetPixels(...args);
      finish();
    };
    const readNativePixels = (...args) => {
      finish();
      gl.readPixels(...args);
      finish();
    };
    const evaluations = {};
    const objectIds = new WeakMap();
    const objectId = value => {
      if (!value) return null;
      if (!objectIds.has(value)) objectIds.set(value, ++objectCounter);
      return objectIds.get(value);
    };
    let objectCounter = 0;
    let evaluation = 'original';
    const rasterState = () => {
      const target = renderer.getRenderTarget();
      const program = gl.getParameter(gl.CURRENT_PROGRAM);
      const uniforms = {};
      for (const name of ['uBHEnabled', 'uTime', 'uDisplayRect', 'uCount', 'uSources[0]', 'uFallbackCube']) {
        const location = program ? gl.getUniformLocation(program, name) : null;
        if (location) {
          const value = gl.getUniform(program, location);
          uniforms[name] = ArrayBuffer.isView(value) ? Array.from(value) : value;
        }
      }
      return {
        viewport: Array.from(gl.getParameter(gl.VIEWPORT)),
        scissor: Array.from(gl.getParameter(gl.SCISSOR_BOX)),
        scissorEnabled: gl.isEnabled(gl.SCISSOR_TEST),
        framebuffer: objectId(gl.getParameter(gl.FRAMEBUFFER_BINDING)),
        target: target ? target.texture.uuid : null,
        composerRead: e.composer.readBuffer.texture.uuid,
        composerWrite: e.composer.writeBuffer.texture.uuid,
        program: objectId(program), uniforms,
      };
    };
    const originalPassRender = e.lensPass.render;
    const originalTarget = renderer.getRenderTarget(), oldTone = renderer.toneMapping, oldClear = renderer.autoClear;
    const materials = [], temporary = [];
    const mesh = e.screenScene.children[0], originalMaterial = e.lensMaterial;
    try {
      if (!X || X.fixtureId !== 'hole-26-left' || X.guardPhysicalPixels !== 512 || X.bloomMipMode !== 'native' || !e)
        throw Error('R24 fixture bootstrap differs');
      if (!Number.isInteger(request.tick) || request.tick < 0 || request.tick > 240 || !Number.isFinite(request.yaw) || Math.abs(request.yaw) > 12)
        throw Error('R24 tick or yaw out of bounds');
      if (window.__r24LastTick !== undefined && request.tick <= window.__r24LastTick) throw Error('R24 repeated or nonmonotonic tick');
      if (gl.isContextLost() || gl.getError() !== gl.NO_ERROR) throw Error('R24 initial GL state invalid');
      Q.camera.quaternion.setFromAxisAngle(new (Q.camera.position.constructor)(0, 1, 0), request.yaw * Math.PI / 180);
      Q.camera.updateMatrixWorld();
      Q.blackHole.target(nh, rh, Q.camera.quaternion, Q.camera, Q.localVerticalFovRad, Q.height, 0);
      if (!Q.blackHole.enabled) throw Error('R24 renderer-level hole disabled');
      const rect = e.postRect(), view = e.view;
      const physical = { left: [0, 0, 3840, 2160], primary: [3840, 720, 2560, 1440], right: [6400, 1080, 1920, 1080] }[Z];
      if (!physical || view.totalPanoramaWidth !== 8320 || view.totalPanoramaHeight !== 2160 ||
        JSON.stringify([view.viewportOffsetX, view.viewportOffsetY, view.viewportWidth, view.viewportHeight]) !== JSON.stringify(physical) ||
        gl.drawingBufferWidth !== physical[2] || gl.drawingBufferHeight !== physical[3]) throw Error('R24 physical geometry differs');
      const expected = { left: 3, primary: 3, right: 2 }[Z];
      if (e.targets.length !== expected || e.targets.some(t => t.width !== 3244 || t.height !== 2675 || t.samples !== 2))
        throw Error('R24 control-2x source policy differs');
      const boxes = [];
      if (Z === 'left' || Z === 'primary') boxes.push({ name: 'left-primary', x: 3836, y: 720, width: 8, height: 1440 });
      if (Z === 'primary' || Z === 'right') boxes.push({ name: 'primary-right', x: 6396, y: 1080, width: 8, height: 1080 });
      if (Z === 'left') boxes.push({ name: 'interior', x: 3040, y: 900, width: 800, height: 280 });
      const readTarget = (target, box) => {
        if (box.x < rect.x || box.y < rect.y || box.x + box.width > rect.x + rect.width || box.y + box.height > rect.y + rect.height)
          throw Error('R24 box outside padded target');
        const bits = new Uint16Array(box.width * box.height * 4);
        readTargetPixels(target, box.x - rect.x, rect.y + rect.height - box.y - box.height, box.width, box.height, bits);
        return bits;
      };
      const readNative = box => {
        const x = Math.max(box.x, view.viewportOffsetX), y = Math.max(box.y, view.viewportOffsetY);
        const right = Math.min(box.x + box.width, view.viewportOffsetX + view.viewportWidth);
        const bottom = Math.min(box.y + box.height, view.viewportOffsetY + view.viewportHeight);
        if (right <= x || bottom <= y) return null;
        const nativeBox = { x, y, width: right - x, height: bottom - y };
        const bits = new Uint8Array(nativeBox.width * nativeBox.height * 4);
        renderer.setRenderTarget(null);
        readNativePixels(x - view.viewportOffsetX, view.viewportOffsetY + view.viewportHeight - bottom,
          nativeBox.width, nativeBox.height, gl.RGBA, gl.UNSIGNED_BYTE, bits);
        return { box: nativeBox, bits };
      };
      const scratchTargets = new Map();
      const rawROI = (material, box) => {
        if (box.width !== 1 || box.height !== 1) throw Error('R24 point trace requires one pixel');
        // Preserve the full padded viewport interpolation at joins. Outside this
        // context's guard, use the recorded left padded rectangle for R22 rays.
        const probeRect = box.x >= rect.x && box.y >= rect.y && box.x < rect.x + rect.width && box.y < rect.y + rect.height ? rect :
          { x: 0, y: 0, width: 4352, height: 2160 };
        if (box.x < probeRect.x || box.y < probeRect.y || box.x >= probeRect.x + probeRect.width || box.y >= probeRect.y + probeRect.height)
          throw Error('R24 probe outside supported absolute ray rectangle');
        const key = probeRect.width + ':' + probeRect.height;
        let target = scratchTargets.get(key);
        if (!target) {
          target = e.targets[0].clone(); target.setSize(probeRect.width, probeRect.height); target.samples = 0; target.depthBuffer = false;
          temporary.push(target); scratchTargets.set(key, target);
        }
        const oldRect = material.uniforms.uDisplayRect.value.clone();
        const savedTarget = renderer.getRenderTarget();
        try {
          material.uniforms.uDisplayRect.value.set(probeRect.x, probeRect.y, probeRect.width, probeRect.height);
          const px = box.x - probeRect.x, py = probeRect.y + probeRect.height - 1 - box.y;
          // Target properties are physical pixels. Renderer.setViewport and
          // setScissor multiply by pixelRatio and would misaddress high-DPI traces.
          target.viewport.set(0, 0, probeRect.width, probeRect.height);
          target.scissor.set(px, py, 1, 1); target.scissorTest = true;
          mesh.material = material; renderer.setRenderTarget(target); renderer.clear();
          renderer.render(e.screenScene, e.screenCamera);
          const bits = new Uint16Array(4);
          readTargetPixels(target, px, py, 1, 1, bits);
          return bits;
        } finally {
          material.uniforms.uDisplayRect.value.copy(oldRect); renderer.setRenderTarget(savedTarget);
        }
      };
      let latestRaw = null;
      e.lensPass.render = function(...args) {
        const returned = originalPassRender.apply(this, args);
        // Three RenderPass has needsSwap=false and renders into readBuffer.
        evaluations[evaluation].preBloom = rasterState();
        latestRaw = Object.fromEntries(boxes.map(box => [box.name, readTarget(args[2], box)]));
        return returned;
      };
      const postCapture = () => Object.fromEntries(boxes.map(box => [box.name, { post: readTarget(e.composer.readBuffer, box), native: readNative(box) }]));
      evaluations.original = { before: rasterState() };
      Q.render(); // The only source refresh in this tick; also the unmodified ON control.
      if (!latestRaw) throw Error('R24 original pre-bloom hook did not execute');
      const originalRaw = latestRaw;
      const baseline = postCapture();
      evaluations.original.after = rasterState();
      const uniformValue = value => value?.isTexture ? { texture: value.uuid, version: value.version } :
        value?.toArray ? value.toArray() : Array.isArray(value) ? value.map(uniformValue) : value;
      const sourceSceneState = () => {
        const objects = [];
        e.scene.traverse(object => {
          const mats = Array.isArray(object.material) ? object.material : [object.material];
          objects.push({ id: object.uuid, visible: object.visible, position: object.position.toArray(), quaternion: object.quaternion.toArray(),
            uniforms: mats.filter(Boolean).map(mat => Object.fromEntries(Object.entries(mat.uniforms || {})
              .map(([name, uniform]) => [name, uniformValue(uniform.value)]))) });
        });
        return objects;
      };
      const identity = () => JSON.stringify({ pose: Q.camera.quaternion.toArray(), position: Q.camera.position.toArray(),
        projection: Q.camera.projectionMatrix.elements, time: originalMaterial.uniforms.uTime.value,
        enabled: Q.blackHole.enabled, centers: e.centers, status: e.status, exposure: renderer.toneMappingExposure,
        sources: originalMaterial.uniforms.uSources.value.map(t => [t.uuid, t.version]),
        cube: [e.cube.texture.uuid, e.cube.texture.version],
        bh: originalMaterial.uniforms.uBHPos.value.toArray(), normal: originalMaterial.uniforms.uDiskNormal.value.toArray(),
        rotation: originalMaterial.uniforms.uCameraRotation.value.elements,
        lensUniforms: Object.fromEntries(Object.entries(originalMaterial.uniforms).map(([name, uniform]) => [name, uniformValue(uniform.value)])),
        sourceScene: sourceSceneState() });
      const patches = () => {
        const out = [];
        for (const target of e.targets) {
          const bits = new Uint16Array(4 * 4 * 4);
          readTargetPixels(target, Math.floor(target.width / 2), Math.floor(target.height / 2), 4, 4, bits);
          out.push(hash(bits));
        }
        for (let face = 0; face < 6; face++) {
          const bits = new Uint16Array(4 * 4 * 4);
          readTargetPixels(e.cube, 254, 254, 4, 4, bits, face);
          out.push(hash(bits));
        }
        return out;
      };
      const stateBefore = identity(), patchesBefore = patches();
      let blockedSourceRenders = 0;
      renderer.render = function(scene, camera) {
        if (scene === e.scene) { blockedSourceRenders++; throw Error('R24 source refresh attempted in frozen triplet'); }
        return originalRender.call(this, scene, camera);
      };
      const on = cloneLive(originalMaterial, 1), off = cloneLive(originalMaterial, 0);
      materials.push(on, off);
      const evaluate = (label, material) => {
        evaluation = label;
        evaluations[label] = { before: rasterState() };
        mesh.material = material;
        renderer.toneMapping = oldTone; renderer.autoClear = true; renderer.setScissorTest(false);
        e.composer.render();
        const raw = latestRaw;
        e.cropMaterial.uniforms.tDiffuse.value = e.composer.readBuffer.texture;
        renderer.setRenderTarget(null); renderer.render(e.cropScene, e.screenCamera);
        const capture = postCapture();
        evaluations[label].after = rasterState();
        for (const box of boxes) capture[box.name].raw = raw[box.name];
        return capture;
      };
      const diagOn = evaluate('on', on);
      const bypass = evaluate('off', off);
      const repeat = evaluate('repeat', on);
      const controls = {}, captures = {};
      for (const box of boxes) {
        const a = diagOn[box.name], b = bypass[box.name], c = repeat[box.name], orig = baseline[box.name];
        controls[box.name] = { originalRawParity: compare(originalRaw[box.name], a.raw),
          originalPostParity: compare(orig.post, a.post, 'half'), repeatRaw: compare(a.raw, c.raw), repeatPost: compare(a.post, c.post, 'half'),
          originalNativeParity: a.native ? compare(orig.native.bits, a.native.bits, true) : null,
          repeatNative: a.native ? compare(a.native.bits, c.native.bits, true) : null };
        captures[box.name] = { box };
        const original = { ...orig, raw: originalRaw[box.name] };
        for (const [label, capture] of [['original', original], ['on', a], ['off', b], ['repeat', c]]) {
          captures[box.name][label] = { raw: { format: 'RGBA16F little-endian bottom-up', summary: summary(capture.raw), base64: pack(capture.raw) },
            post: { format: 'RGBA16F encoded OutputPass little-endian bottom-up', summary: summary(capture.post), base64: pack(capture.post) },
            native: capture.native ? { box: capture.native.box, format: 'RGBA8 bottom-up', summary: summary(capture.native.bits, true), base64: pack(capture.native.bits) } : null };
        }
      }
      const failures = Object.entries(controls).flatMap(([region, values]) => Object.entries(values)
        .filter(([, value]) => value && !value.pass).map(([name]) => region + ':' + name));
      const invalid = Object.values(captures).some(c => ['original', 'on', 'off', 'repeat'].some(k => c[k].raw.summary.invalidPixels || c[k].post.summary.invalidPixels));
      const tripletGL = gl.getError();
      result = { tick: request.tick, virtualMs: request.virtualMs, yaw: request.yaw, display: Z,
        state: JSON.parse(stateBefore), patchesBefore, blockedSourceRenders, controls, failures, captures,
        evaluations, webglError: tripletGL, contextLost: gl.isContextLost() };
      const traces = [];
      const tracePoints = points => {
        const traced = [];
        const tracer = cloneLive(originalMaterial, 1);
        tracer.fragmentShader = traceShader(originalMaterial); tracer.uniforms.uR24Mode = { value: 0 }; materials.push(tracer);
        const reference = cloneLive(originalMaterial, 1); materials.push(reference);
        for (const [x, y] of points) {
          const box = { x, y, width: 1, height: 1 }, modes = [];
          for (let mode = 0; mode <= 8; mode++) {
            tracer.uniforms.uR24Mode.value = mode;
            modes.push(Array.from(rawROI(tracer, box), half));
          }
          const untouched = rawROI(reference, box);
          tracer.uniforms.uR24Mode.value = 0;
          const traceBits = rawROI(tracer, box), parity = compare(untouched, traceBits);
          const containing = boxes.find(b => x >= b.x && x < b.x + b.width && y >= b.y && y < b.y + b.height);
          let actualFullRaw = null, actualFullRawParity = null;
          if (containing) {
            const offset = ((containing.y + containing.height - 1 - y) * containing.width + x - containing.x) * 4;
            const actual = diagOn[containing.name].raw.slice(offset, offset + 4);
            actualFullRaw = Array.from(actual, half); actualFullRawParity = compare(actual, traceBits);
          }
          const focal = originalMaterial.uniforms.uFocal.value, desktop = originalMaterial.uniforms.uDesktop.value;
          const theta = (x + .5 - desktop.x * .5 - originalMaterial.uniforms.uShift.value) / focal;
          const vertical = (desktop.y * .5 - y - .5) / focal;
          const norm = Math.hypot(1, vertical);
          const analyticIncoming = [Math.sin(theta) / norm, vertical / norm, -Math.cos(theta) / norm];
          const world = new (Q.camera.position.constructor)(...modes[2].slice(0, 3)).applyQuaternion(Q.camera.quaternion).normalize();
          traced.push({ pixel: [x, y], rawLens: modes[0], incomingRay: modes[1], deflectedRay: modes[2],
            sourceRGB: modes[3], cubeRGB: modes[4], emission: modes[5], transmittanceAttenuationHasSource: modes[6],
            chosenCenterBranchHasSource: modes[7], sectorUV: modes[8], analyticIncoming,
            cubeWorldDirectionFromF16Trace: modes[2][3] > .5 ? world.toArray() : null, parity, actualFullRaw, actualFullRawParity });
          if (!parity.pass || (actualFullRawParity && !actualFullRawParity.pass)) break;
        }
        return traced;
      };
      // Optional host followup evaluates selected disagreements without advancing the tick or refreshing sources.
      window.__r24TraceFrozen = requested => {
        const matCount = materials.length, targetCount = temporary.length;
        const savedTarget = renderer.getRenderTarget(), savedMaterial = mesh.material, savedRender = renderer.render;
        const savedTone = renderer.toneMapping, savedClear = renderer.autoClear;
        let output;
        try {
          if (window.__r24LastTick !== request.tick || identity() !== stateBefore) throw Error('R24 frozen trace state is stale');
          if (!Array.isArray(requested) || requested.length > 8) throw Error('R24 frozen trace points invalid');
          const selected = requested.map(p => Array.isArray(p) ? { x: p[0], y: p[1] } : p);
          if (selected.some(p => !Number.isSafeInteger(p.x) || !Number.isSafeInteger(p.y)))
            throw Error('R24 frozen trace points invalid');
          renderer.render = function(scene, camera) {
            if (scene === e.scene) throw Error('R24 frozen trace attempted source refresh');
            return originalRender.call(this, scene, camera);
          };
          // Scratch targets disposed at step exit must be recreated for followup.
          scratchTargets.clear();
          const extra = tracePoints(selected.map(p => [p.x, p.y]));
          const sourceStable = identity() === stateBefore && JSON.stringify(patches()) === JSON.stringify(patchesBefore);
          const traceGL = gl.getError();
          output = { controlled: sourceStable && extra.every(t => t.parity.pass && (!t.actualFullRawParity || t.actualFullRawParity.pass)) && traceGL === gl.NO_ERROR && !gl.isContextLost(),
            tick: request.tick, yaw: request.yaw, display: Z, traces: extra, sourceStable, webglError: traceGL, requested };
        } catch (ex) { output = { controlled: false, error: String(ex.stack || ex) }; }
        finally {
          renderer.render = savedRender; mesh.material = savedMaterial; renderer.toneMapping = savedTone; renderer.autoClear = savedClear; renderer.setRenderTarget(savedTarget);
          for (const material of materials.slice(matCount)) material.dispose();
          for (const target of temporary.slice(targetCount)) target.dispose();
        }
        return output;
      };
      // Do not run or interpret detailed traces after failed triplet controls.
      if (request.trace && failures.length === 0 && !invalid && tripletGL === gl.NO_ERROR && !gl.isContextLost()) {
        const points = [];
        if (Z === 'left' || Z === 'primary') {
          for (const x of [3839, 3840]) for (const y of [1016, 1019, 1023, 1033, 1034]) points.push([x, y]);
          const interior = { '-12': [3081, 1019], '-6': [3322, 1023], '0': [3566, 1016] }[String(request.yaw)];
          if (interior) points.push(interior);
        }
        if (Z === 'primary' || Z === 'right') for (const x of [6399, 6400]) points.push([x, 1200]);
        traces.push(...tracePoints(points));
        if (traces.some(t => !t.parity.pass || (t.actualFullRawParity && !t.actualFullRawParity.pass))) failures.push('trace ON/full-padded parity');
      }
      const stateAfter = identity(), patchesAfter = patches();
      const stateStable = stateBefore === stateAfter, patchesStable = JSON.stringify(patchesBefore) === JSON.stringify(patchesAfter);
      const laterGL = gl.getError(), webglError = tripletGL || laterGL, contextLost = gl.isContextLost();
      const debug = gl.getExtension('WEBGL_debug_renderer_info');
      controlled = stateStable && patchesStable && blockedSourceRenders === 0 && failures.length === 0 && !invalid && webglError === gl.NO_ERROR && !contextLost;
      result = { tick: request.tick, virtualMs: request.virtualMs, yaw: request.yaw, display: Z, state: JSON.parse(stateBefore),
        stateStable, patchesStable, patchesBefore, patchesAfter, blockedSourceRenders, controls, failures, captures, traces, evaluations,
        webglError, contextLost, baselineScope: 'Actual original and cloned full-padded RenderPass pre-bloom output; padded OutputPass and physical native pixels separately' };
      result.environment = { userAgent: navigator.userAgent, version: gl.getParameter(gl.VERSION),
        shadingLanguage: gl.getParameter(gl.SHADING_LANGUAGE_VERSION), vendor: gl.getParameter(gl.VENDOR), renderer: gl.getParameter(gl.RENDERER),
        unmaskedVendor: debug ? gl.getParameter(debug.UNMASKED_VENDOR_WEBGL) : null,
        unmaskedRenderer: debug ? gl.getParameter(debug.UNMASKED_RENDERER_WEBGL) : null,
        drawingBuffer: [gl.drawingBufferWidth, gl.drawingBufferHeight], maxTextureSize: gl.getParameter(gl.MAX_TEXTURE_SIZE) };
      window.__r24LastTick = request.tick;
    } catch (ex) { error = String(ex.stack || ex); }
    finally {
      renderer.render = originalRender; mesh.material = originalMaterial;
      e.lensPass.render = originalPassRender;
      renderer.toneMapping = oldTone; renderer.autoClear = oldClear; renderer.setRenderTarget(originalTarget);
      for (const material of materials) material.dispose();
      for (const target of temporary) target.dispose();
    }
    return { version: 1, stage: "R26", tick: request.tick, yaw: request.yaw, display: Z, controlled, error, ...result, elapsedMs: performance.now() - started };
  };
})();
