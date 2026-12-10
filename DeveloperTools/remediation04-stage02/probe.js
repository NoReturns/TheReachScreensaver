// Stage 02 page probe, injected before any page script (Page.addScriptToEvaluateOnNewDocument).
// Development evidence only; never part of a shipped bundle.
//  - frames: every requestAnimationFrame callback that issued at least one WebGL draw
//    [start ms, callback duration ms, draw calls] as a flat array (draw-bearing submissions).
//  - slow: WebGL calls that blocked the main thread for >= 1 ms, with the frame they fell in.
//    getProgramInfoLog / getProgramParameter / linkProgram / compileShader / uploads are the
//    attribution points identified in Stage 3B.
//  - long: PerformanceObserver long tasks (>= 50 ms).
(() => {
  if (window.__s2probe) return;
  const P = window.__s2probe = { frames: [], slow: [], long: [], programs: 0, links: 0, compiles: 0,
    drawCalls: 0, frameIndex: 0, epochOffset: performance.timeOrigin };
  // GPU time per draw-bearing callback (EXT_disjoint_timer_query_webgl2 on the app's context).
  // gpu: [callback start ms, GPU ms] once the query result is available; disjoint results dropped.
  P.gpu = [];
  let gl = null, timer = null;
  const pending = [];
  const getContext = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (type, ...rest) {
    const context = getContext.call(this, type, ...rest);
    if (!gl && type === 'webgl2' && context && this.isConnected !== false) {
      gl = context;
      timer = gl.getExtension('EXT_disjoint_timer_query_webgl2');
    }
    return context;
  };
  const raf = window.requestAnimationFrame.bind(window);
  let draws = 0;
  window.requestAnimationFrame = (callback) => raf((timestamp) => {
    draws = 0;
    const started = performance.now();
    let query = null;
    if (timer && gl && !gl.isContextLost() && pending.length < 16) {
      query = gl.createQuery();
      gl.beginQuery(timer.TIME_ELAPSED_EXT, query);
    }
    try { callback(timestamp); }
    finally {
      if (query) {
        gl.endQuery(timer.TIME_ELAPSED_EXT);
        if (draws > 0) pending.push([started, query]); else gl.deleteQuery(query);
      }
      if (draws > 0) {
        P.frames.push(+started.toFixed(3), +(performance.now() - started).toFixed(3), draws);
        P.frameIndex++;
      }
      while (gl && pending.length && gl.getQueryParameter(pending[0][1], gl.QUERY_RESULT_AVAILABLE)) {
        const [at, done] = pending.shift();
        const disjoint = gl.getParameter(timer.GPU_DISJOINT_EXT);
        if (!disjoint && P.gpu.length < 400000) P.gpu.push(+at.toFixed(3), +(gl.getQueryParameter(done, gl.QUERY_RESULT) / 1e6).toFixed(3));
        gl.deleteQuery(done);
      }
    }
  });
  const counted = ['drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced', 'drawBuffers'];
  const timed = ['getProgramInfoLog', 'getProgramParameter', 'getShaderInfoLog', 'getShaderParameter', 'linkProgram',
    'compileShader', 'texImage2D', 'texSubImage2D', 'texImage3D', 'texSubImage3D', 'compressedTexImage2D',
    'compressedTexSubImage2D', 'bufferData', 'bufferSubData', 'readPixels', 'getError', 'getUniformLocation',
    'getActiveUniform', 'getAttribLocation', 'getActiveAttrib', 'finish', 'texStorage2D', 'texStorage3D',
    'generateMipmap', 'clientWaitSync', 'getQueryParameter', 'getSyncParameter'];
  // Program labels: fragment length plus the first custom uniforms, so a slow query can be
  // attributed to a material (Stage 3B used the same kind of source fingerprint).
  const sources = new WeakMap();
  const programShaders = new WeakMap();
  const builtin = /^(modelMatrix|modelViewMatrix|projectionMatrix|viewMatrix|normalMatrix|cameraPosition|isOrthographic|logDepthBufFC|toneMappingExposure)$/;
  const label = (program) => {
    const shaders = programShaders.get(program) ?? [];
    const fragment = shaders.map(s => sources.get(s) ?? '').find(s => s.includes('gl_FragColor') || s.includes('pc_fragColor') || s.includes('out highp vec4')) ?? '';
    const names = [...fragment.matchAll(/uniform\s+\w+\s+(\w+)/g)].map(m => m[1]).filter(n => !builtin.test(n));
    return fragment.length + ':' + names.slice(0, 6).join(',');
  };
  P.label = label;
  for (const Context of [window.WebGL2RenderingContext, window.WebGLRenderingContext]) {
    if (!Context) continue;
    const proto = Context.prototype;
    const shaderSource = proto.shaderSource;
    proto.shaderSource = function (shader, source) { sources.set(shader, source); return shaderSource.call(this, shader, source); };
    const attachShader = proto.attachShader;
    proto.attachShader = function (program, shader) {
      const list = programShaders.get(program) ?? [];
      list.push(shader);
      programShaders.set(program, list);
      return attachShader.call(this, program, shader);
    };
    for (const name of counted) {
      const original = proto[name];
      if (typeof original !== 'function') continue;
      proto[name] = function (...args) {
        if (name !== 'drawBuffers') { draws++; P.drawCalls++; }
        return original.apply(this, args);
      };
    }
    // Live WebGL object counts (create minus delete) and texture upload bytes, for release evidence.
    P.res ??= { textures: 0, buffers: 0, programs: 0, framebuffers: 0, uploadMB: 0 };
    for (const [create, remove, key] of [['createTexture', 'deleteTexture', 'textures'], ['createBuffer', 'deleteBuffer', 'buffers'],
      ['createProgram', 'deleteProgram', 'programs'], ['createFramebuffer', 'deleteFramebuffer', 'framebuffers']]) {
      const c = proto[create], d = proto[remove];
      proto[create] = function (...args) { const r = c.apply(this, args); if (r) P.res[key]++; return r; };
      proto[remove] = function (obj) { if (obj) P.res[key]--; return d.call(this, obj); };
    }
    for (const name of ['texImage2D', 'texSubImage2D', 'compressedTexImage2D', 'texImage3D', 'texStorage2D']) {
      const original = proto[name];
      if (typeof original !== 'function') continue;
      proto[name] = function (...args) {
        const src = args.find(a => a && (a.byteLength !== undefined || a.width !== undefined));
        if (src) P.res.uploadMB += (src.byteLength ?? (src.width * src.height * 4)) / 1048576;
        return original.apply(this, args);
      };
    }
    for (const name of timed) {
      const original = proto[name];
      if (typeof original !== 'function') continue;
      proto[name] = function (...args) {
        if (name === 'linkProgram') P.links++;
        if (name === 'compileShader') P.compiles++;
        const started = performance.now();
        const result = original.apply(this, args);
        const elapsed = performance.now() - started;
        if (elapsed >= 1 && P.slow.length < 5000) {
          let detail = '';
          if (name === 'getProgramParameter' || name === 'getShaderParameter') detail = String(args[1]);
          if (name === 'getProgramInfoLog' || name === 'getProgramParameter' || name === 'linkProgram') detail += ' ' + label(args[0]);
          P.slow.push({ name, at: +started.toFixed(3), ms: +elapsed.toFixed(3), frame: P.frameIndex, detail });
        }
        return result;
      };
    }
  }
  try {
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries())
        if (P.long.length < 5000) P.long.push({ at: +entry.startTime.toFixed(1), ms: +entry.duration.toFixed(1) });
    }).observe({ type: 'longtask', buffered: true });
  } catch { /* long tasks unsupported */ }
})();
