/* Local analysis only. No archive contents are written to storage or sent to a service. */
(()=>{
  'use strict';
  const $=s=>document.querySelector(s),$$=s=>Array.from(document.querySelectorAll(s));
  const root=document.documentElement;
  const tr=(zh,en)=>root.lang==='en'?en:zh;
  const icon=name=>window.studioIcons[name];
  const press=(b,val)=>b.setAttribute('aria-pressed',String(val));
  $$('[data-icon]').forEach(i=>i.outerHTML=icon(i.dataset.icon));
  const trans=$$('[data-en]').map(el=>[el,el.textContent,el.dataset.en]);
  const labels=$$('[data-en-aria]').map(el=>[el,el.getAttribute('aria-label'),el.dataset.enAria]);
  const metricInfo={
    steps:['步数','Steps','步','steps','footprints','#75eace'],
    total_min:['睡眠','Sleep','时 : 分','h : m','moon','#b6bafa'],
    resting_hr:['静息心率','Resting HR','次/分','bpm','heart-pulse','#ff956f'],
    active:['运动时长','Exercise','分钟','min','dumbbell','#f7c260']
  };
  const keys=Object.keys(metricInfo);
  const formatNumber=n=>Math.round(n).toLocaleString('en-US');
  const fmt=(n,key,unit=false)=>{
    if(!Number.isFinite(n))return '–';
    if(key==='total_min'){
      const h=Math.floor(Math.round(n)/60),m=Math.round(n)%60;
      return unit?tr(h+' 小时 '+m+' 分',h+'h '+m+'m'):h+':'+String(m).padStart(2,'0');
    }
    return formatNumber(n)+(unit?' '+tr(...metricInfo[key].slice(2,4)):'');
  };
  const validDate=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&
    Number.isFinite(Date.parse(d))&&new Date(d).toISOString().slice(0,10)===d&&d>='1970-01-01'&&d<'2200-01-01';
  const plus=(d,n)=>new Date(Date.parse(d)+n*86400000).toISOString().slice(0,10);
  const span=(d,n=7)=>Array.from({length:n},(_,j)=>plus(d,1-n+j));
  const mean=a=>a.reduce((x,y)=>x+y,0)/a.length;
  const valid=(n,hi)=>Number.isFinite(n)&&n>=0&&n<=hi;
  function parse(data){
    if(!['daily','sleep','activities'].some(field=>Array.isArray(data?.[field])))throw Error('format');
    const records=new Map();
    function row(day){
      if(!records.has(day))records.set(day,{day});
      return records.get(day);
    }
    for(const [field,props] of [['daily',['steps','resting_hr']],['sleep',['total_min']]]){
      if(!Array.isArray(data?.[field]))continue;
      for(const item of data[field]){
        if(!validDate(item?.date))continue;
        for(const key of props){
          const n=item[key],limit={steps:300000,resting_hr:300,total_min:1440}[key];
          if(valid(n,limit)&&(n>0||key==='steps'))row(item.date)[key]=n;
        }
      }
    }
    if(Array.isArray(data?.coverage?.activities)){
      for(const day of data.coverage.activities)if(validDate(day))row(day).active=0;
    }
    if(Array.isArray(data?.activities)){
      for(const task of data.activities){
        const day=typeof task?.start_local==='string'?task.start_local.slice(0,10):'';
        if(!validDate(day))continue;
        const manual=task.manual_activity?.duration_sec,fix=task.correction?.duration_sec,original=task.duration_sec;
        const seconds=valid(manual,86400)?manual:valid(original,86400)&&fix>0&&valid(fix,original)?fix:original;
        if(!valid(seconds,86400))continue;
        const item=row(day);
        const total=(item.active??0)+seconds/60;
        if(total>1440)throw Error('duration');
        item.active=total;
      }
    }
    const dates=Array.from(records.keys()).sort();
    if(!dates.length)throw Error('format');
    return {records,dates,latest:dates.at(-1),sample:false};
  }
  function sample(i){
    const days=span('2026-12-13',21);
    const data={daily:[],sleep:[],activities:[],coverage:{activities:days}};
    for(const [n,day] of days.entries()){
      const j=n%7,d=Math.floor(n/7);
      const steps=[6430,8621,10679,6922,8301,14242,7740][j]+(2-d)*[110,-412,807,-94,72,-958,-327][j]+i*327;
      const mins=[449,390,469,411,432,515,472][j]+(d-2)*[21,-14,33,-17,39,18,-15][j]+i*17;
      const active=[21,40,54,0,31,82,36][j]+(2-d)*[4,9,-7,9,0,-7,12][j]+i*4;
      data.daily.push({date:day,steps,resting_hr:[58,61,54,57,56,59,55][j]+d-2+i*5});
      data.sleep.push({date:day,total_min:mins});
      if(active)data.activities.push({start_local:day+' 11:00',duration_sec:active*60});
    }
    return {...parse(data),sample:true};
  }
  const people=[sample(0),sample(1)];
  const prettyNames=['Leo','Carrie','露露'];
  let person=0,end=people[0].latest,index=6,metric='steps',insight='peak',mode=null;
  let stage,cabinLoad,telemetry;
  const modal=$('#archives'),recordButton=$('.origin'),file=$('#archives input');
  const period=()=>span(end).map(day=>people[person].records.get(day)??{day});
  const otherValue=row=>insight==='sleep'
    ? people[person].records.get(plus(row.day,1))?.total_min
    : people[person].records.get(plus(row.day,-7))?.[metric];
  function selectMetric(key){
    metric=key;
    if(insight==='sleep'){
      if(key==='total_min'&&index<6&&otherValue(period()[index])!=null)index++;
      insight='peak';
    }
    render();
  }
  const labelFor=i=>prettyNames[i]+' · '+(people[i].sample?tr('示例数据','Sample'):tr('本地档案','Local'));
  const signals=keys.map(key=>{
    const btn=document.createElement('button');
    btn.dataset.metric=key;btn.style.setProperty('--color',metricInfo[key][5]);
    btn.innerHTML='<span>'+icon(metricInfo[key][4])+'<em></em></span><b></b><small></small>';
    btn.onclick=()=>selectMetric(key);
    $('.signals').append(btn);return btn;
  });
  const buttons=Array.from({length:7},(_,i)=>{
    const btn=document.createElement('button');
    btn.innerHTML='<b></b><small hidden></small><span></span>';
    btn.onclick=()=>{index=i;render();};
    $('.days').append(btn);return btn;
  });
  function summarize(data){
    const name=tr(...metricInfo[metric]);
    const rows=data.filter(r=>Number.isFinite(r[metric]));
    const missing=tr('这段时间的记录不足，换一周或选择其他指标。','Not enough records in this period. Choose another week or metric.');
    if(insight==='sleep'){
      // Sleep is filed under wake-up date, not exercise date.
      const pairs=data.map(d=>[d.active,otherValue(d),d.day])
        .filter(([a,m])=>Number.isFinite(a)&&Number.isFinite(m)&&a>0);
      const selected=data[index],match=pairs.find(pair=>pair[2]===selected.day);
      if(!match){
        if(selected.active==null)return tr('这天没有运动记录。','No exercise record for this day.');
        if(!selected.active)return tr('这天的运动时长为零，未计入运动日平均睡眠。','No exercise was logged. This night is excluded from the post-workout average.');
        return tr('这天运动了 '+Math.round(selected.active)+' 分钟，没有次日醒来时的睡眠记录。',Math.round(selected.active)+' min of exercise. No sleep record for the following morning.');
      }
      const [a,s,date]=match;
      const night=fmt(s,'total_min',true),avgNight=fmt(mean(pairs.map(p=>p[1])),'total_min',true);
      return tr(date.slice(5).replace('-',' 月 ')+' 日运动 '+Math.round(a)+' 分钟，当晚睡了 '+night+'。'+(pairs.length===1?'仅这一天有完整的运动和当晚睡眠记录。':'有完整记录的 '+pairs.length+' 个运动日，当晚平均睡了 '+avgNight+'。'),
        'On '+date.slice(5)+', '+Math.round(a)+' min of exercise was followed by '+night+' of sleep. '+(pairs.length===1?'This is the only complete pair.':'Average sleep after '+pairs.length+' days of exercise: '+avgNight+'.'));
    }
    if(!rows.length)return missing;
    const avg=mean(rows.map(r=>r[metric]));
    if(insight==='prior'){
      const prior=data.map(otherValue).filter(Number.isFinite);
      if(!prior.length)return tr('前七天没有这项记录，暂时无法比较。','There are no records for this metric in the previous seven days.');
      const old=mean(prior),chg=Math.round(avg-old);
      const change=fmt(Math.abs(chg),metric,true);
      const diff=chg>0?tr('高 '+change,change+' higher'):chg<0?tr('低 '+change,change+' lower'):tr('持平','unchanged');
      return tr('本周日均'+name+'为 '+fmt(avg,metric,true)+(chg===0?'，与上周持平':'，比上周'+diff)+'。本周记录了 '+rows.length+' 天，上周 '+prior.length+' 天。','Daily average: '+fmt(avg,metric,true)+', '+diff+' versus the previous week. Based on '+rows.length+' days this week and '+prior.length+' days last week.');
    }
    const high=rows.reduce((a,b)=>a[metric]>=b[metric]?a:b);
    const total=rows.reduce((v,r)=>v+r[metric],0);
    const label=fmt(high[metric],metric,true);
    const peak=high.day.slice(5).replace('-',' 月 ')+' 日';
    const detail=fmt(total,metric,true);
    if(metric==='total_min')return tr('有记录的 '+rows.length+' 晚，平均睡了 '+fmt(avg,metric,true)+'。'+peak+'醒来的那一晚睡得最久，共 '+label+'。','Average sleep across '+rows.length+' nights was '+fmt(avg,metric,true)+'. The longest night ended on '+high.day.slice(5)+': '+label+'.');
    if(metric==='resting_hr')return tr('有记录的 '+rows.length+' 天里，静息心率在 '+Math.min(...rows.map(r=>r[metric]))+' 到 '+Math.max(...rows.map(r=>r[metric]))+' 次/分之间。','Resting heart rate ranged from '+Math.min(...rows.map(r=>r[metric]))+' to '+Math.max(...rows.map(r=>r[metric]))+' bpm across '+rows.length+' days.');
    if(!total)return tr('这周有 '+rows.length+' 天记录为零。','All '+rows.length+' recorded days were zero.');
    return tr('这周'+(metric==='steps'?'一共走了 ':'累计运动 ')+detail+'。'+peak+(metric==='steps'?'走得最多，':'运动时间最长，')+label+'。','Weekly total: '+detail+'. The highest day was '+high.day.slice(5)+', at '+label+'.');
  }
  function chart(){
    if(mode!=='desk')return;
    const canvas=$('.trace canvas'),w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return;
    const dpr=Math.min(2.5,devicePixelRatio||1);
    canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
    const g=canvas.getContext('2d');g.scale(dpr,dpr);
    const color=metricInfo[metric][5];
    const rows=period();
    const values=rows.map(r=>r[metric]),secondary=insight==='peak'?[]:rows.map(otherValue);
    const center=i=>(i+.5)*w/7;
    if(insight==='sleep'){
      // Different units: keep exercise minutes and the following night's sleep on independent baselines.
      const bars=(series,tint,start,endY)=>{
        const max=Math.max(...series.filter(Number.isFinite),1);
        const width=Math.min(w/7*.51,32);
        g.fillStyle='#2c424a';g.fillRect(0,endY,w,1);
        series.forEach((value,i)=>{
          if(!Number.isFinite(value))return;
          const length=Math.max(2,(endY-start)*value/max);
          g.fillStyle=tint+(i===index?'ff':'a3');
          g.beginPath();g.roundRect(center(i)-width/2,endY-length,width,length,[3,3,0,0]);g.fill();
        });
      };
      bars(rows.map(r=>r.active),metricInfo.active[5],27,h*.5-18);
      bars(secondary,metricInfo.total_min[5],h*.5+12,h-36);
      return;
    }
    const valid=[...values,...secondary].filter(Number.isFinite),max=Math.max(...valid,1),min=Math.min(...valid);
    const base=Math.max(0,Math.min(max*.8,min-.17*Math.max(max-min,1)));
    const bottom=h-37,top=insight==='prior'?45:32,height=bottom-top;
    g.lineWidth=1;g.strokeStyle='#2c424a';g.setLineDash([2,5]);
    for(let i=0;i<4;i++){
      const y=top+height*i/3;
      g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke();
    }
    g.setLineDash([]);
    const project=(n,i)=>[center(i),n==null?null:bottom-(n-base)*height/(max-base)];
    const points=values.map(project);
    if(secondary.length){
      const prev=secondary.map(project);
      g.setLineDash([5,4]);g.strokeStyle=g.fillStyle='#a3b8c6';g.lineWidth=1.5;
      for(const [i,[x,y]] of prev.entries()){
        if(y==null)continue;
        g.fillRect(x-2.1,y-2.1,4.2,4.2);
        if(i>0&&prev[i-1][1]!=null){
          g.beginPath();g.moveTo(...prev[i-1]);g.lineTo(x,y);g.stroke();
        }
      }
      g.setLineDash([]);
    }
    const shade=g.createLinearGradient(0,top,0,bottom);
    shade.addColorStop(0,color+'48');shade.addColorStop(1,color+'00');
    // Break the line at unavailable days; it is not an estimate.
    for(let i=1;i<points.length;i++){
      const [x,y]=points[i],[a,b]=points[i-1];if(y==null||b==null)continue;
      const xmid=(x+a)/2;
      g.beginPath();g.moveTo(a,b);g.bezierCurveTo(xmid,b,xmid,y,x,y);
      g.strokeStyle=color;g.lineWidth=2;g.stroke();
      g.lineTo(x,bottom);g.lineTo(a,bottom);g.fillStyle=shade;g.fill();
    }
    for(const [j,[x,y]] of points.entries()){
      if(y==null)continue;
      const here=index===j;
      if(here){
        g.strokeStyle=color+'73';g.lineWidth=1;
        g.beginPath();g.moveTo(x,y);g.lineTo(x,bottom);g.stroke();
      }
      g.beginPath();g.arc(x,y,here?5.6:3.3,0,Math.PI*2);g.fillStyle=here?color:'#09181d';g.fill();g.strokeStyle=color;g.lineWidth=2;g.stroke();
      if(here){g.beginPath();g.arc(x,y,11,0,Math.PI*2);g.strokeStyle=color+'51';g.stroke();}
    }
  }
  function render(){
    const rows=period(),day=rows[index],profile=people[person],key=metricInfo[metric];
    const paired=insight==='sleep',comparison=insight!=='peak';
    const reading=paired?{...day,total_min:otherValue(day)}:day;
    const series=rows.map(d=>d[metric]),available=series.filter(Number.isFinite);
    root.style.setProperty('--reading',key[5]);document.body.style.setProperty('--reading',key[5]);
    $('.origin span').textContent=labelFor(person);
    $('.week span').textContent=rows[0].day.replaceAll('-','.')+' / '+(rows[0].day.slice(0,4)===end.slice(0,4)?end.slice(5):end).replaceAll('-','.');
    $('[data-week="-1"]').disabled=profile.dates[0]>=rows[0].day;
    $('[data-week="1"]').disabled=profile.latest<=end;
    $('.hud-time').textContent=day.day.replaceAll('-',' / ');
    $('.hud-label').textContent=prettyNames[person].toUpperCase()+'   /   '+(profile.sample?'DEMO':'LOCAL');
    signals.forEach((b,i)=>{
      const k=keys[i],meta=metricInfo[k],n=reading[k];
      press(b,k===metric);
      b.querySelector('em').textContent=paired&&k==='total_min'?tr('当晚睡眠','That night’s sleep'):tr(...meta);
      b.querySelector('b').textContent=fmt(n,k);
      b.querySelector('small').textContent=n==null?tr('无记录','No data'):tr(meta[2],meta[3]);
    });
    const mainMetric=paired?'active':metric,otherMetric=paired?'total_min':metric;
    const first=tr(paired?'运动 (分)':'本周',paired?'Workout (min)':'This week');
    const last=tr(paired?'睡眠 (时:分)':'上周',paired?'Sleep (h:m)':'Last week');
    const spoken=(value,k)=>value==null?tr('无记录','No data'):fmt(value,k,true);
    buttons.forEach((b,i)=>{
      const row=rows[i],date=row.day.slice(5).replace('-','/');
      b.querySelector('span').textContent=date;
      const value=b.querySelector('b');
      value.textContent=fmt(row[mainMetric],mainMetric);
      value.classList.toggle('compact',value.textContent.length>6);
      const secondary=b.querySelector('small');
      secondary.hidden=!comparison;
      let desc=row.day+' '+(comparison?first+' ':'')+spoken(row[mainMetric],mainMetric);
      if(comparison){
        const other=otherValue(row);
        secondary.textContent=fmt(other,otherMetric);
        secondary.classList.toggle('compact',secondary.textContent.length>6);
        desc+=' · '+last+' '+spoken(other,otherMetric);
      }
      b.setAttribute('aria-label',desc);
      press(b,i===index);
    });
    $('.trend').classList.toggle('paired',paired);
    $('.trend h2').textContent=paired?tr('运动与当晚睡眠','Workouts & sleep'):tr(...key)+tr('趋势',' trend');
    $('.unit').textContent=paired?'':tr(key[2],key[3]);
    $('.legend').hidden=!comparison;
    $('.legend span').textContent=first;
    $('.legend span+span').textContent=last;
    $('.trend header p').hidden=comparison;
    $('.trend header p').textContent=available.length?tr('日均 ','Avg. ')+fmt(mean(available),metric,true):tr('无记录','No data');
    $$('[data-insight]').forEach(b=>press(b,b.dataset.insight===insight));
    $('.reading-note p').textContent=summarize(rows);
    chart();
    stage?.setData(reading,{metric,series,i:index});
    window.dispatchEvent(new CustomEvent('watch:trend',{detail:{values:series,index,color:key[5]}}));
  }
  new ResizeObserver(chart).observe($('.trace'));
  for(const b of $$('[data-week]'))b.onclick=()=>{
    end=plus(end,Number(b.dataset.week)*7);
    const data=people[person];
    end=end>data.latest?data.latest:end;
    const last=period().findLastIndex(row=>keys.some(k=>row[k]!=null));
    index=last<0?6:last;render();
  };
  function selectInsight(next){
    insight=next;
    if(insight==='sleep'){
      metric='active';
      const rows=period(),complete=row=>row.active>0&&otherValue(row)!=null;
      if(!complete(rows[index])){
        const last=rows.findLastIndex(complete);
        if(last>=0)index=last;
      }
    }
    render();
  }
  for(const b of $$('[data-insight]'))b.onclick=()=>selectInsight(b.dataset.insight);
  function choose(i){
    person=i;end=people[i].latest;index=6;
    const d=people[i].records.get(end);
    if(insight==='sleep')insight='peak';
    if(d[metric]==null)metric=keys.find(k=>d[k]!=null)||'steps';
    window.dispatchEvent(new CustomEvent('cabinselect',{detail:i}));
    render();
  }
  function entries(){
    $('.people').replaceChildren();
    for(const [i,data] of people.entries()){
      const b=document.createElement('button');const tail=document.createElement('span');
      b.textContent=labelFor(i);tail.textContent=data.dates.length+tr(' 天 · 截至 ',' days · to ')+data.latest;
      b.append(tail);b.onclick=()=>{choose(i);entries();$('.people button[aria-pressed=true]').focus();};
      press(b,i===person);$('.people').append(b);
    }
    $('[data-clear]').hidden=people[person].sample;
  }
  recordButton.onclick=$('[data-archive]').onclick=()=>{
    $('#archives [role=alert]').textContent='';
    entries();modal.showModal();
  };
  $('#archives [data-close]').onclick=()=>modal.close();
  modal.onclick=e=>{
    const r=modal.getBoundingClientRect();
    if(e.target===modal&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))modal.close();
  };
  $('[data-import]').onclick=()=>file.click();
  $('[data-clear]').onclick=()=>{people[person]=sample(person);choose(person);modal.close();};
  const failure=message=>{$('#archives [role=alert]').textContent=message;};
  file.onchange=async()=>{
    const item=file.files?.[0],slot=person;
    file.value='';
    if(!item)return;
    if(item.size>16*1024*1024)return failure(tr('文件超过 16 MB，请使用精简版 JSON。','File larger than 16 MB. Use a summary JSON.'));
    try{
      const data=parse(JSON.parse(await item.text()));
      if(!modal.open||slot!==person)return;
      people[person]=data;
      choose(person);
      modal.close();switchMode('desk');
    }catch(error){
      if(error.message==='duration')failure(tr('一天的运动时长超过 24 小时，请检查是否有重复记录。','More than 24 hours of exercise in a day. Check for duplicate activities.'));
      else failure(tr('未读到有效记录。请选择手表助手导出的 JSON。','No valid records. Choose a JSON export from Watch Assistant.'));
    }
  };
  function reticle(){
    const ns='http://www.w3.org/2000/svg';
    const svg=document.createElementNS(ns,'svg');
    svg.classList.add('reticle');svg.setAttribute('viewBox','0 0 560 560');svg.setAttribute('aria-hidden','true');
    const mark=(name,attrs)=>{
      const node=document.createElementNS(ns,name);
      for(const [k,v] of Object.entries(attrs))node.setAttribute(k,v);
      svg.append(node);
    };
    for(const [r,dash] of [[248,'68 13 2 6 76 25 1 7'],[261,'2 6'],[197,'12 7']]){
      mark('circle',{cx:280,cy:280,r,fill:'none',stroke:'currentColor','stroke-dasharray':dash,opacity:r===197?.31:.62});
    }
    for(let i=0;i<80;i++){
      const angle=360*i/80;
      mark('path',{d:'M 280 12 v '+(i%5?3:12),transform:'rotate('+angle+' 280 280)',stroke:'currentColor',opacity:i%5?.42:.9});
    }
    $('.hud-target').append(svg);
  }
  let sound=null,timer=0;
  const tool=(id,name,label)=>{
    const b=$('#'+id);b.innerHTML=icon(name);b.setAttribute('aria-label',label);b.title=label;
  };
  $('#sound').onclick=()=>{
    if(sound){sound.close();sound=null;}else if(window.AudioContext){sound=new AudioContext();}
    press($('#sound'),!!sound);
    tool('sound',sound?'volume-2':'volume-x',tr('音效','Sound'));
  };
  const chime=notes=>{
    if(!sound)return;
    notes.forEach((pitch,i)=>{
      const at=sound.currentTime+i*.118,g=sound.createGain(),osc=sound.createOscillator();
      osc.frequency.value=pitch;g.gain.setValueAtTime(.001,at);
      g.gain.exponentialRampToValueAtTime(.032,at+.036);g.gain.exponentialRampToValueAtTime(.001,at+.73);
      osc.connect(g);g.connect(sound.destination);osc.start(at);osc.stop(at+.8);
    });
  };
  const glyph=s=>({home:'house',paw:'paw-print',pulse:'activity'})[s]||s;
  const sign=name=>{
    const el=document.createElement('span');el.innerHTML=icon(glyph(name));return el.firstElementChild;
  };
  const btn=(str,action,symbol,cls)=>{
    const b=document.createElement('button');b.className=cls;b.append(sign(symbol),str);b.onclick=action;return b;
  };
  function say(message,ms=2700){
    const el=$('#message');el.textContent=message;el.hidden=false;
    clearTimeout(timer);timer=setTimeout(()=>el.hidden=true,ms);
  }
  function localize(){
    document.title=tr('手表助手 · 雷鑫','Watch Assistant · Xin Lei');
    for(const [el,zh,en] of trans)el.textContent=tr(zh,en);
    for(const [b,zh,en] of labels){b.setAttribute('aria-label',tr(zh,en));b.title=tr(zh,en);}
    $('[data-lang-switch]').textContent=tr('EN','中');
    prettyNames[2]=tr('露露','Lulu');
    window.dispatchEvent(new Event('nameschange'));
    document.dispatchEvent(new CustomEvent('portfolio:language'));
    render();
  }
  $('[data-lang-switch]').onclick=()=>{
    root.lang=tr('en','zh-CN');
    try{localStorage.setItem('portfolio-language',root.lang==='en'?'en':'zh');}catch{}
    localize();
  };
  function openWatch(i){
    if(Number.isInteger(i)&&i!==person)choose(i);
    chime([392,524,784]);switchMode('desk');
  }
  $('#health').onclick=$('#fallback').onclick=()=>openWatch(person);
  function bootCabin(){
    window.Cabin={$:id=>document.getElementById(id),icon:sign,btn,say,tool,chime,names:prettyNames,openWatch,panel:modal,tr};
    return window.Devices.load('three.js').then(()=>window.Devices.load('cabin.js')).then(()=>{
      window.dispatchEvent(new CustomEvent('cabinselect',{detail:person}));
      window.dispatchEvent(new Event('nameschange'));render();
    }).catch(()=>{$('#fallback').hidden=false;});
  }
  async function switchMode(next,push=true){
    mode=next;
    const inside=next==='cabin';
    $$('[data-mode]').forEach(b=>press(b,next===b.dataset.mode));
    $('#desk').hidden=inside;$('#cabin').hidden=!inside;
    if(push&&location.hash!==(inside?'#cabin':'#desk')){
      try{history.replaceState(null,'','#'+next);}catch{}
    }
    window.scrollTo({top:0,behavior:'instant'});
    if(inside){
      cabinLoad??=bootCabin();await cabinLoad;
      window.dispatchEvent(new Event('watch:enter'));
      if(!$('#cabin').hidden)$('#world').focus({preventScroll:true});
    }else{
      window.dispatchEvent(new Event('watch:leave'));
      render();
      try{
        telemetry??=window.Devices.model($('.projection'),'wrist',{type:'desk',onDial:()=>{
          selectMetric(keys[(keys.indexOf(metric)+1)%keys.length]);
        }});
        stage=await telemetry;
        render();
      }catch(error){
        if(error.message!=='No WebGL')console.warn(error.stack);
        $('.projection .device-tools').hidden=$('.projection .watch-switch').hidden=true;
      }
    }
  }
  $$('[data-mode]').forEach(b=>b.onclick=()=>switchMode(b.dataset.mode));
  function openSection(){
    $('#desk').classList.toggle('chart-first',['#week','#sleep'].includes(location.hash));
    if(location.hash==='#week')selectInsight('peak');
    if(location.hash==='#sleep')selectInsight('sleep');
    switchMode(location.hash==='#cabin'?'cabin':'desk',false);
  }
  addEventListener('hashchange',openSection);
  window.addEventListener('pageshow',e=>{
    if(e.persisted)render();
  });
  reticle();localize();
  openSection();
})();
