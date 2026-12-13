// The Blender export stores one mesh per pivot, plus two baked contact maps.
// Script transport keeps offline previews working when index.html is opened directly.
(() => {
  const stage = document.querySelector('.world');
  if (!stage) return;
  const view = stage.querySelector('.scene');
  const still = view.querySelector('img');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const names = ['school', 'mobile', 'leiden', 'lab', 'build'];
  const homeAngle = Math.atan2(4.16, 13);
  const homePitch = Math.atan2(5.21, Math.hypot(4.16, 13));
  const engine = stage.querySelector('[data-render]');
  const home = stage.querySelector('[data-reset]');
  const enlarge = stage.querySelector('[data-expand]');
  let current = 'lab', busy = false, visible = false, ready = false, disposed = false;
  let yaw = homeAngle, pitch = homePitch, angle = yaw, tilt = pitch;
  let gazeX = 0, gazeY = 0, focusX = 0, focusY = 0;
  let renderer, scene, orbit, camera, frame, last = 0, quiet, drag;
  let eyesAt, switchAt = -5000, mode = null, useStatic = false;
  const parts = {};
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  const script = (url) => new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.onload = resolve;
    s.onerror = reject;
    s.src = 'assets/studio/' + url;
    document.head.append(s);
  });
  function decodeModel(data) {
    if (Uint8Array.fromBase64) return Uint8Array.fromBase64(data);
    const binary = atob(data);
    const bytes = new Uint8Array(binary.length);
    for(let i=0; i<binary.length; i++) bytes[i]=binary.charCodeAt(i);
    return bytes;
  }

  // Normalized, quantized positions stay in GPU buffers. The common material
  // shades all paint colors in a single draw per group.
  const vertexShader = `
    attribute vec4 paint;
    attribute float surface;
    varying vec3 N;
    varying vec3 P;
    varying vec4 pigment;
    varying float casting;
    void main() {
      vec3 local = position / 4096.0;
      P = local;
      N = normalMatrix * normal;
      pigment = paint;
      casting = surface;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(local, 1.);
    }`;
  const fragmentShader = `
    varying vec3 N;
    varying vec3 P;
    varying vec4 pigment;
    varying float casting;
    uniform sampler2D ground;
    uniform sampler2D desktop;
    void main() {
      vec3 n = normalize(N);
      vec3 albedo = pow(pigment.rgb, vec3(2.2));
      vec3 key = normalize(vec3(-0.6, 0.9, 0.65));
      vec3 back = normalize(vec3(0.75, 0.64, -0.32));
      float fill = max(0., dot(n, normalize(vec3(.94,.26,.42))));
      float d = max(0., dot(n, key));
      float rim = max(0., dot(n, back));
      float ao = pigment.a;
      if (casting > .5) {
        vec2 uv = vec2(P.x, -P.z) / 6.4 + .5;
        ao = P.y > 1. ? texture2D(desktop, uv).x : texture2D(ground, uv).x;
      }
      vec3 daylight = vec3(.50,.52,.58) + n.y * .123 + vec3(.62,.57,.49)*d + vec3(.25,.293,.35)*fill + vec3(.6,.61,.62)*rim;
      float shine = pow(max(0., dot(normalize(key + vec3(0.,0.,1.)), n)), 18.);
      float edge = pow(1.-abs(n.z),3.);
      vec3 light = albedo * daylight + (.06*shine+.025*edge+.075*rim*rim+.009);
      light *= mix(vec3(1.),vec3(.24,.27,.33),min(1.,(casting>.5 ? 1.04 : .79)*ao));
      light = light / (1.+max(light-.72,vec3(0.))*.69);
      gl_FragColor = vec4(pow(light,vec3(1./2.2)),1.);
    }`;

  async function init() {
    if (ready || busy || disposed) return;
    busy = true;
    stage.setAttribute('aria-busy', 'true');
    const canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    try {
      if (!window.DecompressionStream) throw new Error('No local decoder');
      const gl = canvas.getContext('webgl2', {alpha:true, antialias:true, powerPreference:'low-power'});
      if (!gl) throw new Error('WebGL2 disabled');
      await Promise.all([script('three.js'),script('geometry.js')]);
      const T = window.LeoThree;
      const [sections, size, b64] = window.leoModel;
      window.leoModel = null;
      const stream = new Blob([decodeModel(b64)]).stream();
      const raw = await new Response(stream.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
      renderer = new T.WebGLRenderer({canvas, context:gl, alpha:true, antialias:true});
      renderer.setClearColor(0, 0);
      camera = new T.OrthographicCamera(-4,4,3,-3,.1,60);
      orbit = new T.Group();
      scene = new T.Scene();
      scene.add(orbit);
      const textures = {};
      let offset = 0;
      const take = (type, count) => {
        const array = new type(raw,offset,count);
        offset += array.byteLength;
        return array;
      };
      const material = new T.ShaderMaterial({vertexShader,fragmentShader,uniforms:textures,side:T.DoubleSide});
      for (const [name, n, count, anchor] of sections) {
        const geo = new T.BufferGeometry();
        geo.setAttribute('position', new T.BufferAttribute(take(Int16Array,3*n),3));
        const normalData = take(Int8Array,4*n);
        const normals = new Int8Array(n*3);
        const surfaces = new Uint8Array(n);
        for(let i=0; i<n; i++) {
          normals[i*3] = normalData[i*4];
          normals[i*3+1] = normalData[i*4+1];
          normals[i*3+2] = normalData[i*4+2];
          surfaces[i] = normalData[i*4+3];
        }
        geo.setAttribute('normal', new T.BufferAttribute(normals,3,true));
        geo.setAttribute('surface', new T.BufferAttribute(surfaces,1));
        geo.setAttribute('paint', new T.BufferAttribute(take(Uint8Array,n*4),4,true));
        geo.setIndex(new T.BufferAttribute(take(Uint16Array,count),1));
        const mesh = new T.Mesh(geo,material);
        mesh.frustumCulled = false;
        const pivot = new T.Group();
        pivot.position.set(...anchor);
        mesh.position.copy(pivot.position).multiplyScalar(-1);
        pivot.add(mesh);
        parts[name] = pivot;
        orbit.add(pivot);
        if (names.includes(name)) pivot.visible = name === current;
      }
      parts.lulu.attach(parts.eyes);
      eyesAt = parts.eyes.position.clone();
      for(const key of ['ground','desktop']) {
        const map = new T.DataTexture(take(Uint8Array,size*size),size,size,T.RedFormat);
        map.magFilter = map.minFilter = T.LinearFilter;
        map.needsUpdate = true;
        textures[key] = {value:map};
      }
      renderer.debug.onShaderError = () => {throw new Error('Unsupported shader');};
      canvas.addEventListener('webglcontextlost', fallback);
      view.append(canvas);
      ready = true;
      resize();
      cancelAnimationFrame(frame);
      render(performance.now());
      engine.hidden = true;
      home.hidden = false;
      stage.classList.add('live');
    } catch {
      fallback();
    } finally {
      busy = false;
      stage.removeAttribute('aria-busy');
    }
  }
  function fallback() {
    disposed = true;
    ready = false;
    cancelAnimationFrame(frame);
    clearTimeout(quiet);
    renderer?.dispose();
    stage.classList.remove('live');
    engine.hidden = home.hidden = true;
    view.setAttribute('tabindex','-1');
    view.removeAttribute('role');
    view.removeAttribute('aria-keyshortcuts');
  }
  function resize() {
    if (!ready) return;
    const w = view.clientWidth, h = view.clientHeight;
    if (!(w && h)) return;
    renderer.setPixelRatio(Math.min(Math.max(devicePixelRatio,1.5), 2, 1460/w));
    renderer.setSize(w,h,false);
    const scale = Math.max(8.36,6.61*w/h) / 2;
    camera.left = -scale;
    camera.right = scale;
    camera.top = scale*h/w;
    camera.bottom = -camera.top;
    camera.updateProjectionMatrix();
    wake();
  }
  function wake() {
    clearTimeout(quiet);
    if (!ready || frame || document.hidden || !visible) return;
    frame = requestAnimationFrame(render);
  }
  function render(now) {
    frame = 0;
    if (!ready || !visible || document.hidden) return;
    const step = reduce.matches ? 1 : 1-Math.exp(-Math.min(40,Math.max(1,now-last))*(drag ? .036 : .013));
    last = now;
    angle += (yaw-angle)*step;
    tilt += (pitch-tilt)*step;
    focusX += (gazeX-focusX)*step;
    focusY += (gazeY-focusY)*step;
    const elapsed = reduce.matches ? 1 : clamp((now-switchAt)/620,0,1);
    const motion = Math.sin(elapsed*Math.PI);
    // Allow for the plinth's farthest corner as the camera tilts downward.
    const bearing = angle - motion*.19;
    const depth = 3.14*Math.abs(Math.sin(bearing))+2.23*Math.abs(Math.cos(bearing));
    const halfHeight = 2.03*Math.cos(tilt) + depth*Math.sin(tilt) + .13;
    camera.zoom = Math.min(1,camera.top / halfHeight);
    camera.updateProjectionMatrix();
    camera.position.set(Math.sin(angle)*14*Math.cos(tilt),1.57+14*Math.sin(tilt),14*Math.cos(tilt)*Math.cos(angle));
    camera.lookAt(0,1.57,0);
    orbit.rotation.y = motion*.19;
    const pivot = parts[current];
    pivot.scale.setScalar(1-.5*(1-elapsed)**3);
    pivot.position.y = motion*.17 + 1.55*(1-pivot.scale.y);
    parts.head.rotation.y = focusX*.094;
    parts.head.rotation.x = focusY*.065;
    parts.lulu.rotation.y = focusX*.40;
    parts.lulu.rotation.x = focusY*.273;
    parts.lulu.rotation.z = -.098*focusX;
    parts.eyes.position.x = eyesAt.x+focusX*.033;
    parts.eyes.position.y = eyesAt.y-focusY*.019;
    const flick = reduce.matches ? 0 : Math.max(0, Math.sin(now/840))**8;
    parts.tail.rotation.y = -.145*flick;
    parts.tail.rotation.x = -.087*flick;
    renderer.render(scene,camera);
    if (elapsed<1 || Math.abs(angle-yaw)+Math.abs(tilt-pitch)+Math.abs(focusX-gazeX)+Math.abs(focusY-gazeY)>.001) {
      wake();
    } else if (!reduce.matches) {
      quiet=setTimeout(wake, flick>.0003 ? 55 : 390);
    }
  }
  function point(event) {
    if (reduce.matches || !ready || !visible || event.pointerType==='touch' || drag) return;
    const r = view.getBoundingClientRect();
    const dx = (event.clientX-r.left)/r.width-.625;
    const dy = (event.clientY-r.top)/r.height-.61;
    const length = Math.sqrt(dx*dx+dy*dy+.065);
    gazeX=dx/length;
    gazeY=dy/length;
    wake();
  }
  function reset() {
    yaw = homeAngle + Math.round((angle-homeAngle)/(Math.PI*2))*Math.PI*2;
    pitch = homePitch;
    gazeX = gazeY = 0;
    wake();
  }
  function move(dx,dy) {
    yaw += dx;
    pitch = clamp(pitch + dy, .085, .80);
    wake();
  }
  view.addEventListener('pointerdown', e => {
    if (!ready || e.button!==0 || drag) return;
    view.setPointerCapture(e.pointerId);
    drag={id:e.pointerId,x:e.clientX,y:e.clientY};
    view.classList.add('dragging');
    gazeX = gazeY = 0;
  });
  view.addEventListener('pointermove',e=>{
    if (drag?.id!==e.pointerId) return;
    move((drag.x-e.clientX)*5/view.clientWidth,(e.clientY-drag.y)*1.5/view.clientHeight);
    drag.x = e.clientX;
    drag.y = e.clientY;
  });
  view.addEventListener('lostpointercapture',()=>{
    drag=null;
    view.classList.remove('dragging');
    wake();
  });
  view.addEventListener('keydown',e=>{
    const a={ArrowUp:[0,.09],ArrowDown:[0,-.09],ArrowLeft:[.35,0],ArrowRight:[-.35,0]};
    if (a[e.key]) { e.preventDefault();move(...a[e.key]); }
    if (e.key==='Home') {e.preventDefault();reset();}
  });
  const region = stage.closest('.intro');
  region.addEventListener('pointermove',point,{passive:true});
  region.addEventListener('pointerleave',()=>{gazeX=gazeY=0;wake();});
  stage.addEventListener('studio:select',e=>{
    const next = names[e.detail];
    if(!next || next===current)return;
    still.src='assets/studio/'+next+'.webp';
    if (ready) {
      parts[current].visible=false;
      parts[next].visible=true;
    }
    current=next;
    switchAt=performance.now();
    reset();
  });
  home.addEventListener('click',reset);
  engine.addEventListener('click',init);
  function expand(to) {
    if (to===mode) return;
    mode=to;
    region.classList.toggle('immersive',to);
    document.documentElement.classList.toggle('in-world',to);
    enlarge.setAttribute('aria-pressed',String(to));
    for(const child of document.querySelectorAll('.mast, main > :not(.intro), body > footer,.intro-copy'))child.inert=to;
    if(to) {
      document.addEventListener('keydown',escape);
      if (!ready && !reduce.matches && !useStatic) init();
      enlarge.focus({preventScroll:true});
    } else {
      document.removeEventListener('keydown',escape);
      enlarge.focus({preventScroll:true});
    }
    resize();
  }
  function escape(e){if(e.key==='Escape')expand(false);}
  stage.querySelector('.world-story').addEventListener('click',event=>{
    const target=event.target.closest('a[href^="#"]');
    if(!target || !mode || event.ctrlKey || event.metaKey || event.shiftKey) return;
    expand(false);
  });
  enlarge.addEventListener('click',()=>expand(!mode));
  new ResizeObserver(resize).observe(view);
  useStatic=navigator.connection?.saveData || ['2g','slow-2g'].includes(navigator.connection?.effectiveType);
  let idle=false;
  function resume() {
    if(visible && !document.hidden && idle && !useStatic && !reduce.matches && !ready && !busy) {
      const rect = view.getBoundingClientRect();
      if(rect.top<innerHeight && rect.bottom>0) init();
    }
    wake();
  }
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;resume();}).observe(view);
  document.addEventListener('visibilitychange',resume);
  reduce.addEventListener('change',()=>{reset();resume();});
  window.addEventListener('load',()=> {
    const load=()=>{idle=true;resume();};
    if ('requestIdleCallback' in window) requestIdleCallback(load,{timeout:1200});
    else setTimeout(load,150);
  },{once:true});
})();
