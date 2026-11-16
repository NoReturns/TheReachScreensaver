// Inserted inside the verified R28 addon closure, reusing its exact S3 shader,
// registry, trace instrumentation and comparison helpers.
const arm = window.__r29Arm;
const sweep = [...Array.from({length:26},(_,i)=>(20+i)/5),6.815].sort((a,b)=>a-b);
const timers = [];
let candidate = null;
let timerExtension;
let sawDisjoint = false;
let warmed = false;
let lastTick = -1;
window.__r29Step = tick => {
  const yaw=sweep[tick], e=Q.cylindrical, r=Q.renderer, gl=r.getContext();
  const result={arm,tick,yaw,display:Z,controlled:false,images:{},traces:{},checks:{}};
  const original=e.lensMaterial, mesh=e.screenScene.children[0], pass=e.lensPass.render;
  const savedTarget=r.getRenderTarget(), savedTone=r.toneMapping, savedClear=r.autoClear;
  const temporary=[];
  const complete=()=>{
    gl.finish();
    const err=gl.getError();
    if(err || gl.isContextLost()) throw Error('R29 WebGL failure: '+err);
  };
  const read=(target,x,y,w,h)=>{
    const bits=new Uint16Array(w*h*4);
    complete(); r.readRenderTargetPixels(target,x,y,w,h,bits); complete();
    return bits;
  };
  try {
    const view=e.view, ids=localIds[Z], geom=[view.viewportOffsetX,view.viewportOffsetY,view.viewportWidth,view.viewportHeight];
    const [,,w,h]=geom;
    if(!['control','candidate'].includes(arm) || yaw===undefined || tick!==lastTick+1 ||
      X.fixtureId!=='hole-26-left' || X.post!=='final' || X.bloomMipMode!=='native' || X.guardPhysicalPixels!==512 ||
      view.totalPanoramaWidth!==8320 || view.totalPanoramaHeight!==2160 || e.shift!==1216 ||
      JSON.stringify(geom)!==JSON.stringify(layout[Z]) || gl.drawingBufferWidth!==w || gl.drawingBufferHeight!==h ||
      e.centers.length!==ids.length || ids.some((id,i)=>Math.abs(e.centers[i]-centers[id])>1e-10) ||
      e.targets.some(t=>t.width!==3244 || t.height!==2675 || t.samples!==2 || !t.depthBuffer) ||
      Math.abs(e.focal-1080/Math.tan(25*Math.PI/180))>1e-6) throw Error('R29 state differs from R28');
    lastTick=tick;
    Q.camera.quaternion.setFromAxisAngle(new (Q.camera.position.constructor)(0,1,0),yaw*Math.PI/180);
    Q.camera.updateMatrixWorld();
    Q.blackHole.target(nh,rh,Q.camera.quaternion,Q.camera,Q.localVerticalFovRad,Q.height,0);
    if(!Q.blackHole.enabled) throw Error('Lens disabled');
    result.stateKey=JSON.stringify({...Jm,yawDegrees:yaw,cameraQuaternion:Q.camera.quaternion.toArray()});
    const rect=e.postRect();
    const boxes=joinBoxes.filter((_,i)=>i===0 ? Z!=='right' : Z!=='left');
    if(Z==='left') boxes.push({name:'interior',x:3040,y:900,width:800,height:280});
    result.boxes=boxes;
    const readBoxes=target=>Object.fromEntries(boxes.map(b=>[b.name,
      read(target,b.x-rect.x,rect.y+rect.height-b.y-b.height,b.width,b.height)]));
    let extraDraws=0;
    const sourceTarget=Z==='left' && arm==='candidate' ? (extra ??= e.targets[0].clone()) : e.targets[ids.indexOf(3)];
    if(arm==='candidate' && (!sourceTarget || sourceTarget.width!==3244 || sourceTarget.height!==2675 ||
      sourceTarget.samples!==2 || !sourceTarget.depthBuffer || gl.getParameter(gl.MAX_TEXTURE_IMAGE_UNITS)<10)) {
      throw Error('S3 target contract failed');
    }
    if(arm==='candidate' && !candidate) {
      candidate=original.clone();
      candidate.uniforms={...original.uniforms,uR28Sector:{value:sourceTarget.texture},uR28Center:{value:centers[3]}};
      candidate.fragmentShader=replace(original.fragmentShader,background,rule);
      window.addEventListener('pagehide',()=>candidate.dispose(),{once:true});
    }
    const selected=candidate || original;
    const camera=Z==='left' && arm==='candidate' ? e.sectorCamera.clone() : null;
    if(camera) {
      camera.position.copy(Q.camera.position);
      camera.quaternion.copy(Q.camera.quaternion).multiply(e.sectorYaw.setFromAxisAngle(camera.up.set(0,1,0),-centers[3]));
      camera.updateMatrixWorld();
    }
    // Q.render remains responsible for the legacy sources, cube and final crop.
    // Its lens pass receives the same candidate and separate S3 binding as R28.
    e.lensPass.render=function(...args) {
      if(camera) {
        const prior=r.getRenderTarget(), tone=r.toneMapping, clear=r.autoClear;
        try {
          r.toneMapping=0; r.autoClear=true; r.setRenderTarget(sourceTarget);
          if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE) throw Error('Incomplete S3');
          r.clear(); r.render(e.scene,camera); extraDraws=r.info.render.calls;
        } finally { r.toneMapping=tone; r.autoClear=clear; r.setRenderTarget(prior); }
      }
      mesh.material=selected;
      pass.apply(this,args);
    };
    if(!warmed) {
      timerExtension=gl.getExtension('EXT_disjoint_timer_query_webgl2');
      for(let i=0;i<8;i++) { Q.render(); complete(); }
      warmed=true;
      result.warmFrames=8;
    }
    result.gpuTimerAvailable=Boolean(timerExtension);
    complete();
    if(timerExtension && gl.getParameter(timerExtension.GPU_DISJOINT_EXT)) sawDisjoint=true;
    const query=timerExtension ? gl.createQuery() : null;
    if(query) gl.beginQuery(timerExtension.TIME_ELAPSED_EXT,query);
    const start=performance.now();
    try { Q.render(); } finally { if(query) gl.endQuery(timerExtension.TIME_ELAPSED_EXT); }
    result.cpuSubmissionMs=performance.now()-start;
    complete();
    result.renderAndFinishMs=performance.now()-start;
    if(query) timers.push({tick,query});
    result.resources={legacy:e.targets.length,added:camera?1:0,extraDrawCalls:extraDraws};
    const native=()=>{
      r.setRenderTarget(null);
      if(gl.getParameter(gl.FRAMEBUFFER_BINDING)!==null) throw Error('Native framebuffer not bound');
      const pixels=new Uint8Array(w*h*4);
      complete(); gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,pixels); complete();
      return pixels;
    };
    const frame=native(); result.images.native=png(frame,w,h);
    let forbiddenDraws=0;
    const render=r.render;
    r.render=function(scene,cameraArg){
      if(scene===e.scene){forbiddenDraws++; throw Error('Capture attempted to regenerate scene sources');}
      return render.call(this,scene,cameraArg);
    };
    const packBoxes=rows=>Object.fromEntries(Object.entries(rows).map(([k,v])=>[k,pack(v)]));
    let raw;
    const redraw=()=>{
      e.lensPass.render=function(...args){pass.apply(this,args); raw=readBoxes(args[2]);};
      mesh.material=selected; r.setScissorTest(false); e.composer.render();
      const post=readBoxes(e.composer.readBuffer);
      e.cropMaterial.uniforms.tDiffuse.value=e.composer.readBuffer.texture;
      r.setRenderTarget(null); r.render(e.cropScene,e.screenCamera); complete();
      return {raw,post};
    };
    try {
      const first=redraw();
      result.captures={raw:packBoxes(first.raw),post:packBoxes(first.post)};
      if(tick===0 || yaw===6.815 || tick===sweep.length-1) {
        const repeated=native();
        result.images.repeat=png(repeated,w,h);
        result.checks.native=compare(frame,repeated,'native');
        const second=redraw();
        result.repeat={raw:packBoxes(second.raw),post:packBoxes(second.post)};
        for(const b of boxes) for(const key of ['raw','post']) {
          result.checks[b.name+'-'+key]=compare(first[key][b.name],second[key][b.name],key);
        }
        if(Object.values(result.checks).some(c=>c.failures)) throw Error('Selected anchor repeat gate failed');
      }
      const probes=Z==='right' ? [] : [
        {name:'r7',x:3838,y:970,width:4,height:100},
        {name:'feature-and-boundary',x:3520,y:986,width:320,height:40},
      ];
      for(const probe of probes) {
        const scratch=e.targets[0].clone(); temporary.push(scratch);
        scratch.samples=0; scratch.depthBuffer=false; scratch.setSize(probe.width,probe.height);
        const clone=()=>{
          const c=selected.clone(); temporary.push(c);
          c.uniforms={...selected.uniforms,uDisplayRect:{value:selected.uniforms.uDisplayRect.value.clone()}};
          c.uniforms.uDisplayRect.value.set(probe.x,probe.y,probe.width,probe.height);
          return c;
        };
        const sample=m=>{
          mesh.material=m; r.setRenderTarget(scratch); r.render(e.screenScene,e.screenCamera);
          return read(scratch,0,0,probe.width,probe.height);
        };
        const plain=clone(), tracer=clone();
        tracer.fragmentShader=traceShader(selected.fragmentShader,arm==='candidate');
        tracer.uniforms.uR28Trace={value:0};
        const a=sample(plain), b=sample(tracer), parity=compare(a,b,'raw');
        const entry={probe,ordinary:pack(a),raw:pack(b),parity}; result.traces[probe.name]=entry;
        if(parity.failures) throw Error(probe.name+' diagnostic parity failed');
        for(const [i,field] of ['incoming','deflected','source','selection'].entries()) {
          tracer.uniforms.uR28Trace.value=i+1; entry[field]=pack(sample(tracer));
        }
      }
      result.forbiddenSourceDraws=forbiddenDraws;
    } finally { r.render=render; }
    if(timerExtension && gl.getParameter(timerExtension.GPU_DISJOINT_EXT)) sawDisjoint=true;
    complete(); result.controlled=true;
  } catch(error) { result.error=String(error.stack || error); }
  finally {
    e.lensPass.render=pass; mesh.material=original; r.setRenderTarget(savedTarget);
    r.toneMapping=savedTone; r.autoClear=savedClear;
    temporary.forEach(t=>t.dispose());
  }
  return result;
};
window.__r29Timers=()=>{
  const gl=Q.renderer.getContext();
  const disjoint=sawDisjoint || Boolean(timerExtension && gl.getParameter(timerExtension.GPU_DISJOINT_EXT));
  return {available:Boolean(timerExtension),disjoint,results:timers.map(({tick,query})=>({tick,
    gpuMs:!disjoint && gl.getQueryParameter(query,gl.QUERY_RESULT_AVAILABLE) ? gl.getQueryParameter(query,gl.QUERY_RESULT)/1e6 : null}))};
};
