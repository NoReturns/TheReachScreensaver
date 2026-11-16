// Appended after the common R29 setup and S3 hook in each copied bundle.
// A query is active only until the next measured stage boundary.
const gpuTiming = (() => {
  const pending = [], results = [];
  let extension, active, context, frame, disjoint = false;
  function check() {
    if (extension && context.getParameter(extension.GPU_DISJOINT_EXT)) disjoint = true;
  }
  function poll() {
    check();
    for (let i = pending.length - 1; i >= 0; i--) {
      const item = pending[i];
      if (!context.getQueryParameter(item.query, context.QUERY_RESULT_AVAILABLE)) continue;
      const ns = context.getQueryParameter(item.query, context.QUERY_RESULT);
      results.push({tick:item.tick, stage:item.stage, gpuMs:Number.isFinite(ns) && ns > 0 ? ns / 1e6 : null});
      context.deleteQuery(item.query);
      pending.splice(i, 1);
    }
    check();
  }
  function end() {
    if (!active) return;
    context.endQuery(extension.TIME_ELAPSED_EXT);
    pending.push(active);
    active = null;
  }
  function start(stage) {
    if (!extension) return;
    if (active) throw Error('Overlapping elapsed queries');
    const query = context.createQuery();
    if (!query) throw Error('Could not allocate elapsed query');
    context.beginQuery(extension.TIME_ELAPSED_EXT, query);
    active = {query, stage, tick:frame};
  }
  return {
    enter(gl, tick) {
      context = gl;
      frame = tick;
      extension ??= gl.getExtension('EXT_disjoint_timer_query_webgl2');
      // Never submit new rendering while an earlier frame is unresolved.
      poll();
      return {available:Boolean(extension), disjoint, unresolved:pending.length};
    },
    start, end, check,
    collect() {
      poll();
      return {available:Boolean(extension), disjoint, results,
        unresolved:pending.map(({tick,stage})=>({tick,stage}))};
    },
  };
})();
window.__r30Collect = () => gpuTiming.collect();
