(() => {
  'use strict';
  const stage=document.querySelector('.world');
  if(!stage)return;
  const $=s=>stage.querySelector(s), view=$('.scene'), still=$('.scene img');
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const lite=navigator.connection?.saveData || ['2g','slow-2g'].includes(navigator.connection?.effectiveType);
  const engine=$('[data-render]'), reset=$('[data-reset]'), expand=$('[data-expand]');
  const region=stage.closest('.intro'), range=$('.scrub'), tour=$('[data-tour]');
  const posters=['beijing','blcu','xiaomi','rapenburg','microscopy','night'];
  const lastStop=posters.length-1;
  const TAU=Math.PI*2, clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
  const curve=x=>x*x*(3-2*x);
  const smooth=(x,y,t)=>x+(y-x)*t;
  const idle=fn=>window.requestIdleCallback?requestIdleCallback(fn,{timeout:850}):setTimeout(fn,160);
  const signal=(type,detail)=>stage.dispatchEvent(new CustomEvent('journey:'+type,{detail}));
  let T, renderer, canvas, space, camera, map, light, sky, lanternLight;
  let mode=false, ready=false, busy=false, failed=false, visible=false, canAutoStart=false;
  let position=0, stop=0, link=-1, scrub=false, run=null, elapsed=0, riding=false, after=0;
  let frame=0, delay=0, last=0, drag=null, prev=0, walk=0, phase=0, direction=1;
  let yaw=.267, pitch=.374, angle=yaw, tilt=pitch, gazeX=0,gazeY=0, eyeX=0,eyeY=0;
  // Hit volumes stay in local island coordinates. The same targets have keyboard
  // shortcuts in the caption for visitors who don't drag a canvas.
  const points=[
    [['cat','paw-print','树下的猫洞','Cat passage',[3.51,.81,1.21],[1.07,.93,.78],[.677,.668]],
     ['light','lamp','点灯','Lanterns',[-4.07,2.2,1.98],[.643,1.05,.62],[.235,.464]]],
    [['corpus','book-open','语料本','Notebook',[-3.46,1.16,.37],[1.05,.89,.68],[.3075,.54]],
     ['court','volleyball','课后球场','Ball court',[4.44,1.43,.07],[1.56,1.51,1.04],[.739,.572]]],
    [['phone','smartphone','拆开手机','Explore the phone',[-3.34,2.65,-.35],[1.25,2.27,.56],[.305,.41]],
     ['camera','camera','拍张照','Postcard',[3.493,1.76,-.413],[1.16,1.05,.76],[.69,.514]]],
    [['mill','wind','风车','Windmill',[-5.17,3.51,-1.38],[1.53,1.7,1.19],[.214,.298]],
     ['history','book-open','黑板','Board',[2.82,1.27,-.2],[.94,.74,.57],[.656,.555]],
     ['easel','palette','画架','Easel',[-3.245,1.33,1.046],[.92,1.03,.51],[.298,.57]],
     ['clock','clock-3','摆钟','Clock',[-2.333,4.53,-1.64],[.73,1.16,1.23],[.4,.209]]],
    [['scope','microscope','显微镜','Microscope',[-2.35,3.25,-.44],[1.07,1.39,1.01],[.337,.362]],
     ['channels','layers','显微通道','Channels',[.903,3.697,-1.06],[1.94,1.045,.381],[.577,.313]]],
    [['watch','watch','手表助手','Watches',[-1.95,3.55,-.59],[2.63,1.37,1.07],[.353,.394],'watch.html'],
     ['travel','map','问山河','Wenshanhe',[2.59,3.49,-.75],[1.58,1.13,.91],[.66,.396],'https://wenshanhe.xinlei99.com/'],
     ['pet','dog','糖宠照护','Pet diary',[-3.788,1.33,3.827],[.95,1.14,.696],[.225,.628],'pet-diabetes.html']]
  ];
  let lamps=false;
  const actors={lantern:0,x:0,z:0,away:0,hide:0,peek:0,catStride:0,wind:0,yaw:null,stroke:0,greeting:0,gazeX:0,gazeY:0,accent:null,sport:0,shot:1};
  const actions=$('.activities'), mill=$('.mill');
  const tr=(cn,en)=>document.documentElement.lang==='en'?en:cn;
  const ticket=$('.clue-ticket'),message=$('#scene-clue');
  const clues=[
    ['cat','树下藏着猫洞','A cat tunnel!'],
    ['court','下课打什么球？','Three sports!'],
    ['camera','相机会冲印照片','A photo to keep'],
    ['clock','钟里藏着谁？','Inside the clock'],
    ['channels','试试叠加荧光','Layers of light'],
    ['watch','屏幕通往小屋','A hidden cabin']
  ];
  let scratch,clueTimer,revealedByDrag=false;
  function clue(open){
    const [key,cn,en]=clues[stop];
    ticket.setAttribute('aria-expanded',String(open));
    ticket.setAttribute('aria-label',open?tr(cn,en)+tr('，收起线索',', hide clue'):tr('揭开彩蛋线索','Reveal hidden clue'));
    ticket.title=open?tr('收起线索','Hide clue'):tr('刮开彩蛋线索','Scratch for a clue');
    message.textContent=open?tr(cn,en):'';
    if(!open){
      ticket.style.removeProperty('--left');
      ticket.style.removeProperty('--right');
    }
    clearTimeout(clueTimer);
    for(const {id,pin} of pickList)pin.classList.toggle('hinted',open&&id===key);
    if(open)clueTimer=setTimeout(()=>$('.pin.hinted')?.classList.remove('hinted'),2800);
  }
  ticket.onpointerdown=e=>{
    if(e.button!==0||!e.isPrimary)return;
    revealedByDrag=false;
    if(ticket.getAttribute('aria-expanded')==='true')return;
    const r=ticket.getBoundingClientRect();
    const x=(e.clientX-r.left)/r.width*100;
    scratch={id:e.pointerId,min:x,max:x,rect:r};
    ticket.setPointerCapture(e.pointerId);
  };
  ticket.onpointermove=e=>{
    if(e.pointerId!==scratch?.id)return;
    const x=clamp((e.clientX-scratch.rect.left)/scratch.rect.width*100,0,100);
    scratch.min=Math.min(scratch.min,x);scratch.max=Math.max(scratch.max,x);
    if(scratch.max-scratch.min<3)return;
    if(!message.textContent)message.textContent=tr(...clues[stop].slice(1));
    ticket.style.setProperty('--left',Math.max(0,scratch.min-9)+'%');
    ticket.style.setProperty('--right',Math.min(100,scratch.max+9)+'%');
  };
  // A touch swipe may not synthesize a click. On mouse, consume the follow-up click.
  ticket.onpointerup=e=>{
    if(e.pointerId!==scratch?.id)return;
    revealedByDrag=scratch.max-scratch.min>=3;
    scratch=null;
    if(revealedByDrag)clue(true);
  };
  ticket.onpointercancel=e=>{
    if(e.pointerId===scratch?.id){scratch=null;clue(false);}
  };
  ticket.onclick=e=>{
    if(revealedByDrag&&e.detail){revealedByDrag=false;return;}
    clue(ticket.getAttribute('aria-expanded')!=='true');
  };
  const notebook=document.getElementById('corpus'),court=$('.court-tools');
  const examples=[
    ['我|喜欢|梧桐|树下|的|阳光','I love the sunlight under the plane trees.','积极','Positive'],
    ['今天|下午|有|排球|课','There’s a volleyball class this afternoon.','中性','Neutral'],
    ['下雨|了|，|没|打成|篮球|，|真|遗憾','It rained, so we couldn’t play basketball. What a shame.','消极','Negative']
  ];
  let example=0;
  function showSentence(){
    const [words,en,cnTone,enTone]=examples[example],tokens=words.split('|');
    notebook.querySelector('output').textContent=(example+1)+' / '+examples.length;
    notebook.querySelector('blockquote').textContent=tokens.join('')+'。';
    notebook.querySelector('.translation').textContent=en;
    notebook.querySelector('.tokens').replaceChildren(...tokens.map(word=>{
      const tag=document.createElement('span');tag.textContent=word;return tag;
    }));
    notebook.querySelector('.sentiment strong').textContent=tr(cnTone,enTone);
  }
  for(const b of notebook.querySelectorAll('[data-sentence]'))b.onclick=()=>{
    example=(example+Number(b.dataset.sentence)+examples.length)%examples.length;
    showSentence();
  };
  let goalX=0,goalZ=0,walkTo=false,wind=1,catTime=0,away=false,hideCat=false;
  let distance=1,zoom=1,pan=0,panZ=0,focalX=0,focalZ=0,castRay,ndc,floor,hitbox,intersection;
  let wayPoint,anchorId=-1,pickList=[],pinGroup=null;
  const smoothstep=(a,b,f)=>curve(clamp((f-a)/(b-a),0,1));
  const normalAngle=x=>Math.atan2(Math.sin(x),Math.cos(x));
  function initPicking(){
    castRay=new T.Raycaster();
    ndc=new T.Vector2();
    floor=new T.Plane(new T.Vector3(0,1,0),-.055);
    hitbox=new T.Box3();intersection=new T.Vector3();
    wayPoint=new T.Mesh(new T.RingGeometry(.196,.245,36),new T.MeshBasicMaterial({color:0xff6421,depthWrite:false,transparent:true,side:T.DoubleSide}));
    wayPoint.rotation.x=-Math.PI/2;wayPoint.visible=false;space.add(wayPoint);
  }
  function directionAt(e){
    const r=view.getBoundingClientRect();
    ndc.set((e.clientX-r.left)*2/r.width-1,1-2*(e.clientY-r.top)/r.height);
    castRay.setFromCamera(ndc,camera);
    return castRay.ray;
  }
  function targetAt(e){
    if(!ready||run||scrub||Math.abs(stop-position)>.005)return null;
    const ray=directionAt(e),offset=position*map.spacing;
    let near=Infinity,matched=null;
    for(const item of pickList) {
      const [x,y,z]=item.loc, [rx,ry,rz]=item.box;
      hitbox.min.set(x+offset-rx,y-ry,z-rz);
      hitbox.max.set(x+offset+rx,y+ry,z+rz);
      if(ray.intersectBox(hitbox,intersection)) {
        const d=ray.origin.distanceToSquared(intersection);
        if(d<near){matched=item;near=d;}
      }
    }
    if(!walkTo&&walk<.03){
      for(const [id,x,y,z,rx,ry,rz] of [
        ['leo',-.48,1.62,2.12,.648,1.52,.51],
        ['lulu',.968,.788,2.235,.55,.736,.635]
      ]){
        if(id==='lulu'&&actors.hide>.02)continue;
        hitbox.min.set(x+offset+actors.x-rx,y-ry,z+actors.z-rz);
        hitbox.max.set(x+offset+actors.x+rx,y+ry,z+actors.z+rz);
        if(ray.intersectBox(hitbox,intersection)&&ray.origin.distanceToSquared(intersection)<near){
          matched={id};near=ray.origin.distanceToSquared(intersection);
        }
      }
    }
    return matched;
  }
  function aimAt(x,z,magnification){
    if(!ready)return;
    distance=clamp(magnification,.84,2.05);
    focalX=x;focalZ=z;
    wake();
  }
  function walkHere(x,z){
    if(!ready||Math.abs(position-stop)>.005)return;
    halt();
    away=true;
    goalX=clamp(x,-4.94,5.17);
    goalZ=clamp(z,-.59,.52);
    walkTo=true;
    if(stop===0&&hideCat)catToggle(false);
    if(distance>1.18)aimAt(goalX,goalZ,distance);
    wake();
  }
  function activate(e){
    const hit=targetAt(e);
    if(hit?.link){hit.link.click();return;}
    if(hit){
      halt();
      if(motion.matches)aimAt(distance>1.36?0:actors.x,0,distance>1.36?1:1.48);
      else actors[hit.id==='leo'?'greeting':'stroke']=.001;
      wake();
      return;
    }
    const ray=directionAt(e);
    if(!ray.intersectPlane(floor,intersection))return;
    const x=intersection.x-map.spacing*position,z=intersection.z;
    if(Math.abs(x)<6.83 && z>-.14 && z<3.45)walkHere(x+.479,z-2.12);
    else if(!mode)immersive(true);
  }
  function catToggle(inward){
    hideCat=inward;
    catTime=0;
    labelActions();
    wake();
  }
  function windLevel(n){
    wind=n;
    mill.querySelectorAll('[data-wind]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.wind===wind)));
    if(motion.matches)actors.wind+=wind*.65;
    wake();
  }
  function shutMill(){
    mill.hidden=true;
    windLevel(1);
    labelActions();
  }
  $('[data-shut]').onclick=()=>{shutMill();actions.firstElementChild?.focus({preventScroll:true});};
  mill.querySelectorAll('[data-wind]').forEach(b=>b.onclick=()=>windLevel(+b.dataset.wind));
  // Freeze a single rendered frame. No webcam and no WebGL readback while idle.
  const studio=document.querySelector('#postcard');
  const exposure=studio.querySelector('input'), frameOut=studio.querySelector('canvas');
  const develop=studio.querySelector('[data-develop]');
  async function takePhoto(){
    let src=canvas;
    if(!ready){
      src=still;
      try{
        // Local image files have opaque origins. A bundled copy keeps the
        // static postcard exportable when no WebGL context is available.
        if(location.protocol==='file:'){
          await window.Devices.load('postcard.js');
          src=new Image();
          src.src=window.postcardFrame;
        }
        await src.decode();
      }catch{src=still;}
      if(stop!==2||scrub||run||document.querySelector('dialog[open]'))return;
    }
    const raw=document.createElement('canvas');
    if(src===canvas)draw();
    raw.width=src.naturalWidth||src.width;
    raw.height=src.naturalHeight||src.height;
    if(!raw.width||!raw.height)return;
    raw.getContext('2d').drawImage(src,0,0);
    function expose(){
      const ctx=frameOut.getContext('2d');
      const ev=Number(exposure.value);
      studio.querySelector('output').value=(ev>0?'+':'')+ev.toFixed(1)+' EV';
      const w=frameOut.width,h=frameOut.height;
      ctx.fillStyle='#fffdf7';ctx.fillRect(0,0,w,h);
      ctx.save();
      ctx.beginPath();ctx.rect(32,32,w-64,h-146);ctx.clip();
      ctx.fillStyle='#d7ebf3';ctx.fillRect(32,32,w-64,h-146);
      const ratio=Math.min((w-64)/raw.width,(h-146)/raw.height);
      const rw=raw.width*ratio,rh=raw.height*ratio;
      ctx.filter='brightness('+Math.pow(2,ev)+')';
      ctx.drawImage(raw,(w-rw)/2,32+(h-146-rh)/2,rw,rh);
      ctx.restore();
      ctx.font='bold 37px Georgia, serif';ctx.fillStyle='#1d2b42';
      ctx.textAlign='left';ctx.fillText('Beijing, 2022',38,h-44);
      ctx.textAlign='right';ctx.font='26px monospace';
      ctx.fillText('XIAOMI  /  '+studio.querySelector('output').value,w-38,h-44);
    }
    exposure.value='0';
    exposure.oninput=expose;
    expose();
    const status=studio.querySelector('[role=status]');
    status.textContent='';
    develop.onclick=()=>{
      try{
        const save=document.createElement('a');
        save.download='Beijing-2022.png';
        save.href=frameOut.toDataURL();
        save.click();
        if(!motion.matches)frameOut.animate([{opacity:.35},{opacity:1}],300);
      }catch{
        status.textContent=tr('此浏览器仅支持预览，请截图保存。','Preview only in this browser. Save a screenshot instead.');
      }
    };
    studio.onclose=()=>{exposure.oninput=develop.onclick=null;};
    studio.showModal();
  }
  function palacePoster(){
    if(!ready&&stop===0)still.src='assets/journey/'+(lamps?(hideCat?'lanterns-hide':'lanterns'):(hideCat?'hide':'beijing'))+'.webp';
  }
  function playSport(index){
    actors.sport=index;actors.shot=motion.matches ? .45 : 0;
    court.querySelectorAll('[data-sport]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.sport===index)));
    if(!ready)still.src='assets/journey/'+['blcu','blcu-badminton','blcu-volleyball'][index]+'.webp';
    wake();
  }
  function showCourt(open){
    court.hidden=!open;
    $('[data-object=court]')?.setAttribute('aria-expanded',String(open));
    if(open){
      if(!ready&&!failed&&!lite&&!motion.matches)start();
      playSport(actors.sport);
      if(ready&&!motion.matches)aimAt(3.04,0,1.5);
    }else if(ready)aimAt(0,0,1);
  }
  for(const b of court.querySelectorAll('[data-sport]'))b.onclick=()=>playSport(+b.dataset.sport);
  function closeCourt(){
    showCourt(false);
    $('[data-object=court]')?.focus({preventScroll:true});
  }
  $('[data-shut-court]').onclick=closeCourt;
  function act(id,origin){
    if(run||scrub)return;
    halt();
    if(id==='scope') document.dispatchEvent(new CustomEvent('journey:inspect',{detail:origin}));
    if(id==='history')document.querySelector('dialog.history').showModal();
    if(id==='corpus'){showSentence();notebook.showModal();}
    if(id==='court')showCourt(court.hidden);
    if(['easel','clock','channels'].includes(id))document.getElementById(id).showModal();
    if(id==='camera')takePhoto();
    if(id==='light'){
      lamps=!lamps;
      region.classList.toggle('lantern-hour',lamps);
      if(!ready&&!failed&&!lite)start();
      palacePoster();
      labelActions();
    }
    if(id==='phone') window.Devices.openPhone();
    if(id==='mill'){
      if(!mill.hidden){shutMill();return;}
      mill.hidden=false;
      windLevel(2);
      labelActions();
    }
    if(id==='cat'){
      if(!ready&&!failed)start();
      if(ready&&hideCat===false&&mode)aimAt(1.44,1.29,1.37);
      catToggle(!hideCat);
      palacePoster();
    }
    wake();
  }
  function labelActions(){
    for(const entry of pickList){
      const {link,pin,id,cn,en}=entry;
      const label=id==='light'&&lamps?tr('熄灯','Lights off'):id==='cat'&&hideCat?tr('叫回露露','Call Lulu'):tr(cn,en);
      link.querySelector('span').textContent=label;
      if(id==='light')link.setAttribute('aria-pressed',String(lamps));
      if(id==='cat')link.setAttribute('aria-pressed',String(hideCat));
      if(id==='mill')link.setAttribute('aria-expanded',String(!mill.hidden));
      if(id==='court')link.setAttribute('aria-expanded',String(!court.hidden));
      pin.title=label;
      pin.setAttribute('aria-label',label);
    }
    expand.title=mode?tr('退出场景','Exit scene'):tr('进入场景','Enter scene');
    expand.setAttribute('aria-label',expand.title);
    $('[data-expand] span').textContent=mode?tr('退出','Exit'):tr('进入场景','Explore');
  }
  function landmarks(){
    const wanted=Math.abs(position-stop)<.005?stop:-1;
    if(wanted===anchorId)return;
    anchorId=wanted;
    actors.accent=null;
    actions.replaceChildren();
    pinGroup?.remove();
    pinGroup=document.createElement('div');
    pinGroup.className='pins';
    view.append(pinGroup);
    if(!ready)fitPosterPins();
    pickList=[];
    scratch=null;
    clue(false);
    ticket.disabled=anchorId<0;
    if(anchorId<0)return;
    for(const [id,glyph,cn,en,loc,box,uv,href] of points[anchorId]){
      const link=document.createElement(href?'a':'button');
      link.dataset.object=id;
      if(id==='court')link.setAttribute('aria-controls','court-tools');
      if(id==='corpus')link.setAttribute('aria-haspopup','dialog');
      if(href){link.href=href;if(href.startsWith('https:')){link.target='_blank';link.rel='noopener';}}
      link.innerHTML=window.studioIcons[glyph]+'<span></span>'+(href?window.studioIcons['arrow-up-right']:'');
      link.onclick=()=>act(id,link);
      const pin=document.createElement('button');
      pin.className='pin';pin.dataset.pin=id;
      pin.tabIndex=-1;
      for(const target of [pin,link]){
        for(const evt of ['focus','pointerenter'])target.addEventListener(evt,()=>highlight(id));
        for(const evt of ['blur','pointerleave'])target.addEventListener(evt,()=>highlight(null));
      }
      pin.style.left=uv[0]*100+'%';pin.style.top=uv[1]*100+'%';
      pin.onclick=e=>{e.stopPropagation();link.click();};
      pinGroup.append(pin);
      actions.append(link);
      pickList.push({link,pin,id,cn,en,loc,box});
    }
    labelActions();
  }
  function highlight(id){
    if(actors.accent===id)return;
    actors.accent=id;
    for(const item of pickList)item.link.classList.toggle('pointed',item.id===id);
    wake();
  }
  function projectPins(cx){
    const w=view.clientWidth,h=view.clientHeight;
    for(const {pin,loc} of pickList){
      const p=intersection.set(loc[0]+cx,loc[1],loc[2]).project(camera);
      const x=(p.x+1)*w/2,y=(1-p.y)*h/2;
      pin.hidden=x<15||x>w-15||y<15||y>h-15||Math.abs(normalAngle(angle))>1.72;
      pin.style.left=x.toFixed(2)+'px';pin.style.top=y.toFixed(2)+'px';
    }
    wayPoint.visible=walkTo;
    if(walkTo){
      wayPoint.position.set(cx+goalX-.479,.079,goalZ+2.12);
      wayPoint.scale.setScalar(1+.13*Math.sin(elapsed*.009));
    }
  }
  function enterTravel(){
    region.classList.remove('lantern-hour');
    if(!court.hidden)showCourt(false);
    if(!ready&&actors.sport&&stop===1)still.src='assets/journey/blcu.webp';
    actors.sport=0;actors.shot=1;
    if(!mill.hidden)shutMill();
    if((hideCat||lamps)&&!ready&&stop===0)still.src='assets/journey/beijing.webp';
    lamps=false;
    goalX=goalZ=0;hideCat=walkTo=away=false;
    actors.stroke=actors.greeting=0;
    if(motion.matches)Object.assign(actors,{x:0,z:0,away:0,hide:0,peek:0,yaw:null});
    labelActions();
  }
  function stepActors(ms,speed){
    if(actors.shot<1&&!motion.matches)actors.shot=Math.min(1,actors.shot+ms/2100);
    const a=actors, dx=goalX-a.x,dz=goalZ-a.z,remaining=Math.hypot(dx,dz);
    const stride=motion.matches?remaining:Math.min(ms*.0045,remaining);
    if(remaining>.001){
      a.x+=stride*dx/remaining;a.z+=stride*dz/remaining;
      if(walkTo){
        a.yaw=Math.atan2(dx,dz);phase+=stride*3.34;
        walk=motion.matches?0:smooth(walk,Math.min(1,remaining*3.6),speed);
      }
    }else{
      walkTo=false;
      if(walk<.01||run||scrub)a.yaw=null;
    }
    const k=motion.matches?1:1-Math.exp(-ms*.012);
    a.away=smooth(a.away,+away,k);
    for(const cue of ['greeting','stroke']){
      if(!a[cue])continue;
      a[cue]+=ms/(cue==='greeting'?1830:1320);
      if(a[cue]>=1||motion.matches)a[cue]=0;
    }
    if(!motion.matches)a.wind+=ms*[0,.00032,.00255][wind];
    catTime+=ms;
    if(motion.matches){a.hide=+hideCat; a.peek=a.hide; }
    else{
      a.catStride+=ms*.019;
      if(hideCat){
        a.hide=clamp(a.hide+ms*.00079,0,1);
        a.peek=smoothstep(1490,1790,catTime);
      }else{
        a.peek=Math.max(0,a.peek-ms*.005);
        if(!a.peek)a.hide=clamp(a.hide-ms*.00093,0,1);
      }
    }
    a.lantern=smooth(a.lantern,Number(lamps),motion.matches?1:1-Math.exp(-ms*.0046));
    if(Math.abs(a.lantern-Number(lamps))<.002)a.lantern=Number(lamps);
    const old=zoom;zoom=smooth(zoom,distance,k);
    pan=smooth(pan,focalX,k);panZ=smooth(panZ,focalZ,k);
    return a.shot<1||a.lantern!==Number(lamps)||!!a.greeting||!!a.stroke||remaining>.002||Math.abs(zoom-old)>.0001||Math.abs(a.away-Number(away))>.001||
      (hideCat?a.peek<1:a.hide>0)||wind>1;
  }
  function setDistance(dir){
    const next=clamp(distance+dir,.84,2.05);
    aimAt(next<1.15?0:actors.x,next<1.15?0:actors.z,next);
  }
  stage.querySelectorAll('[data-distance]').forEach(b=>b.onclick=()=>setDistance(.21*Number(b.dataset.distance)));
  document.addEventListener('portfolio:language',()=>{
    labelActions();clue(ticket.getAttribute('aria-expanded')==='true');
    if(notebook.open)showSentence();
  });
  landmarks();
  async function performers() {
    const [joints,b64]=window.journeyCast;
    window.journeyCast=null;
    let bytes;
    if(Uint8Array.fromBase64)bytes=Uint8Array.fromBase64(b64);
    else{
      const text=atob(b64);bytes=new Uint8Array(text.length);
      for(let i=0;i<bytes.length;i++)bytes[i]=text.charCodeAt(i);
    }
    const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
    const raw=await new Response(stream).arrayBuffer();
    let offset=0;
    const take=(type,n)=>{const a=new type(raw,offset,n);offset+=a.byteLength;return a;};
    const cast={};
    const material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
    for(const [name,n,count,anchor] of joints){
      const xyz=take(Int16Array,3*n),packed=take(Int8Array,4*n),paint=take(Uint8Array,4*n);
      const geo=new T.BufferGeometry(),normal=new Int8Array(3*n),color=new Float32Array(n*3);
      const p=new Float32Array(n*3);
      for(let i=0;i<n;i++){
        const weight=1-.61*paint[4*i+3]/255;
        for(let j=0;j<3;j++){
          normal[3*i+j]=packed[4*i+j];
          color[3*i+j]=(paint[4*i+j]/255)**2.2*weight;
          p[3*i+j]=xyz[3*i+j]/4096-anchor[j];
        }
      }
      geo.setAttribute('position',new T.BufferAttribute(p,3));
      geo.setAttribute('normal',new T.BufferAttribute(normal,3,true));
      geo.setAttribute('color',new T.BufferAttribute(color,3));
      geo.setIndex(new T.BufferAttribute(take(Uint16Array,count),1));
      const mesh=new T.Mesh(geo,material);
      mesh.position.set(...anchor);
      mesh.castShadow=mesh.receiveShadow=true;
      cast[name]=mesh;
    }
    return cast;
  }
  async function start(){
    if(ready || busy || failed)return;
    busy=true;
    stage.setAttribute('aria-busy','true');
    canvas=document.createElement('canvas');
    canvas.setAttribute('aria-hidden','true');
    try{
      if(!window.DecompressionStream)throw new Error('Decoder unavailable');
      const gl=canvas.getContext('webgl2',{antialias:true,alpha:true,powerPreference:'low-power'});
      if(!gl)throw new Error('WebGL 2 unavailable');
      await Promise.all(['three.js','geometry.js','scenery.js'].map(window.Devices.load));
      T=window.Journey3D;
      const cast=await performers();
      map=window.buildJourney(T,cast);
      map.make(stop);
      renderer=new T.WebGLRenderer({context:gl,canvas,alpha:true,antialias:true});
      renderer.setClearColor(0,0);
      renderer.shadowMap.enabled=true;
      renderer.shadowMap.type=T.PCFSoftShadowMap;
      space=new T.Scene();
      camera=new T.OrthographicCamera(-10,10,7,-7,.1,95);
      sky=new T.HemisphereLight(0xfffcf9,0xf1e6f9,1.96);
      light=new T.DirectionalLight(0xfff3e3,2.22);
      light.castShadow=true;
      light.shadow.mapSize.set(innerWidth<720?768:1024,innerWidth<720?768:1024);
      Object.assign(light.shadow.camera,{left:-10,right:10,top:10,bottom:-10,near:.1,far:53});
      light.shadow.camera.updateProjectionMatrix();
      light.shadow.normalBias=.025;light.shadow.bias=-.00035;
      light.shadow.radius=2.5;
      lanternLight=new T.PointLight(0xffbb74,0,6.8);
      lanternLight.position.set(-.68,2.88,4.07);
      space.add(sky,light,light.target,lanternLight,map.world);
      initPicking();
      canvas.addEventListener('webglcontextlost',fallback);
      view.prepend(canvas);
      ready=true;
      resize();
      if(visible&&!document.hidden)draw();
      // Never cross-fade to an empty canvas when a deep link hid it during load.
      engine.hidden=true;reset.hidden=false;
      for(const d of [-1,1])idle(()=>{if(ready&&visible)map.make(stop+d);});
    }catch(error){
      if(!['Decoder unavailable','WebGL 2 unavailable'].includes(error.message))console.warn('3D:',error);
      fallback();
    }finally{busy=false;stage.removeAttribute('aria-busy');}
  }
  function fallback(){
    ready=false;failed=true;
    run=null;
    setPosition(Math.round(position));
    still.src='assets/journey/'+posters[stop]+'.webp';
    palacePoster();
    stage.classList.remove('live');
    renderer?.dispose();
    canvas?.remove();
    anchorId=-1;landmarks();
    engine.hidden=reset.hidden=true;
    view.tabIndex=-1;
    view.removeAttribute('role');
    view.removeAttribute('aria-keyshortcuts');
  }
  // In full screen the 80:57 poster is letterboxed. Its hit targets use
  // image coordinates, while the live renderer projects into the full view.
  function fitPosterPins(){
    if(!mode){pinGroup.style.inset='';return;}
    const w=view.clientWidth,h=view.clientHeight;
    const fittedWidth=Math.min(w,h*80/57);
    const x=(w-fittedWidth)/2,y=(h-fittedWidth*57/80)/2;
    pinGroup.style.inset=y+'px '+x+'px';
  }
  function resize(){
    if(!ready){fitPosterPins();return;}
    pinGroup.style.inset='';
    const w=view.clientWidth,h=view.clientHeight;
    if(!w||!h)return;
    renderer.setPixelRatio(Math.min(Math.max(devicePixelRatio,1.38),2,mode?2048/w:1520/w,Math.sqrt(1660000/(w*h))));
    renderer.setSize(w,h,false);
    const half=Math.max(8.35,5.69*w/h);
    camera.right=half;camera.left=-half;
    camera.top=half*h/w;camera.bottom=-camera.top;
    camera.updateProjectionMatrix();
    wake();
  }
  // A fixed width makes the models comparable. Pull back only as far as
  // needed for the base and skyline when the visitor tilts the camera.
  const peaks=[
    [[-4.9,5.5,-3.2],[3.7,6.47,-3.4],[-3.1,5.48,-2.31],[3.1,5.48,-2.31],[-5,4.37,-3],[5,4.37,-3]],
    [[-4.6,5.74,-2.94],[4.6,5.74,-2.94],[0,5.11,-3.85],[-2.2,5.87,-.16],[2.2,5.87,-.16]],
    [[-4.9,5.91,-3.2],[3.7,6.58,-3.4],[0,5.5,-3.6]],
    [[-2.33,6.72,-2.49],[3.7,6.47,-3.4],[-5.17,5.52,-1.33],[-6.8,4.6,-1.33]],
    [[-5.5,4.55,-3.61],[5.5,4.55,-3.61],[-1,5.64,-1.4],[3,5.64,-1.4]],
    [[-3.68,7.33,-3.34],[3.65,7.17,-3.2],[-5.2,6,-2.8],[5.2,5.09,-2.56]]
  ];
  function fit(index,lookY){
    const sx=Math.sin(angle),cz=Math.cos(angle),rise=Math.sin(tilt),flat=Math.cos(tilt);
    const bottom=(lookY+1.34)*flat+(4.63*Math.abs(sx)+2.63*Math.abs(cz)+1.94)*rise;
    let extent=bottom+.21;
    for(const [x,y,z] of peaks[index])
      extent=Math.max(extent,(y-lookY)*flat-(x*sx+z*cz)*rise+.23);
    return Math.min(index===1 ? .936 : 1,camera.top/extent);
  }
  let night=-1,dusk=-1;
  function draw(){
    const cx=position*map.spacing,between=Math.sin(Math.PI*position)**2;
    const nighttime=curve(clamp(position-(lastStop-1),0,1));
    const glow=actors.lantern*(1-clamp(position,0,1));
    if(night!==nighttime||glow!==dusk){
      dusk=glow;
      lanternLight.intensity=4.24*dusk;
      night=nighttime;
      sky.color.setHex(0xfffcf9).lerp(new T.Color(0xb7c7ff),night);
      light.color.setHex(0xfff3e3).lerp(new T.Color(0xffcff0),night);
      sky.color.lerp(new T.Color(0x8281d2),dusk);
      sky.groundColor.setHex(0xf1e6f9).lerp(new T.Color(0xb56062),dusk);
      sky.intensity=1.96+night*.12-dusk*.51;
      light.color.lerp(new T.Color(0xffab71),dusk);
      light.intensity=2.22-night*.18-1.42*dusk;
    }
    const height=1.927-.136*between;
    const yawOffset=Math.sin(angle-.267);
    const lookY=height+.43*nighttime;
    const h=13.57*Math.cos(tilt);
    const blend=curve(position%1);
    const fitZoom=smooth(fit(Math.floor(position),lookY),fit(Math.ceil(position),lookY),blend);
    camera.zoom=fitZoom*zoom;
    if(mode){
      const extra=clamp((1-8.35/camera.right)*50,0,48);
      const reveal=curve(clamp(between*1.44,0,1));
      const edge=extra*(1-reveal);
      const mask=edge.toFixed(1);
      if(canvas.dataset.edge!==mask){
        canvas.style.setProperty('--mist',mask+'%');
        canvas.style.setProperty('--clear',(edge+5).toFixed(1)+'%');
        canvas.dataset.edge=mask;
      }
    }
    camera.updateProjectionMatrix();
    const y=lookY-Math.max(0,zoom-1)*.46;
    camera.position.set(cx+pan+h*Math.sin(angle),y+13.57*Math.sin(tilt),panZ+h*Math.cos(angle));
    camera.lookAt(cx+pan,y,panZ);
    light.position.set(cx-6.4,13.27,6.74);
    light.target.position.x=cx;
    map.update(position,elapsed*.001,actors);
    map.move(position,elapsed*.001,walk,direction,phase,eyeX,eyeY,clamp(yawOffset,-1.6,1.6),actors);
    renderer.render(space,camera);
    projectPins(cx);
    stage.classList.add('live');
  }
  function setPosition(value){
    const old=position;
    position=clamp(value,0,lastStop);
    range.value=String(position);
    stage.style.setProperty('--progress',(position*100/lastStop)+'%');
    const next=Math.round(position);
    const crossing=ready && Math.abs(position-next)>.264?Math.floor(position):-1;
    const route=crossing<0?-1:crossing*2+Number(old>position);
    const changed=stop!==next;
    if(changed){
      stop=next;
      if(!ready)still.src='assets/journey/'+posters[stop]+'.webp';
      if(ready)idle(()=>{if(ready&&visible)map.make(stop+direction);});
    }
    landmarks();
    if(changed||link!==route){
      link=route;
      signal('station',{stop,route});
    }
  }
  function resetView(){
    enterTravel();distance=1;focalX=focalZ=0;
    yaw=.267+Math.round((angle-.267)/TAU)*TAU;
    pitch=.374;gazeX=gazeY=0;
    wake();
  }
  function autoplay(start){
    if(riding===start)return;
    riding=start;
    after=0;
    tour.setAttribute('aria-pressed',String(riding));
    signal('tour',riding);
  }
  function go(p,auto=false){
    if(!auto)autoplay(false);
    const destination=clamp(Math.round(p),0,lastStop);
    const gap=Math.abs(position-destination);
    if(!gap){run=null;wake();return;}
    resetView();
    if(!ready||motion.matches){
      run=null;
      setPosition(destination);
      if(auto)after=3000;
    }else run={from:position,to:destination,time:0,duration:Math.max(210,Math.min(5800,gap*1750))};
    wake();
  }
  function wake(){
    clearTimeout(delay);
    if(!frame && !document.hidden && visible)frame=requestAnimationFrame(render);
  }
  function render(now){
    frame=0;
    if(document.hidden || !visible || document.querySelector('dialog[open]'))return;
    const ms=last?clamp(now-last,1,90):16;last=now;
    if(!motion.matches)elapsed+=ms;
    const speed=motion.matches?1:1-Math.exp(-ms*(drag ? .039 : .016));
    if(run){
      run.time+=ms;
      const t=clamp(run.time/run.duration,0,1);
      setPosition(smooth(run.from,run.to,curve(t)));
      if(t>=1){run=null;if(riding)after=3100;}
    }else if(riding){
      after-=ms;
      if(after<=0){if(stop===lastStop)autoplay(false);else go(stop+1,true);}
    }
    const dx=position-prev;
    if(Math.abs(dx)>.0002)direction=dx>0?1:-1;
    prev=position;
    phase+=Math.min(.77,Math.abs(dx)*40);
    walk=smooth(walk,motion.matches?0:Math.min(1,Math.abs(dx)*3200/ms),speed);
    const neckRate=motion.matches?1:1-Math.exp(-ms*.0086);
    actors.gazeX=smooth(actors.gazeX,gazeX,speed);actors.gazeY=smooth(actors.gazeY,gazeY,speed);
    eyeX=smooth(eyeX,actors.gazeX,neckRate);eyeY=smooth(eyeY,actors.gazeY,neckRate);
    angle=smooth(angle,yaw,speed);tilt=smooth(tilt,pitch,speed);
    const moving=stepActors(ms,speed);
    if(ready)draw();
    const active=run||(!motion.matches&&moving)||Math.abs(yaw-angle)+Math.abs(pitch-tilt)+Math.abs(eyeX-gazeX)+Math.abs(eyeY-gazeY)+walk>.001;
    if(active)wake();
    else if((ready&&!motion.matches)||riding)delay=setTimeout(wake,riding?51:74);
  }
  function halt(){
    if(riding)autoplay(false);
    run=null;
  }
  stage.addEventListener('journey:go',e=>go(e.detail));
  tour.addEventListener('click',()=>{
    if(riding){halt();return;}
    run=null;
    if(position===lastStop){setPosition(0);prev=0;resetView();}
    autoplay(true);
    if(position===0)after=1500;
    else go(Math.min(lastStop,Math.floor(position)+1),true);
    wake();
  });
  // A tap chooses a stop; dragging previews an exact position, even in reverse.
  // Keep a native range for assistive technology and non-pointer changes.
  let pointer=null;
  function seek(value){
    halt();
    if(!scrub)resetView();
    scrub=true;
    setPosition(value);
    wake();
  }
  function release(){
    if(!scrub)return;
    scrub=false;
    go(position);
  }
  function coordinate(x){
    return clamp((x-pointer.left)*lastStop/pointer.width,0,lastStop);
  }
  range.addEventListener('pointerdown',e=>{
    if(e.button!==0 || pointer)return;
    e.preventDefault();
    halt();
    const r=range.getBoundingClientRect();
    pointer={id:e.pointerId,left:r.left+12,width:r.width-24,start:e.clientX};
    range.setPointerCapture(e.pointerId);
    range.focus({preventScroll:true});
  });
  range.addEventListener('pointermove',e=>{
    if(pointer?.id!==e.pointerId)return;
    if(scrub||Math.abs(e.clientX-pointer.start)>3)seek(coordinate(e.clientX));
  });
  function finish(e){
    if(pointer?.id!==e.pointerId)return;
    const target=coordinate(e.clientX);
    pointer=null;
    if(scrub)release();
    else if(e.type==='pointerup')go(target);
  }
  range.addEventListener('pointerup',finish);
  range.addEventListener('lostpointercapture',finish);
  range.addEventListener('pointercancel',finish);
  range.addEventListener('input',()=>{
    if(pointer)range.value=String(position);
    else seek(Number(range.value));
  });
  range.addEventListener('change',()=>{if(!pointer)release();});
  range.addEventListener('blur',()=>{pointer=null;release();});
  range.addEventListener('keydown',e=>{
    const anchor=run?.to??stop;
    const targets={ArrowLeft:anchor-1,ArrowDown:anchor-1,ArrowRight:anchor+1,ArrowUp:anchor+1,Home:0,End:lastStop,PageUp:anchor+1,PageDown:anchor-1};
    if(e.key in targets){e.preventDefault();go(targets[e.key]);}
  });
  const pointers=new Map();
  let pinch=0;
  const spread=()=>{const [a,b]=pointers.values();return Math.hypot(a.x-b.x,a.y-b.y);};
  view.addEventListener('pointerdown',e=>{
    if(!ready||e.button!==0||e.target.closest('.pin'))return;
    if(drag&&!mode)return;
    if(pointers.size===2)return;
    halt();
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    view.setPointerCapture(e.pointerId);
    if(pointers.size===2){pinch=spread();drag.moved=true;return;}
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,startX:e.clientX,startY:e.clientY,moved:false};
    view.classList.add('dragging');
    gazeX=gazeY=0;
  });
  view.addEventListener('pointermove',e=>{
    if(!drag){
      if(e.pointerType!=='touch'){
        const hit=targetAt(e);
        view.classList.toggle('pointing',!!hit);
        highlight(e.target.closest('.pin')?.dataset.pin||hit?.id||null);
      }
      return;
    }
    if(!pointers.has(e.pointerId))return;
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(pointers.size===2){
      const next=spread();
      if(pinch>1)setDistance(distance*(next/pinch-1));
      pinch=next;return;
    }
    if(!drag.moved&&Math.hypot(drag.startX-e.clientX,drag.startY-e.clientY)<5)return;
    drag.moved=true;
    yaw+=(drag.x-e.clientX)*5.42/view.clientWidth;
    pitch=clamp(pitch+(e.clientY-drag.y)*1.45/view.clientHeight,.09,.86);
    drag.x=e.clientX;drag.y=e.clientY;
    wake();
  });
  const drop=e=>{
    if(!pointers.delete(e.pointerId))return;
    if(pointers.size){
      const [id,p]=pointers.entries().next().value;
      drag={...p,id,moved:true};return;
    }
    const tap=drag&&!drag.moved&&e.type==='pointerup';
    drag=null;view.classList.remove('dragging');
    if(Math.abs(position-stop)>.005)go(stop);
    else if(tap)activate(e);
    wake();
  };
  for(const type of ['pointerup','lostpointercapture','pointercancel'])view.addEventListener(type,drop);
  view.addEventListener('wheel',e=>{
    if(!mode||!ready||e.ctrlKey)return;
    e.preventDefault();setDistance(-clamp(e.deltaY*.002,-.25,.25));
  },{passive:false});
  view.addEventListener('keydown',e=>{
    if(e.target!==view)return;
    if(e.key==='Enter'){immersive(!mode);return;}
    const wasd={a:[-.82,0],d:[.82,0],s:[0,.46],w:[0,-.46]}[e.key.toLowerCase()];
    if(mode&&wasd){e.preventDefault();walkHere(goalX+wasd[0],goalZ+wasd[1]);return;}
    if(e.key==='+'||e.key==='-')setDistance(e.key==='+'?.2:-.2);
    const keys={ArrowRight:[-.31,0],ArrowLeft:[.31,0],ArrowDown:[0,-.087],ArrowUp:[0,.087]};
    if(e.key in keys){e.preventDefault();halt();yaw+=keys[e.key][0];pitch=clamp(pitch+keys[e.key][1],.09,.86);wake();}
    if(e.key==='Home'){e.preventDefault();resetView();}
  });
  region.addEventListener('pointermove',e=>{
    if(!visible||!ready||drag||motion.matches||scrub||e.pointerType==='touch')return;
    const rect=view.getBoundingClientRect();
    const x=(e.clientX-rect.left)/rect.width-.592, y=(e.clientY-rect.top)/rect.height-.63;
    const length=Math.sqrt(x*x+y*y+.032);
    gazeX=x/length;gazeY=y/length;
    wake();
  },{passive:true});
  view.addEventListener('pointerleave',()=>highlight(null));
  region.addEventListener('pointerleave',()=>{gazeX=gazeY=0;wake();});
  function immersive(to){
    mode=to;
    region.classList.toggle('immersive',to);
    document.documentElement.classList.toggle('in-world',to);
    expand.setAttribute('aria-pressed',String(to));
    for(const el of document.querySelectorAll('.mast,main > :not(.intro),body > footer,.intro-copy'))el.inert=to;
    if(to&&!ready)start();
    labelActions();
    if(!to){halt();resetView();}
    (to?view:expand).focus({preventScroll:true});
    resize();
  }
  expand.onclick=()=>immersive(!mode);
  document.addEventListener('keydown',e=>{
    if(e.key!=='Escape'||document.querySelector('dialog[open]'))return;
    if(!mill.hidden){shutMill();return;}
    if(!court.hidden){closeCourt();return;}
    if(mode)immersive(false);
  });
  document.addEventListener('close',()=>{last=0;wake();},true);
  $('.world-story').addEventListener('click',e=>{
    if(mode&&e.target.closest('a[href^="#"]')&&!e.metaKey&&!e.ctrlKey)immersive(false);
  });
  reset.onclick=resetView;engine.onclick=start;
  new ResizeObserver(resize).observe(view);
  function resume(){
    if(!visible||document.hidden){clearTimeout(delay);last=0;return;}
    if(canAutoStart&&!lite&&!motion.matches&&!ready){
      const rect=view.getBoundingClientRect();
      if(rect.top<innerHeight&&rect.bottom>0)start();
    }
    wake();
  }
  new IntersectionObserver(entries=>{visible=entries.at(-1).isIntersecting;resume();}).observe(view);
  document.addEventListener('visibilitychange',resume);
  motion.addEventListener('change',()=>{halt();resetView();resume();});
  window.addEventListener('load',()=>idle(()=>{canAutoStart=true;resume();}),{once:true});
})();
