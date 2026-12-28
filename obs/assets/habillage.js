(function(){
const S=window.CEMG, L=S.liaison, scene=document.documentElement.dataset.scene;
if(L.apercu) document.documentElement.classList.add('apercu');
const volets='<div class="volet v1"></div><div class="volet v2"></div>', emb='assets/cemg-embleme-blanc.svg';
document.body.innerHTML=`
  <div id="demo"><svg viewBox="0 0 1920 1080" width="1920" height="1080"><defs>
   <radialGradient id="a" cx=".5" cy=".3" r=".8"><stop offset="0" stop-color="#8d7a6a"/><stop offset=".5" stop-color="#4a3f3a"/><stop offset="1" stop-color="#191516"/></radialGradient>
   <linearGradient id="b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe9c8" stop-opacity=".55"/><stop offset="1" stop-color="#ffe9c8" stop-opacity="0"/></linearGradient>
   <filter id="f"><feGaussianBlur stdDeviation="7"/></filter><filter id="g"><feGaussianBlur stdDeviation="26"/></filter></defs>
   <rect width="1920" height="1080" fill="url(#a)"/><g filter="url(#g)"><path d="M520 0 L240 1080 H760 L600 0Z M1320 0 L1160 1080 H1680 L1400 0Z M930 0 L760 1080 H1160 L990 0Z" fill="url(#b)"/></g>
   <g filter="url(#f)" transform="${scene==='verset'?'translate(-250 -40)':''}"><path d="M960 300 c64 0 98 48 94 112 c-3 56 -30 100 -52 114 l4 40 c70 26 160 40 190 104 c32 70 40 250 44 410 H680 c4 -160 12 -340 44 -410 c30 -64 120 -78 190 -104 l4 -40 c-22 -14 -49 -58 -52 -114 c-4 -64 30 -112 94 -112Z" fill="#1c1718"/><path d="M914 566 L960 640 L1006 566 L1000 700 H920Z" fill="#cfc6bd"/><path d="M700 830 H1220 L1190 1080 H730Z" fill="#5a3a20"/><path d="M680 800 H1240 V838 H680Z" fill="#7a5230"/></g></svg></div>
  <div id="scene">
   ${scene==='verset'?`<section id="verset" class="bas"><div class="fond p1"></div><div class="fond p2"></div><div class="fond p3"></div><div class="filigrane"><i>${window.EMBLEME}</i></div><div class="contenu"><div class="ref"><b></b><span></span></div><div class="zone"><div class="texte"></div></div></div><div class="suite"></div></section>`:''}
   <div id="logo" class="brique gauche off"><div class="forme"><img class="monte" src="${emb}" alt=""><div><b class="monte" style="--n:1">MOISSON GLORIEUSE</b><span class="monte" style="--n:2">CENTRE D’ÉVANGÉLISATION</span></div>${volets}</div></div>
   <div id="haut"><div id="programme" class="brique droite off"><small class="monte"></small><strong class="monte" style="--n:1"></strong>${volets}</div><div id="direct" class="brique haut off"><div class="dedans"><i></i><span></span></div></div></div>
   ${scene==='camera'?`<section id="orateur"><div class="carre"><img src="${emb}" alt=""></div><div class="corps"><div class="nom"></div><div class="titre"></div></div>
     <svg class="pages" viewBox="0 0 250 168"><path d="M0 0 C70 14 160 40 250 104 C160 62 70 48 0 46Z" fill="var(--papier)"/><path d="M0 58 C80 62 150 82 216 126 C140 98 70 88 0 88Z" fill="var(--clair)"/><path d="M0 110 C60 110 120 120 176 148 C120 136 60 132 0 168Z" fill="var(--ton)"/></svg></section>`:''}
   <div id="ticker" class="brique gauche off"><div class="label"></div><div class="piste"><div class="ruban"></div></div><div class="heure"></div>${volets}</div>
  </div>`;
const $=s=>document.querySelector(s), racine=document.documentElement;
/* Ordre d'entree des briques, en secondes */
const ORDRE={'#logo':0,'#direct':.35,'#programme':.55,'#ticker':.85}, RETARD={orateur:1.5,verset:.7};
let etat=S.lire(), visible=false, vieux={}, fini=null, jeton=etat.habillage.jeton;

/* Bandeau : position calculee sur l'horloge, donc identique dans toutes les scenes */
let larg=0;
function construireRuban(items){
  const r=$('.ruban'); r.innerHTML='';
  items.forEach(t=>{ const s=document.createElement('span'), i=new Image(); s.textContent=t; i.src=emb; r.append(s,i); });
  const n=items.length*2;
  const mesurer=()=>{ if(!n){ larg=0; return; }
    [...r.children].slice(n).forEach(e=>e.remove()); larg=r.scrollWidth;
    const f=Math.ceil(1920/Math.max(larg,1))+1, base=[...r.children]; for(let k=0;k<f;k++) base.forEach(e=>r.append(e.cloneNode(true))); };
  mesurer(); Promise.all([document.fonts.ready,...[...r.querySelectorAll('img')].map(i=>i.decode().catch(()=>{}))]).then(()=>{ if(r.children.length) mesurer(); });
}
function boucle(){
  if(larg){ const t=etat.ticker, x=((+t.x0||0)+(+t.vitesse||110)*(Date.now()/1000-(+t.t0||0)))%larg; $('.ruban').style.transform=`translate3d(${(-x).toFixed(2)}px,0,0)`; }
  requestAnimationFrame(boucle);
}
requestAnimationFrame(boucle);
const heure=()=>{ $('.heure').textContent=new Date().toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'}); };
heure(); setInterval(heure,2000);

/* Orateur */
let minuteur=null, attO=null;
function orateur(o,retard=0){
  const el=$('#orateur'); if(!el) return; clearTimeout(minuteur); clearTimeout(attO);
  const poser=()=>{
    const n=el.querySelector('.nom'), t=el.querySelector('.titre'); n.innerHTML=''; let i=0;
    for(const c of o.nom.toLocaleUpperCase('fr')){ const s=document.createElement('span'); s.textContent=c; s.style.setProperty('--i',i++); n.append(s); }
    n.style.fontSize=o.nom.length>30?'50px':o.nom.length>22?'60px':'';
    t.innerHTML='<span></span>'; t.firstChild.textContent=o.titre; t.style.display=o.titre?'':'none';
    void el.offsetWidth; el.classList.add('on');
    if(o.duree>0) minuteur=setTimeout(()=>el.classList.remove('on'),o.duree*1000);
  };
  if(!o.on||!visible){ el.classList.remove('on'); return; }
  if(el.classList.contains('on')){ el.classList.remove('on'); attO=setTimeout(poser,1000); } else if(retard) attO=setTimeout(poser,retard); else poser();
}
/* Verset */
let attV=null;
function verset(v,ticker,retard=0){
  const el=$('#verset'); if(!el) return; clearTimeout(attV);
  const poser=()=>{
    const ouvert=el.classList.contains('on');
    el.className=v.position+(ticker?'':' sansticker')+(ouvert?' on change':'');
    const p=S.pages(v.texte,v.position), n=Math.min(v.page||0,p.length-1), t=el.querySelector('.texte'), z=el.querySelector('.zone');
    el.querySelector('.ref b').textContent=v.ref; el.querySelector('.ref span').textContent=v.version||''; t.innerHTML='';
    S.mots(p[n]).forEach((m,i)=>{ const s=document.createElement('span'); s.textContent=m; s.style.setProperty('--i',Math.min(i,50)); t.append(s,' '); });
    el.querySelector('.suite').textContent=p.length>1?`${n+1} / ${p.length}`:'';
    let f=v.position==='droite'?58:60; do{ t.style.fontSize=f+'px'; f-=1; }while(t.scrollHeight>z.clientHeight&&f>26);
    void el.offsetWidth; el.classList.remove('change'); el.classList.add('on');
  };
  if(!v.on||!visible){ el.classList.remove('on'); return; }
  const go=()=>document.fonts.ready.then(poser);
  if(el.classList.contains('on')){
    if(el.classList.contains(v.position)){ el.classList.add('change'); attV=setTimeout(go,260); }   /* panneau deja ouvert : seul le texte change */
    else { el.classList.remove('on'); attV=setTimeout(go,480); }
  } else if(retard) attV=setTimeout(go,retard); else go();
}
const diff=(k,v)=>{ const j=JSON.stringify(v); if(vieux[k]===j) return false; vieux[k]=j; return true; };
function rendre(s,retards){
  etat=s; S.peindre(s); racine.style.setProperty('--r',s.habillage.rythme);
  const p=s.programme, t=s.ticker, items=t.items.map(x=>x.trim()).filter(Boolean), tk=!!(t.on&&items.length), va=(id,on)=>$(id).classList.toggle('off',!(on&&visible));
  $('#direct span').textContent=s.direct.texte;
  $('#programme small').textContent=[p.titre?p.type:'',p.date].filter(Boolean).join(' · '); $('#programme small').style.display=$('#programme small').textContent?'':'none';
  $('#programme strong').textContent=p.titre||p.type;
  $('#ticker .label').textContent=t.label; $('#ticker .label').style.display=t.label?'':'none'; $('.heure').style.display=t.heure?'':'none';
  if(diff('items',items)) construireRuban(items);
  $('#direct').style.width=s.direct.on?$('#direct .dedans').offsetWidth+'px':'0px';
  va('#logo',s.logo); va('#direct',s.direct.on); va('#programme',p.on&&(p.type||p.titre)); va('#ticker',tk);
  if($('#orateur')) $('#orateur').style.bottom=tk?'':'72px';
  if(diff('orateur',[s.orateur,visible])||retards) orateur(s.orateur,retards&&retards.orateur);
  if(diff('verset',[s.verset,t.on,visible])||retards) verset(s.verset,tk,retards&&retards.verset);
}
/* Entree en scene. Si l'autre scene habillee est deja a l'antenne, logo, programme et
   bandeau restent en place : seuls l'orateur ou le verset s'animent. */
function entrer(continuite){
  clearTimeout(fini); const r=+etat.habillage.rythme||1, on=etat.habillage.on;
  racine.classList.add('fige'); visible=false; ['#orateur','#verset'].forEach(i=>$(i)&&$(i).classList.remove('on'));
  if(!continuite) document.querySelectorAll('.brique').forEach(b=>b.classList.add('off'));
  void document.body.offsetWidth; racine.classList.remove('fige');
  visible=on; if(!on){ rendre(etat); return; }
  Object.entries(ORDRE).forEach(([i,d])=>$(i).style.setProperty('--d',continuite?'0s':d+'s'));
  rendre(etat,{orateur:(continuite?.3:RETARD.orateur)*1000*r,verset:(continuite?.3:RETARD.verset)*1000*r});
  fini=setTimeout(()=>Object.keys(ORDRE).forEach(i=>$(i).style.removeProperty('--d')),3000*r);
}
function recevoir(s){
  const rejouer=s.habillage.jeton!==jeton, bascule=s.habillage.on!==etat.habillage.on; jeton=s.habillage.jeton; etat=s;
  if(rejouer||(bascule&&s.habillage.on)) entrer(false); else { visible=s.habillage.on; rendre(s); }
}
document.fonts.ready.then(()=>{ rendre(etat); entrer(false); });
L.suivre((actif,voisine)=>{ if(actif) entrer(voisine); });
if(S.canal) S.canal.addEventListener('message',e=>{ if(e.data.t==='etat') recevoir(e.data.s); });
window.addEventListener('storage',e=>{ if(e.key===S.CLE) recevoir(S.lire()); });
})();
