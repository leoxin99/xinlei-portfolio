/* Shared product viewer. Keeps controls and models separate from the render loop. */
window.makeHardware=function(T,host,build,options){
  'use strict';
  const $=s=>host.querySelector(s), $$=s=>Array.from(host.querySelectorAll(s));
  const surface=$('.device-view');
  const canvas=document.createElement('canvas');
  const ctx=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'});
  if(!ctx)throw Error('No WebGL');
  const renderer=new T.WebGLRenderer({canvas,context:ctx,alpha:true,antialias:true});
  renderer.setClearColor(0,0);
  const scene=new T.Scene(),obj=new T.Group(),camera=new T.OrthographicCamera(-5,5,5,-5,.1,100);
  scene.add(obj);camera.position.set(0,0,30);
  const generator=new T.PMREMGenerator(renderer);
  const room=new T.RoomEnvironment();
  const env=generator.fromScene(room,.025,.1,60,{size:128});
  room.dispose();generator.dispose();
  scene.environment=env.texture;
  scene.environmentIntensity=1.02;
  const key=new T.DirectionalLight(0xfff6e8,1.66);key.position.set(5.4,8.8,6);
  const rim=new T.DirectionalLight(0xbbeaff,2.5);rim.position.set(-6,4,-4);
  scene.add(key,rim,new T.HemisphereLight(0xf2faff,0xffebcb,.67));
  const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
  const reduced=matchMedia('(prefers-reduced-motion:reduce)');
  const tr=(zh,en)=>document.documentElement.lang==='en'?en:zh;
  const materials=new Map();
  function mat(color,metalness=.28,roughness=.34){
    const id=[color,metalness,roughness].join('/');
    if(!materials.has(id))materials.set(id,new T.MeshStandardMaterial({color,roughness,metalness}));
    return materials.get(id);
  }
  function flat(color){return new T.MeshBasicMaterial({color})}
  function texture(w,h,paint){
    const c=document.createElement('canvas');c.width=w;c.height=h;
    const g=c.getContext('2d');paint(g,w,h);
    const map=new T.CanvasTexture(c);
    map.colorSpace=T.SRGBColorSpace;map.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
    return new T.MeshBasicMaterial({map,transparent:true,alphaTest:.07});
  }
  const put=(p,o,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{
    p.add(o);o.position.set(x,y,z);o.rotation.set(rx,ry,rz,'YXZ');return o;
  };
  const group=(p,...coords)=>put(p,new T.Group(),...coords);
  const mesh=(p,g,m,...coords)=>put(p,new T.Mesh(g,m.isMaterial?m:mat(m)),...coords);
  const box=(p,m,x,y,z,w,h,d,r=0,rx=0,ry=0,rz=0)=>mesh(p,r?new T.RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry(w,h,d),m,x,y,z,rx,ry,rz);
  const panel=(p,m,x,y,z,w,h,ry=0,rx=0)=>mesh(p,new T.PlaneGeometry(w,h),m,x,y,z,rx,ry);
  const drum=(p,m,x,y,z,r,d,seg=48,rx=Math.PI/2,ry=0,rz=0)=>mesh(p,new T.CylinderGeometry(r,r,d,seg),m,x,y,z,rx,ry,rz);
  const ring=(p,m,x,y,z,r,tube,seg=64,rx=0,ry=0,rz=0)=>mesh(p,new T.TorusGeometry(r,tube,8,seg),m,x,y,z,rx,ry,rz);
  const tube=(p,m,points,r)=>mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(point=>new T.Vector3(...point))),Math.max(20,points.length),r,8,false),m);
  function round(p,m,x,y,z,w,h,d,r,bevel=.012) {
    // A phone back has a big corner radius but a small edge bevel.
    const a=w*.5,b=h*.5,s=new T.Shape(),q=Math.min(r,a,b);
    s.moveTo(-a+q,-b);s.lineTo(a-q,-b);s.absarc(a-q,-b+q,q,-Math.PI/2,0);
    s.lineTo(a,b-q);s.absarc(a-q,b-q,q,0,Math.PI/2);s.lineTo(-a+q,b);s.absarc(-a+q,b-q,q,Math.PI/2,Math.PI);
    s.lineTo(-a,-b+q);s.absarc(-a+q,-b+q,q,Math.PI,Math.PI*1.5);
    const g=new T.ExtrudeGeometry(s,{depth:d,curveSegments:9,bevelEnabled:!!bevel,bevelThickness:bevel,bevelSize:bevel,bevelSegments:3});
    g.translate(0,0,-d/2);return mesh(p,g,m,x,y,z);
  }
  function text(p,str,color,x,y,z,w,h,ry=0){
    const m=texture(Math.max(96,Math.round(80*w/h)),80,(c,W,H)=>{
      c.fillStyle=color;c.font='bold 68px Arial, sans-serif';c.textAlign='center';c.textBaseline='middle';
      c.fillText(str,W/2,H/2,W);
    });
    return panel(p,m,x,y,z,w,h,ry);
  }
  // Batch only opaque siblings in the same movable component.
  function fuse(p){
    const byMaterial=new Map();
    for(const child of p.children){
      if(!child.isMesh||child.material.transparent)continue;
      if(!byMaterial.has(child.material))byMaterial.set(child.material,[]);
      byMaterial.get(child.material).push(child);
    }
    for(const [m,list] of byMaterial){
      if(list.length<2)continue;
      const merged=T.mergeGeometries(list.map(o=>{
        o.updateMatrix();
        const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry;
        return g.applyMatrix4(o.matrix);
      }));
      if(merged){
        p.remove(...list);
        mesh(p,merged,m);
      }
    }
  }
  let frame=0,visible=false,spin=false,last=0,w=0,h=0;
  let turn=0,pitch=0,roll=0,zoom=1,tx=0,ty=0;
  const aim={yaw:0,pitch:0,roll:0,zoom:1};
  const pointer=new T.Vector2(),ray=new T.Raycaster(),fingers=new Map();
  const step=(a,b,k)=>Math.abs(a-b)<.00015?b:a+(b-a)*k;
  const section=host.closest('dialog');
  function canDraw(){return visible&&!document.hidden&&(section?section.open:!document.querySelector('dialog[open]'));}
  function update(){
    if(!frame&&canDraw())frame=requestAnimationFrame(draw);
  }
  function aimAt(angles,now=false){
    Object.assign(aim,angles);
    if(now){
      turn=aim.yaw;pitch=aim.pitch;roll=aim.roll;zoom=aim.zoom;
    }
    update();
  }
  function auto(on){
    spin=on;
    $('[data-rotate]')?.setAttribute('aria-pressed',String(on));
    update();
  }
  function magnify(n){aim.zoom=clamp(n,.62,2.6);update();}
  const kit={T,host,$,$$,surface,tr,clamp,step,obj,mat,flat,texture,group,mesh,box,round,panel,drum,ring,tube,text,fuse,aim,aimAt,auto,update,reduced,options};
  const app=build(kit);
  function draw(now){
    frame=0;
    if(!canDraw()||!w||!h)return;
    const dt=last?clamp(now-last,1,80):16;last=now;
    const k=reduced.matches?1:1-Math.exp(-dt*(fingers.size?.052:.013));
    if(spin)aim.yaw+=dt*.00056;
    turn=step(turn,aim.yaw,k);pitch=step(pitch,aim.pitch,k);roll=step(roll,aim.roll,k);zoom=step(zoom,aim.zoom,k);
    obj.rotation.set(pitch,turn,roll,'YXZ');
    const layout=app.layout({dt,k,width:w,height:h,yaw:turn,pitch});
    const scale=Math.min(w/layout.w,h/layout.h)*zoom;
    tx=layout.x||0;ty=layout.y||0;
    obj.position.set(tx,ty,0);
    camera.top=h/(2*scale);camera.bottom=-camera.top;
    camera.right=w/(2*scale);camera.left=-camera.right;
    camera.updateProjectionMatrix();renderer.render(scene,camera);
    if(!surface.classList.contains('attached'))surface.classList.add('attached');
    if(spin||layout.animating||turn!==aim.yaw||pitch!==aim.pitch||roll!==aim.roll||zoom!==aim.zoom)update();
  }
  function resize(){
    const width=surface.clientWidth,height=surface.clientHeight;
    if(!width||!height||width===w&&height===h)return;
    w=width;h=height;
    renderer.setPixelRatio(Math.min(Math.max(devicePixelRatio,1.45),2.25,Math.sqrt(1910000/(w*h))));
    renderer.setSize(w,h,false);
    update();
  }
  function pick(e){
    const r=canvas.getBoundingClientRect();
    pointer.set((e.clientX-r.left)*2/r.width-1,1-(e.clientY-r.top)*2/r.height);
    ray.setFromCamera(pointer,camera);
    for(const {object} of ray.intersectObject(obj,true)){
      let id=null,part=null,hidden=false;
      for(let p=object;p;p=p.parent){
        if(!p.visible)hidden=true;
        if(p.userData.piece!=null)part=p.userData.piece;
        if(p.userData.unit!=null)id=p.userData.unit;
      }
      if(!hidden&&id!==null){app.pick(id,part);return;}
    }
  }
  function reset(){auto(false);app.reset();update();}
  function gap(){const [a,b]=fingers.values();return Math.max(1,Math.hypot(a.x-b.x,a.y-b.y));}
  let dragged=false;
  canvas.onpointerdown=e=>{
    if(e.button!==0||fingers.size>=2)return;
    auto(false);
    canvas.setPointerCapture(e.pointerId);
    fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});dragged=fingers.size>1;
  };
  canvas.onpointermove=e=>{
    const p=fingers.get(e.pointerId);
    if(!p)return;
    const dx=e.clientX-p.x,dy=e.clientY-p.y;
    if(!dragged&&Math.hypot(dx,dy)<4)return;
    dragged=true;
    const initial=fingers.size===2?gap():0;
    Object.assign(p,{x:e.clientX,y:e.clientY});
    if(initial){magnify(aim.zoom*gap()/initial);return;}
    aimAt({yaw:aim.yaw+dx*5.6/w,pitch:clamp(aim.pitch+dy*3.8/h,-1.43,1.43)});
  };
  const release=e=>{
    if(!fingers.delete(e.pointerId))return;
    if(!dragged&&e.type==='pointerup')pick(e);
  };
  canvas.onpointerup=canvas.onlostpointercapture=canvas.onpointercancel=release;
  if(options.type!=='duo')canvas.addEventListener('wheel',e=>{
    if(e.ctrlKey||(!section&&document.documentElement.scrollHeight>innerHeight+2))return;
    e.preventDefault();magnify(aim.zoom*Math.exp(-e.deltaY*.001));
  },{passive:false});
  surface.onkeydown=e=>{
    const orbit={ArrowRight:[.3,0],ArrowLeft:[-.3,0],ArrowUp:[0,-.2],ArrowDown:[0,.2]}[e.key];
    if(orbit){
      e.preventDefault();auto(false);
      aimAt({yaw:aim.yaw+orbit[0],pitch:clamp(aim.pitch+orbit[1],-1.42,1.42)});
    }
    if(e.key==='Home'){e.preventDefault();reset();}
    if(e.key==='+'||e.key==='-'){e.preventDefault();magnify(aim.zoom+(e.key==='+'?.22:-.22));}
  };
  if($('[data-rotate]'))$('[data-rotate]').onclick=()=>auto(!spin);
  if($('[data-home]'))$('[data-home]').onclick=reset;
  for(const b of $$('[data-zoom]'))b.onclick=()=>magnify(aim.zoom+Number(b.dataset.zoom)*.21);
  canvas.onwebglcontextlost=e=>{
    e.preventDefault();surface.classList.remove('attached');
    host.querySelector('.no-device')?.removeAttribute('hidden');
  };
  canvas.onwebglcontextrestored=()=>{host.querySelector('.no-device')?.setAttribute('hidden','');update();};
  surface.append(canvas);
  host.dataset.mounted='yes';
  new ResizeObserver(resize).observe(surface);
  // A fast jump can queue both the off-screen and visible states in one callback.
  new IntersectionObserver(entries=>{
    visible=entries.at(-1).isIntersecting;last=0;
    if(visible)update();
  }).observe(surface);
  document.addEventListener('visibilitychange',update);
  document.addEventListener('close',update,true);
  document.addEventListener('portfolio:language',()=>{app.localize?.();update();});
  resize();app.localize?.();update();
  return {...app,reset,update};
};
