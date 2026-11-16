// The staging script supplies the unchanged R29 pose checks and R28 S3 draw.
const live = {phase:'idle', callbacks:[], frames:[], gpu:[], pending:[], disjoint:false, skipped:0};
const stepMs = 1000 / 120;
const warmMs = 3000, observeMs = 8000, halfTicks = 480;
const anchor = 6.815, holdStart = 381, holdEnd = 393;
const wallNow = () => performance.timeOrigin + performance.now();
function r31Yaw(seq) {
  if(seq < 0) return 6;
  const i = seq <= halfTicks ? seq : 2*halfTicks - seq;
  if(i < holdStart) return 6 + (anchor-6)*i/holdStart;
  if(i <= holdEnd) return anchor;
  return anchor + (7-anchor)*(i-holdEnd)/(halfTicks-holdEnd);
}
function r31Poll() {
  const {gl, ext} = live;
  if(!ext) return;
  live.disjoint ||= gl.getParameter(ext.GPU_DISJOINT_EXT);
  for(let i = live.pending.length-1; i >= 0; i--) {
    const item = live.pending[i];
    if(!gl.getQueryParameter(item.query,gl.QUERY_RESULT_AVAILABLE)) continue;
    const ns = gl.getQueryParameter(item.query,gl.QUERY_RESULT);
    live.gpu.push({frame:item.frame,gpuMs:Number.isFinite(ns) && ns>0 ? ns/1e6 : null,
      availableUtc:wallNow()});
    gl.deleteQuery(item.query);
    live.pending.splice(i,1);
  }
  live.disjoint ||= gl.getParameter(ext.GPU_DISJOINT_EXT);
}
window.__r31Start = epoch => {
  if(live.phase!=='idle' || epoch < wallNow()+300) throw Error('Invalid shared epoch');
  const gl = Q.renderer.getContext();
  // Mirror ReachPanoramaSync: primary publishes before render and followers
  // render only the latest unseen sequence on their own animation callback.
  const channel = new BroadcastChannel('reach-r31-'+epoch);
  const primary = Z==='primary';
  let latest=null, lastSequence=-1, nextSequence=0;
  if(!primary) channel.onmessage=({data})=>{
    if(data.sequence>(latest?.sequence ?? -1)) latest={...data,received:wallNow()};
  };
  Object.assign(live,{phase:'waiting',epoch,gl,ext:gl.getExtension('EXT_disjoint_timer_query_webgl2'),
    initialKey:JSON.stringify(Jm),warmFrames:0,firstWarm:null});
  const tick = t => {
    const callbackUtc = performance.timeOrigin+t;
    const elapsed = callbackUtc-epoch;
    if(elapsed<0) {requestAnimationFrame(tick); return;}
    try {
      r31Poll();
      if(elapsed>=warmMs+observeMs) {
        live.phase='done';
        channel.close();
        return;
      }
      live.phase='running';
      const measured=elapsed>=warmMs;
      if(measured) live.callbacks.push(callbackUtc);
      if(primary) {
        const seq=measured ? Math.floor((elapsed-warmMs)/stepMs) : -1;
        latest={sequence:nextSequence++,seq,yaw:r31Yaw(seq),published:wallNow(),poseCallback:callbackUtc};
        channel.postMessage(latest);
      }
      if(!latest || latest.sequence===lastSequence || measured && latest.seq<0) {
        requestAnimationFrame(tick);
        return;
      }
      const {sequence,seq,yaw,published,received,poseCallback}=latest;
      lastSequence=sequence;
      const frame=live.frames.length;
      const sample=measured && live.ext && frame%8===0;
      let query=null;
      if(sample && live.pending.length<12) {
        query=gl.createQuery();
        if(!query) throw Error('Cannot allocate GPU timing query');
      } else if(sample) live.skipped++;
      const start=wallNow();
      if(query) gl.beginQuery(live.ext.TIME_ELAPSED_EXT,query);
      try { r31Draw(yaw); }
      finally { if(query) gl.endQuery(live.ext.TIME_ELAPSED_EXT); }
      const returned=wallNow();
      if(gl.isContextLost() || gl.getError()!==gl.NO_ERROR) throw Error('R31 frame GL failure');
      if(query) live.pending.push({frame,query});
      if(measured) {
        live.frames.push({sequence,seq,yaw,callbackUtc,poseCallback,published,received,start,returned,
          pending:live.pending.length});
      } else {
        live.warmFrames++;
        live.firstWarm ??= callbackUtc;
      }
      requestAnimationFrame(tick);
    } catch(error) {
      live.error=String(error.stack || error); live.phase='failed'; channel.close();
    }
  };
  requestAnimationFrame(tick);
  return {display:Z,arm,epoch,warmMs,observeMs,stepMs,initialKey:live.initialKey};
};
window.__r31Report = () => {
  r31Poll();
  return {display:Z,arm,phase:live.phase,epoch:live.epoch,error:live.error,warmMs,observeMs,
    initialKey:live.initialKey,warmFrames:live.warmFrames,firstWarm:live.firstWarm,
    callbacks:live.callbacks,frames:live.frames,gpu:live.gpu,gpuAvailable:Boolean(live.ext),disjoint:live.disjoint,
    unresolved:live.pending.map(item=>item.frame),skipped:live.skipped,
    contextLost:live.gl.isContextLost(),glError:live.gl.getError()};
};
window.__r31Capture = yaw => {
  if(live.phase!=='done') throw Error('Still measuring');
  const stateKey=r31Draw(yaw);
  const gl=live.gl, w=gl.drawingBufferWidth, h=gl.drawingBufferHeight;
  if(gl.getParameter(gl.FRAMEBUFFER_BINDING)!==null) throw Error('Native output is not bound');
  const rgba=new Uint8Array(w*h*4);
  gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,rgba);
  if(gl.getError()!==gl.NO_ERROR || gl.isContextLost()) throw Error('Native capture failed');
  return {display:Z,arm,yaw,stateKey,w,h,image:png(rgba,w,h)};
};
