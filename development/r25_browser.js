// R25 single-pose repeatability isolation. Appended only to retained R20 control-2x.
// This diagnostic does not edit any shader source or accepted render equations.
(() => {
  const half = bits => {
    const sign = bits & 32768 ? -1 : 1, exp = (bits >> 10) & 31, frac = bits & 1023;
    return exp === 0 ? sign * 2 ** -14 * frac / 1024 : exp === 31 ? (frac ? NaN : sign * Infinity) : sign * 2 ** (exp - 15) * (1 + frac / 1024);
  };
  const hash = data => {
    const bytes = new Uint8Array(data.buffer, data.byteOffset, data.byteLength);
    let a = 2166136261, b = 0x9e3779b9;
    for (let i = 0; i < bytes.length; i++) {
      a = Math.imul(a ^ bytes[i], 16777619);
      b = Math.imul(b ^ (bytes[i] + (i & 255)), 0x85ebca6b);
    }
    return { algorithm: 'FNV1a32 plus indexed-mix32, every byte', bytes: bytes.length,
      value: (a >>> 0).toString(16).padStart(8, '0') + (b >>> 0).toString(16).padStart(8, '0') };
  };
  const packed = (data, format) => {
    const bytes = new Uint8Array(data.buffer, data.byteOffset, data.byteLength);
    let text = '';
    for (let i = 0; i < bytes.length; i += 8192) text += String.fromCharCode(...bytes.subarray(i, i + 8192));
    return { format, base64: btoa(text), hash: hash(data) };
  };
  const compare = (a, b, mode = 'raw') => {
    let peak = 0, failedChannels = 0, invalidChannels = 0, changedChannels = 0;
    for (let i = 0; i < a.length; i++) {
      if (i % 4 === 3) continue;
      const x = mode === 'native' ? a[i] : half(a[i]) * (mode === 'post' ? 255 : 1);
      const y = mode === 'native' ? b[i] : half(b[i]) * (mode === 'post' ? 255 : 1);
      if (!Number.isFinite(x) || !Number.isFinite(y)) { invalidChannels++; continue; }
      const delta = Math.abs(x - y); peak = Math.max(peak, delta);
      if (delta) changedChannels++;
      const limit = mode === 'raw' ? Math.max(.002, .01 * Math.max(Math.abs(x), Math.abs(y))) : 1;
      if (delta > limit) failedChannels++;
    }
    return { peak, failedChannels, invalidChannels, changedChannels, pass: failedChannels === 0 && invalidChannels === 0 };
  };
  window.__r25Run = () => {
    if (window.__r25Started) return { validState: false, error: 'R25 refuses a repeated experiment invocation' };
    window.__r25Started = true;
    const e = Q.cylindrical, renderer = Q.renderer, gl = renderer.getContext(), started = performance.now();
    const originalRender = renderer.render, originalPassRender = e.lensPass.render;
    const originalMaterial = e.lensMaterial, mesh = e.screenScene.children[0], oldMaterial = mesh.material;
    const oldTarget = renderer.getRenderTarget(), oldTone = renderer.toneMapping, oldClear = renderer.autoClear;
    const box = { x: 3040, y: 900, width: 800, height: 280 }, rect = e.postRect();
    const evaluations = [], comparisons = [], internal = [], materials = [], scratch = [];
    const ids = new WeakMap(); let nextId = 1, frozen = false, sourceRenders = 0, capture = null;
    let baselineState = null, sourceFullBefore = null, sourceFullAfter = null, validState = true, error = null;
    const id = object => object ? ids.has(object) ? ids.get(object) : (ids.set(object, nextId++), ids.get(object)) : null;
    const value = v => v?.isTexture ? { uuid: v.uuid, version: v.version, gpuTextureObject: id(renderer.properties.get(v).__webglTexture) } :
      v?.toArray ? v.toArray() : Array.isArray(v) ? v.map(value) : ArrayBuffer.isView(v) ? Array.from(v) : v;
    const uniforms = material => Object.fromEntries(Object.entries(material.uniforms || {}).map(([name, u]) => [name, value(u.value)]));
    const target = t => t ? { object: id(t), texture: value(t.texture), width: t.width, height: t.height,
      samples: t.samples, viewport: t.viewport.toArray(), scissor: t.scissor.toArray(), scissorTest: t.scissorTest } : null;
    const programState = () => {
      const p = gl.getParameter(gl.CURRENT_PROGRAM), list = [];
      if (p) for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) {
        const u = gl.getActiveUniform(p, i);
        if (!u || !(/uBHEnabled|uDisplayRect|uCameraRotation|uCenters|uCount|uTime|uBHPos|uDiskNormal|uProjection|uSources|uFallbackCube|uFocal|uShift|uDesktop/.test(u.name))) continue;
        const v = gl.getUniform(p, gl.getUniformLocation(p, u.name));
        list.push({ name: u.name, type: u.type, size: u.size, value: value(v) });
      }
      return { program: id(p), uniforms: list };
    };
    const snapshot = () => ({ target: target(renderer.getRenderTarget()), composerRead: target(e.composer.readBuffer), composerWrite: target(e.composer.writeBuffer),
      composerTargets: [target(e.composer.renderTarget1), target(e.composer.renderTarget2)],
      sectorTargets: e.targets.map(target), cubeTarget: target(e.cube), activeMaterial: { object: id(mesh.material), uuid: mesh.material.uuid,
        uniforms: uniforms(mesh.material), vertexShaderLength: mesh.material.vertexShader.length, fragmentShaderLength: mesh.material.fragmentShader.length },
      gpu: { viewport: Array.from(gl.getParameter(gl.VIEWPORT)), scissor: Array.from(gl.getParameter(gl.SCISSOR_BOX)), scissorTest: gl.isEnabled(gl.SCISSOR_TEST),
        framebuffer: id(gl.getParameter(gl.FRAMEBUFFER_BINDING)), readFramebuffer: id(gl.getParameter(gl.READ_FRAMEBUFFER_BINDING)),
        drawFramebuffer: id(gl.getParameter(gl.DRAW_FRAMEBUFFER_BINDING)), activeTexture: gl.getParameter(gl.ACTIVE_TEXTURE), ...programState() },
      renderer: { pixelRatio: renderer.getPixelRatio(), toneMapping: renderer.toneMapping, exposure: renderer.toneMappingExposure, autoClear: renderer.autoClear,
        viewport: renderer.getViewport(originalMaterial.uniforms.uDisplayRect.value.clone()).toArray(), scissor: renderer.getScissor(originalMaterial.uniforms.uDisplayRect.value.clone()).toArray(),
        scissorTest: renderer.getScissorTest(), info: { memory: { ...renderer.info.memory }, render: { ...renderer.info.render }, programs: renderer.info.programs?.length } },
      expectedPaddedRasterPhysical: [0, 0, rect.width, rect.height], pose: Q.camera.quaternion.toArray(), position: Q.camera.position.toArray() });
    const sourceState = () => {
      const objects = [];
      e.scene.traverse(object => {
        const mats = (Array.isArray(object.material) ? object.material : [object.material]).filter(Boolean);
        objects.push({ object: id(object), uuid: object.uuid, visible: object.visible, position: object.position.toArray(), quaternion: object.quaternion.toArray(),
          scale: object.scale.toArray(), matrixWorld: object.matrixWorld.elements.slice(), materials: mats.map(m => ({ object: id(m), uuid: m.uuid,
            version: m.version, uniforms: uniforms(m), vertexShaderLength: m.vertexShader?.length, fragmentShaderLength: m.fragmentShader?.length })) });
      });
      return { pose: Q.camera.quaternion.toArray(), position: Q.camera.position.toArray(), projection: Q.camera.projectionMatrix.elements.slice(),
        lensUniforms: uniforms(originalMaterial), centers: e.centers.slice(), focal: e.focal, shift: e.shift,
        sectorTargets: e.targets.map(t => ({ object: id(t), texture: value(t.texture), width: t.width, height: t.height, samples: t.samples })),
        cube: { object: id(e.cube), texture: value(e.cube.texture), width: e.cube.width, height: e.cube.height }, objects };
    };
    const checkGL = label => {
      gl.finish(); const err = gl.getError();
      if (err !== gl.NO_ERROR || gl.isContextLost()) throw Error('R25 GL invalid at ' + label + ': ' + err);
    };
    const requireFinite = (bits, label) => {
      for (let i = 0; i < bits.length; i++) if (!Number.isFinite(half(bits[i]))) throw Error('R25 nonfinite half-float readback at ' + label + ':' + i);
    };
    const read = rt => {
      const bits = new Uint16Array(box.width * box.height * 4);
      renderer.readRenderTargetPixels(rt, box.x - rect.x, rect.y + rect.height - box.y - box.height, box.width, box.height, bits);
      checkGL('target ROI read');
      requireFinite(bits, 'target ROI');
      return bits;
    };
    const sourceHashes = whole => {
      const hashes = [];
      for (let index = 0; index < e.targets.length; index++) {
        const rt = e.targets[index], width = whole ? rt.width : 4, height = whole ? rt.height : 4;
        const bits = new Uint16Array(width * height * 4);
        renderer.readRenderTargetPixels(rt, whole ? 0 : Math.floor(rt.width / 2), whole ? 0 : Math.floor(rt.height / 2), width, height, bits);
        hashes.push({ source: 'sector', index, center: e.centers[index], ...hash(bits) });
      }
      for (let face = 0; face < 6; face++) {
        const size = whole ? e.cube.width : 4, bits = new Uint16Array(size * size * 4);
        renderer.readRenderTargetPixels(e.cube, whole ? 0 : 254, whole ? 0 : 254, size, size, bits, face);
        hashes.push({ source: 'cube', face, ...hash(bits) });
      }
      checkGL(whole ? 'whole sources' : 'source patches');
      return hashes;
    };
    const clone = enabled => {
      const m = originalMaterial.clone();
      m.uniforms = { ...originalMaterial.uniforms, uBHEnabled: { value: enabled },
        uDisplayRect: { value: originalMaterial.uniforms.uDisplayRect.value.clone() } };
      materials.push(m); return m;
    };
    try {
      if (Z !== 'left' || !X || X.fixtureId !== 'hole-26-left' || X.guardPhysicalPixels !== 512 || X.bloomMipMode !== 'native' || X.post !== 'final')
        throw Error('R25 requires recorded left native black-hole fixture');
      if (gl.drawingBufferWidth !== 3840 || gl.drawingBufferHeight !== 2160 || e.view.totalPanoramaWidth !== 8320 || e.view.totalPanoramaHeight !== 2160 ||
        e.view.viewportOffsetX !== 0 || e.view.viewportOffsetY !== 0 || rect.x !== 0 || rect.y !== 0 || rect.width !== 4352 || rect.height !== 2160)
        throw Error('R25 physical geometry differs');
      if (e.targets.length !== 3 || e.targets.some(t => t.width !== 3244 || t.height !== 2675 || t.samples !== 2)) throw Error('R25 source policy differs');
      const forward = new (Q.camera.position.constructor)(0, 0, -1).applyQuaternion(Q.camera.quaternion);
      const yaw = Math.atan2(-forward.x, -forward.z) * 180 / Math.PI;
      if (Math.abs(yaw + 11.2) > 1e-8 || !Q.blackHole.enabled || originalMaterial.uniforms.uTime.value !== 0) throw Error('R25 frozen pose or time differs');
      checkGL('initial');
      renderer.render = function(scene, camera) {
        if (scene === e.scene) {
          if (frozen) throw Error('R25 source refresh attempted after original ON');
          sourceRenders++;
        }
        return originalRender.call(this, scene, camera);
      };
      e.lensPass.render = function(...args) {
        const returned = originalPassRender.apply(this, args);
        checkGL('pre-bloom pass');
        capture.preBloom = snapshot();
        capture.preBloom.targetActuallyRendered = target(args[2]);
        capture.rawBits = read(args[2]);
        capture.preBloomAfterRead = snapshot();
        return returned;
      };
      const on = clone(1), off = clone(0);
      const sequence = [
        { name: 'original-on', material: originalMaterial, original: true },
        { name: 'diagnostic-on', material: on }, { name: 'off', material: off },
        { name: 'on-repeat', material: on }, { name: 'on-consecutive-1', material: on },
        { name: 'on-consecutive-2', material: on }, { name: 'original-material-on-repeat', material: originalMaterial },
      ];
      for (const item of sequence) {
        const entry = { name: item.name, kind: 'composer', bypass: item.material.uniforms.uBHEnabled.value === 0, before: snapshot(),
          evaluatedMaterial: { object: id(item.material), uuid: item.material.uuid, uniforms: uniforms(item.material) },
          stateBefore: sourceState(), sourcePatchesBefore: sourceHashes(false), order: 'actual RenderPass raw read, bloom/OutputPass, padded post read, native read' };
        capture = entry; mesh.material = item.material;
        if (item.original) Q.render();
        else {
          renderer.toneMapping = oldTone; renderer.autoClear = true; renderer.setScissorTest(false);
          e.composer.render();
          e.cropMaterial.uniforms.tDiffuse.value = e.composer.readBuffer.texture;
          renderer.setRenderTarget(null); renderer.render(e.cropScene, e.screenCamera);
        }
        checkGL(item.name + ' composer');
        const postTarget = e.composer.readBuffer, postBits = read(postTarget);
        const nativeBits = new Uint8Array(box.width * box.height * 4);
        renderer.setRenderTarget(null);
        gl.readPixels(box.x, 2160 - box.y - box.height, box.width, box.height, gl.RGBA, gl.UNSIGNED_BYTE, nativeBits);
        checkGL(item.name + ' native');
        const beforePostReread = snapshot(), postRereadBits = read(postTarget), afterPostReread = snapshot();
        entry.postReread = packed(postRereadBits, 'RGBA16F little-endian bottom-up same OutputPass target reread after native read, no render');
        entry.readbackStability = { postReadReread: compare(postBits, postRereadBits, 'post'),
          postTargetIdentityStable: e.composer.readBuffer === postTarget, beforePostReread, afterPostReread };
        entry.after = snapshot(); entry.stateAfter = sourceState(); entry.sourcePatchesAfter = sourceHashes(false);
        if (item.original) {
          frozen = true; baselineState = JSON.stringify(entry.stateAfter); sourceFullBefore = sourceHashes(true);
        }
        entry.sourceStateStable = JSON.stringify(entry.stateAfter) === baselineState &&
          (item.original || JSON.stringify(entry.stateBefore) === baselineState) &&
          (item.original || JSON.stringify(entry.sourcePatchesBefore) === JSON.stringify(entry.sourcePatchesAfter));
        entry.webglError = gl.getError(); entry.contextLost = gl.isContextLost();
        entry.raw = packed(entry.rawBits, 'RGBA16F little-endian bottom-up actual pre-bloom full-padded pass ROI');
        entry.post = packed(postBits, 'RGBA16F little-endian bottom-up encoded OutputPass full-padded ROI');
        entry.native = packed(nativeBits, 'RGBA8 bottom-up actual default framebuffer ROI');
        internal.push({ name: item.name, raw: entry.rawBits, post: postBits, native: nativeBits });
        delete entry.rawBits; evaluations.push(entry);
        if (!entry.sourceStateStable || entry.webglError || entry.contextLost) throw Error('R25 invalid frozen source state: ' + item.name);
      }
      // Two raw-only ON evaluations reuse one independent, same-sized target.
      // This holds target identity and raster constant without composer ping-pong.
      const rt = e.targets[0].clone(); rt.setSize(rect.width, rect.height); rt.samples = 0; rt.depthBuffer = false;
      rt.viewport.set(0, 0, rect.width, rect.height); rt.scissorTest = false; scratch.push(rt);
      for (const name of ['raw-fixed-target-on-1', 'raw-fixed-target-on-2']) {
        const entry = { name, kind: 'raw-only-fixed-target', bypass: false, before: snapshot(), stateBefore: sourceState(),
          sourcePatchesBefore: sourceHashes(false), order: 'direct full-padded ON render, synchronous raw read; no post or native output' };
        mesh.material = on; renderer.setRenderTarget(rt); renderer.clear(); renderer.render(e.screenScene, e.screenCamera);
        checkGL(name + ' raw'); entry.preBloom = snapshot(); entry.preBloom.targetActuallyRendered = target(rt);
        const bits = read(rt), beforeRawReread = snapshot(), rereadBits = read(rt), afterRawReread = snapshot();
        entry.rereadRaw = packed(rereadBits, 'RGBA16F little-endian bottom-up same raw-only target reread without render');
        entry.readbackStability = { rawReadReread: compare(bits, rereadBits), targetIdentityStable: renderer.getRenderTarget() === rt,
          beforeRawReread, afterRawReread };
        entry.after = snapshot(); entry.stateAfter = sourceState(); entry.sourcePatchesAfter = sourceHashes(false);
        entry.sourceStateStable = JSON.stringify(entry.stateBefore) === baselineState && JSON.stringify(entry.stateAfter) === baselineState &&
          JSON.stringify(entry.sourcePatchesBefore) === JSON.stringify(entry.sourcePatchesAfter);
        entry.raw = packed(bits, 'RGBA16F little-endian bottom-up independent fixed full-padded target ROI'); entry.post = null; entry.native = null;
        entry.webglError = gl.getError(); entry.contextLost = gl.isContextLost();
        evaluations.push(entry); internal.push({ name, raw: bits });
        if (!entry.sourceStateStable || entry.webglError || entry.contextLost) throw Error('R25 invalid source state: ' + name);
      }
      sourceFullAfter = sourceHashes(true);
      if (JSON.stringify(sourceFullBefore) !== JSON.stringify(sourceFullAfter)) throw Error('R25 complete source readback hashes changed');
      for (const [a, b] of [[0, 1], [1, 3], [3, 4], [4, 5], [0, 6], [5, 6], [7, 8], [5, 7]]) {
        const left = internal[a], right = internal[b];
        comparisons.push({ a: left.name, b: right.name, raw: compare(left.raw, right.raw),
          post: left.post && right.post ? compare(left.post, right.post, 'post') : null,
          native: left.native && right.native ? compare(left.native, right.native, 'native') : null });
      }
    } catch (ex) { validState = false; error = String(ex.stack || ex); }
    finally {
      renderer.render = originalRender; e.lensPass.render = originalPassRender; mesh.material = oldMaterial;
      renderer.toneMapping = oldTone; renderer.autoClear = oldClear; renderer.setRenderTarget(oldTarget);
      for (const m of materials) m.dispose(); for (const rt of scratch) rt.dispose();
    }
    return { version: 1, display: Z, yaw: -11.2, validState, error, box, rect, evaluations, comparisons, sourceRenders,
      sourceFullBefore, sourceFullAfter, sourceFullStable: sourceFullBefore !== null && JSON.stringify(sourceFullBefore) === JSON.stringify(sourceFullAfter),
      elapsedMs: performance.now() - started, tolerances: { raw: 'max(0.002,1% larger channel magnitude)', encoded: '1 encoded unit' },
      sequence: 'Seven fixed composer evaluations then two same-target raw-only ON evaluations; output gate failures retained, no adaptive retry' };
  };
})();
