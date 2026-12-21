// Only injected in the armed production document. Never schedule frames or query GL.
(() => {
  if (window !== top || location.origin !== 'https://reach.example') return;
  let stops, serial = 0, frames = 0, last, start, boundary, lost = false, phaseKey, applied, dimensions;
  let enabled = true;
  chrome.webview.addEventListener('message', e => { if (e.data === 'stop') enabled = false; });
  const intervals = [];
  const emit = (event, fields = {}) => {
    if (enabled) try { chrome.webview.postMessage({ event, at: Date.now(), ...fields }); } catch {}
  };
  for (const event of ['pagehide','pageshow','visibilitychange','freeze','resume',
    'webglcontextlost','webglcontextrestored','error','unhandledrejection']) {
    window.addEventListener(event, e => {
      if (event === 'webglcontextlost') lost = true;
      if (event === 'webglcontextrestored') lost = false;
      const type = (e.error || e.reason)?.name;
      emit(event, { visibility: document.visibilityState, type: /^[A-Za-z]{1,40}Error$/.test(type) ? type : null,
        line: e.lineno });
    }, true);
  }
  function journey(s) {
    if (!s) return null;
    const { destinationId: id, routeIndex: i, direction, phase: p, odometer: o } = s;
    const cruise = p.kind === 'cruise';
    const home = i === 0 && (s.cosmicFinale?.awaitingEarthFinale || p.kind === 'cosmicScale' || o.roundTrips > 0);
    const remaining = Math.max(0, p.duration - p.elapsed);
    return { id, name: stops[i]?.label, i, total: stops.length, direction, trips: o.roundTrips,
      completedKm: o.completedKm, estimated: o.completedEstimatedLegs,
      previous: (cruise ? o.leg?.fromId : null) ?? stops[home ? stops.length-1 : i-1]?.id ?? null,
      next: p.nextId ?? stops[(i+1)%stops.length]?.id ?? null,
      phase: p.kind, shot: p.shot, elapsed: p.elapsed, remaining, duration: p.duration,
      leg: o.leg ? [o.leg.fromId, o.leg.toId] : null,
      progress: cruise && p.duration > 0 ? p.elapsed / p.duration : null,
      finale: s.cosmicFinale, timing: s.timing?.configRevision };
  }
  function observe(event, a, b, c, engine, camera, cosmic) {
    if (event === 'restore') {
      stops = c;
      emit(event, { state: journey(a), writable: b, profile: a?.timing?.profileId });
      return;
    }
    if (event === 'checkpoint') {
      const state = journey(a);
      const key = [state?.id, state?.phase, state?.shot, state?.trips].join('/');
      emit(event, { state, ok: b, serial: ++serial, transition: key !== phaseKey });
      phaseKey = key;
      return;
    }
    const now = performance.now();
    const canvas = engine.renderer.domElement;
    if (!dimensions || canvas.width !== dimensions[0] || canvas.height !== dimensions[1]
      || engine.width !== dimensions[2] || engine.height !== dimensions[3] || devicePixelRatio !== dimensions[4]) {
      const size = [canvas.width,canvas.height,engine.width,engine.height,devicePixelRatio];
      if (dimensions) emit('resize', { size });
      dimensions = size;
    }
    if (last !== undefined) intervals.push(now - last);
    last = now;
    frames++;
    if (b && (applied?.destinationId !== b.destinationId || applied?.phase !== b.phase)) {
      emit('applied', { id: b.destinationId, phase: b.phase, seq: b.sequence });
      applied = b;
    }
    if (now < boundary) return;
    boundary = now + 5000 - Date.now() % 5000;
    const n = intervals.length;
    intervals.sort((x,y) => x-y);
    const r = engine.renderer, info = cosmic?.covers ? null : r.info.render;
    const hud = b ?? a.countdown;
    const state = a ? journey(a.capture()) : undefined;
    const clock = a?.cosmicScaleActive ? a.cosmicScaleClock : null;
    emit('beat', { frames, n, fps: n ? n*1000/(now-start) : null,
      p95: intervals[Math.ceil(n*.95)-1] ?? null, max: intervals[n-1] ?? null,
      long: intervals.filter(x => x > 100).length,
      calls: info?.calls ?? null, triangles: info?.triangles ?? null,
      heap: performance.memory?.usedJSHeapSize ?? null, lost, visibility: document.visibilityState,
      size: dimensions,
      pose: [...camera.position.toArray(), ...camera.quaternion.toArray()],
      seq: b?.sequence ?? c?.sentSequence, hud: [hud.destinationId,hud.phase,hud.secondsLeft],
      state, serial, finaleSeconds: cosmic?.seconds, finaleError: !!cosmic?.presentationError,
      finaleDurations: clock?.durations ?? b?.finaleDurations });
    start = now;
    intervals.length = 0;
  }
  Object.defineProperty(window, '__reachSoak', { value: (event,a,b,c,engine,camera,cosmic) => {
    if (enabled) try { observe(event,a,b,c,engine,camera,cosmic); } catch { emit('observerError'); }
  } });
})();
