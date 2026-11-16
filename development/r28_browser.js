// Appended to the retained R20 control-2x fixture by r28_prepare.py.
(() => {
  const poses = [6.815, -12, -6, 0];
  const centers = [-1.8848435853729661, -1.0121789593758015, -0.13951433337863672, 0.733150292618528];
  const localIds = {left: [0, 1, 2], primary: [1, 2, 3], right: [2, 3]};
  const layout = {left: [0, 0, 3840, 2160], primary: [3840, 720, 2560, 1440], right: [6400, 1080, 1920, 1080]};
  const galaxy = {'-12': [3081, 1019], '-6': [3322, 1023], '0': [3566, 1016]};
  const joinBoxes = [
    {name: 'left-primary', x: 3836, y: 720, width: 8, height: 1440},
    {name: 'primary-right', x: 6396, y: 1080, width: 8, height: 1080},
  ];
  const background = 'vec3 background(vec3 v) { return lookupDirection(v, uCount, true); }';
  const rule = `
uniform sampler2D uR28Sector;
uniform float uR28Center;
vec3 r28Pick(vec3 v, out vec2 uv, out float route) {
  float raw = atan(v.x,-v.z) - uR28Center;
  float d = atan(sin(raw),cos(raw));
  route = -1.0;
  uv = vec2(-1.0);
  if (d > radians(-25.0) && d <= radians(35.0)) {
    float vertical = v.y / max(length(v.xz), 1e-5);
    uv = vec2(0.5 + tan(d)/(2.0*uTanHalfH), 0.5 + vertical/(cos(d)*2.0*uTanHalfV));
    if (any(lessThan(uv,vec2(0.0))) || any(greaterThan(uv,vec2(1.0)))) {
      route = 1.0;
      return fallbackBackground(v,vec3(0.0));
    }
    route = 0.0;
    return texture2D(uR28Sector,uv).rgb;
  }
  return lookupDirection(v,uCount,true);
}
vec3 background(vec3 v) { vec2 uv; float route; return r28Pick(v,uv,route); }`;

  const replace = (s, from, to) => {
    if (s.split(from).length !== 2) throw Error('R28 shader anchor changed: ' + from);
    return s.replace(from, to);
  };
  const pack = values => {
    const bytes = new Uint8Array(values.buffer, values.byteOffset, values.byteLength);
    let s = '';
    for (let i = 0; i < bytes.length; i += 8192) s += String.fromCharCode(...bytes.subarray(i, i+8192));
    return btoa(s);
  };
  const half = bits => {
    const exp = (bits >> 10) & 31, f = bits & 1023, sign = bits & 32768 ? -1 : 1;
    return exp === 31 ? NaN : sign * (exp ? (1 + f/1024)*2**(exp-15) : f*2**-24);
  };
  const compare = (a, b, kind) => {
    let peak = 0, failures = 0;
    if (a.length !== b.length) throw Error('Capture sizes differ');
    for (let i = 0; i < a.length; i++) {
      if (i % 4 === 3) continue;
      const x = kind === 'native' ? a[i] : half(a[i]) * (kind === 'post' ? 255 : 1);
      const y = kind === 'native' ? b[i] : half(b[i]) * (kind === 'post' ? 255 : 1);
      const diff = Math.abs(x-y);
      const limit = kind === 'raw' ? Math.max(.002,.01*Math.max(Math.abs(x),Math.abs(y))) : 1;
      if (!Number.isFinite(diff) || diff > limit) failures++;
      if (Number.isFinite(diff)) peak = Math.max(peak,diff);
    }
    return {peak, failures};
  };
  const png = (rgba,w,h) => {
    const canvas = document.createElement('canvas'); canvas.width=w; canvas.height=h;
    const ctx = canvas.getContext('2d'), data = ctx.createImageData(w,h);
    for(let y=0;y<h;y++) {
      const i=(h-1-y)*w*4;
      data.data.set(rgba.subarray(i,i+w*4),y*w*4);
    }
    ctx.putImageData(data,0,0);
    return canvas.toDataURL('image/png').split(',')[1];
  };
  const traceShader = (shader, candidate) => {
    shader = replace(shader, 'uniform float uBHEnabled;', `uniform float uBHEnabled;
uniform int uR28Trace;
vec3 r28Incoming=vec3(0.0), r28Deflected=vec3(0.0), r28RGB=vec3(0.0), r28Emission=vec3(0.0);
vec2 r28UV=vec2(-1.0); float r28Route=-2.0, r28ID=-1.0, r28Trans=1.0, r28Lookup=0.0;
vec4 r28Result=vec4(0.0);`);
    shader = replace(shader,'  if (abs(delta) > 0.6108652382)',`  r28UV=uv; r28ID=uCenters[chosen]; r28Route=0.0;
  if (abs(delta) > 0.6108652382)`);
    for (const [i, color] of [[1,'1.0, 0.0, 0.0'],[2,'0.0, 1.0, 0.0'],[3,'0.0, 0.0, 1.0']]) {
      shader = replace(shader,`return fallbackBackground(v, vec3(${color}));`,
        `{ r28Route=${i}.0; return fallbackBackground(v, vec3(${color})); }`);
    }
    const capture = 'r28Deflected=v; r28Lookup=1.0;';
    shader = candidate ? replace(shader,'vec3 background(vec3 v) { vec2 uv; float route; return r28Pick(v,uv,route); }',
      `vec3 background(vec3 v) { ${capture} vec2 uv; float route; r28RGB=r28Pick(v,uv,route);
       if (route>=0.0) { r28UV=uv; r28Route=route; r28ID=uR28Center; } return r28RGB; }`) :
      replace(shader,background,`vec3 background(vec3 v) { ${capture} r28RGB=lookupDirection(v,uCount,true); return r28RGB; }`);
    shader = replace(shader,'vec3 d = rayDir(vUv);','vec3 d = rayDir(vUv); r28Incoming=d;');
    shader = replace(shader,'gl_FragColor = vec4(col + trans * bg, 1.0);',
      'r28Emission=col; r28Trans=trans; gl_FragColor = vec4(col + trans * bg, 1.0);');
    shader = replace(shader,'void main() {','void r28Main() {').replaceAll('gl_FragColor','r28Result');
    return shader + `
void main() {
  r28Main();
  gl_FragColor=r28Result;
  if(uR28Trace==1) gl_FragColor=vec4(r28Incoming,1.0);
  if(uR28Trace==2) gl_FragColor=vec4(r28Deflected,r28Lookup);
  if(uR28Trace==3) gl_FragColor=vec4(r28RGB,r28Lookup);
  if(uR28Trace==4) gl_FragColor=vec4(r28UV,r28ID,r28Route);
  if(uR28Trace==5) gl_FragColor=vec4(r28Emission,r28Trans);
}`;
  };

  let extra = null;
  let previous = -1;
  window.addEventListener('pagehide', () => extra?.dispose(), {once:true});
  window.__r28Step = tick => {
    const yaw = poses[tick], e = Q.cylindrical, r = Q.renderer, gl = r.getContext();
    const result = {tick,yaw,display:Z,controlled:false,checks:{},images:{},captures:{},traces:{}};
    const original = e.lensMaterial, mesh = e.screenScene.children[0];
    const savedMaterial = mesh.material, savedTarget = r.getRenderTarget(), savedTone = r.toneMapping;
    const savedClear = r.autoClear, pass = e.lensPass.render, render = r.render;
    const disposable = [];
    const complete = () => {
      gl.finish();
      const error = gl.getError();
      if(error || gl.isContextLost()) throw Error('R28 WebGL failure: '+error);
    };
    const captureTarget = (target,x,y,w,h,face) => {
      const data = new Uint16Array(w*h*4);
      complete(); r.readRenderTargetPixels(target,x,y,w,h,data,face); complete();
      return data;
    };
    try {
      const view = e.view, ids = localIds[Z];
      const geometry = [view.viewportOffsetX,view.viewportOffsetY,view.viewportWidth,view.viewportHeight];
      if(yaw === undefined || tick !== previous+1 || X.fixtureId !== 'hole-26-left' ||
        X.post !== 'final' || X.bloomMipMode !== 'native' || X.guardPhysicalPixels !== 512 ||
        view.totalPanoramaWidth !== 8320 || view.totalPanoramaHeight !== 2160 || e.shift !== 1216 ||
        Math.abs(e.focal - 1080/Math.tan(25*Math.PI/180)) > 1e-6 ||
        JSON.stringify(geometry) !== JSON.stringify(layout[Z]) || gl.drawingBufferWidth !== geometry[2] ||
        gl.drawingBufferHeight !== geometry[3] || e.centers.length !== ids.length ||
        ids.some((id,i) => Math.abs(e.centers[i]-centers[id])>1e-10) ||
        e.targets.some(t => t.width!==3244 || t.height!==2675 || t.samples!==2 || !t.depthBuffer) ||
        gl.getParameter(gl.MAX_TEXTURE_IMAGE_UNITS)<10 || gl.getParameter(gl.MAX_RENDERBUFFER_SIZE)<4352) {
        throw Error('Recorded fixture geometry, registry or capability check failed');
      }
      previous=tick;
      Q.camera.quaternion.setFromAxisAngle(new (Q.camera.position.constructor)(0,1,0),yaw*Math.PI/180);
      Q.camera.updateMatrixWorld();
      Q.blackHole.target(nh,rh,Q.camera.quaternion,Q.camera,Q.localVerticalFovRad,Q.height,0);
      if(!Q.blackHole.enabled) throw Error('Frozen lens is disabled');
      const rect=e.postRect();
      const boxes=joinBoxes.filter((b,i) => i===0 ? Z!=='right' : Z!=='left');
      if(Z==='left') boxes.push({name:'interior',x:3040,y:900,width:800,height:280});
      const readBoxes = target => Object.fromEntries(boxes.map(b => [b.name,
        captureTarget(target,b.x-rect.x,rect.y+rect.height-b.y-b.height,b.width,b.height)]));
      let raw;
      e.lensPass.render = function (...args) { pass.apply(this,args); raw=readBoxes(args[2]); };
      const take = label => {
        if(!raw) throw Error('Missing actual pre-bloom tap');
        const post=readBoxes(e.composer.readBuffer);
        r.setRenderTarget(null);
        if(gl.getParameter(gl.FRAMEBUFFER_BINDING)!==null) throw Error('Native framebuffer not bound');
        const [,,w,h]=geometry, native=new Uint8Array(w*h*4);
        complete(); gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,native); complete();
        result.images[label]=png(native,w,h);
        result.captures[label]={raw:Object.fromEntries(Object.entries(raw).map(([k,v])=>[k,pack(v)])),
          post:Object.fromEntries(Object.entries(post).map(([k,v])=>[k,pack(v)]))};
        return {raw,post,native};
      };
      const repeat = (label,a,b) => {
        const results = {native:compare(a.native,b.native,'native')};
        for(const {name} of boxes) for(const stage of ['raw','post']) results[name+'-'+stage]=compare(a[stage][name],b[stage][name],stage);
        result.checks[label]=results;
        if(Object.values(results).some(c=>c.failures)) throw Error(label+' failed repeatability');
      };
      const state = () => JSON.stringify({position:Q.camera.position.toArray(),quaternion:Q.camera.quaternion.toArray(),
        scene:e.scene.children.map(o=>[o.uuid,o.visible,o.matrixWorld.elements]), clock:original.uniforms.uTime.value,
        registry:e.centers, sources:original.uniforms.uSources.value.map(t=>[t.uuid,t.version]),
        cube:[e.cube.texture.uuid,e.cube.texture.version], exposure:r.toneMappingExposure});
      const draw = material => {
        raw=null; mesh.material=material;
        r.setScissorTest(false); e.composer.render();
        e.cropMaterial.uniforms.tDiffuse.value=e.composer.readBuffer.texture;
        r.setRenderTarget(null); r.render(e.cropScene,e.screenCamera); complete();
      };
      Q.render(); complete();
      result.state=JSON.parse(state()); result.boxes=boxes;
      result.stateKey=JSON.stringify({...Jm, yawDegrees:yaw, cameraQuaternion:Q.camera.quaternion.toArray()});
      const debug=gl.getExtension('WEBGL_debug_renderer_info');
      result.renderer={device:gl.getParameter(debug?.UNMASKED_RENDERER_WEBGL ?? gl.RENDERER),geometry,targets:e.targets.length,samples:2};
      const control=take('control'), frozen=state();
      // The ordinary renderer populated all local targets and cube once. Only the one
      // dedicated S3 render below may issue a further scene draw at this pose.
      let permitExtra=false, extraRenders=0;
      r.render=function(scene,camera){
        if(scene===e.scene){ if(!permitExtra) throw Error('Unexpected source refresh'); extraRenders++; }
        return render.call(this,scene,camera);
      };
      draw(original); repeat('controlRepeat',control,take('controlRepeat'));
      let s3=e.targets[ids.indexOf(3)];
      if(Z==='left') {
        extra ??= e.targets[0].clone();
        if(extra.samples!==2 || extra.width!==3244 || extra.height!==2675) throw Error('S3 target differs from the 2x source contract');
        const cam=e.sectorCamera.clone();
        cam.position.copy(Q.camera.position);
        cam.quaternion.copy(Q.camera.quaternion).multiply(e.sectorYaw.setFromAxisAngle(cam.up.set(0,1,0),-centers[3]));
        cam.updateMatrixWorld();
        try {
          permitExtra=true; r.toneMapping=0; r.autoClear=true;
          r.setRenderTarget(extra);
          if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE) throw Error('S3 framebuffer incomplete');
          r.clear(); r.render(e.scene,cam); complete();
          result.extraDrawCalls=r.info.render.calls;
        } finally { permitExtra=false; r.toneMapping=savedTone; r.autoClear=savedClear; r.setRenderTarget(null); }
        s3=extra;
      }
      result.resources={legacy:e.targets.length,additional:Z==='left'?1:0,extraRenders,
        size:[s3.width,s3.height],samples:s3.samples,depth:s3.depthBuffer,sourceId:'S3',center:centers[3]};
      const clone = material => {
        const c=material.clone(); disposable.push(c);
        c.uniforms={...material.uniforms,uDisplayRect:{value:material.uniforms.uDisplayRect.value.clone()}};
        return c;
      };
      const candidate=clone(original);
      candidate.uniforms.uR28Sector={value:s3.texture};
      candidate.uniforms.uR28Center={value:centers[3]};
      candidate.fragmentShader=replace(original.fragmentShader,background,rule);
      const fingerprint = () => {
        const patches=e.targets.map(t=>pack(captureTarget(t,Math.floor(t.width/2),Math.floor(t.height/2),4,4)));
        for(let face=0;face<6;face++) patches.push(pack(captureTarget(e.cube,254,254,4,4,face)));
        patches.push(pack(captureTarget(s3,1848,965,4,4)));
        return JSON.stringify(patches);
      };
      const patches=fingerprint(); result.sourcePatchesBefore=JSON.parse(patches);
      draw(candidate); const selected=take('candidate');
      draw(candidate); repeat('candidateRepeat',selected,take('candidateRepeat'));
      result.sourcePatchesAfter=JSON.parse(fingerprint());
      if(state()!==frozen || JSON.stringify(result.sourcePatchesAfter)!==patches) throw Error('Frozen source state changed');

      const [gx,gy]=galaxy[yaw] || [0,0];
      const probe=yaw===6.815 ? {x:3838,y:970,width:4,height:100} : {x:gx,y:gy,width:1,height:1};
      result.probe=probe;
      if(yaw===6.815 || Z!=='right') {
        const scratch=e.targets[0].clone(); disposable.push(scratch);
        scratch.samples=0; scratch.depthBuffer=false; scratch.setSize(probe.width,probe.height);
        const sample = material => {
          material.uniforms.uDisplayRect.value.set(probe.x,probe.y,probe.width,probe.height);
          mesh.material=material; r.setRenderTarget(scratch); r.render(e.screenScene,e.screenCamera);
          return captureTarget(scratch,0,0,probe.width,probe.height);
        };
        for(const [label,material] of [['control',original],['candidate',candidate]]) {
          const plain=clone(material), tracer=clone(material);
          tracer.fragmentShader=traceShader(material.fragmentShader,label==='candidate');
          tracer.uniforms.uR28Trace={value:0};
          const ordinary=sample(plain), trace=sample(tracer);
          const parity=compare(ordinary,trace,'raw');
          result.traces[label]={ordinary:pack(ordinary),raw:pack(trace),parity};
          if(parity.failures) throw Error(label+' diagnostic ON parity failed');
          for(const [i,field] of ['incoming','deflected','source','selection','emissionTransmission'].entries()){
            tracer.uniforms.uR28Trace.value=i+1; result.traces[label][field]=pack(sample(tracer));
          }
        }
      }
      complete(); result.controlled=true;
    } catch(error) { result.error=String(error.stack || error); }
    finally {
      e.lensPass.render=pass; r.render=render; mesh.material=savedMaterial;
      r.toneMapping=savedTone; r.autoClear=savedClear; r.setRenderTarget(savedTarget);
      disposable.forEach(o=>o.dispose());
    }
    return result;
  };
})();
