(() => {
  'use strict';
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const { scenes, charts, skills, destinations } = window.PORTFOLIO_CONTENT;
  const t = (zh, en) => document.documentElement.lang === 'en' ? en : zh;
  const icons = window.studioIcons;
  const svg = name => icons[name];
  const press = (el, yes) => el.setAttribute('aria-pressed', String(yes));
  const asset = name => 'assets/studio/' + name + '.webp';
  const switchers = [];
  const mobile = $('.menu');
  const nav = $('#nav');
  // ES modules in the standalone demo require HTTP, even for a local preview.
  if (location.protocol === 'file:') {
    for(const a of $$('a[href^="pet-diabetes-care-log/"]')) {
      a.href = new URL(a.getAttribute('href'), 'https://xinlei99.com/').href;
    }
  }
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  // Jump to deep links before enabling smooth in-page navigation. Otherwise
  // the initial animated scroll can start the 3D module on a product visit.
  window.addEventListener('pageshow',()=>requestAnimationFrame(()=>{
    document.documentElement.classList.add('navigable');
  }),{once:true});
  const animate = (el,frames,duration) => {
    if (!motion.matches) el.animate(frames,{duration,easing:'cubic-bezier(.22,.74,.2,1)'});
  };
  $$('[data-icon]').forEach(el=>el.outerHTML=svg(el.dataset.icon));
  const translations = $$('[data-en],[data-en-aria],[data-en-alt]').map(el => ({
    el,
    html:el.innerHTML,
    label:el.getAttribute('aria-label'),
    alt:el.alt
  }));
  function localize(lang) {
    const en = lang === 'en';
    document.documentElement.lang=en?'en':'zh-CN';
    for(const {el,html,label,alt} of translations) {
      if (el.dataset.en) el.innerHTML = en ? el.dataset.en : html;
      if (el.dataset.enAria) el.setAttribute('aria-label', en?el.dataset.enAria:label);
      if (el.dataset.enAlt) el.alt = en?el.dataset.enAlt:alt;
    }
    $$('[data-lang]').forEach(btn=>press(btn,btn.dataset.lang===lang));
    $$('button[aria-label],a.round').forEach(el=>{el.title=el.getAttribute('aria-label');});
    switchers.forEach(refresh=>refresh());
  }
  $$('[data-lang]').forEach(b=> b.onclick = () => {
    localize(b.dataset.lang);
    try { localStorage.setItem('portfolio-language',b.dataset.lang); } catch {}
  });
  function menu(open) {
    mobile.setAttribute('aria-expanded',String(open));
    nav.classList.toggle('open',open);
  }
  mobile.onclick=()=>menu(!nav.classList.contains('open'));
  document.addEventListener('click',e=>{if(!mobile.contains(e.target))menu(false);});
  document.addEventListener('focusin',e=>{if(!e.target.closest('.mast'))menu(false);});
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape' && nav.classList.contains('open')) { menu(false); mobile.focus(); }
  });
  const sections=$$('main > section[id]');
  if (sections.length) {
    let requested=false;
    const paintNav=()=>{
      requested=false;
      const active=sections.filter(s=>s.getBoundingClientRect().top<innerHeight*.41).pop();
      for(const a of $$('a',nav)) {
        if(active && a.hash==='#'+active.id)a.setAttribute('aria-current','location');
        else a.removeAttribute('aria-current');
      }
    };
    window.addEventListener('scroll',()=>{
      if(!requested) {requested=true;requestAnimationFrame(paintNav);}
    },{passive:true});
    paintNav();
  }
  const contact=$('.contact');
  $('[data-contact-open]').onclick=()=>{menu(false);contact.showModal();};
  if($('.workbench'))$('.workbench').onclick=()=>$('.lightbox').showModal();
  $$('dialog').forEach(dialog=>{
    $('[data-close]',dialog).onclick=()=>dialog.close();
    dialog.onclick=e=>{
      if(e.target!==dialog)return;
      const r=dialog.getBoundingClientRect();
      if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();
    };
  });
  let noticeTimeout;
  function notify(message) {
    const area = contact.open ? $('[role=status]',contact) : $('.toast');
    area.textContent=message;
    clearTimeout(noticeTimeout);
    noticeTimeout=setTimeout(()=>$$('.toast,.contact [role=status]').forEach(el=>el.textContent=''),2600);
  }
  $$('.copy').forEach(b=>b.onclick=async()=>{
    try {
      if(!navigator.clipboard?.writeText)throw new Error();
      await navigator.clipboard.writeText(b.dataset.copy);
      notify(t('已复制','Copied'));
    } catch {
      const field=document.createElement('textarea');
      field.value=b.dataset.copy;
      field.className='visually-hidden';
      (contact.open?contact:document.body).append(field);
      field.select();
      let success=false;
      try { success=document.execCommand('copy'); } catch {}
      field.remove();
      b.focus({preventScroll:true});
      notify(success?t('已复制','Copied'):t('请长按或选中内容复制','Select the text to copy it'));
    }
  });
  function setupWorld() {
    const stage=$('.world');
    let index=3;
    const timeline=$('.stops');
    const update = () => {
      const entry=scenes[index];
      $('.place').innerHTML=svg('map-pin')+t(...entry.place);
      const story=$('.world-story');
      story.textContent=t(...entry.story);
      if(entry.url) {
        const link=document.createElement('a');
        link.href=entry.url;
        link.innerHTML=(entry.url==='#projects'?t('体验产品','Try the products'):t('查看研究','Read the study'))+svg('arrow-up-right');
        story.append(' ',link);
      }
      $('.scene img').alt=t('Leo 和露露 · ','Leo and Lulu · ')+t(...entry.place);
      $$('button',timeline).forEach((btn,i)=>{
        press(btn,i===index);
        btn.title=scenes[i].year+' · '+t(...scenes[i].place);
        btn.setAttribute('aria-label',btn.title);
      });
    };
    scenes.forEach((entry,i)=>{
      const btn=document.createElement('button');
      btn.textContent=entry.year;
      btn.onclick=()=>{
        if(index===i)return;
        index=i;
        update();
        stage.dispatchEvent(new CustomEvent('studio:select',{detail:i}));
        animate($('.place'),[{opacity:0,transform:'translateY(5px)'},{opacity:1,transform:'none'}],300);
      };
      timeline.append(btn);
    });
    switchers.push(update);
    const audio=$('audio'), sound=$('[data-music]');
    audio.volume=.33;
    sound.onclick=async()=>{
      if (!audio.paused) {audio.pause();press(sound,false);return;}
      if (!audio.getAttribute('src'))audio.src=audio.dataset.track;
      try {await audio.play();}
      catch(e) { if(e.name!=='AbortError')notify(t('音乐暂时无法播放','Music is unavailable')); }
    };
    audio.onplay=()=>press(sound,true);
    audio.onpause=()=>press(sound,false);
    document.addEventListener('visibilitychange',()=>{if(document.hidden)audio.pause();});
    addEventListener('pagehide',()=>audio.pause());
    const list=$('.experience');
    const toolkit=$('.skills');
    function details(host,title,short,body,link='') {
      const d=document.createElement('details');
      d.innerHTML='<summary><small></small><strong></strong>'+svg('plus')+'</summary><div class="more"><p></p></div>';
      if(link){
        const a=document.createElement('a');
        a.className='line-link';a.href=link;
        $('.more',d).append(a);
      }
      d.ontoggle=()=>{if(d.open)animate($('.more',d),[{opacity:0,transform:'translateY(-5px)'},{opacity:1,transform:'none'}],240);};
      switchers.push(()=>{
        $('small',d).textContent=t(...short);
        $('strong',d).textContent=t(...title);
        $('p',d).textContent=t(...body);
        if(link)$('a',d).innerHTML=(link==='#projects'?t('体验产品','See products'):t('查看研究','See research'))+svg('arrow-up-right');
      });
      host.append(d);
      return d;
    }
    for(const item of skills){
      const d=details(toolkit,[item.title,item.enTitle],[item.exampleLabel,item.enExampleLabel],[item.example,item.enExample]);
      const sentence=document.createElement('span');
      $('summary',d).append(sentence);
      switchers.push(()=>sentence.textContent=t(item.summary,item.enSummary));
      if(item.sample) {
        const sheet=$('.more',d);
        const dl=document.createElement('dl');
        sheet.append(dl);
        switchers.push(()=>{
          dl.replaceChildren();
          for(const [zh,en,result,enResult] of item.sample){
            const term=document.createElement('dt'),desc=document.createElement('dd');
            term.textContent=t(zh,en);
            desc.textContent=t(result,enResult);
            dl.append(term,desc);
          }
        });
        if(item.href) {
          const source=document.createElement('a');
          source.href=item.href;
          source.target='_blank';
          source.rel='noopener';
          source.className='line-link';
          sheet.append(source);
          switchers.push(()=>source.innerHTML=t('论文原文','Original paper')+svg('arrow-up-right'));
        }
      } else if(item.id==='project-motion-preview') setupStoryboard(d);
    }
    for(const s of [...scenes].reverse()) details(list,s.title,[s.period,s.period],s.story,s.url);
  }
  function setupStoryboard(details) {
    const preview=document.createElement('div');
    preview.className='storyboard';
    preview.innerHTML='<button class="round"></button><div class="shots"></div>';
    $('.more',details).append(preview);
    const control=$('button',preview);
    const steps=[['摇签','Draw'],['揭晓','Reveal'],['翻卡','Flip'],['入册','Save']];
    const frames=steps.map((_,i)=>{
      const btn=document.createElement('button');
      btn.innerHTML='<img loading="lazy" alt="" src="'+asset('mt-siguniang')+'"><span></span>';
      btn.onclick=()=>{stop();set(i);};
      $('.shots',preview).append(btn);
      return btn;
    });
    let timer=0,index=0;
    const set=i=>{
      index=i;
      frames.forEach((b,j)=>press(b,j===i));
    };
    const refresh=()=>{
      control.innerHTML=svg(timer?'pause':'play');
      control.title=timer?t('暂停','Pause'):t('播放分镜','Play storyboard');
      control.setAttribute('aria-label',control.title);
      frames.forEach((btn,i)=>$('span',btn).textContent=t(...steps[i]));
    };
    const stop=()=>{clearInterval(timer);timer=0;refresh();};
    control.onclick=()=>{
      if(timer)return stop();
      if(index===3)set(0);
      timer=setInterval(()=>{if(index===3)stop();else set(index+1);},1250);
      refresh();
    };
    details.addEventListener('toggle',()=>{if(!details.open)stop();});
    set(0);
    switchers.push(refresh);
  }
  function setupViewer() {
    const root=$('.viewer'), windowEl=$('.slideview'), boundary=$('input',root);
    const original=$('[data-base]'), result=$('[data-mask]');
    let setup='oracle', field=0, reference=0, revision=0, started=false;
    const split = () => {
      const value=Number(boundary.value);
      windowEl.style.setProperty('--split',value+'%');
      boundary.setAttribute('aria-valuetext',t('左图占比 ','Left image ')+value+'%');
      windowEl.classList.toggle('left-out',value<29);
      windowEl.classList.toggle('right-out',value>69);
    };
    boundary.oninput=split;
    function refresh() {
      const automatic=setup==='e2e';
      const source=[t('明场','Input'),t('标注','Labels'),'',t('原版','Baseline')][reference];
      const target=automatic?'DAPI-CM':t('三通道','3-channel');
      const path=setup+'-'+field+'-';
      const a=asset(path+reference), b=asset(path+'2');
      if (original.getAttribute('src')!==a || result.getAttribute('src')!==b) {
        const version=++revision;
        const load=url=>{const img=new Image();img.src=url;return img.decode();};
        root.setAttribute('aria-busy','true');
        Promise.all([load(a),load(b)]).then(()=>{
          if(version!==revision)return;
          original.src=a;
          result.src=b;
          root.removeAttribute('aria-busy');
          animate(windowEl,[{opacity:.48},{opacity:1}],280);
        }).catch(()=>{
          if(version!==revision)return;
          root.removeAttribute('aria-busy');
          windowEl.classList.add('unavailable');
        });
      } else { ++revision; root.removeAttribute("aria-busy"); }
      windowEl.classList.remove('unavailable');
      windowEl.dataset.failed=t('图像加载失败，请重新选择视野','Image unavailable. Choose a field to retry.');
      original.alt=source;
      result.alt=target;
      $('.image-label').textContent=source;
      $('.image-label.right').textContent=target;
      $('.metric').textContent=t('测试集 PQ ','Test PQ ')+(automatic?'0.398':'0.691');
      $('.counter span').textContent='0'+(field+1)+' / 03';
      $$('[data-setup]').forEach(b=>press(b,b.dataset.setup===setup));
      $$('[data-compare]').forEach(b=>press(b,Number(b.dataset.compare)===reference));
      split();
    }
    switchers.push(refresh);
    $$('[data-setup]').forEach(b=>b.onclick=()=>{setup=b.dataset.setup;refresh();});
    $$('[data-step]').forEach(b=>b.onclick=()=>{field=(field+Number(b.dataset.step)+3)%3;refresh();});
    $$('[data-compare]').forEach(b=>b.onclick=()=>{reference=Number(b.dataset.compare);refresh();});
    const reveal = new IntersectionObserver(([entry])=>{
      if(!entry.isIntersecting||started)return;
      started=true;reveal.disconnect();
      if (motion.matches || root.matches(':focus-within'))return;
      const anim=windowEl.animate([{'--split':'77%'},{'--split':'43%'}],{duration:1100,easing:'cubic-bezier(.32,.12,.13,1)'});
      root.addEventListener('pointerdown',()=>anim.cancel(),{once:true});
      root.addEventListener('keydown',()=>anim.cancel(),{once:true});
    },{threshold:.54});
    if (window.CSS?.registerProperty) reveal.observe(root);
  }
  function setupLab() {
    const toggles=$$('[data-layer]');
    function layer(btn,active) {
      press(btn,active);
      const image=$$('.light-table img')[Number(btn.dataset.layer)];
      image.setAttribute('aria-hidden',String(!active));
      const count=toggles.filter(t=>t.getAttribute('aria-pressed')==='true').length;
      $('.light-table').classList.toggle('solo',count===1);
      for(const t of toggles)t.disabled=count===1 && t.getAttribute('aria-pressed')==='true';
    }
    toggles.forEach(btn=>btn.onclick=()=>layer(btn,btn.getAttribute('aria-pressed')!=='true'));
    $('[data-all]').onclick=()=>toggles.forEach(btn=>layer(btn,true));
    for (const host of $$('[data-plot]')) {
      const type=host.dataset.plot;
      for (const [label,score] of charts[type]) {
        const row=document.createElement('div');
        row.className='bar-row';
        row.innerHTML='<span>'+label+'</span><div><i></i></div><b>'+score.toFixed(3)+'</b>';
        row.style.setProperty('--score',score);
        if(label==='Three-channel CellSAM'||label==='DAPI-CM')row.classList.add('chosen');
        host.append(row);
      }
      const obs=new IntersectionObserver(([entry])=>{if(entry.isIntersecting){host.classList.add('draw');obs.disconnect();}});
      obs.observe(host);
    }
    let index=1;
    function scores() {
      for(const host of $$('[data-plot]')) {
        $('small',host).textContent=index===1?'PQ @ 0.5':'F1 @ 0.5';
        $$('.bar-row',host).forEach((row,i)=>{
          const val=charts[host.dataset.plot][i][index];
          row.style.setProperty('--score',val);
          $('b',row).textContent=val.toFixed(3);
        });
      }
      $$('[data-metric]').forEach(b=>press(b,Number(b.dataset.metric)===index));
      $('[data-explain]').textContent=index===1
        ?t('PQ 同时衡量细胞有没有找对、轮廓画得准不准。','PQ measures recognition and contour overlap together.')
        :t('F1 综合精确率和召回率，反映误检和漏检。','F1 balances precision and recall, reflecting extra and missed cells.');
    }
    $$('[data-metric]').forEach(b=>b.onclick=()=>{index=Number(b.dataset.metric);scores();});
    switchers.push(scores);
  }
  function setupProducts() {
    const card=$('.destination'), fan=$('.fan'), draw=$('[data-draw]'), collect=$('[data-collect]');
    const saved=new Set();
    let id=0, deck=[];
    const display=()=>{
      const [image,region,title,enRegion,enTitle]=destinations[id];
      $('[data-region]').textContent=t(region,enRegion);
      $('[data-destination]').textContent=t(title,enTitle);
      $('img',card).src=asset(image);
      $$('.card-peek img').forEach((img,i)=>img.src=asset(destinations[(id+2-i)%destinations.length][0]));
      press(collect,saved.has(id));
      $('span',collect).textContent=saved.has(id)?t('已收','Saved'):t('收卡','Save');
      $('small',collect).textContent=saved.size+'/'+destinations.length;
      $('.travel [role=status]').textContent=t(title,enTitle)+' · '+$('span',collect).textContent;
    };
    switchers.push(display);
    draw.onclick=()=>{
      if(!deck.length)deck=destinations.map((_,i)=>i).filter(i=>i!==id);
      id=deck.splice(Math.floor(Math.random()*deck.length),1)[0];
      display();
      animate(card,[{transform:'translateY(24%) rotate(-9deg) rotateY(-93deg)',opacity:.28},{transform:'translateY(-5%) rotate(3deg)',offset:.68},{transform:'none',opacity:1}],660);
      animate(fan,[{transform:'rotate(3deg)'},{transform:'rotate(-4deg)'},{transform:'none'}],500);
    };
    collect.onclick=()=>{
      if(saved.has(id))saved.delete(id);else saved.add(id);
      display();
      animate(card,[{transform:'scale(1)'},{transform:'translateY(-6%) scale(.95)'},{transform:'scale(1)'}],340);
    };
    const report=$('.report'), reportBtn=$('[data-report]');
    const counts=[3,2,4,0,2,3,3];
    counts.forEach((n,j)=>{
      const el=document.createElement('i');
      el.style.setProperty('--count',n);
      el.style.animationDelay=j*46+'ms';
      $('.mini-bars').append(el);
    });
    function show() {
      $('.entries').hidden=!report.hidden;
      press(reportBtn,!report.hidden);
      $('span',reportBtn).textContent=report.hidden?t('看复诊摘要','Review week'):t('返回日记','Back to diary');
      $('.page-title strong').textContent=report.hidden?t('照护日记','Pet diary'):t('复诊摘要','Visit summary');
      $('.diary [role=status]').textContent=report.hidden?$('.entries').innerText:report.innerText;
    }
    switchers.push(show);
    reportBtn.onclick=()=>{
      report.hidden=!report.hidden;
      show();
      animate($('.notebook'),[{opacity:.68,transform:'translateY(7px)'},{opacity:1,transform:'none'}],320);
    };
  }
  if($('.world'))setupWorld();
  if($('.viewer'))setupViewer();
  if($('.channels'))setupLab();
  if($('.travel'))setupProducts();
  localize(document.documentElement.lang==='en'?'en':'zh');
  const token=window.PORTFOLIO_CONFIG?.cloudflareAnalyticsToken;
  if(token) {
    const script=document.createElement('script');
    script.defer=true;
    script.src='https://static.cloudflareinsights.com/beacon.min.js';
    script.dataset.cfBeacon=JSON.stringify({token});
    document.head.appendChild(script);
  }
})();
