/* Two original procedural watch models. Dials are painted from the selected
   record; the case selector changes hardware, never the data provenance. */
window.wristModel=({T,host,$,$$,tr,clamp,step,obj,mat,flat,texture,group,mesh,box,round,panel,drum,ring,tube,text,fuse,aim,aimAt,auto,update,options})=>{
  const pi=Math.PI,tau=pi*2;
  const steel=mat(0x828789,.85,.24),ti=mat(0xd6c6af,.83,.28),metal=mat(0x47484c,.95,.29);
  const gold=mat(0xff9535,.83,.23),black=mat(0x0b0c0e,.43,.3),mirror=mat(0x0b111b,.63,.11);
  const mid=mat(0x262b2c,.33,.51),dark=mat(0x15191b,.14,.69);
  const strap=mat(0xd54213,.025,.68),rib=mat(0xf15c18,.03,.63);
  const led=flat(0x8decac),pointer=flat(0xbddbd0);
  const catalog={},hasDesk=options.type==='desk';
  let selected=hasDesk?'garmin':'both';
  let record={steps:8240,resting_hr:56,total_min:464,active:43,day:'2026-12-14'};
  let fields={metric:'steps',series:[6,8,4,9,5,7,8],i:6};
  const dials=[];
  function dialCanvas(apple){
    let redraw;
    const material=texture(768,apple?901:768,(g,w,h)=>{
      redraw=()=>{
        g.clearRect(0,0,w,h);g.save();
        const arc=(x,y,r,a,b,thick,c)=>{
          g.beginPath();g.arc(x,y,r,a,b);g.strokeStyle=c;g.lineWidth=thick;g.stroke();
        };
        const segment=(x,y,a,b,d,c)=>{
          g.beginPath();g.moveTo(x,y);g.lineTo(a,b);g.strokeStyle=c;g.lineWidth=d;g.stroke();
        };
        const label=(str,x,y,s,color='#ebfcff',font='bold',align='center')=>{
          g.textAlign=align;g.textBaseline='middle';g.font=font+' '+s+'px Arial, sans-serif';
          g.fillStyle=color;g.fillText(str,x,y);
        };
        const rr=(x,y,width,height,r,c)=>{
          g.fillStyle=c;g.beginPath();g.roundRect(x,y,width,height,r);g.fill();
        };
        const scale=fields.metric;
        const shown=record[scale],steps=record.steps;
        const duration=v=>Math.floor(v/60)+':'+String(Math.round(v)%60).padStart(2,'0');
        const formatted=shown==null?'–':scale==='total_min'?duration(shown):String(Math.round(shown));
        const title=({steps:'STEPS',resting_hr:'REST BPM',total_min:'SLEEP',active:'ACT MIN'})[scale];
        const colors={steps:'#60f1c8',resting_hr:'#ff856b',total_min:'#a9baff',active:'#ffbc56'};
        const color=colors[scale],date=record.day||'';
        const max=Math.max(1,...fields.series.filter(Number.isFinite));
        const graph=(x,y,dx,height)=>{
          fields.series.forEach((v,j)=>{
            const h=v==null?3:Math.max(6,height*v/max);
            rr(x+dx*j,y-h,dx*.56,h,dx*.18,j===fields.i?color:v==null?'#383d4e':'#375962');
          });
        };
        g.beginPath();
        if(apple)g.roundRect(0,0,w,h,159);else g.arc(384,384,383,0,tau);
        g.clip();
        const bg=g.createLinearGradient(45,24,375,h);
        bg.addColorStop(0,apple?'#15222a':'#172229');bg.addColorStop(.44,'#070e16');bg.addColorStop(1,'#020508');
        g.fillStyle=bg;g.fillRect(0,0,w,h);
        if(!apple){
          for(let i=0;i<60;i++){
            const a=tau*i/60,r=i%5?343:326;
            segment(384+Math.cos(a)*r,384+Math.sin(a)*r,384+Math.cos(a)*359,384+Math.sin(a)*359,i%5?3:6,i%5?'#506374':'#e2edf0');
          }
          arc(384,384,310,pi*.76,pi*2.24,15,'#23343d');
          arc(384,384,310,pi*.76,pi*(.76+1.48*(shown==null?0:Math.min(1,shown/max))),15,color);
          label('GARMIN',384,144,39,'#f3f3f3','bold');
          label(date.slice(5).replace('-','   /   '),384,203,29,'#a6b2b5','bold');
          label(formatted,384,325,formatted.length>5?112:148,'#ebfcff','bold');
          label(title,384,423,33,color,'bold');
          graph(248,550,41,88);
          segment(252,577,516,577,2,'#425755');
          label('HR   '+(record.resting_hr??'–'),377,624,37,'#fa9b74');
        }else{
          label(date.slice(5).replace('-',' / '),105,110,38,'#f88542','bold','left');
          label('10:08',674,108,69,'#ffffff','bold','right');
          const rings=[[record.active,65,'#fa335a','#371225'],[steps,11000,'#98ef3a','#203319'],[record.total_min,540,'#44dbea','#0d3540']];
          g.lineCap='round';
          rings.forEach(([val,limit,c,bg],j)=>{
            const r=146-j*44;
            arc(236,357,r,0,tau,38,bg);
            if(val!=null&&val>0)arc(236,357,r,-pi*.5,Math.min(val/limit,.989)*tau-pi*.5,38,c);
          });
          label(title,446,271,36,color,'bold','left');
          label(formatted,446,358,formatted.length>4?62:79,'#f6faff','bold','left');
          label((record.resting_hr??'–')+' BPM',446,447,36,'#f67b7c','bold','left');
          rr(58,581,652,206,56,'#171f29');
          graph(99,735,85,111);
          label('APPLE WATCH',384,840,29,'#b3bdc7','bold');
        }
        g.restore();
      };
      redraw();
    });
    dials.push(()=>{redraw();material.map.needsUpdate=true;});
    return material;
  }
  function sensors(p,apple){
    const bg=apple?black:mid;
    drum(p,bg,0,0,-.406,.892,.135,72);
    drum(p,mirror,0,0,-.49,.754,.081,72);
    ring(p,steel,0,0,-.533,.716,.012);
    for(let i=0;i<8;i++){
      const a=i*pi/4,x=Math.sin(a)*.419,y=Math.cos(a)*.419;
      drum(p,metal,x,y,-.54,.12,.04,24);
      drum(p,i%2?mat(0x243a44,.52,.185):led,x,y,-.566,.072,.012,24);
    }
    drum(p,black,0,0,-.531,.234,.06);
    ring(p,steel,0,0,-.567,.201,.019);
    text(p,apple?'WATCH  •  TITANIUM':'GARMIN   /   GPS','#777e81',0,-1.014,-.41,1.106,.125,pi);
  }
  // A band follows an ellipse behind the case. Separate cross pieces on
  // the adjustment half leave genuine, see-through holes, not black paint.
  function band(p,apple){
    const W=apple?.782:.725,rad=apple?2.87:3.018,depth=apple?2.04:2.16;
    const start=apple?.582:.695;
    const map=a=>[rad*Math.sin(a),depth*(Math.cos(a)-1)+.095];
    const point=(a,x,t)=>{
      const [y,z]=map(a);return [x,y+t*Math.sin(a),z+t*Math.cos(a)];
    };
    function strip(x1,x2,a,b,thickness,m){
      const segments=Math.ceil((b-a)*14),coords=[],idx=[];
      for(let j=0;j<=segments;j++){
        const k=j*4,u=a+(b-a)*j/segments;
        for(const [x,d] of [[x1,1],[x2,1],[x2,-1],[x1,-1]])coords.push(...point(u,x,d*thickness));
        if(j===0)idx.push(0,2,1,0,3,2);
        if(j===segments)idx.push(k,k+1,k+2,k,k+2,k+3);
        if(j>0)for(let i=0;i<4;i++){
          const q=k+i,r=k+(i+1)%4;
          idx.push(q-4,r-4,q,r-4,r,q);
        }
      }
      const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(coords,3));geo.setIndex(idx);geo.computeVertexNormals();
      const g=geo.toNonIndexed();
      g.setAttribute('uv',new T.BufferAttribute(new Float32Array(g.attributes.position.count*2),2));
      return mesh(p,g,m);
    }
    const rubber=apple?strap:dark;
    const end=tau-start;
    const side=apple?.134:.234;
    strip(-W,W,start,3.358,.105,rubber);
    for(const d of [-1,1]){
      const a=d<0?-W:side,b=d<0?-side:W;
      strip(a,b,3.358,end,.105,rubber);
      for(const n of [0,1])strip((W-.081-n*.052)*d-.013,(W-.081-n*.052)*d+.013,start,end,.11,apple?rib:mid);
    }
    for(let i=0;i<13;i++){
      const a=3.358+(end-3.358)/13*i;
      strip(-side,side,a,a+(end-3.358)/13*.57,.105,rubber);
    }
    for(const s of [-1,1]){
      const [y,z]=map(start);
      box(p,rubber,0,s*(y-.123),z+.104,W*2,.375,.338,.071,-s*.61);
      box(p,apple?ti:steel,0,s*(y-.283),z+.19,W*2.35,.169,.268,.07,-s*.509);
    }
    if(apple){
      for(let i=0;i<58;i++){
        const a=start+.032+i*(end-start)/58;
        const [y,z]=point(a,0,.087).slice(1);
        if(a>3.358){
          for(const d of [-1,1])box(p,rib,d*.434,y,z,.591,.098,.098,.045,-a);
        }else box(p,rib,0,y,z,1.495,.119,.127,.051,-a);
      }
    }else{
      for(let i=0;i<26;i++){
        const a=start+.05+i*.098;
        const [y,z]=point(a,0,.107).slice(1);
        box(p,mid,0,y,z,1.123,.087,.049,.022,-a);
      }
    }
    const [by,bz]=map(pi-.126);
    for(const d of [-1,1]){
      box(p,apple?ti:steel,d*(W+.049),by,bz,.136,.77,.378,.063);
      box(p,apple?ti:steel,0,by+.319*d,bz-.175,2*W,.109,.131,.051);
    }
    box(p,metal,0,by,bz-.219,.095,.704,.118,.033);
  }
  function garmin(){
    const p=group(obj);
    p.userData.unit='garmin';catalog.garmin=p;
    band(p,false);sensors(p,false);
    for(const d of [-1,1]){
      for(const s of [-1,1]){
        box(p,mid,d*.809,s*1.588,-.151,.313,.745,.57,.112,-s*.39,0,d*s*.179);
        drum(p,steel,d*.815,s*1.784,-.281,.156,.363,24,0,0,pi/2);
        drum(p,black,d*.99,s*1.784,-.281,.067,.04,12,0,0,pi/2);
      }
    }
    for(const [r,d,z,m] of [[1.58,.396,-.17,mid],[1.64,.468,.056,dark],[1.623,.079,.274,steel],[1.649,.19,.393,metal],[1.613,.114,.502,mid],[1.388,.097,.55,black],[1.29,.046,.58,mirror]])drum(p,m,0,0,z,r,d,96);
    ring(p,steel,0,0,.54,1.592,.042,96);
    ring(p,black,0,0,.57,1.496,.036,96);
    ring(p,steel,0,0,.59,1.304,.019,96);
    for(let j=0;j<80;j++){
      const theta=j*pi/40,x=Math.sin(theta),y=Math.cos(theta);
      box(p,j%5?dark:steel,x*1.637,y*1.637,.421,.045,.038,.121,0,0,0,-theta);
    }
    for(let j=0;j<60;j++){
      const a=j*tau/60,c=Math.cos(a),s=Math.sin(a),y=c*1.427;
      if(Math.abs(y)>1.324)continue;
      box(p,j%5?steel:pointer,s*1.427,y,.567,.019,j%5?.044:.113,.012,0,0,0,-a);
    }
    for(const j of [-2,-1,0,1,2]){
      const a=pi*.4*j+pi,x=Math.sin(a),y=Math.cos(a);
      drum(p,steel,x*1.513,y*1.513,.57,.071,.038,12);
      for(const d of [-1,1])box(p,black,x*1.513,y*1.513,.59,.084,.026,.012,0,0,0,d*.786);
    }
    for(const a of [-2.103,-1.571,-1.001,1.041,2.104]){
      const x=Math.sin(a),y=Math.cos(a);
      const hit=group(p,x*1.59,y*1.59,.044,0,0,-a);
      box(hit,metal,0,0,0,.455,.255,.484,.06);
      drum(hit,steel,0,.182,0,.183,.134,32,0);
      drum(hit,a===1.041?gold:mid,0,.267,0,.151,.106,32,0);
      for(let i=0;i<12;i++)box(hit,black,.155*Math.sin(i*pi/6),.25,.155*Math.cos(i*pi/6),.019,.071,.019);
    }
    text(p,'GARMIN','#e2e8ed',0,1.43,.608,.689,.124);
    mesh(p,new T.CircleGeometry(1.275,96),dialCanvas(false),0,0,.615);
    fuse(p);
  }
  function apple(){
    const p=group(obj);
    p.userData.unit='apple';catalog.apple=p;
    band(p,true);sensors(p,true);
    round(p,ti,0,0,0,2.824,3.326,.571,.682,.116);
    round(p,metal,0,0,.364,2.794,3.355,.067,.663,.021);
    round(p,ti,0,0,.423,2.785,3.323,.082,.647,.026);
    round(p,black,0,0,.48,2.731,3.251,.067,.601,.018);
    round(p,mirror,0,0,.511,2.665,3.19,.074,.57,.013);
    for(const s of [-1,1])for(const d of [-1,1]){
      drum(p,mid,1.095*s,1.264*d,-.388,.097,.037,24);
      drum(p,ti,1.095*s,1.264*d,-.409,.064,.021,12);
      box(p,metal,1.095*s,1.264*d,-.421,.088,.014,.011);
    }
    panel(p,dialCanvas(true),0,0,.564,2.511,2.959);
    box(p,ti,1.483,.037,0,.307,2.004,.708,.136);
    box(p,black,1.657,-.524,0,.061,.715,.249,.029);
    box(p,ti,1.67,-.524,0,.073,.654,.22,.034);
    drum(p,ti,1.635,.471,0,.36,.362,54,0,0,pi/2);
    drum(p,gold,1.809,.471,0,.291,.042,54,0,0,pi/2);
    drum(p,ti,1.839,.471,0,.236,.085,54,0,0,pi/2);
    for(let i=0;i<42;i++){
      const a=i*tau/42;
      box(p,steel,1.66,.471+.351*Math.sin(a),.351*Math.cos(a),.218,.019,.023,0,-a);
    }
    box(p,strap,-1.527,-.287,0,.17,.845,.29,.078);
    for(let j=0;j<2;j++)for(let i=0;i<5;i++)drum(p,black,-1.539,.529+i*.112,j?.091:-.091,.038,.031,12,0,0,pi/2);
    fuse(p);
  }
  garmin();apple();
  let g=1,a=1,number=0;
  function show(id,immediate=false){
    selected=id;
    const duo=selected==='both';
    auto(false);
    aimAt({yaw:duo?.035:id==='garmin'?-.33:-.418,pitch:duo?-.207:-.231,roll:duo?-.04:-.11,zoom:1},immediate);
    if(immediate){g=id==='apple'?0:1;a=id==='garmin'?0:1;number=+duo;}
    for(const b of $$('[data-watch]'))b.setAttribute('aria-pressed',String(b.dataset.watch===selected));
    if(options.onPick)options.onPick(id);
    update();
  }
  function setData(row,input){
    record=row;fields=input;dials.forEach(paint=>paint());update();
  }
  function reset(){show(hasDesk?selected:'both');}
  for(const b of $$('[data-watch]'))b.onclick=()=>show(!hasDesk&&selected===b.dataset.watch?'both':b.dataset.watch);
  function pick(id){
    if(hasDesk) {
      if(options.onDial)options.onDial();
      return;
    }
    show(id===selected?'both':id);
  }
  show(selected,true);
  function layout({k,width,height,yaw,pitch}){
    const duo=selected==='both';
    const ga=+(selected!=='apple'),ap=+(selected!=='garmin');
    g=step(g,ga,k);a=step(a,ap,k);number=step(number,+duo,k);
    const turn=Math.abs(Math.sin(yaw)),elevation=Math.abs(Math.cos(pitch));
    const spread=number*2.143;
    const p=catalog.garmin,q=catalog.apple;
    p.scale.setScalar(Math.max(.0001,g));
    q.scale.setScalar(Math.max(.0001,a));
    p.visible=g>.01;q.visible=a>.01;
    const narrow=width<height*1.06;
    p.position.set(-spread,.326*number,0);
    q.position.set(spread,-.326*number,.05);
    p.rotation.set(number*.015,-.364*number,.119*number,'YXZ');
    q.rotation.set(number*.014,.26*number,-.106*number,'YXZ');
    const w=(6.16+number*3.08+turn*.32),h=6.87+number*.832;
    return {w,h,x:Math.sin(yaw)*1.713*elevation,y:-Math.sin(pitch)*1.614,animating:g!==ga||a!==ap||number!==+duo};
  }
  return {layout,show,pick,reset,setData};
};
