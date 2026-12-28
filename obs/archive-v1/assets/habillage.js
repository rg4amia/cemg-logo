(function(){
  const S=window.CEMG, scene=document.documentElement.dataset.scene, q=new URLSearchParams(location.search);
  if(q.has('apercu')) document.documentElement.classList.add('apercu');
  document.body.innerHTML=`
  <div id="demo"><svg viewBox="0 0 1920 1080" width="1920" height="1080"><defs>
   <radialGradient id="a" cx=".5" cy=".3" r=".8"><stop offset="0" stop-color="#8d7a6a"/><stop offset=".5" stop-color="#4a3f3a"/><stop offset="1" stop-color="#191516"/></radialGradient>
   <linearGradient id="b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe9c8" stop-opacity=".55"/><stop offset="1" stop-color="#ffe9c8" stop-opacity="0"/></linearGradient>
   <filter id="f"><feGaussianBlur stdDeviation="7"/></filter><filter id="g"><feGaussianBlur stdDeviation="26"/></filter></defs>
   <rect width="1920" height="1080" fill="url(#a)"/><g filter="url(#g)"><path d="M520 0 L240 1080 H760 L600 0Z M1320 0 L1160 1080 H1680 L1400 0Z M930 0 L760 1080 H1160 L990 0Z" fill="url(#b)"/>
   <circle cx="260" cy="240" r="46" fill="#ffd9a0" opacity=".5"/><circle cx="1660" cy="260" r="54" fill="#ffd9a0" opacity=".45"/><circle cx="1480" cy="420" r="30" fill="#ffd9a0" opacity=".35"/><circle cx="420" cy="460" r="28" fill="#ffd9a0" opacity=".35"/></g>
   <g filter="url(#f)" transform="${scene==='verset'?'translate(-250 -40)':''}"><path d="M960 300 c64 0 98 48 94 112 c-3 56 -30 100 -52 114 l4 40 c70 26 160 40 190 104 c32 70 40 250 44 410 H680 c4 -160 12 -340 44 -410 c30 -64 120 -78 190 -104 l4 -40 c-22 -14 -49 -58 -52 -114 c-4 -64 30 -112 94 -112Z" fill="#1c1718"/><path d="M914 566 L960 640 L1006 566 L1000 700 H920Z" fill="#cfc6bd"/><path d="M700 830 H1220 L1190 1080 H730Z" fill="#5a3a20"/><path d="M680 800 H1240 V838 H680Z" fill="#7a5230"/></g></svg></div>
  <div id="scene">
   ${scene==='verset'?`<section id="verset" class="bas"><div class="fond"></div><div class="filigrane"><i>${window.EMBLEME}</i></div><div class="contenu"><div class="ref"><b></b><span></span></div><div class="zone"><div class="texte"></div></div></div><div class="suite"></div></section>`:''}
   <div id="logo"><img src="assets/cemg-embleme-blanc.svg" alt=""><div><b>MOISSON GLORIEUSE</b><span>CENTRE D’ÉVANGÉLISATION</span></div></div>
   <div id="haut"><div id="direct"><i></i><span></span></div><div id="programme"><small></small><strong></strong></div></div>
   ${scene==='camera'?`<section id="orateur"><div class="carre"><img src="assets/cemg-embleme-blanc.svg" alt=""></div><div class="corps"><div class="nom"></div><div class="titre"></div></div>
     <svg class="pages" viewBox="0 0 250 168"><path d="M0 0 C70 14 160 40 250 104 C160 62 70 48 0 46Z" fill="var(--papier)"/><path d="M0 58 C80 62 150 82 216 126 C140 98 70 88 0 88Z" fill="var(--clair)"/><path d="M0 110 C60 110 120 120 176 148 C120 136 60 132 0 168Z" fill="var(--ton)"/></svg></section>`:''}
   <div id="ticker"><div class="label"></div><div class="piste"><div class="ruban"></div></div><div class="heure"></div></div>
  </div>`;
  const $=s=>document.querySelector(s), bas=(el,on)=>el.classList.toggle('off',!on);
  let vieux={}, minuteur=null, etat=S.lire();

  /* Bandeau : defilement en rAF, vitesse en pixels/seconde */
  let x=0, larg=0, vit=110, dernier=0;
  function construireRuban(items){
    const r=$('.ruban'); r.innerHTML=''; const bloc=document.createDocumentFragment();
    const un=()=>items.forEach(t=>{ const s=document.createElement('span'); s.textContent=t; const i=new Image(); i.src='assets/cemg-embleme-blanc.svg'; bloc.append(s,i); });
    un(); r.append(bloc);
    const mesurer=()=>{ const n=items.length*2; if(!n){larg=0;return;}
      [...r.children].slice(n).forEach(e=>e.remove()); larg=r.scrollWidth; const pw=$('.piste').clientWidth;
      const f=Math.ceil(pw/Math.max(larg,1))+1; const base=[...r.children]; for(let k=0;k<f;k++) base.forEach(e=>r.append(e.cloneNode(true))); };
    mesurer(); const im=[...r.querySelectorAll('img')]; Promise.all([document.fonts.ready,...im.map(i=>i.decode().catch(()=>{}))]).then(mesurer);
    x=0;
  }
  function boucle(t){ const dt=Math.min(.1,(t-dernier)/1000||0); dernier=t; if(larg){ x-=vit*dt; if(-x>=larg) x+=larg; $('.ruban').style.transform=`translate3d(${x.toFixed(2)}px,0,0)`; } requestAnimationFrame(boucle); }
  requestAnimationFrame(boucle);
  const heure=()=>{ $('.heure').textContent=new Date().toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'}); }; heure(); setInterval(heure,2000);

  /* Orateur */
  let attente=null;
  function orateur(o){
    const el=$('#orateur'); if(!el) return; clearTimeout(minuteur); clearTimeout(attente);
    const poser=()=>{
      let i=0; el.querySelector('.nom').innerHTML=''; for(const c of o.nom.toLocaleUpperCase('fr')){ const s=document.createElement('span'); s.textContent=c; s.style.setProperty('--i',i++); el.querySelector('.nom').append(s); }
      const t=el.querySelector('.titre'); t.innerHTML='<span></span>'; t.firstChild.textContent=o.titre; t.style.display=o.titre?'':'none';
      const n=el.querySelector('.nom'); n.style.fontSize=o.nom.length>30?'50px':o.nom.length>22?'60px':'';
      void el.offsetWidth; el.classList.add('on');
      if(o.duree>0) minuteur=setTimeout(()=>el.classList.remove('on'),o.duree*1000);
    };
    if(!o.on){ el.classList.remove('on'); return; }
    if(el.classList.contains('on')){ el.classList.remove('on'); attente=setTimeout(poser,1000); } else poser();
  }
  /* Verset */
  let attV=null;
  function verset(v,ticker){
    const el=$('#verset'); if(!el) return; clearTimeout(attV);
    const poser=()=>{
      el.className=v.position+(ticker?'':' sansticker'); const p=S.pages(v.texte,v.position), n=Math.min(v.page||0,p.length-1);
      el.querySelector('.ref b').textContent=v.ref; el.querySelector('.ref span').textContent=v.version||'';
      const t=el.querySelector('.texte'); t.innerHTML=''; p[n].split(/\s+/).reduce((acc,m)=>{ if(/^[;:!?»]$/.test(m)&&acc.length) acc[acc.length-1]+='\u00a0'+m; else acc.push(m); return acc; },[]).forEach((m,i)=>{ const s=document.createElement('span'); s.textContent=m; s.style.setProperty('--i',Math.min(i,50)); t.append(s,' '); });
      el.querySelector('.suite').textContent=p.length>1?`${n+1} / ${p.length}`:'';
      const z=el.querySelector('.zone'); let f=v.position==='droite'?58:60; do{ t.style.fontSize=f+'px'; f-=1; }while(t.scrollHeight>z.clientHeight&&f>26);
      void el.offsetWidth; el.classList.add('on');
    };
    if(!v.on){ el.classList.remove('on'); return; }
    const go=()=>document.fonts.ready.then(poser);
    if(el.classList.contains('on')){ el.classList.remove('on'); attV=setTimeout(go,480); } else go();
  }
  const diff=(k,v)=>{ const j=JSON.stringify(v); if(vieux[k]===j) return false; vieux[k]=j; return true; };
  function rendre(s){
    etat=s; const c=S.couleurs(s), r=document.documentElement.style; r.setProperty('--fond',c[0]); r.setProperty('--ton',c[1]); r.setProperty('--clair',c[2]); r.setProperty('--encre',c[0]);
    bas($('#logo'),s.logo); bas($('#direct'),s.direct.on); $('#direct span').textContent=s.direct.texte;
    const p=s.programme; bas($('#programme'),p.on&&(p.type||p.titre));
    $('#programme small').textContent=[p.titre?p.type:'',p.date].filter(Boolean).join(' · '); $('#programme small').style.display=$('#programme small').textContent?'':'none';
    $('#programme strong').textContent=p.titre||p.type;
    const t=s.ticker, items=t.items.map(x=>x.trim()).filter(Boolean); vit=+t.vitesse||110; bas($('#ticker'),t.on&&items.length); $('#ticker .label').textContent=t.label; $('#ticker .label').style.display=t.label?'':'none'; $('.heure').style.display=t.heure?'':'none';
    if(diff('items',[items,t.label,t.heure])) construireRuban(items);
    $('#orateur')&&($('#orateur').style.bottom=t.on&&items.length?'':'72px'); $('#verset')&&($('#verset').style.bottom='');
    if(diff('orateur',s.orateur)) orateur(s.orateur);
    if(diff('verset',[s.verset,t.on])) verset(s.verset,t.on&&items.length);
  }
  rendre(etat);
  if(S.canal){ S.canal.addEventListener('message',e=>{ if(e.data.t==='etat') rendre(e.data.s); if(e.data.t==='ping') S.canal.postMessage({t:'pong',scene,apercu:q.has('apercu')}); }); S.canal.postMessage({t:'pong',scene,apercu:q.has('apercu')}); }
  window.addEventListener('storage',e=>{ if(e.key===S.CLE) rendre(S.lire()); });
})();
