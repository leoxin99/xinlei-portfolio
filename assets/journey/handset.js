/* Interpretive model based on the public Xiaomi 18 Pro Max design.
   Layers are deliberately spaced for inspection rather than fabrication. */
window.handsetModel=({T,$,$$,tr,clamp,step,obj,mat,flat,texture,group,mesh,box,round,panel,drum,ring,tube,text,fuse,aim,aimAt,auto,update,reduced})=>{
  const hardware=[
    ['前屏','Display','盖板、显示面板与排线。前置相机从屏幕顶部的小孔取景。','Cover glass, display and flex cable. The front camera looks through a small opening at the top.'],
    ['中框','Frame','侧键、底部接口和天线间隔分布在中框四周。','The frame holds the buttons, port and thin antenna breaks along the edges.'],
    ['散热','Cooling','铜色的均热板将热量从芯片附近分散到更大的面积。','The copper-colored chamber spreads heat across a larger area.'],
    ['主板','Mainboard','上方是主板和屏蔽罩，下方是接口小板，中间用柔性排线连接。','The upper board and its shields connect to the lower port board via a ribbon cable.'],
    ['电池','Battery','电芯、保护电路和电池排线。电池占据机身中下部的大部分空间。','The cell, protection circuit and battery cable occupy most of the lower body.'],
    ['相机','Cameras','主摄、长焦和超广角各有独立模组。左下方的长焦模组将光路折向机身内部。','Main, telephoto and ultrawide camera modules. The telephoto assembly folds the optical path sideways.'],
    ['充电','Charging','背盖下方的感应线圈与柔性连接线。铜线绕在磁性背板上。','An inductive coil below the cover, wound over a magnetic backing and connected by a flex cable.'],
    ['背盖','Back','后盖包住机身，背屏和镜头共用上方的开口。','The rear plate surrounds a shared cutout for the secondary display and cameras.'],
    ['背屏','Rear display','动态背屏与镜头盖板。主摄自拍时，背屏可以充当取景器。','A second display and the camera cover glass. The rear display doubles as a viewfinder for selfies.']
  ];
  const parts=hardware.map((_,i)=>{
    const root=group(obj);root.userData.unit=i;
    return {root,units:[],shift:0};
  });
  const names=[];
  function piece(i,name,en,offset){
    const data=parts[i];
    const child=group(data.root);
    child.userData.piece=data.units.length;
    data.units.push({g:child,name,en,offset});
    return child;
  }
  const pi=Math.PI,black=mat(0x131621,.6,.3),rim=mat(0x979d9e,.9,.24),ti=mat(0xd3d7d9,.83,.3);
  const chalk=mat(0xd7ded7,.34,.28),ink=mat(0x24282b,.45,.49),glass=mat(0x11191f,.7,.16);
  const blue=mat(0x17326b,.6,.15),nickel=mat(0xc5bda2,.95,.32),pcb=mat(0x1a4944,.32,.48);
  const bronze=mat(0xd38c51,.8,.34),gold=mat(0xffbb54,.88,.29),silver=mat(0xc2c8c6,.83,.25);
  const label=flat(0xcad7e4);
  function bolt(p,x,y,z,scale=1){
    drum(p,silver,x,y,z,.064*scale,.021,12);
    for(const a of [0,pi/2])box(p,black,x,y,z+.012,.077*scale,.016*scale,.006,0,0,0,a);
  }
  function socket(p,x,y,z,w,n){
    box(p,ink,x,y,z,w,.13,.049,.017);
    for(let j=0;j<n;j++)box(p,gold,x-w*.45+j*w*.9/(n-1),y,z+.029,.023,.114,.015);
  }
  const cover=piece(0,'玻璃盖板','Cover glass',[0,0,-.72]);
  round(cover,glass,0,0,-.327,3.35,7.087,.031,.398);
  const wallpaper=texture(600,1272,(g,w,h)=>{
    const bg=g.createLinearGradient(0,0,w,h);
    bg.addColorStop(0,'#001223');bg.addColorStop(.5,'#426789');bg.addColorStop(1,'#07171f');
    g.fillStyle=bg;g.beginPath();g.roundRect(0,0,w,h,64);g.clip();g.fillRect(0,0,w,h);
    for(let i=0;i<180;i++){
      g.lineWidth=2;g.strokeStyle='hsla('+(164+i*.37)+',80%,78%,'+(.15+.12*Math.sin(i*.16))+')';
      g.beginPath();g.ellipse(w*.1,h*.8,520-i*.81,151+i*.72,-i*.006,0,2*pi);g.stroke();
    }
    g.textAlign='center';g.fillStyle='#fff';g.font='132px Arial';g.fillText('10:08',300,317);
    g.font='29px Arial';g.fillText('MON   /   14 DEC',300,380);
    g.beginPath();g.arc(300,36,12,0,2*pi);g.fillStyle='#03050a';g.fill();
  });
  panel(cover,wallpaper,0,0,-.36,3.255,6.97,pi);
  const oled=piece(0,'显示面板','OLED',[0,0,0]);
  round(oled,black,0,0,-.257,3.28,7.028,.063,.382);
  round(oled,rim,0,0,-.22,3.087,6.819,.018,.32);
  const flex=piece(0,'触控排线','Touch flex',[.55,-.04,1.04]);
  box(flex,bronze,.322,.12,-.168,.469,3.04,.025);
  for(let j=0;j<7;j++)box(flex,gold,.151+j*.055,.04,-.154,.016,2.83,.004);
  socket(flex,.325,1.51,-.142,.614,10);
  const frame=piece(1,'铝合金边框','Chassis',[0,0,0]);
  for(const d of [-1,1]){
    box(frame,ti,1.645*d,0,0,.124,6.34,.499,.049);
    box(frame,ti,0,d*3.477,0,2.611,.122,.499,.043);
    for(const a of [-1,1]){
      const start=d>0?(a>0?0:pi/2):(a>0?-pi/2:pi);

      for(const z of [-.182,-.118,-.052,.015,.079,.143,.191]){
        const bend=new T.TorusGeometry(.387,.068,9,24,pi/2);bend.rotateZ(start);
        mesh(frame,bend,ti,1.255*a,3.092*d,z);
      }
      box(frame,ink,1.644*a,2.902*d,0,.135,.057,.512,.013);
    }
    box(frame,rim,d*1.562,0,-.088,.04,6.168,.11,.013);
    for(const a of [-1,1])bolt(frame,1.506*a,d*3.204,.194);
  }
  const keys=piece(1,'侧键','Buttons',[-.86,.11,.23]);
  for(const [y,l] of [[1.116,.841],[.248,.536]])box(keys,silver,-1.74,y,.012,.103,l,.221,.051);
  const port=piece(1,'接口与扬声器','Port and speakers',[0,-.64,.27]);
  box(port,black,0,-3.551,0,.483,.035,.172,.017);
  box(port,silver,0,-3.57,0,.384,.018,.051);
  for(let i=0;i<6;i++)drum(port,black,.66+.089*i,-3.547,0,.033,.044,12,0);
  const vapor=piece(2,'均热板','Vapor chamber',[0,0,.47]);
  round(vapor,bronze,-.201,.367,-.121,2.496,5.784,.048,.318);
  round(vapor,bronze,.755,1.636,-.119,1.107,2.845,.046,.194);
  for(let i=0;i<16;i++)box(vapor,gold,-1.327+.124*i,.421,-.084,.017,5.057,.008);
  const film=piece(2,'导热膜','Thermal film',[0,0,-.38]);
  round(film,ink,0,0,-.168,3.08,6.619,.024,.281);
  const board=piece(3,'主板','Logic board',[0,0,-.12]);
  round(board,pcb,.009,2.248,-.04,3.024,2.184,.081,.148);
  const lower=piece(3,'接口小板','I/O board',[-.44,-.508,.1]);
  round(lower,pcb,.03,-3.016,-.04,2.897,.554,.08,.129);
  const cable=piece(3,'连接排线','Interconnect',[.65,0,.34]);
  box(cable,black,-.282,-.749,.004,.452,4.3,.024);
  for(let i=0;i<8;i++)box(cable,bronze,-.448+.046*i,-.697,.018,.012,4.165,.006);
  for(const y of [-2.965,1.327])socket(cable,-.283,y,.054,.556,10);
  let n=0;
  function traces(p,x,y,w,h){
    for(let j=0;j<6;j++)for(let i=0;i<13;i++){
      const xp=x+(i+.5)*w/13,yp=y+(j+.5)*h/6;
      n++;
      box(p,[bronze,nickel,ink,black][n%4],xp,yp,.027,.04+Math.abs(Math.sin(n))*.075,.047,.044,.008);
      if(n%3===0)box(p,gold,xp,yp+.041,.011,.164,.01,.004);
    }
  }
  traces(board,-1.47,1.218,2.944,1.965);traces(lower,-1.396,-3.225,2.8,.461);
  const chips=piece(3,'芯片与存储','Chips',[.161,.1,.794]);
  for(const [x,y,w,h] of [[.84,2.539,.951,.984],[.738,1.633,.662,.494],[-.647,2.741,1.171,.528],[-.781,1.726,.746,.645]]){
    box(chips,black,x,y,.088,w,h,.085,.03);
    box(chips,ink,x,y,.14,w*.85,h*.84,.021,.02);
    for(let i=0;i<9;i++)box(chips,gold,x-w*.4+i*w*.1,y+h*.507,.065,.029,.075,.026);
  }
  text(chips,'SoC','#c8cacc',.84,2.53,.162,.553,.183);
  const lid=piece(3,'屏蔽罩','Shield',[.422,.328,1.584]);
  round(lid,silver,.851,2.47,.178,1.212,1.313,.052,.109);
  for(let i=0;i<4;i++)for(let j=0;j<6;j++)drum(lid,ink,.541+.117*j,2.226+.122*i,.208,.028,.013,12);
  for(const p of [board,lower])for(const d of [-1,1])bolt(p,1.339*d,p===board?3.157:-3.034,.106);
  const battery=piece(4,'电芯','Cell',[0,0,0]);
  round(battery,mat(0x353639,.56,.49),0,-.795,.092,2.947,3.607,.208,.15,.03);
  for(const s of [-1,1]){
    box(battery,black,s*1.437,-.782,.206,.047,3.335,.034,.011);
    box(battery,rim,0,-.797+s*1.777,.205,2.531,.028,.033,.011);
  }
  const wrap=piece(4,'绝缘层','Insulation',[0,0,.613]);
  round(wrap,mat(0x222627,.36,.54),0,-.796,.225,2.718,3.211,.027,.101);
  text(wrap,'XIAOMI','#cecfca',0,.322,.256,1.535,.223);
  text(wrap,'RECHARGEABLE     Li-ion','#cdcecc',0,-.045,.255,2.075,.135);
  for(let j=0;j<7;j++)box(wrap,label,0,-.371-.085*j,.253,1.443+.31*Math.cos(3*j),.019,.009);
  for(let i=0;i<29;i++)box(wrap,label,-.583+i*.04,-1.802,.249,i%3?.026:.012,.294,.009);
  const bms=piece(4,'电池保护板','Protection board',[.32,.675,.13]);
  box(bms,pcb,0,1.016,.151,2.593,.186,.168,.025);
  for(let i=0;i<10;i++)box(bms,i%3?black:gold,-1.042+.223*i,1.015,.252,.163,.121,.062);
  box(bms,bronze,.621,1.202,.235,.332,.539,.049);
  socket(bms,.618,1.439,.28,.527,9);
  const optical=mat(0x132f42,.88,.135);
  const lenses=[[-.783,2.779,.438],[-.783,1.707,.439],[.099,1.81,.257]];
  const partsOptics=piece(5,'光学镜组','Optics',[0,0,1.501]);
  const ir=piece(5,'传感器','Sensors',[0,0,-.918]);
  const cameraFrame=piece(5,'相机支架','Camera mount',[0,0,.03]);
  round(cameraFrame,black,-.555,2.262,.221,1.802,2.101,.079,.151);
  for(const [j,[x,y,r]] of lenses.entries()){
    const lens=piece(5,['主摄','潜望长焦','超广角'][j],['Main','Periscope','Ultrawide'][j],[[.07,.61,.67],[-.479,-.48,.77],[.65,-.036,.584]][j]);
    const radius=r*.93;
    box(lens,ink,x,y,.318,r*2.088,r*2.041,.164,.08);
    drum(lens,rim,x,y,.429,radius,.099);
    drum(lens,black,x,y,.489,r*.879,.102);
    ring(lens,nickel,x,y,.526,r*.766,.019);
    drum(lens,optical,x,y,.548,r*.678,.034);
    drum(lens,blue,x,y,.563,r*.438,.031);
    ring(lens,mat(0x29738c,.84,.22),x,y,.578,r*.425,.012);
    drum(lens,glass,x,y,.584,r*.307,.023);
    drum(lens,flat(0xb4e4fc),x-.082,y+.095,.603,.028,.009,24);
    box(ir,pcb,x,y,.132,r*1.89,r*1.89,.061,.02);
    box(ir,gold,x,y,.169,r*1.301,r*1.286,.031);
    box(ir,blue,x,y,.204,r*1.171,r*1.096,.03);
    drum(partsOptics,glass,x,y,.593,r*.986,.055);
    ring(partsOptics,ti,x,y,.625,r*.937,.019);
    drum(partsOptics,black,x,y,.624,r*.879,.015);
    drum(partsOptics,optical,x,y,.64,r*.676,.014);
    ring(partsOptics,blue,x,y,.66,r*.559,.021);
    drum(partsOptics,glass,x,y,.671,r*.403,.009);
    drum(partsOptics,flat(0x9cbacf),x-.08,y+.091,.679,.032,.009,24);
    if(j===1)box(lens,black,x+.748,y-.211,.177,.933,.535,.137,.06);
  }
  const magnet=piece(6,'屏蔽背板','Backing',[0,0,-.264]);
  drum(magnet,ink,0,-.694,.277,1.211,.041,64);
  const coil=piece(6,'感应线圈','Coil',[0,0,.526]);
  for(let j=0;j<14;j++)ring(coil,j%3?bronze:gold,0,-.694,.322,.678+.036*j,.016,72);
  drum(coil,black,0,-.694,.321,.554,.021);
  ring(coil,rim,0,-.694,.35,1.182,.034);
  const tail=piece(6,'线圈排线','Ribbon',[.41,.261,.688]);
  box(tail,bronze,.979,.534,.294,.342,1.221,.02);
  socket(tail,.986,1.121,.331,.431,8);
  const casing=piece(7,'后盖','Back panel',[0,0,.461]);
  round(casing,chalk,0,0,.394,3.35,7.046,.081,.408,.026);
  text(casing,'XIAOMI','#4c5152',0,-2.663,.485,1.182,.201);
  const surround=piece(7,'镜头框','Surround',[0,.267,.976]);
  round(surround,ti,0,2.21,.49,3.156,2.416,.108,.387,.023);
  const rear=piece(8,'背屏玻璃','Screen glass',[0,.08,.202]);
  round(rear,glass,0,2.21,.554,3.054,2.316,.071,.336,.019);
  const rearOLED=piece(8,'显示层','Panel',[.354,0,.858]);
  const display=texture(720,550,(p,w,h)=>{
    p.beginPath();p.roundRect(0,0,w,h,72);p.clip();
    const grad=p.createLinearGradient(0,0,w,h);
    grad.addColorStop(0,'#1b1e21');grad.addColorStop(.46,'#050609');grad.addColorStop(1,'#1d2126');
    p.fillStyle=grad;p.fillRect(0,0,w,h);
    p.textAlign='center';p.fillStyle='#ececec';p.font='700 29px Georgia';p.fillText('LEICA',371,81);
    p.fillStyle='#f79938';p.font='bold 160px Arial';p.fillText('10',565,223);
    p.fillStyle='#ede9e3';p.fillText('08',565,360);
    p.font='bold 29px Arial';p.fillStyle='#9eabba';p.fillText('MON 14',565,430);
  });
  panel(rearOLED,display,0,2.21,.614,3.048,2.316);
  for(const [x,y,r] of lenses){
    // A ring on the display assembly rather than a second set of camera modules.
    ring(rearOLED,rim,x,y,.616,r*1.018,.026);
  }
  const flash=piece(8,'补光灯','Flash',[.15,.78,1.029]);
  drum(flash,ti,-.023,2.677,.63,.152,.045,40);
  drum(flash,flat(0xffecb9),-.023,2.677,.662,.117,.037,40);
  parts.forEach(part=>part.units.forEach(({g})=>fuse(g)));
  const controls=$('.phone-parts'),range=$('.phone-explode input'),split=$('.disassemble'),note=$('.phone-note'),extra=$('.part-detail');
  let selected=-1,detail=-1,intent=0,open=0,isolate=0,expanded=false,apart=0;
  const buttons=hardware.map((_,idx)=>{
    const b=document.createElement('button');b.onclick=()=>focus(selected===idx?-1:idx);
    controls.append(b);return b;
  });
  const detailNav=document.createElement('div');detailNav.className='detail-nav';
  note.append(detailNav);
  function localize(){
    const data=hardware[selected],row=parts[selected];
    buttons.forEach((b,i)=>{
      b.setAttribute('aria-pressed',String(i===selected));
      b.textContent=tr(hardware[i][0],hardware[i][1]);
    });
    split.querySelector('span').textContent=intent||selected!==-1?tr('合拢','Assemble'):tr('拆开','Explode');
    note.querySelector('h3').textContent=data?tr(data[0],data[1]):tr('影像与背屏','Camera and rear display');
    note.querySelector('p').textContent=data?tr(data[2],data[3]):tr('主摄和长焦沿背屏一侧排列。翻过机身，另一面是主屏。','The main and telephoto cameras sit beside the rear display. The main screen is on the other side.');
    extra.hidden=!data;
    extra.textContent=expanded?tr('收起零件','Collapse parts'):tr('展开零件','Expand parts');
    extra.setAttribute('aria-expanded',String(expanded));
    detailNav.replaceChildren();
    if(row&&expanded)row.units.forEach(({name,en},i)=>{
      const b=document.createElement('button');
      b.textContent=tr(name,en);b.onclick=()=>{detail=i===detail?-1:i;localize();update();};
      b.setAttribute('aria-pressed',String(i===detail));detailNav.append(b);
    });
  }
  function orient(){
    const reset=selected<0;
    aimAt({yaw:reset?(.31+intent*.824):expanded?.877:.421,pitch:reset?-.149-intent*.209:-.172,
      roll:reset?-.119+intent*.138:-.075,zoom:1});
  }
  function focus(id){
    auto(false);
    selected=id;expanded=false;detail=-1;
    if(id<0){intent=1;range.value=100;}
    orient();localize();
  }
  function setSpread(n,immediate){
    auto(false);
    selected=-1;detail=-1;expanded=false;intent=n;
    if(immediate)open=n;
    range.value=String(n*100);
    orient();localize();
  }
  range.oninput=()=>setSpread(Number(range.value)/100,true);
  split.onclick=()=>setSpread(selected>=0||intent>0?0:1);
  extra.onclick=()=>{detail=-1;expanded=!expanded;orient();localize();};
  function pick(i,part){
    if(selected!==i){
      if(intent<.08&&selected<0){setSpread(1);return;}
      focus(i);
    }else{
      if(expanded&&part!=null)detail=part===detail?-1:part;
      else expanded=!expanded;
      orient();localize();
    }
  }
  function reset(){setSpread(0);}
  reset();
  function layout({k,yaw,pitch,width,height}){
    open=step(open,intent,k);apart=step(apart,+expanded,k);isolate=step(isolate,selected<0?0:1,k);
    const short=width<height*1.06;
    const gap=short?.79:1.147;
    let animating=open!==intent||apart!==+expanded||isolate!==Number(selected>=0);
    for(const [i,part] of parts.entries()){
      const chosen=i===selected;
      const hide=selected>=0&&!chosen;
      part.shift=step(part.shift,hide?0:1,k);
      if(Math.abs(part.shift-Number(!hide))>.001)animating=true;
      part.root.visible=part.shift>.008;
      part.root.scale.setScalar(Math.max(part.shift,.0001));
      part.root.position.z=(i-4)*open*gap*(chosen?1-isolate:1);
      for(const [idx,{g,offset}] of part.units.entries()){
        const picked=chosen&&idx===detail;
        const amount=chosen?apart:0;
        g.position.set(...offset).multiplyScalar(amount);
        if(picked)g.position.z+=.32;
        g.visible=!chosen||detail<0||picked;
      }
    }
    let width3=3.84+open*(gap*8+.45);
    let height3=8.34+open*(short?1.61:3.14);
    let x=0,y=0;
    if(selected>=0) {
      const bounds=new T.Box3();
      for(const {g} of parts[selected].units){
        if(!g.visible)continue;
        for(const child of g.children){
          if(!child.geometry.boundingBox)child.geometry.computeBoundingBox();
          child.updateMatrix();g.updateMatrix();
          bounds.union(child.geometry.boundingBox.clone().applyMatrix4(child.matrix).applyMatrix4(g.matrix));
        }
      }
      const size=bounds.getSize(new T.Vector3()),center=bounds.getCenter(new T.Vector3()).applyEuler(obj.rotation);
      x=-center.x*isolate;y=-center.y*isolate;
      const widthTarget=Math.max(1.85,size.x+size.z*.71+size.y*.13)*1.19;
      width3+=(widthTarget-width3)*isolate;
      height3+=(Math.max(1.95,size.y+.34*size.z+.21*size.x)*1.18-height3)*isolate;
    }
    return {w:width3,h:height3*height/Math.max(height*.5,height-128),x,y,animating};
  }
  return {pick,reset,layout,localize};
};
