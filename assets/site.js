(() => {
  'use strict';
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const { scenes, routes, destinations } = window.PORTFOLIO_CONTENT;
  const t = (zh, en) => document.documentElement.lang === 'en' ? en : zh;
  const icons = window.studioIcons;
  const svg = name => icons[name];
  const press = (el, yes) => el.setAttribute('aria-pressed', String(yes));
  const asset = name => 'assets/studio/' + name + '.webp';
  const switchers = [];
  const mobile = $('.menu');
  const nav = $('#nav');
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
    document.dispatchEvent(new CustomEvent('portfolio:language'));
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
    let index=0, route=-1;
    const timeline=$('.stops');
    const scrub=$('.scrub');
    scrub.max=String(scenes.length-1);
    const tour=$('[data-tour]');
    const update = () => {
      const entry=scenes[index];
      let label=t(...entry.place);
      if(route>=0){
        const from=Math.floor(route/2)+route%2, to=from+(route%2?-1:1);
        label=t(...scenes[from].stop)+' → '+t(...scenes[to].stop);
      }
      const sharedYear=index>0&&scenes[index-1].year===entry.year;
      $('.place').innerHTML=svg('map-pin')+(sharedYear&&route<0?entry.year+' · ':'')+label;
      const story=$('.world-story');
      story.textContent=t(...(route>=0?routes[Math.floor(route/2)]:entry.story));
      if(entry.url&&route<0) {
        const link=document.createElement('a');
        link.href=entry.url;
        link.innerHTML=(entry.url==='#projects'?t('体验产品','Try the products'):t('查看研究','Read the study'))+svg('arrow-up-right');
        story.append(' ',link);
      }
      $('.scene img').alt=t('Leo 和露露 · ','Leo and Lulu · ')+t(...entry.place);
      scrub.setAttribute('aria-valuetext',route>=0?label:entry.year+' · '+label);
      tour.title=tour.getAttribute('aria-pressed')==='true'?t('暂停旅程','Pause journey'):t('播放旅程','Play journey');
      tour.setAttribute('aria-label',tour.title);
      $$('button',timeline).forEach((btn,i)=>{
        press(btn,route<0&&i===index);
        if(i&&scenes[i-1].year===scenes[i].year)btn.textContent=t(...scenes[i].stop);
        btn.title=scenes[i].year+' · '+t(...scenes[i].place);
        btn.setAttribute('aria-label',btn.title);
      });
    };
    scenes.forEach((entry,i)=>{
      const btn=document.createElement('button');
      btn.textContent=entry.year;
      btn.onclick=()=>stage.dispatchEvent(new CustomEvent('journey:go',{detail:i}));
      timeline.append(btn);
    });
    switchers.push(update);
    stage.addEventListener('journey:station',e=>{
      const previous=route;
      index=e.detail.stop;
      route=e.detail.route;
      if(previous===route&&route!==-1)return;
      update();
      animate($('.place'),[{opacity:.52,transform:'translateY(4px)'},{opacity:1,transform:'none'}],240);
    });
    stage.addEventListener('journey:tour',update);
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
    function details(host,title,short,body,link='') {
      const d=document.createElement('details');
      d.innerHTML='<summary><small></small><strong></strong>'+svg('chevron-right')+'</summary><div class="more"><p></p></div>';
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
    for(const s of [...scenes].reverse()) if(s.period) details(list,s.title,[s.period,s.period],s.background||s.story,s.url);
  }
  function setupViewer() {
    const root=$('.viewer'), windowEl=$('.slideview'), boundary=$('input',root);
    const original=$('[data-base]'), result=$('[data-mask]');
    const plate=$('.plate'), enlarge=$('[data-show-plate]',root);
    const placeholder=document.createElement('div');
    placeholder.setAttribute('aria-hidden','true');
    let returnTo=enlarge;
    let setup='e2e', field=0, reference=0, revision=0, started=false;
    const split = () => {
      const value=Number(boundary.value);
      windowEl.style.setProperty('--split',value+'%');
      boundary.setAttribute('aria-valuetext',t('左图占比 ','Left image ')+value+'%');
      windowEl.classList.toggle('left-out',value<29);
      windowEl.classList.toggle('right-out',value>69);
    };
    boundary.oninput=()=>{
      windowEl.getAnimations().forEach(a=>a.cancel());
      split();
    };
    // Keep one comparison state and preserve the page layout while zoomed.
    enlarge.onclick=()=>openPlate(enlarge);
    function openPlate(origin,compareLabels=false) {
      if(plate.open)return;
      returnTo=origin;
      started=true;
      if(compareLabels) {
        setup='e2e';
        reference=1;
        field=1;
        boundary.value=53;
        plate.classList.remove('pair');
        document.querySelectorAll('[data-layout]').forEach(btn=>press(btn,btn.dataset.layout==='split'));
      }
      windowEl.getAnimations().forEach(anim=>anim.cancel());
      placeholder.style.height=root.offsetHeight+'px';
      root.replaceWith(placeholder);
      $('.plate-body',plate).append(root);
      plate.showModal();
      refresh();
    }
    const review=$('[data-review]');
    if(review)review.onclick=()=>openPlate(review,true);
    document.addEventListener('journey:inspect',e=>openPlate(e.detail));
    plate.addEventListener('close',()=>{
      placeholder.replaceWith(root);
      refresh();
      if(returnTo?.isConnected) returnTo.focus({preventScroll:true});
    });
    $$('[data-layout]',plate).forEach(btn=>btn.onclick=()=>{
      plate.classList.toggle('pair',btn.dataset.layout==='pair');
      $$('[data-layout]',plate).forEach(b=>press(b,b===btn));
    });
    function refresh() {
      const automatic=setup==='e2e';
      const source=[t('明场','Input'),t('标注','Labels'),'',automatic?t('常规微调','Standard'):t('原版','Original')][reference];
      const target=automatic?t('自动分割','Automatic'):t('三通道','3-channel');
      const comparison=$('[data-compare="3"]');
      comparison.textContent=automatic?t('常规微调','Standard'):t('原版模型','Original');
      const path=setup+'-'+field+'-';
      const url=index=>'assets/fields/'+path+index+(plate.open?'-full':'')+'.webp';
      const a=url(reference), b=url(2);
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
      $('.counter span').textContent='0'+(field+1)+' / 03';
      $$('[data-setup]').forEach(b=>press(b,b.dataset.setup===setup));
      $$('[data-compare]').forEach(b=>press(b,Number(b.dataset.compare)===reference));
      split();
    }
    switchers.push(refresh);
    $$('[data-setup]').forEach(b=>b.onclick=()=>{setup=b.dataset.setup;refresh();});
    $$('[data-step]').forEach(b=>b.onclick=()=>{field=(field+Number(b.dataset.step)+3)%3;refresh();});
    $$('[data-compare]').forEach(b=>b.onclick=()=>{reference=Number(b.dataset.compare);refresh();});
    const reveal = new IntersectionObserver(entries=>{
      if(!entries.at(-1).isIntersecting||started)return;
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
      $('small',collect).textContent=String(saved.size);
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
    const meal=$('[data-meal]');
    const counts=[3,2,4,0,2,3,2];
    counts.forEach((n,j)=>{
      const el=document.createElement('i');
      el.style.setProperty('--count',n);
      el.style.animationDelay=j*46+'ms';
      $('.mini-bars').append(el);
    });
    function show() {
      const logged=meal.getAttribute('aria-pressed')==='true';
      counts[6]=logged?3:2;
      $('.mini-bars i:last-child').style.setProperty('--count',counts[6]);
      $('span',meal).textContent=logged?t('撤销','Undo'):t('记下 42 g','Log 42 g');
      meal.setAttribute('aria-label',logged?t('撤销晚餐 42 克','Undo 42 g dinner'):t('记下晚餐 42 克','Log 42 g dinner'));
      const total=counts.reduce((sum,n)=>sum+n,0);
      $('[data-summary]').textContent=t('共 '+total+' 条 · 最右列为今天',total+' entries · Today on the right');
      $('.entries').hidden=!report.hidden;
      press(reportBtn,!report.hidden);
      $('span',reportBtn).textContent=report.hidden?t('看复诊摘要','Review week'):t('返回日记','Back to diary');
      $('.page-title strong').textContent=report.hidden?t('照护日记','Pet diary'):t('复诊摘要','Visit summary');
      $('.diary [role=status]').textContent=report.hidden?$('.entries').innerText:report.innerText;
    }
    meal.onclick=()=>{
      press(meal,meal.getAttribute('aria-pressed')!=='true');
      show();
      $('.diary [role=status]').textContent=meal.getAttribute('aria-pressed')==='true'?t('已记下晚餐 42 克','Dinner logged, 42 g'):t('已撤销','Dinner removed');
    };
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
