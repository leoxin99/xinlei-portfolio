/* Procedural sets for the journey. Coordinates are in metres, Y up.
   Each fixed set is batched by material so a hundred roof tiles cost one draw. */
window.buildJourney = function (T, cast) {
  'use strict';
  const {sin,cos,PI,abs,pow,sqrt}=Math, tau=2*PI;
  const group=()=>new T.Group();
  const v=(x,y,z)=>new T.Vector3(x,y,z);
  let seed=89;
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const pick=values=>values[Math.floor(rand()*values.length)];
  const ivory=0xfff2d0, snow=0xfff9ee, ink=0x253047, steel=0x627590, coal=0x1d2b40;
  const red=0xcc3923, orange=0xff5b20, brass=0xf7a52f, gold=0xffca53;
  const leaf=0x338965, mint=0x8bce76, shadowLeaf=0x165849, water=0x48bccc;
  const walnut=0x8d4831, timber=0xbb7544, teal=0x008684, turquoise=0x60e2db;
  const lit=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  const unlit=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
  const blocks=new Map(), colors=new Map();
  const geometry=(k,fn)=>{if(!blocks.has(k))blocks.set(k,fn());return blocks.get(k);};
  function shade(c) {
    if(!colors.has(c))colors.set(c,new T.Color(c));
    return colors.get(c);
  }
  let buffer, base, current;
  const matrix=new T.Matrix4(), normal=new T.Matrix3(), euler=new T.Euler(), q=new T.Quaternion();
  const vec=v(0,0,0), unit=v(1,1,1), axis=v(0,1,0);
  const empty=()=>({points:[],colors:[],normals:[],faces:[]});
  function batch(parent,fn) {
    const saved=[buffer,base,current];
    buffer=[empty(),empty()];
    base=new T.Matrix4();
    current=parent;
    fn();
    buffer.forEach(({points,colors,normals,faces},i)=>{
      if(!points.length)return;
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.BufferAttribute(new Float32Array(points),3));
      geo.setAttribute('normal',new T.BufferAttribute(new Float32Array(normals),3));
      geo.setAttribute('color',new T.BufferAttribute(new Float32Array(colors),3));
      geo.setIndex(faces);
      const mesh=new T.Mesh(geo,i?unlit:lit);
      mesh.castShadow=mesh.receiveShadow=!i;
      parent.add(mesh);
    });
    [buffer,base,current]=saved;
    return parent;
  }
  function at(x,y,z,angle,fn) {
    const save=base;
    base=save.clone().multiply(new T.Matrix4().makeRotationY(angle).setPosition(x,y,z));
    fn();
    base=save;
  }
  const orient=(rx,ry,rz)=>q.setFromEuler(euler.set(rx,ry,rz,'YXZ'));
  function stamp(g,x,y,z,w,h,d,c,rotation=null,light=false) {
    const dst=buffer[Number(light)], {r,g:green,b}=shade(c);
    const start=dst.points.length/3;
    matrix.compose(vec.set(x,y,z),rotation||q.identity(),unit.set(w,h,d)).premultiply(base);
    normal.getNormalMatrix(matrix);
    const p=g.attributes.position,n=g.attributes.normal;
    for(let i=0;i<p.count;i++){
      vec.fromBufferAttribute(p,i).applyMatrix4(matrix);
      dst.points.push(vec.x,vec.y,vec.z);
      vec.fromBufferAttribute(n,i).applyNormalMatrix(normal);
      dst.normals.push(vec.x,vec.y,vec.z);
      dst.colors.push(r,green,b);
    }
    if(g.index){const f=g.index.array;for(let i=0;i<f.length;i++)dst.faces.push(f[i]+start);}
    else for(let i=0;i<p.count;i++)dst.faces.push(i+start);
  }
  const block=geometry('unit',()=>new T.BoxGeometry());
  const box=(x,y,z,w,h,d,c,ry=0,rz=0,rx=0,glow=false)=>stamp(block,x,y,z,w,h,d,c,orient(rx,ry,rz),glow);
  const glow=(x,y,z,w,h,d,c,ry=0)=>box(x,y,z,w,h,d,c,ry,0,0,true);
  function ball(x,y,z,a,b,d,c,facet=false,glow=false){
    const shape=facet?geometry('rock',()=>new T.IcosahedronGeometry(1,0)):geometry('sphere',()=>new T.SphereGeometry(1,12,8));
    stamp(shape,x,y,z,a,b,d,c,null,glow);
  }
  const dot=(x,y,z,a,c)=>ball(x,y,z,a,a,a,c);
  function cylinder(x,y,z,r,h,c,taper=1,sides=12,rx=0,rz=0,glow=false){
    const shape=geometry('c'+taper+'-'+sides,()=>new T.CylinderGeometry(taper,1,1,sides));
    stamp(shape,x,y,z,r,h,r,c,orient(rx,0,rz),glow);
  }
  function bar(a,b,r,c,light=false,square=false){
    const delta=v(...b).sub(v(...a)), length=delta.length(), p=v(...a).lerp(v(...b),.5);
    if(!length)return;
    stamp(square?block:geometry('shaft',()=>new T.CylinderGeometry(1,1,1,7)),p.x,p.y,p.z,r,length,r,c,q.setFromUnitVectors(axis,delta.normalize()),light);
  }
  function ring(x,y,z,r,t,c,rx=0,light=false){
    stamp(geometry('ring'+t/r,()=>new T.TorusGeometry(1,t/r,5,30)),x,y,z,r,r,r,c,orient(rx,0,0),light);
  }
  function face(a,b,c,tint,light=false){
    const dst=buffer[Number(light)],{r,g,b:blue}=shade(tint),start=dst.points.length/3;
    const pa=v(...a).applyMatrix4(base),pb=v(...b).applyMatrix4(base),pc=v(...c).applyMatrix4(base);
    const n=pb.clone().sub(pa).cross(pc.clone().sub(pa)).normalize();
    for(const p of [pa,pb,pc]){
      dst.points.push(p.x,p.y,p.z);dst.normals.push(n.x,n.y,n.z);dst.colors.push(r,g,blue);
    }
    dst.faces.push(start,start+1,start+2);
  }
  function quad(a,b,c,d,color,light=false){face(a,b,c,color,light);face(c,d,a,color,light);}
  function print(x,y,z,w,h,text,fg,bg='transparent',font='bold',ry=0){
    const canvas=document.createElement('canvas');
    canvas.width=Math.max(128,Math.round(120*w/h));canvas.height=120;
    const ctx=canvas.getContext('2d');
    ctx.fillStyle=bg;ctx.fillRect(0,0,canvas.width,120);
    ctx.fillStyle=fg;ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.font=font+' 78px "Manrope","Segoe UI","Microsoft YaHei",sans-serif';
    ctx.fillText(text,canvas.width/2,63,canvas.width*.94);
    const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
    const label=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}));
    label.position.set(x,y,z);label.rotation.y=ry;label.applyMatrix4(base);
    current.add(label);
  }
  function rounded(x,y,z,w,h,d,r,c){
    const key='round'+[w,h,d,r].join(',');
    const g=geometry(key,()=>{
      const a=w/2, b=d/2,s=new T.Shape();
      s.moveTo(-a+r,-b);s.lineTo(a-r,-b);s.quadraticCurveTo(a,-b,a,-b+r);
      s.lineTo(a,b-r);s.quadraticCurveTo(a,b,a-r,b);s.lineTo(-a+r,b);s.quadraticCurveTo(-a,b,-a,b-r);
      s.lineTo(-a,-b+r);s.quadraticCurveTo(-a,-b,-a+r,-b);
      return new T.ExtrudeGeometry(s,{bevelEnabled:false,depth:h,curveSegments:5}).rotateX(-PI/2).translate(0,-h/2,0);
    });
    stamp(g,x,y,z,1,1,1,c);
  }
  function island(grass,rock,silt,top=0){
    rounded(0,-1.06,0,11.82,.48,7.83,1.88,silt);
    rounded(0,-.71,0,12.93,.46,8.94,2,rock);
    rounded(0,-.46,0,13.33,.16,9.29,2.1,silt);
    rounded(0,-.26+top/2,0,13.62,.52+top,9.63,2.1,grass);
  }
  function tree(x,z,h,palette,scale=1,baseY=0){
    const bark=0x754830;
    cylinder(x,baseY+h*.28,z,h*.052,h*.56,bark,.62,7);
    for(let i=0;i<4;i++){
      const a=i*2.4;
      bar([x,baseY+h*.27,z],[x+cos(a)*.15*h,baseY+h*.61,z+sin(a)*.16*h],.027*h,bark);
    }
    for(let j=0;j<11;j++){
      const a=j*2.4,dy=j/11,r=(1-dy)*.23*h*scale;
      const size=h*(.19+rand()*.09);
      ball(x+cos(a)*r,baseY+h*(.55+.32*dy),z+sin(a)*r,size*scale,.9*size,size*scale,palette[Math.floor(dy*palette.length)],true);
    }
  }
  const green=[0x1c6552,0x308058,0x51a85a,0x84c862];
  const autumn=[0xcd461d,0xf06719,0xff9020,0xffbe2c];
  const yellow=[0xd18912,0xf5ac11,0xffc832,0xffdb53];
  function hedges(x,z,s,night=false,y=0){
    const shades=night?[0x295765,0x347b79,0x42a58e]:green;
    for(let i=0;i<7;i++){
      const a=tau*i/7, r=(.28+.27*rand())*s;
      ball(x+cos(a)*.49*s,y+r*.62,z+sin(a)*.42*s,r,r*.8,r,pick(shades),true);
    }
  }
  function walk(tone,edge,grid=false){
    box(0,.023,2.11,13.66,.045,1.85,tone);
    for(const s of [-1,1])box(0,.053,2.11+s*.926,13.66,.065,.09,edge);
    if(grid)for(let i=-9;i<10;i++)box(i*.7,.045,2.11,.011,.008,1.75,edge);
  }
  function glints(count,x,z,w,d,y,night=false){
    for(let i=0;i<count;i++)glow(x+(rand()-.5)*w,y,z+(rand()-.5)*d,.085+rand()*.56,.009,.013+rand()*.022,pick(night?[0xd19dfe,0x74f0ff,0x4981ac]:[0xa7f4f5,0xdafcf6,0x8adad4]));
  }
  function pathBridge(x1,x2,night=false){
    const w=x2-x1,x=(x1+x2)/2;
    box(x,-.06,2.1,w,.11,1.79,night?ink:walnut);
    for(let j=0;j<18;j++)box(x1+w*(j+.5)/18,.014,2.1,w/18-.013,.063,1.8,night?steel:(j%2?timber:0xca8553));
    for(let k=0;k<2;k++){
      const z=k?2.94:1.26;
      for(let i=0;i<=4;i++){
        const px=x1+i*w/4;
        box(px,.245,z,.112,.59,.112,night?ink:walnut);
        box(px,.563,z,.132,.08,.132,night?turquoise:brass);
      }
      box(x,.42,z,w,.07,.07,night?turquoise:ivory);
    }
  }
  function lighthouse(){
    for(let i=0;i<18;i++){
      const a=i*2.4;
      ball(cos(a)*1.36,.016,sin(a),.469,.207+rand()*.36,.432,pick([0x8f8a7a,0x597475,0x879490]),true);
    }
    cylinder(0,.07,0,1.441,.57,0xd7b589,.91);
    for(let j=0;j<5;j++){
      const r=1.023-j*.084;
      cylinder(0,.641+.592*j,0,r,.599,j%2?0xe74032:snow,(r-.084)/r,16);
      if(j===2||j===4)box(0,.665+.592*j,r-.038,.205,.306,.082,0x374962);
    }
    box(0,.741,.996,.449,.75,.128,0x134f5a);
    cylinder(0,3.366,0,.927,.196,ink,1,16);
    cylinder(0,3.768,0,.519,.632,0xffdb59,1,12,0,0,true);
    for(let i=0;i<12;i++){
      const a=i*PI/6;
      cylinder(.852*cos(a),3.63,.852*sin(a),.026,.441,ink,1,6);
      if(i%2===0)cylinder(.532*cos(a),3.761,.532*sin(a),.03,.663,coal,1,6);
    }
    ring(0,3.851,0,.849,.037,coal,PI/2);
    cylinder(0,4.256,0,.702,.394,red,.23);
    dot(0,4.509,0,.123,brass);
    for(const [x,y,z] of [[-2.34,3.166,.352],[1.46,3.572,.833],[2.376,3.024,1.274]]){
      for(const s of [-1,1]){
        const tip=[x+s*.568,y+.115,z-.13];
        bar([x,y,z],[x+.337*s,y+.161,z],.044,snow);
        bar([x+.337*s,y+.161,z],tip,.031,coal);
      }
    }
  }
  function gardens(){
    rounded(0,-.091,-1.529,8.696,.431,4.453,.948,0x688551);
    for(const s of [-1,1]){
      tree(s*3.266,-2.037,s>0?3.586:2.813,green,.891,.128);
      tree(s*2.677,-1.893,1.908,green,.837,.128);
      lamppost(s*3.673,.479,2.07);
    }
    box(0,.284,-2.142,4.72,.342,1.856,0xb78063);
    for(let j=-5;j<=5;j++){
      const x=j*.45;
      for(const s of [-1,1]){
        bar([x,.474,-2.13+s*.931],[x,1.723,-2.13+s*.931],.029,ivory);
        bar([x,1.723,-2.13+s*.931],[x,2.445,-2.13],.044,snow);
        box(x,1.119,-2.136+s*.933,.414,1.129,.038,0x65aeb3);
        box(x,2.083,-2.128+s*.468,.431,.045,1.131,0x98cabb,0,0,s*.653);
      }
    }
    for(const s of [-1,1]){
      box(0,.494,-2.128+s*.947,4.646,.069,.101,ivory);
      box(0,1.685,-2.128+s*.947,4.646,.072,.101,ivory);
      face([2.24*s,1.683,-1.18],[2.24*s,1.683,-3.05],[2.24*s,2.43,-2.115],0x669998);
    }
    box(0,2.438,-2.139,4.726,.082,.106,snow);
    box(0,1.086,-1.163,.882,1.337,.112,0x166857);
    box(0,1.375,-1.091,.693,.529,.061,0xadf0cf);
    for(let row=0;row<4;row++){
      for(let j=-11;j<=11;j++){
        const x=j*.273+rand()*.073,z=-.706+row*.332+rand()*.124;
        const y=.398+rand()*.364;
        cylinder(x,(y+.13)/2,z,.026,y-.128,0x205835,1,5);
        cylinder(x,y,z,.084,.198,[0xec4049,0xfdb725,0xfc6e68,0xea4964][row],1.374,6);
        bar([x,y-.251,z],[x+.086,y-.151,z+.06],.054,leaf);
      }
    }
  }
  function crossing(index){
    const night=index===3, x=spacing*.5;
    pathBridge(6.785,spacing-6.785,night);
    const coats=night?[0x373867,0x303554,0x724e86]:[0x6196a2,0x719499,0x589b96];
    rounded(x,-.468,.046,9.661,.47,8.417,1.44,night?0x46457f:0x45b5c2);
    rounded(x,-.867,.046,8.792,.381,7.694,1,night?0x262142:0x246974);
    glints(47,x,.016,8.39,7.722,-.221,night);
    if(index<0){
      rounded(x,-.131,-1.67,7.45,.41,3.83,1.5,0x95bd5a);
      for(let i=-2;i<=2;i++)tree(x+i*1.28,-1.53+sin(i)*.72,2.6+rand()*1.25,i%2?green:yellow,.88);
      lilies(x+1.72,3.6,8);
      return;
    }
    if(index===1)at(x-.62,0,-1.599,.147,lighthouse);
    if(index===2)at(x,0,-.211,0,gardens);
    if(night||index===0)for(const k of [-1,0,1]){
      const xx=x+k*2.576, h=k===0?4.613:2.526+rand()*1.349, radius=k===0?2.464:1.832;
      const z=-2.148+.391*abs(k), color=coats[k+1];
      // Uneven ridges and a snow line, rather than stacks of perfect cones.
      const peak=[xx+.48*k,h,z+.226];
      const foot=[],snowline=[];
      for(let i=0;i<10;i++){
        const a=i*PI*.2,r=radius*(.827+rand()*.263);
        const base=[xx+cos(a)*r,-.37,z+sin(a)*r*.79],u=.224+rand()*.215;
        foot.push(base);snowline.push(peak.map((v,j)=>v*(1-u)+base[j]*u));
      }
      for(let j=0;j<10;j++){
        const m=(j+1)%10;
        face(peak,snowline[m],snowline[j],night?0xb5c2f3:0xf0f7ef);
        quad(snowline[j],snowline[m],foot[m],foot[j],color);
      }
    }
    cloud(x-2.17,4.085,-2.459,.863);
    cloud(x+2.618,4.72,-3.126,1.015);
    if(index===0)for(let i=0;i<6;i++){
      const side=i%2?1:-1, zz=-.383+rand()*.34,h=1.46+rand()*.903;
      tree(x+side*(1.372+rand()*2.655),zz,h,i%3===0?yellow:autumn,.818);
    }
    if(night||index===0)for(let i=0;i<17;i++){
      const side=i%2?1:-1;
      const xx=x+(1.263+rand()*2.556)*side,zz=-.181+rand()*.733,h=.817+rand()*.946;
      ball(xx,-.139,zz,.526,.225,.423,coats[i%3],true);
      cylinder(xx,.224,zz,.059,.583,timber,.754,7);
      for(let j=0;j<3;j++)cylinder(xx,h*(.354+j*.224),zz,h*(.233-.028*j),h*.41,night?0x2c596f:green[j],.042,6);
    }
    // Sailing boat in the foreground, clear of the walking path.
    if(index===2){
      for(const s of [-1,1])lilies(x+s*2.817,3.615,12);
      return;
    }
    if(index===0){lilies(x+2.827,3.587,12);return;}
    const side=index%2?1:-1;
    at(x+side*2.453,0,3.612,.2*side,()=>{
      rounded(0,-.145,0,1.132,.198,.441,.216,night?turquoise:0xc15425);
      box(0,.393,0,.038,.901,.038,walnut);
      face([.026,.037,0],[.488,.039,0],[.023,.794,0],ivory);
      face([-.044,.037,0],[-.445,.037,0],[-.044,.632,0],night?0xff9fbd:gold);
    });
  }
  function lamppost(x,z,h,litColor=0xffdd91){
    cylinder(x,h*.43,z,.055,h*.86,ink,.78,8);
    cylinder(x,.12,z,.135,.24,coal);
    cylinder(x,h*.89,z,.151,.33,litColor,1.22,6,0,0,true);
    cylinder(x,h*.89+.212,z,.241,.145,ink,.18,6);
    cylinder(x,h*.89-.18,z,.17,.074,ink);
    dot(x,h*.89+.31,z,.043,brass);
  }
  function lilies(x,z,n){
    for(let i=0;i<n;i++){
      const a=i*2.4,r=rand()*.48,px=x+cos(a)*r,pz=z+sin(a)*r;
      cylinder(px,-.177,pz,.13,.034,pick([0x21916e,0x76ad56,0x41976e]),1,9);
      if(i%3===0)ball(px,-.123,pz,.067,.071,.065,0xff9b96);
    }
  }

  // Hipped roofs: each rib is swept up at the corner, with a second gold lip.
  function roof(x,y,z,w,d,rise,small=false,roofColor=0xffac23) {
    const a=w*.5,b=d*.5,l=small?.04:Math.max(0,a-b*.92);
    const A=[[-a,b],[a,b],[a,-b],[-a,-b]];
    const B=[[-l,0],[l,0],[l,0],[-l,0]];
    const lerp=(a,b,p)=>a+(b-a)*p;
    function point(k,p,t){
      const j=(k+1)%4;
      const ax=lerp(A[k][0],A[j][0],p),az=lerp(A[k][1],A[j][1],p);
      const lift=pow(abs(p*2-1),5)*.33*rise*(1-t);
      return [x+lerp(ax,lerp(B[k][0],B[j][0],p),t),y+lift+rise*(.40*t+.60*t*t),z+lerp(az,lerp(B[k][1],B[j][1],p),t)];
    }
    for(let k=0;k<4;k++){
      const n=Math.round((k%2?d:w)/(small?.22:.174));
      for(let i=0;i<n;i++){
        let u=i/n,h=(i+1)/n;
        for(let t=0;t<3;t++){
          const a=point(k,u,t/3),b=point(k,h,t/3),c=point(k,h,(t+1)/3),e=point(k,u,(t+1)/3);
          quad(a,b,c,e,(i%3===0?0xf79118:roofColor));
          if(i===0||i%2===1)bar(a,e,i===0?.055:.019,i===0?0xffd95c:0xffc543);
          if(t===0){
            bar(a,b,.046,0xfacd43);
            const lower=r=>[r[0],r[1]-.11,r[2]];
            quad(lower(a),lower(b),b,a,0xa04a17);
            bar(lower(a),lower(b),.026,teal);
            if(i===0)dot(a[0],a[1]+.074,a[2],.096,brass);
          }
        }
      }
    }
    if(l>.1){
      bar([x-l-.12,y+rise,z],[x+l+.12,y+rise,z],.092,gold);
      for(const side of [-1,1]){
        cylinder(x+side*l,y+rise+.09,z,.113,.22,brass,1.1,7);
        dot(x+side*l,y+rise+.23,z,.083,gold);
      }
    }else{
      cylinder(x,y+rise+.13,z,.13,.26,brass,.41,9);dot(x,y+rise+.26,z,.085,gold);
    }
  }
  function gallery(w,h,y,z,sections,tower=false){
    const depth=tower?1.47:1.72;
    box(0,y+h/2,z,w-.1,h,depth,0xb12a1b);
    for(const s of [1,-1]){
      const zz=z+(depth/2+.016)*s;
      for(let i=0;i<sections;i++){
        const width=w/sections,px=(i-(sections-1)/2)*width;
        box(px,y+h*.54,zz,width*.75,h*.69,.044,0x5b2624);
        for(let j=-1;j<2;j++)box(px+j*width*.21,y+h*.55,zz+.03*s,.025,h*.6,.023,0xe88332);
        box(px,y+h*.53,zz+.03*s,width*.72,.035,.02,0xf1aa4d);
      }
      for(let j=0;j<=sections;j++)cylinder(-w*.5+j*w/sections,y+h/2,zz+.078*s,.069,h+.08,0xf64e26,1,8);
      box(0,y+h-.05,zz,w+.23,.14,.18,teal);
      box(0,y+h-.073,zz+.088*s,w+.23,.036,.047,0x9adcbf);
      box(0,y+.045,zz,w+.1,.079,.12,0xf3d593);
    }
  }
  function lantern(x,y,z){
    cylinder(x,y+.21,z,.018,.42,brass);
    ball(x,y,z,.186,.206,.18,0xf13711);
    for(const r of [-1,1])cylinder(x,y+r*.164,z,.135,.049,gold);
    cylinder(x,y-.31,z,.032,.21,brass);
  }
  function archway(x,z,scale) {
    const r=scale*.48;
    const outline=new T.Shape();
    outline.moveTo(-r,0);outline.lineTo(-r,scale*.92);
    outline.absarc(0,scale*.92,r,PI,0,true);outline.lineTo(r,0);
    const arch=geometry('gate'+scale,()=>new T.ExtrudeGeometry(outline,{depth:.055,bevelEnabled:false,curveSegments:15}));
    stamp(arch,x,0,z,1,1,1,0x551916);
    for(let k=0;k<2;k++){
      let prev;
      for(let i=0;i<=18;i++){
        const a=PI*i/18,rr=r+.026+.081*k;
        const pt=[x+rr*cos(a),.92*scale+rr*sin(a),z+.079];
        if(i)bar(prev,pt,k?.044:.055,k?0xf8d6a9:0xc78056);
        prev=pt;
      }
      for(const s of [-1,1])box(x+s*(r+.026+.081*k),.46*scale,z+.079,.073,.92*scale,.08,k?0xf8d6a9:0xc78056);
    }
    for(const side of [-1,1]){
      box(x+side*r*.494,.627*scale,z+.063,r*.952,1.24*scale,.027,0x85251c);
      for(let j=0;j<4;j++)for(let k=0;k<3;k++)dot(x+side*r*(.18+.31*k),scale*(.24+.26*j),z+.084,.027,brass);
    }
  }
  function palace(){
    island(0x58bace,0x547e80,0x82998d,-.21);
    rounded(0,-.09,-.62,13.38,.18,8.21,1.91,0xe3cab0);
    for(let i=-8;i<=8;i++)box(i*.7,.005,1,.012,.012,4.5,0xc7ae96);
    for(let i=0;i<7;i++)box(0,.008,-.6+i*.602,11.2,.01,.018,0xc7ae96);
    for(let i=-5;i<=5;i++)box(i*.61,.027,.23,.56,.037,2.37,i%2?0xedd2b0:0xf7dfbd);
    walk(0xf4daba,0xffefce,true);
    // Central vermilion gate with twin eaves.
    box(0,1.05,-2.31,10.34,2.1,2.57,red);
    box(0,.12,-2.31,10.49,.24,2.62,0xc15233);
    box(0,2.1,-2.31,10.53,.19,2.74,0xffd297);
    for(const x of [-1.71,0,1.71])archway(x,-1.013,x?1.08:1.245);
    at(0,0,-3.61,PI,()=>{
      for(const x of [-1.71,0,1.71])archway(x,0,x?1.08:1.245);
      for(const x of [-2.6,-1.002,1.002,2.6])lantern(x,2.79,.146);
    });
    for(let i=-25;i<=25;i++)for(const z of [-1.042,-3.58])box(i*.198,2.25,z,.122,.158,.12,0xfff2d2);
    gallery(6.05,.94,2.22,-2.31,9);
    roof(0,3.14,-2.31,7.52,3.38,.92);
    box(0,3.76,-2.31,5.93,.67,1.725,0xcf3920);
    box(0,3.898,-2.31,6.24,.21,2.17,0x097970);
    for(let j=-7;j<=7;j++)box(j*.392,3.756,-1.367,.064,.42,.101,0xffb741);
    roof(0,4.027,-2.31,6.913,3.46,1.25);
    box(0,2.928,-1.264,.984,.51,.16,brass);
    print(0,2.93,-1.174,.87,.425,'午 门','#ffe492','#1a415b');
    for(const x of [-2.6,-1.002,1.002,2.6])lantern(x,2.79,-1.126);
    for(const s of [-1,1]){
      box(s*4.72,.956,-1.921,1.66,1.91,4.93,red);
      box(s*4.72,1.94,-1.916,1.81,.16,5.075,ivory);
      box(s*4.72,2.24,-1.951,1.211,.643,4.535,0xb12619);
      at(4.72*s,0,-1.91,PI*.5,()=>roof(0,2.559,0,4.56,1.722,.51,true));
      for(const z of [-3.1,-.245]){
        at(s*4.72,0,z,0,()=>{
          gallery(1.52,.925,2.012,0,3,true);
          roof(0,2.926,0,2.49,2.356,.567,true);
          box(0,3.295,0,1.338,.372,1.293,teal);
          roof(0,3.5,0,2.179,2.081,.79,true);
          lantern(.582,2.55,.774);
          lantern(-.582,2.55,.774);
        });
      }
      tree(s*5.82,.736,2.882,s===1?autumn:yellow,.816);
      tree(s*3.245,.435,s>0?3.05:2.39,s===1?yellow:green,.846);
      tree(s*5.98,-1.04,2.93,green,.89);
      for(let i=s>0?1:0;i<3;i++)hedges(s*(3.86+.59*i),.985,.78);
      for(const k of [0,1,2,3,4]){
        const x=s*(2.61+k*.63);
        box(x,.296,3.184,.107,.517,.111,ivory);
        dot(x,.578,3.184,.105,snow);
        if(k!==4)box(x+s*.312,.346,3.184,.62,.087,.091,ivory);
      }
      lilies(s*3.7,4.1,11);
      for(let i=0;i<6;i++){
        const px=s*(2.866+rand()*2.314),pz=1.48+rand()*1.222;
        box(px,.056,pz,.119,.017,.073,pick(autumn),rand()*PI);
      }
    }
    gardenDoor();
    glints(33,0,4.07,9.64,1.26,-.194);
    for(const x of [-2.31,0,2.31]){
      box(x,.018,3.921,1.25,.123,1.836,0xffecbf);
      for(const side of [-1,1]){
        const xx=x+side*.544;
        for(let i=0;i<4;i++){
          box(xx,.218,3.198+i*.493,.107,.38,.11,snow);
          dot(xx,.439,3.198+i*.493,.073,ivory);
        }
        box(xx,.261,3.945,.075,.071,1.54,ivory);
      }
    }
    for(let i=0;i<22;i++){
      const x=(rand()-.5)*7.49;
      ball(x,-.137,-4.06+rand()*.162,.36,.24,.445,shadowLeaf,true);
    }
  }

  function office(x,z,w,h,stories,bays,night=false) {
    const tint=night?0x172044:0x849ca4;
    const frame=night?0x30365f:0xeee8da;
    const win=night?[0x302567,0x5552a7,0x31375c,0x449ddb,0xffba7b,0x1c2652]:[0x5088af,0x619bb9,0x92bed4,0x3e7ca1];
    const step=h/stories;
    box(x,h*.5,z,w,h,1.519,tint);
    for(let i=0;i<stories;i++){
      for(let j=0;j<bays;j++){
        const px=x-w*.5+w*(j+.5)/bays;
        const c=pick(win);
        for(const s of [-1,1])box(px,i*step+.5*step,z+s*.768,w/bays-.067,.815*step,.038,c,0,0,0,night);
        if(night&&j%4===0)glow(px,i*step+.23*step,z+.793,.8*w/bays,.036,.013,pick([0xff8f81,0x5a6ea6,0x45b0cf]));
      }
      box(x,i*step+.01,z,w+.103,.071,1.651,frame);
      for(const s of [-1,1])box(x+s*w*.5,i*step+.54*step,z,.042,.798*step,1.277,pick(win));
    }
    box(x,h,z,w+.153,.11,1.728,frame);
    box(x+.03,h+.122,z,w*.64,.198,.971,tint);
    if(night){
      glow(x,h-.03,z+.864,w+.04,.059,.029,pick([0xfc7b89,0x05f2ec,0xa880fa]));
      cylinder(x+.04,h+.48,z,.018,.78,steel);
      ball(x+.04,h+.899,z,.069,.069,.069,0xf94560,false,true);
    }
  }
  function bench(x,y,z,wood=timber){
    for(let i=0;i<3;i++)box(x,y+.4,z+.153*i,1.54,.09,.129,wood);
    for(let i=0;i<2;i++)box(x,y+.66+i*.168,z-.069,1.54,.137,.074,wood);
    for(const s of [-1,1]){
      box(x+s*.582,y+.35,z-.064,.069,.785,.082,coal);
      box(x+s*.582,y+.19,z+.276,.069,.35,.082,coal);
    }
  }
  function tripod(x,z,h){
    for(let i=0;i<3;i++)bar([x,h,z],[x+cos(i*tau/3)*.51,0,z+sin(i*tau/3)*.51],.038,coal);
    box(x,h,z,.681,.443,.337,ink);
    box(x+.141,h+.226,z,.169,.091,.21,steel);
    cylinder(x,h,z+.206,.163,.216,0x1d2633,1,20,PI/2);
    cylinder(x,h,z+.324,.133,.032,0x4a75a9,1,20,PI/2);
    dot(x+.046,h+.066,z+.351,.036,turquoise);
  }
  function smartphone(x,z,s){
    at(x,0,z,s,()=>{
      for(const [y,w,h,d,c] of [
        [.21,3.69,.385,2.427,0xc4d1d9],[.419,3.59,.116,2.31,snow],
        [2.627,2.22,4.465,.403,steel],[2.61,2.153,4.41,.444,0x91bcd3]]){
        rounded(0,y,0,w,h,d,.195,c);
      }
      box(-.119,3.612,.269,1.396,1.883,.124,0x202c3b);
      box(.368,3.658,.391,.329,1.425,.041,0x51677a);
      for(const [i,j,r] of [[-.301,3.988,.453],[-.36,3.081,.299],[.292,3.081,.188]]){
        for(const [zz,ratio,col] of [[.347,1.045,0x262934],[.446,.92,0x66829e],[.498,.77,ink],[.51,.51,0x23375f],[.54,.32,0x32518f]])
          cylinder(i,j,zz,r*ratio,.098,col,1,28,PI/2);
        dot(i-.077,j+.052,.603,.053,0xb6efff);
        ring(i,j,.576,r*.62,.012,0x469bbd);
      }
      cylinder(.347,3.905,.43,.086,.07,0xffeda1,1,14,PI/2);
      print(-.368,.991,.229,.911,.31,'XIAOMI','#284868');
      box(-1.105,3.117,.032,.046,.591,.161,ink);
    });
  }
  function xiaomi(){
    island(0xb5d1d1,0x819ab1,0x70879b);
    office(-3.471,-2.702,4.816,3.76,4,6);
    office(.813,-3.328,3.851,4.358,5,5);
    office(4.35,-2.72,3.02,3.121,4,4);
    box(.31,1.384,-1.665,6.303,2.568,1.157,0xe9e3d3);
    box(.31,1.161,-1.033,6.156,1.94,.072,0x304558);
    for(let j=0;j<8;j++)box(-2.321+j*.759,1.161,-.984,.067,1.933,.071,steel);
    box(.31,2.222,-.992,6.671,.179,1.111,snow);
    box(.283,3.506,-2.31,1.269,1.258,.421,orange);
    print(.293,3.508,-2.092,1.052,1.064,'mi','#ffffff');
    print(.148,1.551,-.917,2.281,.636,'XIAOMI','#fff9eb');
    for(let i=0;i<3;i++)box(.151,.075+i*.146,.42-i*.352,3.867,.153,.892,0xdcdfdb);
    walk(0xe6e4d9,0xfdf5e9,true);
    smartphone(-3.342,-.356,.19);
    for(const x of [-5.38,5.6]){
      tree(x,.106,3.073,green,.961);
      hedges(x,.743,.943);
      hedges(x-.212,-.75,1.02);
    }
    // An exposure chart and a camera on a rig.
    at(3.493,0,-.413,-.261,()=>{
      for(const s of [-.685,.685])box(s,.952,0,.075,1.953,.089,ink);
      box(0,1.787,0,2.191,1.659,.163,coal);
      const swatches=[0x971e21,0xf69d42,0xfad765,0x239e95,0x4588d2,0x673e80,0x313d7d,0x3c7e45,0xfd4032,0xffcb22,0xfc6c9b,0x57daef,0xfefaf4,0xdad8dc,0xa7adb3,0x87898d,0x67666b,0x252428];
      swatches.forEach((c,i)=>box((i%6-2.5)*.336,2.173-Math.floor(i/6)*.342,.086,.293,.283,.057,c));
      tripod(.644,.862,1.239);
    });
    rounded(0,.072,3.954,11.32,.139,1.445,.69,0x62a879);
    for(const s of [-1,1]){
      hedges(s*4.833,3.629,.769,false,.137);
      hedges(s*4.132,4.073,.55,false,.137);
      lamppost(s*5.774,1.043,1.794);
      bench(s*2.644,.141,3.553);
    }
    for(let i=0;i<24;i++)dot((rand()-.5)*8.23,.18,4.24-.503*rand(),.065,pick([snow,0xffc34d]));
  }
  function house(x,z,w,h,c,step=false){
    const roof=0x414356, yellow=0xffdfa1;
    box(x,h/2,z,w,h,1.39,c);
    box(x,h-.09,z+.701,w+.049,.083,.121,ivory);
    if(step){
      for(let i=0;i<4;i++)box(x,h+.118+.194*i,z,w*(1-i*.202),.222,1.454,c);
      box(x,h+.825,z,w*.434,.113,1.503,snow);
    }else{
      for(const k of [-1,1])face([x-w*.5,h,z+k*.689],[x+w*.5,h,z+k*.689],[x,h+.994,z+k*.689],c);
      for(const s of [-1,1])box(x+w*.25*s,h+.48,z,.147,Math.hypot(w/2,1)+.205,1.583,roof,0,s*Math.atan(w*.5));
    }
    const win=(px,y,ww,hh)=>{
      box(px,y,z+.714,ww+.076,hh+.056,.051,snow);
      box(px,y,z+.749,ww,hh,.043,pick([0x38516a,0x4e7688,0x376374,yellow]));
      box(px,y+.057,z+.781,ww,.023,.033,snow);box(px,y,z+.784,.022,hh,.032,snow);
    };
    win(x,h+.279,.216,.261);
    box(x,.539,z+.722,.516,1.122,.117,ivory);
    box(x,.529,z+.789,.422,1.05,.063,shadowLeaf);
    dot(x+.131,.569,z+.847,.041,gold);
    for(let i=0;i<2;i++)for(const s of [-1,1])win(x+s*w*.21,1.47+i*.812,w*.198,.543);
  }
  function bike(x,z,s=1){
    at(x,0,z,0,()=>{
      for(const side of [-1,1]){
        ring(side*.434*s,.321*s,0,.292*s,.027*s,ink);
        dot(side*.434*s,.321*s,0,.043,steel);
      }
      for(const [a,b] of [
        [[-.434,.321],[.16,.306]],[[.16,.306],[-.142,.694]],[[-.142,.694],[-.434,.321]],
        [[-.142,.694],[.402,.638]],[[.402,.638],[.16,.306]],[[.434,.321],[.378,.839]]
      ])bar([a[0]*s,a[1]*s,0],[b[0]*s,b[1]*s,0],.026*s,ink);
      box(-.141*s,.741*s,0,.26*s,.072*s,.164*s,walnut);
      box(.372*s,.824*s,0,.062*s,.063*s,.361*s,coal);
    });
  }
  function academy() {
    island(0x41b6c9,0x476d79,0x417887,-.21);
    rounded(0,-.092,-.94,13.377,.19,7.497,1.708,0xd0bba8);
    for(let j=-7;j<=7;j++)box(j*.762,.014,.478,.017,.014,4.012,0xc49b81);
    walk(0xe4c9b0,ivory,true);
    const ox=-1.03, z=-2.493;
    at(ox,0,z,0,()=>{
      const brick=0xbf5839;
      box(0,1.636,0,5.085,3.335,2.267,brick);
      for(const k of [-1,1]){
        box(0,3.935,k*.637,5.434,.159,1.982,0x3f5160,0,0,k*.791);
        box(0,3.315,k*1.154,5.296,.103,.181,ivory);
        face([k*2.51,3.31,-1.141],[k*2.51,3.31,1.141],[k*2.51,4.612,0],brick);
      }
      for(let i=-3;i<=3;i++){
        const x=i*.709;
        box(x,1.978,-1.152,.441,1.633,.061,ivory);
        box(x,1.969,-1.192,.352,1.513,.057,0x386677);
        box(x,1.947,-1.225,.033,1.513,.046,ivory);
        for(let k=-1;k<=1;k++)box(x,1.96+k*.391,-1.228,.355,.028,.036,ivory);
        box(x,1.978,1.152,.441,1.633,.061,ivory);
        box(x,1.969,1.192,.352,1.513,.057,0x386677);
        box(x,1.947,1.225,.033,1.513,.046,ivory);
        for(let k=-1;k<=1;k++)box(x,1.96+k*.391,1.228,.355,.028,.036,ivory);
        box(x+.349,1.633,1.19,.109,3.206,.157,0xd17b52);
      }
      box(0,1.127,1.386,1.671,2.27,.454,0xe5d1b2);
      box(0,.836,1.64,.929,1.684,.103,0x4d3629);
      box(0,1.81,1.64,1.789,.101,.321,ivory);
      box(0,2.381,1.463,2.291,.161,.918,ivory);
      print(0,2.091,1.631,1.65,.395,'LEIDEN','#fffdfa','#1b4588');
      face([-.929,2.457,1.791],[.929,2.457,1.791],[0,2.987,1.791],ivory);
      dot(0,2.628,1.803,.129,0x173165);
      cylinder(-1.303,4.801,0,.439,1.086,ivory,1,8);
      cylinder(-1.303,5.18,0,.524,.214,0x517278,.739,8);
      cylinder(-1.303,5.511,0,.369,.574,0x1b3e4b,.77,8);
      cylinder(-1.303,5.948,0,.386,.428,0x588b7e,.37,8);
      cylinder(-1.303,6.312,0,.143,.527,teal,.09,8);
      dot(-1.303,6.638,0,.081,gold);
      for(const s of [-1,1])box(-1.303+s*.144,5.534,.301,.066,.369,.07,ivory);
      cylinder(-1.303,4.792,.422,.441,.114,ink,1,32,PI/2);
      ring(-1.303,4.792,.487,.416,.036,gold,0,true);
      for(let j=0;j<12;j++)dot(-1.303+.334*sin(j*PI/6),4.792+.334*cos(j*PI/6),.494,.024,ivory);
      bar([-1.303,4.79,.517],[-1.205,5.047,.517],.027,ivory,true);
      bar([-1.303,4.79,.517],[-1.505,4.722,.517],.031,gold,true);
      bar([-1.303,4.505,.413],[-1.303,4.505,2.028],.037,brass);
    });
    house(2.751,-2.83,1.946,2.976,0xa9442a,true);
    house(4.72,-2.25,1.803,3.359,0xc76e42);
    // The windmill and canal are condensed into the same miniature as the academy.
    at(-5.168,0,-2.389,0,()=>{
      cylinder(0,.963,0,1.025,1.918,0x983f28,.81);
      cylinder(0,2.723,0,.887,1.638,0xc7764d,.728);
      cylinder(0,3.581,0,.73,.22,0x155049);
      cylinder(0,3.93,0,.755,.591,0x364353,.348);
      cylinder(0,1.935,0,1.237,.171,walnut);
      cylinder(0,2.367,0,1.204,.081,ivory);
      cylinder(0,3.365,0,.726,.111,ivory);
      for(let i=0;i<16;i++){
        const x=1.148*cos(i*PI/8),z=1.148*sin(i*PI/8);
        box(x,2.16,z,.048,.46,.048,ivory);
        bar([x,1.873,z],[.804*x,1.3,.804*z],.027,walnut);
      }
      for(let i=0;i<6;i++){
        const a=i*PI/3;
        box(sin(a)*.948,.971,cos(a)*.948,.287,.589,.131,ivory,a);
        box(sin(a)*.988,.971,cos(a)*.988,.183,.476,.131,0x315266,a);
      }
      cylinder(0,3.604,.793,.159,.478,walnut,1,10,PI/2);
    });
    tree(5.138,.166,3.34,green,.89);
    tree(-5.792,.105,2.176,green,.768);
    for(const s of [-1,1]){hedges(s*4.7,.771,.76);lamppost(s*4.427,1.094,2.133);}
    studioEasel();bike(4.006,.548,.861);
    glints(44,0,3.81,9.42,1.42,-.202);
    for(const x of [-4.81,-2.997,-1.193,1.158,2.91,4.87]){
      cylinder(x,.083,3.068,.085,.548,ink,1,9);
      cylinder(x,.336,3.068,.122,.09,ivory,1,9);
    }
    // A nod to Leiden's guest lecturer, not a portrait.
    at(2.821,0,-.273,-.189,()=>{
      for(const s of [-1,1])box(s*.632,.832,0,.072,1.734,.093,walnut);
      box(0,1.258,0,1.767,1.142,.125,timber);
      box(0,1.258,.06,1.636,1.023,.055,0x124743);
      print(0,1.446,.094,1.51,.542,'E = mc²','#fff4d2');
      print(0,1.003,.094,1.521,.267,'EINSTEIN  1920','#abe9cd');
    });
  }
  function sails(){
    for(let i=0;i<4;i++){
      const a=i*PI/2;
      const pt=(u,v,d=0)=>[cos(a)*u-sin(a)*v,sin(a)*u+cos(a)*v,d];
      bar(pt(0,0),pt(1.854,0),.083,0x512f2b,false,true);
      bar(pt(.52,.338),pt(1.843,.338),.039,timber,false,true);
      quad(pt(.851,.02),pt(1.822,.02),pt(1.822,.329),pt(.851,.329),ivory);
      for(let j=0;j<7;j++){
        const x=.546+j*.212;
        bar(pt(x,0,.012),pt(x,.341,.012),.024,walnut,false,true);
      }
    }
    cylinder(0,0,0,.213,.227,red,1,12,PI/2);
    dot(0,0,.139,.106,gold);
  }
  function boat(){
    rounded(0,0,0,2.259,.326,.871,.435,0x813c23);
    rounded(0,.168,0,2.283,.085,.88,.436,ivory);
    rounded(0,.23,0,2.107,.058,.741,.369,walnut);
    for(let i=-1;i<=1;i++)box(i*.461,.281,0,.18,.069,.676,0xdd965e);
    ball(.606,.415,0,.2,.193,.231,0xb75b31);
    ball(.715,.61,-.016,.137,.154,.143,0xd57527);
    box(.897,.612,-.013,.208,.048,.133,orange);
    dot(.764,.661,.105,.024,ink);
  }

  function monitor(x,y,z,w,h,night,kind) {
    const dark=night?0x10152e:ink;
    box(x,y-.307*h,z-.165,w*.124,h,.222,steel);
    box(x,y-.788*h,z,w*.471,.134,.674,night?0x716298:steel);
    box(x,y,z,w+.176,h+.178,.243,dark);
    glow(x,y,z+.124,w,h,.025,night?0x141a39:0x14334a);
    const u=w*.5, a=h*.5;
    if(kind==='display')return;
    if(kind==='cells'){
      for(let i=0;i<11;i++){
        const cx=x+((i%4)-1.48)*w*.249,cy=y+(.29-Math.floor(i/4)*.301)*h;
        const color=pick([0x3be2cb,0xa4f470,0x8a92fd,0xff7796,0x28c7fd]);
        const theta=rand()*PI;
        let start;
        for(let j=0;j<=17;j++){
          const ang=j*tau/17,dx=cos(ang)*w*.086,dy=sin(ang)*w*.049;
          const pt=[cx+cos(theta)*dx-sin(theta)*dy,cy+sin(theta)*dx+cos(theta)*dy,z+.16];
          if(j>0)bar(start,pt,.018,color,true);
          start=pt;
        }
        ball(cx,cy,z+.152,.064,.076,.022,color,false,true);
      }
    }else{
      for(let i=0;i<10;i++) {
        const n=2+(i%3);
        let cursor=x-u+.098+(.151*(i%3));
        for(let j=0;j<n;j++){
          const width=w*(.068+.115*rand());
          glow(cursor+width/2,y+a*.839-i*h*.091,z+.161,width,.046,.023,pick([0xff926d,0x48e5f9,0x7ffbc7,0xd09bfd]));
          cursor+=width+.087;
        }
      }
      for(let i=0;i<6;i++){
        const ht=(.14+rand()*.213)*h;
        glow(x+w*(.193+i*.048),y-h*.399+ht/2,z+.154,w*.03,ht,.022,i%2?0x50e4e8:0xb881ff);
      }
      for(let j=0;j<2;j++)ring(x+w*.317,y+.222*h,z+.151,(.109+j*.034)*h,.021,0x60fcef,0,true);
    }
  }
  function plant(x,z,s,night=false,y=0){
    cylinder(x,y+.219*s,z,.263*s,.458*s,night?steel:ivory,1.27,11);
    cylinder(x,y+.46*s,z,.301*s,.053*s,walnut);
    for(let j=0;j<13;j++){
      const a=j*2.39996,r=s*(.08+rand()*.275);
      const end=[x+r*cos(a),y+(.62+rand()*.54)*s,z+r*sin(a)];
      bar([x,y+.418*s,z],end,.023*s,teal);
      ball(...end,.106*s,.221*s,.113*s,pick(night?[0x4fb9a8,0x618dcd,0x79d69c]:green),true);
    }
  }
  function consoleDesk(night){
    const base=night?0x393456:0xecf3f3,frame=night?0x272644:0x85a4b2;
    for(const x of [-3.08,3.08]){
      box(x,.861,-.683,1.491,1.769,1.689,frame);
      for(let i=0;i<3;i++){
        box(x,.377+i*.527,.181,1.397,.485,.141,base);
        box(x,.454+i*.527,.275,.541,.053,.083,steel);
      }
    }
    box(0,1.813,-.647,8.486,.207,2.219,night?0x282440:timber);
    if(night)glow(0,1.819,.465,8.471,.057,.043,0x2ddcf1);
    for(let j=0;j<3;j++)for(let i=0;i<14;i++)box(-.441+.125*i,1.957,-.232+j*.143,.112,.057,.112,night?pick([0xfe94ee,0x3dd6e8,0x8471bd]):ivory);
    cylinder(-2.993,2.125,.067,.165,.443,orange);
    ring(-3.159,2.14,.067,.112,.033,orange);
    cylinder(-2.993,2.35,.067,.147,.017,walnut);
  }
  function lab(){
    island(0xadd4d6,0x639799,0xd1eff1);
    rounded(0,.025,-1.791,12.248,.12,5.555,.721,0xd3ece5);
    box(0,2.118,-3.823,10.284,4.264,.368,0x99b2c8);
    for(let j=0;j<5;j++){
      const x=(j-2)*1.957;
      box(x,2.175,-3.571,1.81,3.686,.158,0x78bfce);
      box(x,3.167,-3.458,1.772,1.394,.106,0x91dbe9);
      box(x,2.425,-3.428,1.892,.068,.193,ivory);
      box(x-.91,2.213,-3.428,.12,4.05,.187,snow);
    }
    box(0,4.257,-3.611,10.499,.247,.879,snow);
    glow(0,4.133,-3.212,9.79,.078,.15,0x8bf4fe);
    for(const s of [-1,1]){
      at(s*5.171,0,-1.712,-s*.343,()=>{
        for(const k of [-1,1])box(k*.879,1.981,0,.108,3.798,.725,steel);
        for(let j=0;j<4;j++){
          const y=.66+j*.91;
          box(0,y,0,1.787,.118,.815,snow);
          for(let i=0;i<4;i++){
            const x=i*.373-.547,h=.29+.242*rand();
            cylinder(x,y+h/2+.088,0,.144,h,pick([snow,0xa4ddff,0x69ced8,ivory]));
            cylinder(x,y+h+.12,0,.092,.141,pick([orange,teal,ink]));
            box(x,y+.227,.138,.161,.173,.028,snow);
          }
        }
      });
    }
    walk(0xdff0eb,0x92c4c8,true);
    consoleDesk(false);
    monitor(.903,3.697,-1.159,3.876,2.08,false,'cells');
    box(.983,5.116,-1.54,3.954,.689,.153,0x10334c);
    print(.983,5.113,-1.446,3.62,.611,'BIBM 2026','#ceffeb');
    for(let i=0;i<4;i++){
      const x=2.891+i*.258;
      cylinder(x,2.376,-.12,.086,.831,0x9ce2f0);
      cylinder(x,2.158,-.113,.09,.355,pick([0xfead4e,0xe16578,0x29cccc]));
      cylinder(x,2.821,-.117,.109,.116,steel);
    }
    box(3.277,2.243,-.148,1.191,.094,.381,ivory);
    plant(-4.97,.413,1.46);plant(5.366,.488,1.912);
    // A short DNA sculpture on the front plinth.
    for(const s of [-1,1]){
      const x=s*3.972;
      rounded(x,.171,3.661,2.511,.264,1.101,.443,ivory);
      if(s===-1)for(let i=0;i<3;i++){
        box(x,.42+i*.15,3.59,1.221,.131,.742,[0x5e9dcc,orange,ivory][i],i*.295);
      }
      if(s===1)for(let i=0;i<17;i++){
        const p=(i,s)=>[x-.88+.11*i,.7+sin(i*.538)*s*.219,3.561+cos(i*.538)*s*.222];
        if(i%2===0)bar(p(i,-1),p(i,1),.025,teal);
        if(i<16)for(const t of [-1,1])bar(p(i,t),p(i+1,t),.041,t>0?orange:0x286aa7);
      }
    }
  }
  // The garden passage is a fictional hiding place, off to the side of the walk.
  function gardenDoor(){
    at(3.515,0,1.121,-.08,()=>{
      for(const s of [-1,1]){
        box(s*.79,.57,-.12,.41,1.14,.41,0xac331c);
        box(s*.79,.1,.083,.41,.16,.067,0xdb9b6a);
        box(s*.585,.31,.108,.131,.62,.073,0xffd189);
        hedges(s*1.124,.053,.524);
      }
      box(0,.394,-.17,1.25,.762,.353,0x301c28);
      cylinder(0,.594,-.171,.55,.374,0x301c28,1,30,PI/2);
      for(let i=0;i<16;i++){
        const a=(i+.5)*PI/16;
        box(.587*cos(a),.597+.585*sin(a),.108,.126,.12,.079,i%2?0xf5b675:0xffce89,0,a);
      }
      box(0,1.226,-.092,2.161,.136,.614,0x733e30);
      for(let i=-8;i<=8;i++) cylinder(i*.127,1.309,-.092,.068,.633,0x48656c,1,8,PI/2);
      for(const s of [-1,1])dot(s*1.036,1.37,-.093,.078,brass);
      box(0,.038,.176,1.097,.07,.282,0xf3cc9b);
    });
  }
  function billboard(w,h,draw) {
    const panel=document.createElement('canvas');
    panel.width=768;panel.height=Math.round(panel.width*h/w);
    const pen=panel.getContext('2d');
    draw(pen,panel.width,panel.height);
    const map=new T.CanvasTexture(panel);
    map.colorSpace=T.SRGBColorSpace;
    map.anisotropy=4;
    const face=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}));
    face.applyMatrix4(base);current.add(face);
  }
  function watchPanel(p,w,h){
    p.fillStyle='#091727';p.fillRect(0,0,w,h);
    p.font='bold 46px "Microsoft Yahei",sans-serif';p.fillStyle='#d5ffeb';p.fillText('手表助手',40,67);
    p.font='bold 24px monospace';p.fillStyle='#6ce4dc';p.fillText('WATCH  /  07 DAYS',488,62);
    p.lineWidth=2;p.strokeStyle='#1d3b51';
    for(let j=0;j<7;j++){p.beginPath();p.moveTo(39,101+j*35);p.lineTo(w-39,101+j*35);p.stroke();}
    for(let j=0;j<14;j++){
      const n=58+61*(1+sin(j*3.232+cos(j)*3.4));
      p.fillStyle='#215184';p.fillRect(40+j*51,313-n,29,n);
    }
    p.beginPath();
    for(let i=0;i<240;i++){
      const v=(i%60)/60;
      const y=196-(Math.sin(v*18.849)*.184+Math.exp(-((v-.42)**2)*216)-.36*Math.exp(-((v-.504)**2)*540))*84;
      p.lineTo(40+2.86*i,y);
    }
    p.strokeStyle='#63f9ce';p.lineWidth=7;p.shadowBlur=12;p.shadowColor=p.strokeStyle;p.stroke();
  }
  function strungWatch(x,y,z,apple){
    at(x,y,z,.283,()=>{
      const strap=apple?0xed6c28:0x454d75;
      bar([0,1.405,0],[0,1.759,0],.023,0x71e3ec,true);
      for(const s of [-1,1]){
        box(0,s*.951,0,.582,.92,.173,strap);
        for(let j=0;j<7;j++)box(0,s*(.64+j*.105),.092,.482,.028,.01,apple?0xffb960:0x22233c);
      }
      if(apple){
        box(0,0,0,1.005,1.191,.289,0xead1ac);
        box(0,0,.158,.899,1.076,.058,ink);
        cylinder(.536,.209,0,.122,.09,brass,1,16,0,PI/2);
        for(let i=0;i<3;i++)ring(0,0,.214,.148+i*.092,.03,[0x66defb,0xb0fd50,0xff6042][i],0,true);
      }else{
        for(const [d,r,c] of [[0,.618,0x8998b2],[.093,.557,0x1c2948],[.114,.449,0x121b2c]])cylinder(0,0,d,r,.186,c,1,32,PI/2);
        ring(0,0,.22,.437,.021,0x63eec8,0,true);
        print(0,.148,.23,.643,.12,'GARMIN','#d2e7fd');
        print(0,-.094,.23,.773,.342,'08:24','#edffff');
      }
    });
  }
  function travelArcana(){
    const palettes=[['#2b2356','#c892fc'],['#062740','#84fde3'],['#3c1e44','#ffb76c']];
    for(const i of [-1,1,0]){
      at(i*.83,i?-.14:.113,i?.112:.263,-i*.22,()=>{
        const [bg,tint]=palettes[i+1];
        box(0,0,-.058,1.119,1.952,.094,0x68558e);
        billboard(1.095,1.927,(p,w,h)=>{
          p.fillStyle=bg;p.fillRect(0,0,w,h);p.strokeStyle=tint;p.fillStyle=tint;
          p.lineWidth=14;p.strokeRect(17,17,w-34,h-34);p.lineWidth=4;p.strokeRect(41,41,w-82,h-82);
          p.font='52px Georgia';p.textAlign='center';
          p.fillText(['XVII','XIX','XVIII'][i+1],w/2,124);
          for(let n=0;n<27;n++){
            const x=95+(n*73)%581,y=171+(n*171)%511;
            p.fillRect(x,y,10,10);
          }
          p.translate(w/2,477);p.lineWidth=9;
          for(let n=0;n<24;n++){
            p.rotate(PI/12);p.beginPath();p.moveTo(0,204);p.lineTo(0,n%2?234:276);p.stroke();
          }
          p.beginPath();p.arc(0,0,166,0,tau);p.fill();
          if(i!==0){p.fillStyle=bg;p.beginPath();p.arc(i*61,-41,159,0,tau);p.fill();}
          p.translate(-w/2,-477);p.strokeStyle=tint;p.lineWidth=10;p.fillStyle=bg;
          for(let j=0;j<3;j++){
            p.beginPath();p.moveTo(63,926+j*52);p.lineTo(95,865+j*56);p.lineTo(181,749+j*108);
            p.lineTo(242,801+j*98);p.lineTo(407,606+j*150);p.lineTo(545,814+j*65);
            p.lineTo(647,720+j*99);p.lineTo(w-63,840+j*97);p.lineTo(w-63,1110);p.lineTo(63,1110);p.closePath();p.fill();p.stroke();
          }
          p.font='bold 100px "Microsoft YaHei",sans-serif';p.fillStyle=tint;
          p.fillText(['星 夜','问山河','潮 汐'][i+1],w/2,1250);
        });
      });
    }
  }
  function cyber(){
    island(0x232342,0x41395c,0x67528a);
    const towers=[[-5.21,-2.814,1.423,4.953],[-3.718,-3.338,1.513,6.352],[-1.781,-3.489,2.063,4.425],[.371,-3.531,1.845,5.457],[2.081,-3.603,1.364,3.876],[3.614,-3.202,1.515,6.195],[5.133,-2.561,1.294,4.091]];
    for(const [x,z,w,h] of towers)office(x,z,w,h,Math.max(4,Math.floor(h/.615)),4,true);
    for(let i=-6;i<=6;i++){
      glow(i,.009,0,.015,.013,5.72,0x554481);
      if(abs(i)<4)glow(0,.009,i,11.281,.014,.012,0x4c4874);
    }
    walk(0x493e64,0x93759a,true);
    glow(0,.108,3.029,13.11,.032,.057,0x60e6ff);
    glow(0,.117,1.187,13.11,.01,.051,0xff8bc8);
    consoleDesk(true);
    monitor(-1.415,3.571,-1.221,4.065,1.979,true,'display');
    at(-1.415,3.571,-1.073,0,()=>billboard(4.062,1.975,watchPanel));
    strungWatch(-3.891,3.386,-.13,false);
    strungWatch(-2.512,3.386,-.019,true);
    glow(-3.2,5.143,-.06,1.937,.047,.084,0x70f8ee);
    at(2.635,3.426,-.896,-.185,travelArcana);
    print(2.597,4.957,-.694,2.667,.529,'WENSHANHE','#ffd381','#171938');
    for(const s of [-1,1]){
      const x=s*5.01;
      box(x,1.654,-.567,1.432,3.221,1.896,0x29203c);
      for(let j=0;j<8;j++){
        box(x,.238+j*.373,.429,1.262,.327,.183,0x302e59);
        for(let i=0;i<3;i++)glow(x-.371+i*.158,.279+j*.375,.526,.084,.056,.016,pick([0xfb729c,0x00eeee,0xffad64]));
        glow(x+.277,.279+j*.375,.526,.395,.055,.016,0x666f99);
      }
      glow(x,3.302,-.449,1.35,.091,1.736,s<0?0xff619f:turquoise);
      plant(x,.715,1.007,true);
      rounded(s*3.804,.14,3.824,3.023,.264,1.051,.521,0x343054);
      if(s<0)continue;
      for(let i=0;i<6;i++){
        const px=s*3.741+(i-2.5)*.36,h=rand()*.83+.326;
        box(px,h/2+.263,3.812,.226,h,.329,0x635486);
        glow(px,h+.281,3.812,.236,.093,.339,[0x5cffeb,0xff7d9e,0xffc87a][i%3]);
      }
    }
    for(let i=0;i<5;i++)glow(-1.36+i*.679,-.449,4.651,.516,.061,.046,0x50dfff);
  }
  function laptop(){
    cylinder(0,.239,0,.09,.433,steel);
    cylinder(0,.055,0,.354,.092,coal);
    cylinder(0,.463,0,.433,.123,ink);
    const edge=0x50e6fc;
    for(const s of [-1,1]){
      box(s*.79,.376,.79,.114,.745,.539,0x52426f);
      glow(s*.79,.386,1.063,.029,.651,.011,0x9dc0fc);
    }
    rounded(0,.778,.765,1.894,.114,.839,.088,0x362e5f);
    glow(0,.769,1.19,1.762,.041,.013,edge);
    box(0,.872,.757,1.031,.054,.593,steel);
    for(let j=0;j<4;j++)glow(0,.904,.649+j*.061,.854,.011,.039,j%2?0xae97e6:edge);
    box(0,1.189,1.086,1.113,.679,.071,0x62518d,0,0,.16);
    glow(0,1.526,1.145,1.063,.021,.031,edge);
    print(0,1.193,1.165,.622,.334,'</>','#c4faff');
    cylinder(.705,1.011,.831,.127,.316,0xf3912b);
    cylinder(.705,1.174,.831,.106,.023,0x42222d);
    ring(.838,1.023,.831,.082,.021,0xff932a);
  }
  function seat(pos){
    const f=Math.max(0,Math.min(1,1+(pos-(chapters.length-1))/.071));
    return f*f*(3-2*f);
  }
  function skyVan(x,y,z,color,prop){
    at(x,y,z,0,()=>{
      for(let j=0;j<4;j++){
        const a=j*PI/2,px=.492*cos(a),pz=.492*sin(a);
        bar([0,0,0],[px,0,pz],.033,steel);
        ring(px,.076,pz,.255,.049,0xaa84ef,PI/2);
        dot(px,.068,pz,.055,ivory);
      }
      ball(0,0,0,.335,.195,.267,steel);
      glow(0,.018,.266,.34,.059,.04,color);
      if(prop)ball(0,-.143,0,.105,.092,.113,coal);
    });
  }

  function courtyardLights(set) {
    const lamp=group();
    lamp.position.set(-4.07,0,1.98);
    set.add(lamp);
    batch(lamp,()=>{
      cylinder(0,.128,0,.34,.24,ink,1,8);
      cylinder(0,.92,0,.077,1.72,walnut);
      for(const y of [.269,1.53,1.71])cylinder(0,y,0,.123,.082,brass);
      cylinder(0,1.765,0,.401,.104,ink,1,8);
      ball(0,2.22,0,.488,.483,.488,0xee361a,false,true);
      for(let i=0;i<8;i++){
        const a=i*PI/4;
        at(0,2.22,0,a,()=>{
          for(let k=-3;k<3;k++){
            const p=t=>[0,.491*sin(t*.35),.495*cos(t*.35)];
            bar(p(k),p(k+1),.012,0xffb052,true);
          }
        });
      }
      cylinder(0,2.682,0,.45,.141,coal,.52,8);
      cylinder(0,2.78,0,.133,.098,gold);
      dot(0,2.867,0,.073,brass);
      for(const s of [-1,1]){
        cylinder(s*.341,1.54,0,.034,.356,red);
        dot(s*.341,1.712,0,.065,brass);
      }
    });
    // Only the lanterns and water reflections brighten. Keep the daylight
    // materials shared by all five islands.
    const lights=batch(group(),()=>{
      for(const x of [-2.6,-1.002,1.002,2.6])ball(x,2.79,-1.126,.203,.204,.198,0xffa031,false,true);
      for(const s of [-1,1]){
        for(const dx of [-.582,.582])ball(s*4.72+dx,2.55,.529,.205,.214,.205,0xffad40,false,true);
        for(let i=0;i<5;i++)glow(s*(3.55+.19*cos(i*2)), -.182,3.434+i*.211,.63-.084*i,.013,.072,0xffce68);
        for(let j=0;j<6;j++)glow(s*(.858+j*.369),3.738,-1.38,.157,.215,.024,0xffbf59);
        for(let j=0;j<8;j++)glow(s*(.289+j*.371),3.084,-1.011,.257,.047,.042,0xffa33b);
        for(let j=0;j<3;j++)glow(s*(4.397+j*.326),2.417,.565,.184,.28,.043,0xffc558);
      }
      ball(-4.07,2.22,1.98,.499,.492,.499,0xffc15c,false,true);
    });
    const mat=lights.children[0].material=unlit.clone();
    mat.transparent=true;mat.depthWrite=false;
    set.add(lights);
    const flotilla=[];
    for(let i=0;i<6;i++){
      const paper=batch(group(),()=>{
        cylinder(0,0,0,.137,.315,0xff872e,1.356,8,0,0,true);
        cylinder(0,-.11,0,.153,.082,0xffcf70,1.09,8,0,0,true);
        cylinder(0,.159,0,.189,.017,0xffcc83,1,8,0,0,true);
        ball(0,-.18,0,.061,.079,.061,0xffdf71,false,true);
      });
      set.add(paper);flotilla.push(paper);
    }
    return (t,a)=>{
      const power=a.lantern;
      lights.visible=power>.002;
      mat.opacity=power;
      flotilla.forEach((g,i)=>{
        g.visible=lights.visible;
        if(!g.visible)return;
        const f=(t*.079+i*.378+.1)%1;
        const s=i%2?1:-1;
        g.position.set(s*(3.6+.47*(i%3)+.574*sin(f*4+i)),2.17+4.98*f,.771+sin(i));
        g.rotation.z=s*.12*cos(t+i);
        g.scale.setScalar(power*Math.min(1,f*6,(1-f)*6)*(.9+.23*(i%2)));
      });
    };
  }

  function studioEasel(){
    at(-3.245,0,1.046,.1,()=>{
      for(const s of [-1,1])bar([s*.57,.045,.04],[s*.08,2.15,0],.052,timber,false,true);
      bar([0,.029,-.568],[0,1.951,0],.052,walnut,false,true);
      box(0,1.349,.048,1.568,1.276,.1,walnut);
      box(0,1.349,.11,1.492,1.201,.071,gold);
      box(0,1.35,.15,1.352,1.052,.036,0xffdd96);
      ball(.316,1.555,.179,.2,.2,.016,0xfb6123,false,true);
      box(0,.995,.18,1.333,.313,.026,0x427589);
      for(let i=0;i<4;i++){
        const x=-.545+i*.213,h=[.317,.464,.346,.271][i];
        box(x,1.144+h*.5,.187,.208,h,.03,[ink,walnut,0x205767,ink][i]);
        box(x,1.144+h,.191,.155,.155,.03,ink,0,PI*.25);
        for(const s of [-1,1])glow(x+s*.041,1.291,.21,.039,.087,.009,0xffdf9a);
      }
      for(let i=0;i<3;i++)glow(.313+.061*sin(i*5),1.083-.077*i,.211,.285-.052*i,.021,.01,0xffce8a);
      box(0,.679,.088,1.768,.096,.298,timber);
      cylinder(.611,.852,.254,.113,.264,teal);
      for(let i=-1;i<=1;i++)bar([.613,.961,.252],[.606+i*.131,1.278,.284],.022,ivory);
    });
  }
  function academyClock(set){
    const pendulum=group();
    pendulum.position.set(-2.333,4.505,-.465);
    batch(pendulum,()=>{
      bar([0,0,0],[0,-.831,0],.031,0xf4bb53,true);
      cylinder(0,-.82,0,.162,.077,0xffbd44,1,20,PI/2,0,true);
      ring(0,-.82,.05,.102,.015,0xfff6b4,0,true);
    });
    set.add(pendulum);
    return t=>{pendulum.rotation.z=.284*sin(t*PI);};
  }

  function studioPup(set){
    const pup=group(),head=group(),tail=group();
    set.add(pup);pup.add(head,tail);
    pup.position.set(-3.788,.284,3.827);pup.rotation.y=.54;
    head.position.set(0,1.129,.147);
    tail.position.set(-.285,.488,-.273);
    const fur=0xcf7437,honey=0xffb466,curl=0x984023,eye=0x27172a;
    batch(pup,()=>{
      ring(0,.027,0,.735,.035,0x4feadd,PI/2,true);
      ball(0,.481,0,.427,.529,.426,fur);
      ball(0,.497,.24,.281,.378,.214,honey);
      cylinder(0,.768,0,.363,.128,0x25d3bd,1,16,0,0,true);
      dot(0,.736,.382,.085,gold);
      for(const s of [-1,1]){
        ball(.361*s,.25,-.109,.213,.278,.263,fur);
        ball(.226*s,.252,.311,.132,.27,.138,fur);
        ball(.228*s,.126,.383,.164,.118,.174,honey);
      }
    });
    batch(head,()=>{
      ball(0,.141,0,.564,.489,.454,fur);
      for(let j=-3;j<=3;j++)dot(.135*j,.498-.025*j*j,.139,.189,honey);
      for(const s of [-1,1]){
        for(let j=0;j<3;j++)ball(s*(.51+.067*sin(j)),.224-j*.192,.023,.193,.231,.213,j===1?0xae5226:curl);
        dot(s*.21,.112,.426,.086,eye);
        dot(s*.21-.02,.147,.497,.03,snow);
        ball(s*.101,-.055,.422,.156,.129,.14,honey);
      }
      ball(0,.016,.558,.087,.057,.05,eye);
      ball(0,-.194,.498,.065,.083,.041,0xff807e);
    });
    batch(tail,()=>{
      bar([0,0,0],[-.416,.236,-.12],.079,fur);
      dot(-.462,.26,-.125,.168,honey);
    });
    return (t,a)=>{
      const hover=a.accent==='pet';
      head.rotation.z=.077*sin(t*2.14)+(hover?.27:0);
      tail.rotation.z=.47*sin(t*(hover?13:6));
      pup.position.y=.284+(hover?.087*(1-cos(t*8)):0);
    };
  }

  // BLCU: the stone entrance frames the tree-lined avenue. The two
  // side paths compress the campus into a single walkable diorama.
  function campusGate(){
    const stone=0xeadbc3,trim=0xc3a986,rim=0xfff1d4;
    function arch(cx,r,spring,lift,top){
      at(cx,0,-3.73,0,()=>{
        for(const k of [-1,1]){
          box(k*(r+.277),top/2,0,.554,top,.698,stone);
          box(k*(r+.277),.193,0,.631,.377,.835,trim);
          box(k*(r+.277),.408,0,.63,.071,.83,rim);
          for(let i=1;i<top/.386;i++)box(k*(r+.277),i*.386,.351,.543,.012,.008,trim);
        }
        const edge=(i,z,d=0)=>{
          const a=PI*i/20;
          return [(r+d)*cos(a),spring+(lift+d)*sin(a),z];
        };
        for(let i=0;i<20;i++){
          const a=edge(i,.35),b=edge(i+1,.35);
          quad(a,[a[0],top,.35],[b[0],top,.35],b,stone);
          quad(edge(i+1,-.35),[b[0],top,-.35],[a[0],top,-.35],edge(i,-.35),stone);
          quad(a,b,edge(i+1,-.35),edge(i,-.35),trim);
          quad(edge(i,.355),edge(i,.355,.133),edge(i+1,.355,.133),edge(i+1,.355),i%2?0xcaae86:0xd2b990);
        }
        for(const k of [-1,1])box(k*(r+.066),spring/2,.357,.132,spring,.035,trim);
        box(0,top,0,2*r+1.223,.11,.845,trim);
        box(0,top+.092,0,2*r+1.308,.094,.898,rim);
      });
    }
    arch(0,2.34,2.144,.77,4.16);
    for(const k of [-1,1])arch(k*4.15,.653,1.75,.58,2.98);
    print(0,3.571,-3.354,3.43,.804,'北京语言大学','#372c24');
    // The main building is visible in perspective through the central arch.
    box(-.155,1.392,-4.522,4.91,2.788,.448,0xe0c8a4);
    box(-.155,2.842,-4.522,5.111,.108,.561,0x665a4c);
    for(let row=0;row<5;row++)for(let col=-5;col<=5;col++){
      const x=-.155+col*.418,y=.272+row*.493;
      box(x,y,-4.287,.274,.311,.032,0x537581);
      box(x,y-.161,-4.264,.323,.027,.052,rim);
    }
    box(-.155,.399,-4.259,.83,.811,.112,0x384f55);
    box(-.155,.857,-4.202,1.025,.091,.29,rim);
    for(const k of [-1,1]){
      box(k*1.73,.334,-3.58,1.15,.66,.298,0x735848);
      for(let j=0;j<6;j++)box(k*(1.26+j*.185),.356,-3.422,.045,.65,.024,brass);
      ball(k*1.27,.763,-3.58,.093,.093,.093,gold);
    }
  }
  function planeTree(x,z,h,side,scale=1){
    const bark=0x957c53,join=h*.414;
    cylinder(x,join*.5,z,.151,join,bark,.73,8);
    cylinder(x,.423,z,.16,.846,0xf5efda,.862,8);
    for(let k=0;k<4;k++){
      const dx=cos(k*PI*.5+.56)*.86*scale;
      const dz=sin(k*PI*.5+.56)*.7*scale;
      const joint=[x+dx*.53,join+.41+rand()*.55,z+.54*dz];
      bar([x,join-.073,z],joint,.095,bark);
      bar(joint,[x+dx,h*.847,z+dz],.063,0xb6a680);
    }
    const shades=[0x1d7653,0x349051,0x73b744,0x9bcb48,0xc4d85b];
    for(let j=0;j<18;j++){
      const a=j*2.4, up=j/18, w=scale*(.63+rand()*.404);
      const spread=(1.19-.84*up)*scale;
      ball(x+cos(a)*spread+side*.15,h-.94+1.16*up,z+sin(a)*spread,
        w,w*.827,w*.886,shades[Math.min(4,Math.floor(up*4.3+rand()*.5))],true);
    }
  }
  function flagPost(x,z,side,colors){
    at(x,0,z,.27,()=>{
      cylinder(0,.107,0,.177,.211,0x78878c);
      cylinder(0,1.161,0,.035,2.33,0xcedce0);
      dot(0,2.337,0,.071,brass);
      bar([0,2.17,0],[side*.671,2.17,0],.027,steel);
      for(let j=0;j<3;j++)box(side*.357,2.004-j*.321,0,.624,.325,.038,colors[j]);
    });
  }
  function readingDesk(){
    at(-3.46,0,.37,.28,()=>{
      for(const side of [-1,1]){
        box(side*.762,.458,0,.143,.885,.612,walnut);
        box(side*.762,.087,0,.213,.129,.916,timber);
      }
      box(0,.811,0,2.294,.144,1.077,walnut);
      // Open book, sloping pages and two rows of colour-coded words.
      for(const k of [-1,1]){
        const page=(u,y,d=0)=>[k*u,.943+.105*u+.746*y+d,.462-.69*y];
        const strip=(a,b,lo,hi,d,c)=>quad(page(a,lo,d),page(b,lo,d),page(b,hi,d),page(a,hi,d),c);
        strip(0,1.091,0,1.181,0,0x097b74);
        strip(.014,1.009,.042,1.102,.038,snow);
        quad(page(.011,0),page(1.009,0),page(1.009,.042,.038),page(.011,.042,.038),ivory);
        strip(.135,.58,.871,.948,.061,k===1?teal:orange);
        for(let j=0;j<3;j++){
          const y=.717-.199*j;
          strip(.13,.345,y,y+.082,.058,[0x5aa79f,0x5191ba,brass][j]);
          strip(.387,.896-j*.052,y,y+.059,.058,steel);
        }
      }
      box(0,1.374,.061,.066,1.213,.069,brass,0,0,-.736);
      box(0,.813,.559,.129,.376,.043,red);
    });
  }
  function campusSports(set){
    const rigs=[],balls=[];
    for(let i=0;i<3;i++){
      const frame=batch(group(),()=>{
        if(i===0){
          box(0,1.289,-1.365,.142,2.549,.158,teal);
          bar([0,1.467,-1.365],[0,2.421,-.881],.074,teal);
          box(0,2.438,-.916,1.801,1.126,.129,snow);
          for(const k of [-1,1]){
            box(k*.859,2.438,-.839,.08,1.095,.026,teal);
            box(0,2.438+k*.509,-.839,1.736,.08,.026,teal);
            box(k*.338,2.34,-.838,.032,.476,.033,red);
            box(0,2.34+k*.231,-.838,.685,.031,.033,red);
          }
          ring(0,2.124,-.457,.376,.053,orange,PI/2);
          for(let j=0;j<10;j++){
            const a=j*tau/10;
            for(const k of [-1,1])bar([cos(a)*.354,2.126,-.457+sin(a)*.354],[cos(a+k*.61)*.24,1.69,-.457+sin(a+k*.61)*.24],.012,snow);
          }
          ring(0,1.69,-.457,.24,.017,snow,PI/2);
          box(0,.09,-.626,1.453,.024,1.608,0xd97747);
          ring(0,.105,.133,.701,.024,ivory,PI/2);
        }else{
          const h=i===1?1.59:2.09, color=i===1?0x14787a:orange;
          for(const k of [-1,1]){
            cylinder(k*1.514,h/2,0,.049,h+.314,color);
            cylinder(k*1.514,.283,0,.103,.523,color);
          }
          for(let j=0;j<5;j++)box(0,h-.148*j,0,3.014,j?.017:.074,.032,j?ink:snow);
          for(let j=-9;j<=9;j++)box(j*.15,h-.31,0,.012,.588,.012,ink);
          box(0,.098,0,3.223,.018,.054,snow);
        }
      });
      frame.position.set(4.52,0,-.64);
      const ballModel=batch(group(),()=>{
        if(i===0){
          dot(0,0,0,.288,0xf57923);
          ring(0,0,0,.286,.015,0x702f1b);
          ring(0,0,0,.286,.015,0x702f1b,PI/2);
          at(0,0,0,PI/2,()=>ring(0,0,0,.286,.015,0x702f1b));
        }else if(i===1){
          dot(0,-.195,0,.123,ivory);
          cylinder(0,-.113,0,.127,.079,ink);
          for(let j=0;j<9;j++){
            const a=j*tau/9;
            bar([cos(a)*.085,-.104,sin(a)*.085],[cos(a)*.234,.34,sin(a)*.234],.046,snow);
          }
          ring(0,.293,0,.227,.024,ivory,PI/2);
        }else{
          dot(0,0,0,.295,snow);
          for(const k of [-1,1])ring(0,.096*k,0,.258,.051,k===1?gold:0x25579d,PI/2);
        }
      });
      set.add(frame,ballModel);
      rigs.push(frame);balls.push(ballModel);
    }
    return (_,motion)=>{
      const {shot:t,sport:i}=motion,ball=balls[i];
      for(let j=0;j<3;j++)rigs[j].visible=balls[j].visible=i===j;
      if(!i){
        // Pass through the hoop, then bounce to a stop on the near sideline.
        const u=Math.min(t/.54,1),v=Math.max(0,(t-.54)/.46);
        const height=u<1?.392+1.732*u+7.24*u*(1-u):.392+1.732*(1-v)**6+.94*abs(sin(2*PI*v))*(1-v);
        ball.position.set(4.52-1.286*(1-u)+v*v*1.07,height,.583-1.68*u+v*v*1.533);
      }else{
        ball.position.set(3.421+2.155*t,.419+(i===1?2.366:2.911)*sin(PI*t),.556-2.31*t);
      }
      ball.rotation.z=(i===1?.63:.314)-t*(i===1?PI*.43:tau*1.582);
    };
  }
  function blcu(){
    island(0x98c464,0x718c69,0x4a6d57);
    walk(0xd8bb91,0xffe6b9,true);
    box(0,.017,0,3.408,.041,9.632,0x788893);
    for(const z of [-4.11,-2.941,-1.771,-.601,.569,3.49,4.52])box(0,.043,z,.067,.012,.52,ivory);
    for(let j=-4;j<=4;j++)box(j*.35,.048,-2.562,.205,.018,.607,snow);
    for(const k of [-1,1]){
      box(k*1.704,.051,0,.064,.118,9.622,ivory);
      box(k*1.934,.023,0,.413,.048,9.496,0xc7bfae);
      for(let j=0;j<8;j++)box(k*1.934,.043,j*.663-4.406,.413,.013,.017,0xb4a890);
    }
    campusGate();
    for(const k of [-1,1]){
      planeTree(k*4.925,-2.884,k<0?4.96:4.386,k,1.072);
      planeTree(k*3.668,-2.343,4.77,k,.9);
      planeTree(k*2.705,-.895,3.75,k,.738);
      for(const x of [2.661,3.803,4.88,5.635]){
        const z=x>5?3.54:3.95;
        hedges(k*x,z,.753);
        for(let j=0;j<7;j++){
          const offset=rand()*.81-.4;
          ball(k*x+offset,.292+rand()*.166,z+rand()*.366,.089,.113,.109,pick([0xfffce5,0xff9d25,0xda3c45]),true);
        }
      }
    }
    for(const [i,colors] of [[0,[0x1064ac,snow,red]],[1,[red,ivory,0x218854]],[2,[ink,red,gold]],[3,[red,snow,0x294495]]]){
      const k=i%2?1:-1;
      flagPost(k*1.948,i<2?-2.053:.637,-k,colors);
    }
    for(let i=0;i<47;i++){
      const z=rand()*6.7-3.52;
      if(z>1&&z<3)continue;
      box((rand()>.5?1:-1)*(1.226+rand()*.43),.055,z,.04+rand()*.116,.016,.062,pick([mint,gold,brass]),rand()*PI);
    }
    // A small globe in the planting beds nods to the international campus.
    at(-5.43,0,-1.017,0,()=>{
      cylinder(0,.285,0,.706,.552,0xe7c997,.83);
      ball(0,1.385,0,.885,.885,.885,0x058e8a,true);
      for(let i=0;i<5;i++)at(0,0,0,i*PI/5,()=>ring(0,1.385,0,.875,.029,gold));
      for(const y of [-.415,0,.415])ring(0,1.385+y,0,sqrt(.774-y*y),.032,brass,PI/2);
      hedges(0,0,.986);
    });
    bench(-5.409,0,.407);
    bike(-3.668,-1.368,1.256);
    readingDesk();
    rounded(4.52,.043,-.64,3.729,.078,3.437,.192,0x368d8a);
    for(const k of [-1,1]){
      box(4.52+k*1.625,.09,-.64,.045,.017,3.036,ivory);
      box(4.52,.09,-.64+k*1.5,3.292,.017,.045,ivory);
    }
  }

  const spacing=22.16;
  const chapters=[
    {name:'Wumen',draw:palace,variant:0,animate:courtyardLights},
    {name:'BLCU',draw:blcu,variant:5,animate:campusSports},
    {name:'Beijing',draw:xiaomi,variant:1},
    {name:'Rapenburg',draw:academy,variant:2,animate:academyClock},
    {name:'LeidenLab',draw:lab,variant:3},
    {name:'NightCity',draw:cyber,variant:4,animate:studioPup}
  ];
  const world=group(), sets=new Map();
  function cloud(x,y,z,s){
    for(const [dx,dy,r] of [[-.6,.01,.383],[-.142,.17,.53],[.391,.136,.383],[.728,0,.216]]) {
      ball(x+dx*s,y+dy*s,z,r*s,r*s*.752,r*s*.834,0xfdfbf3);
    }
  }
  // Emissive details ride on the actual object, so they also work when the camera orbits.
  function cuesFor(draw,set){
    const cues=[];
    function detail(key,x,y,z,angle,shape){
      const g=group();
      g.position.set(x,y,z);g.rotation.y=angle;
      batch(g,shape);
      set.add(g);
      for(const mesh of g.children){
        const m=mesh.material=mesh.material.clone();
        m.transparent=true;m.depthWrite=false;
        cues.push({key,g,m});
      }
    }
    if(draw===palace){
      detail('light',-4.07,2.22,1.98,0,()=>{
        for(const y of [-.351,.351])ring(0,y,0,.378,.021,0xffe088,PI/2,true);
      });
      detail('cat',3.515,0,1.121,-.08,()=>{
        for(const s of [-1,1])glow(s*.527,.304,.164,.048,.6,.033,0xffdf74);
        for(let j=0;j<20;j++){
          const a=j*PI/20,b=a+PI/20;
          bar([.527*cos(a),.604+.527*sin(a),.164],[.527*cos(b),.604+.527*sin(b),.164],.025,0xffe687,true);
        }
        for(let j=0;j<3;j++){
          const x=-.22-j*.32,z=.511+j*.357;
          at(x,.074,z,-.55,()=>{
            ball(0,0,.043,.116,.009,.089,0xffb441,false,true);
            for(let k=-1;k<=1;k++)ball(k*.105,0,-.081+.031*k*k,.044,.01,.055,0xffb441,false,true);
          });
        }
      });
      detail('cat',3.501,.56,1.247,-.08,()=>{
        ball(0,0,0,.172,.123,.021,0xffcd63,false,true);
        for(let i=-1.5;i<=1.5;i++){
          ball(i*.132,.197-i*i*.041,0,.058,.073,.021,0xffe595,false,true);
        }
      });
    }
    if(draw===blcu){
      detail('corpus',-3.46,.88,.37,.28,()=>{
        glow(0,0,.47,2.07,.045,.035,0xffce4d);
        glow(0,-.133,.47,.119,.266,.035,0xffac3a);
      });
      detail('court',4.52,.105,-.64,0,()=>{
        for(const x of [-1,1])for(const z of [-1,1]){
          glow(1.42*x,0,1.5*z,.46,.012,.052,0xffdd69);
          glow(1.625*x,0,1.289*z,.054,.012,.43,0xffdd69);
        }
      });
    }
    if(draw===xiaomi)detail('camera',3.493,1.787,-.413,-.261,()=>{
      for(const x of [-1,1])for(const y of [-1,1]){
        glow(.912*x,.739*y,.167,.275,.044,.03,0xb8ffff);
        glow(1.034*x,.631*y,.167,.044,.238,.03,0xb8ffff);
      }
    });
    if(draw===xiaomi)detail('phone',-3.342,0,-.356,.19,()=>{
      ring(-.301,3.988,.602,.438,.034,0xa7f8ff,0,true);
      ring(-.36,3.081,.602,.301,.022,0xa7f8ff,0,true);
      glow(.912,2.569,.245,.025,3.612,.02,0xf5ffff);
    });
    if(draw===academy){
      detail('clock',-2.333,4.792,-1.974,0,()=>ring(0,0,0,.447,.026,0xffe67a,0,true));
      detail('easel',-3.245,1.349,1.046,.1,()=>{
        for(const s of [-1,1])glow(s*.744,0,.155,.023,1.187,.021,0xffe67a);
      });
      detail('mill',-5.168,3.604,-1.143,0,()=>ring(0,0,0,.176,.046,0xffda8f,0,true));
      detail('history',2.821,1.187,-.273,-.189,()=>glow(0,0,.112,1.28,.033,.013,0xffd88f));
    }
    if(draw===lab)detail('channels',.903,3.697,-.949,0,()=>{
      for(const i of [-1,0,1])glow(1.456+i*.13,.821,0,.091,.141,.02,[0xfdf8d5,0x75ffad,0x77abff][i+1]);
    });
    if(draw===lab)detail('scope',-2.33,1.949,-.429,0,()=>{
      ring(0,0,0,.803,.033,0x3ffbdf,PI/2,true);
    });
    if(draw===cyber){
      detail('pet',-3.788,.298,3.827,0,()=>ring(0,0,0,.802,.023,0xffda84,PI/2,true));
      detail('watch',-3.891,3.386,.15,0,()=>ring(0,0,0,.548,.025,0x82ffed,0,true));
      detail('travel',2.635,3.426,-.896,-.185,()=>{
        for(const s of [-1,1]){
          glow(s*.54,.113,.274,.031,1.935,.014,0xffdb88);
          glow(0,.113+.961*s,.274,1.081,.035,.014,0xffdb88);
        }
      });
    }
    return cues;
  }
  function make(index) {
    if(!chapters[index]||sets.has(index))return;
    const {name,draw,variant,animate}=chapters[index];
    seed=125+variant*873;
    const set=group();
    set.name=name;
    set.position.x=spacing*index;
    world.add(set);
    const islands=group(), moving=group();
    set.add(islands,moving);
    batch(islands,draw);
    if(draw===lab){
      const scope=cast.scope;
      scope.scale.setScalar(1.335);
      scope.position.set(-.141,1.904-1.521*1.335,-.638+.477*1.335);
      set.add(scope);
    }
    const bridge=group();
    if(index<chapters.length-1){
      set.add(bridge);batch(bridge,()=>crossing(index-1));
      for(const child of bridge.children)child.material=child.material.clone();
    }
    const prop=group();
    if(draw===academy){
      batch(moving,boat);
      batch(prop,sails);
      prop.position.set(-5.168,3.604,-1.336);
      set.add(prop);
    }
    if(draw===cyber){batch(prop,laptop);set.add(prop);}
    if(draw===cyber)batch(moving,()=>skyVan(0,0,0,turquoise,true));
    if(draw===xiaomi)batch(moving,()=>{
      for(let j=0;j<4;j++){
        const a=j*PI/2;
        const pos=t=>[cos(t)*.345,sin(t)*.345,0];
        bar(pos(a),pos(a+.248),.018,0xffd574,true);
        bar(pos(a),pos(a-.248),.018,0xffd574,true);
      }
    });
    if(draw===lab)batch(moving,()=>glow(0,0,0,3.742,.023,.025,0x8affe7));
    const clouds=group();
    set.add(clouds);
    if(variant<3)batch(clouds,()=>{
      if(draw!==academy)cloud(-4.833,4.373+(draw===xiaomi?.735:.348),-3.21,.942);
      cloud(3.646,draw===xiaomi?5.73:5.61,-3.378,1.173);
    });
    const animateProp=animate?.(set);
    sets.set(index,{set,draw,variant,animateProp,moving,bridge,clouds,prop,cues:cuesFor(draw,set)});
  }
  function update(pos,time,motion) {
    const nearby=Math.round(pos);
    make(nearby);
    if(Math.abs(nearby-pos)>.001)make(pos>nearby?nearby+1:nearby-1);
    for(const [i,{set,draw,variant,animateProp,moving,bridge,clouds,prop,cues}] of sets){
      const delta=abs(i-pos);
      const bridgeFraction=pos-i;
      const travel=bridgeFraction>.001&&bridgeFraction<.999;
      set.visible=delta<.999;
      if(!set.visible)continue;
      animateProp?.(time,motion);
      for(const {key,g,m} of cues){
        const strength=motion.accent===key?1:.38+.62*(.5+.5*cos(time*2.78))**2;
        m.opacity=.12+.87*strength;
        if(key==='cat'&&g.position.y>0){
          g.visible=!motion.hide;g.scale.setScalar(.87+.24*strength);
        }
        if(key==='mill')g.scale.setScalar(.88+.4*strength);
      }
      bridge.visible=travel;
      if(travel){
        const t=Math.min(1,Math.min(bridgeFraction,1-bridgeFraction)*9.4);
        for(const mesh of bridge.children){
          const transparent=t<1;
          if(mesh.material.transparent!==transparent){
            mesh.material.transparent=transparent;
            mesh.material.needsUpdate=true;
          }
          mesh.material.opacity=t*t*(3-2*t);
          mesh.castShadow=t>.5&&mesh.material.isMeshLambertMaterial;
        }
      }
      if(draw===academy){
        prop.rotation.z=.59-motion.wind;
        moving.position.set(.82+sin(time*.361)*1.767,-.059+.033*sin(time*1.7),4.024);
        moving.rotation.y=sin(time*.842)*.042;moving.rotation.z=.032*cos(time*1.41);
      }
      if(draw===cyber){
        moving.position.set(-5.227+sin(time*.75)*.55,5.022+.319*cos(time*1.278),.638);
        const sit=seat(pos)*(1-motion.away);
        prop.visible=sit>0;
        prop.scale.y=Math.max(.001,sit);
        prop.position.set(-.479,.054,2.121);
      }
      if(draw===xiaomi){
        moving.position.set(-3.52,3.988,.692);
        moving.rotation.z=.069*sin(time*.775);
      }
      if(draw===lab)moving.position.set(.903,3.697+.88*sin(time*1.58),-.978);
      clouds.position.x=.306*sin(time*.396+variant);
      clouds.position.y=.11*sin(time*.528+.62*variant);
    }
  }
  // Reuse the face, eyes and human figure. Rigid bone pivots keep the
  // silhouette while the shoes and four paws take separate steps.
  function walkers(){
    const leo=group(),coat=group(),lulu=group(),body=group(),paws=[],plume=group();
    function rig(item,container,x,y,z) {
      item.position.sub(v(x,y,z));
      container.add(item);
    }
    for(const key of ['leo','head','left','right','forearm','humanEye'])rig(cast[key],coat,.02,.07,1.09);
    cast.head.attach(cast.humanEye);
    for(const leg of [cast.left,cast.right])leg.scale.y=1.169;
    for(const item of [cast.left,cast.right,cast.head,cast.leo,cast.forearm])item.position.y+=.18;
    cast.head.scale.setScalar(.935);
    const pupilRest=cast.humanEye.position.clone();
    leo.add(coat);
    for(const key of ['lulu','eyes','pupil'])rig(cast[key],body,1.606,.066,1.11);
    cast.lulu.attach(cast.eyes);
    cast.eyes.attach(cast.pupil);
    const eye=cast.pupil.position.clone();
    const dark=0x545f74,gray=0x687082,light=0x7b8599;
    batch(body,()=>{
      ball(0,.634,-.253,.397,.399,.629,gray);
      ball(0,.707,.011,.407,.436,.356,gray);
      ball(0,.612,.217,.332,.352,.206,light);
      for(let i=0;i<10;i++){
        const a=i*tau/10;
        ball(.316*sin(a),.662+.056*cos(a),.307*cos(a),.137,.247,.126,i%3?gray:light);
      }
      ball(0,.589,-.617,.391,.396,.388,gray);
    });
    batch(plume,()=>{
      let prev=[0,0,0];
      for(let j=1;j<=12;j++){
        const u=j/12,p=[.48*sin(u*2.1),.978*u+.088*sin(u*PI),-.494*sin(u*2.976)];
        const width=.139+.094*sin(2.41*u);
        bar(prev,p,width*.9,dark);
        ball(...p,width,width*1.061,width,j>10?light:j>5?gray:dark);
        prev=p;
      }
    });
    body.add(plume);plume.position.set(.082,.713,-.808);
    lulu.add(body);
    for(let i=0;i<4;i++){
      const paw=group();
      paw.position.set(i%2?.21:-.21,.57,i<2?.132:-.631);
      batch(paw,()=>{
        cylinder(0,-.193,0,.103,.463,gray,1.371);
        ball(0,-.46,.068,.152,.115,.194,gray);
        for(let j=-1;j<=1;j++)ball(j*.069,-.496,.19,.063,.066,.083,light);
      });
      paws.push(paw);lulu.add(paw);
    }
    const travelers=group();
    travelers.add(leo,lulu);
    leo.scale.set(.689,.758,.723);lulu.scale.setScalar(.878);
    // Ground contact for small details which are too fine for the shadow map.
    const cv=document.createElement('canvas');cv.width=cv.height=96;
    const cx=cv.getContext('2d'),fade=cx.createRadialGradient(48,48,3,48,48,48);
    fade.addColorStop(0,'rgba(40,22,30,.32)');fade.addColorStop(1,'rgba(35,19,26,0)');
    cx.fillStyle=fade;cx.fillRect(0,0,96,96);
    const mat=new T.MeshBasicMaterial({map:new T.CanvasTexture(cv),transparent:true,depthWrite:false});
    const grounding=[leo,lulu].map((actor,i)=>{
      const pad=new T.Mesh(new T.PlaneGeometry(i?1.32:1.64,i?1.56:1),mat);
      travelers.add(pad);pad.rotation.x=-PI/2;
      return pad;
    });
    world.add(travelers);
    const blink=(t,period)=>1-.95*pow(Math.max(0,cos(t*tau/period)),148);
    function move(distance,t,gait,heading,phase,lookX,lookY,view,motion){
      const step=sin(phase),antic=cos(phase);
      travelers.position.x=spacing*distance+motion.x;
      travelers.position.z=motion.z;
      const pos=distance%1, midway=sin(pos*PI)**2;
      const offset=(1-midway)*.41;
      leo.position.set(-.479,.058,2.045+offset*.191);
      lulu.position.set(.968+.037*sin(t*.74),.058,2.286-.034*midway);
      const sit=seat(distance)*(1-motion.away);
      const facing=(motion.yaw??heading*1.4)*gait;
      leo.rotation.y=((view*.68-.04)*(1-gait)+facing)*(1-sit);
      lulu.rotation.y=(view*.68-.176)*(1-gait)+facing;
      const {hide,peek,catStride}=motion;
      if(hide>0){
        const turn=Math.min(1,hide*3);
        const slip=Math.max(0,Math.min(1,(hide-.68)*3.125));
        lulu.position.x+=(3.51-motion.x-lulu.position.x)*Math.min(hide*1.32,1);
        lulu.position.z+=(1.04-motion.z-lulu.position.z)*hide*hide+.3*peek;
        lulu.position.y+=.038*abs(sin(catStride))-.092*slip;
        const orientation=Math.atan2(2.54-motion.x,-.66-motion.z);
        lulu.rotation.y+=(orientation-lulu.rotation.y)*turn;
        lulu.rotation.y+=(Math.sign(orientation||1)*PI-orientation)*slip;
        if(peek>0)lulu.rotation.y=-.12;
        lulu.scale.setScalar(.878*(1-slip)+.44*peek);
      } else lulu.scale.setScalar(.878);
      grounding[1].scale.setScalar(1-hide*.78);
      for(let j=0;j<2;j++)grounding[j].position.copy((j?lulu:leo).position).y=.058;
      const rest=(1-gait)*(1-sit);
      const hello=sin(PI*motion.greeting)**2*rest;
      const pat=sin(PI*motion.stroke)**2*(1-hide);
      const glance=rest*(.7*pat+.13*sin(.74*t));
      coat.position.y=.073*abs(antic)*gait+.009*sin(t*2)-.456*sit;
      coat.rotation.z=step*gait*.036-.034*hello;
      cast.leo.rotation.y=.044*step*gait;
      cast.head.rotation.y=lookX*.28+.047*step*gait+glance;
      cast.head.rotation.x=lookY*.168+.033*gait*antic+sit*(.215+.036*cos(t*2.28))+.4*pat+.069*hello;
      cast.head.rotation.z=.024*sin(t*1.18)+.077*hello;
      cast.humanEye.position.set(pupilRest.x+lookX*.011,pupilRest.y-lookY*.012,pupilRest.z);
      cast.humanEye.scale.y=blink(t+1.36,4.69);
      cast.forearm.rotation.x=step*gait*.405-sit*(.97+.056*sin(t*9))-.154*hello;
      cast.forearm.rotation.z=hello*(2.29-.29*sin(motion.greeting*tau*3))+.042*sin(t*1.82);
      cast.right.rotation.x=step*gait*.514-sit*1.128;
      cast.left.rotation.x=-step*gait*.514-sit*1.128;
      body.position.y=.051*gait*abs(sin(phase*1.42))+.013*cos(t*1.83)+.039*pat;
      const curious=pat*.27+.047*cos(t*1.37);
      cast.lulu.rotation.y=lookX*.466-.135+.056*sin(t*.89);
      cast.lulu.rotation.x=lookY*.263+.046*sin(t*2.13)-.215*pat;
      cast.lulu.rotation.z=-lookX*.137+curious;
      cast.pupil.position.set(eye.x+motion.gazeX*.031,eye.y-motion.gazeY*.024,eye.z);
      cast.eyes.scale.y=blink(t+2.52,5.19)*(1-.906*pat);
      plume.rotation.y=sin(t*1.78)*.448+.25*pat;
      plume.rotation.x=-.163-.151*sin(t*1.294);
      plume.rotation.z=.095*sin(t*1.044)+.15*pat;
      paws.forEach((paw,i)=>{
        paw.rotation.x=(hide>0?.83*sin(catStride):gait*sin(phase*1.42))*([1,-1,-1,1][i])*.61;
        if(i===0)paw.rotation.x-=pat*1.31;
      });
    }
    return move;
  }
  return {world,make,update,move:walkers(),spacing};
};
