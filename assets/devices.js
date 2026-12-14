/* One lazily loaded copy of Three.js for the journey, the teardown and the watches. */
(()=>{
  'use strict';
  const cache=new Map();
  function load(file){
    if(!cache.has(file))cache.set(file,new Promise((resolve,reject)=>{
      const script=document.createElement('script');
      const set=file==='scenery.js'?'campus1':'field6';
      script.src='assets/journey/'+file+'?v='+set;
      script.onload=resolve;
      script.onerror=()=>{cache.delete(file);reject(new Error(file));};
      document.head.append(script);
    }));
    return cache.get(file);
  }
  const reduced=matchMedia('(prefers-reduced-motion:reduce)');
  async function model(host,type,opts={}){
    await Promise.all(['three.js','hardware.js',type+'.js'].map(load));
    return window.makeHardware(window.Journey3D,host,window[type+'Model'],opts);
  }
  const phone=document.querySelector('.handset'),watches=document.querySelector('.preview-device');
  let phoneView;
  async function openPhone(){
    if(!phone||phone.open)return;
    phone.showModal();
    phone.setAttribute('aria-busy','true');
    try {
      phoneView??=model(phone,'handset',{type:'phone'});
      (await phoneView).reset();
    } catch (error) {
      if(error.message!=='No WebGL')console.warn(error.stack);
      phone.querySelector('.no-device').hidden=false;
      for(const el of phone.querySelectorAll('.device-tools,.phone-explode'))el.hidden=true;
      phone.querySelector('.phone-note h3').textContent='Xiaomi 18 Pro Max';
    }finally{phone.removeAttribute('aria-busy');}
  }
  window.Devices={openPhone,load,model};
  if(watches){
    let init;
    const enable=()=>{
      init??=model(watches,'wrist',{type:'duo'}).catch(()=>{
        watches.querySelector('figcaption').hidden=true;
      });
    };
    // Stay on the image until requested on metered or reduced-motion connections.
    const manual=reduced.matches||navigator.connection?.saveData;
    if(!manual){
      const obs=new IntersectionObserver(entries=>{
        if(entries.at(-1).isIntersecting){obs.disconnect();enable();}
      },{rootMargin:'125px'});
      obs.observe(watches);
    }
    watches.addEventListener('focusin',enable,{once:true});
    watches.addEventListener('pointerdown',enable,{once:true});
    watches.addEventListener('click',async e=>{
      if(watches.dataset.mounted||!e.target.closest('[data-watch]'))return;
      enable();
      const view=await init;
      if(view)view.show(e.target.closest('[data-watch]').dataset.watch);
    });
  }
})();
