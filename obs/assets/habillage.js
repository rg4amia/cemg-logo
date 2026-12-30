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
   ${scene==='verset'?`<section id="verset" class="bas"><div class="carte"><div class="fond p1"></div><div class="fond p2"></div><div class="fond p3"></div><div class="filigrane"><i>${window.EMBLEME}</i></div></div><div class="contenu"><div class="ref"><b></b><span></span></div><div class="zone"><div class="texte"></div></div><div class="mention"></div></div><div class="suite"></div></section>`:''}
   ${scene==='louange'?'<section id="paroles"><div class="lignes"></div><div class="chant"></div></section>':''}
   ${scene==='camera'||scene==='louange'?'<section id="appel"><strong></strong><div class="carre"></div><small>Scannez pour ouvrir WhatsApp</small></section>':''}
   <div id="logo" class="brique gauche off"><div class="forme"><img class="monte" src="${emb}" alt=""><div><b class="monte" style="--n:1">MOISSON GLORIEUSE</b><span class="monte" style="--n:2">CENTRE D’ÉVANGÉLISATION</span></div>${volets}</div></div>
   <div id="haut"><div id="direct" class="brique haut off"><div class="dedans"><i></i><span></span></div></div></div>
   ${scene==='camera'?`<section id="orateur"><div class="corps"><div class="carte"><div class="carre"><img src="${emb}" alt=""></div><div class="nom"></div></div></div><div class="titre"></div></section>`:''}
   <div id="programme" class="brique gauche off"><img class="filigrane" src="${emb}" alt=""><div class="embleme"><img class="monte" src="${emb}" alt=""></div><div class="type"><b class="monte" style="--n:1"></b><span class="monte" style="--n:2"></span></div>
     <div class="theme"><small class="monte" style="--n:2">THÈME</small><strong class="monte" style="--n:3"></strong></div><div class="avec"><small class="monte" style="--n:4">Avec</small><b class="monte" style="--n:5"></b></div>${volets}</div>
   <div id="ticker" class="brique gauche off"><div class="piste"><div class="ruban"></div></div><div class="heure"></div>${volets}</div>
  </div>`;
const $=s=>document.querySelector(s), racine=document.documentElement;
/* Ordre d'entree des briques, en secondes */
const ORDRE={'#logo':0,'#direct':.35,'#programme':.55,'#ticker':.85}, RETARD={orateur:1.5,verset:.7};
/* Apercu de l'onglet Style verset (?apercu&essai=bas) : montre toujours le verset, a cette position, sans rien changer a l'antenne */
const essai=L.apercu&&new URLSearchParams(location.search).get('essai'), lu=s=>essai?{...s,verset:{...s.verset,on:true,position:essai==='droite'?'droite':'bas'},habillage:{...s.habillage,on:true}}:s;
let etat=lu(S.lire()), visible=false, vieux={}, fini=null, jeton=etat.habillage.jeton;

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
/* Les boucles ne tournent que si la scene est a l'antenne et l'habillage visible */
let anime=false;
function boucle(){
  if(!L.actif||!visible){ anime=false; return; }
  if(larg){ const t=etat.ticker, x=((+t.x0||0)+(+t.vitesse||110)*(Date.now()/1000-(+t.t0||0)))%larg; $('.ruban').style.transform=`translate3d(${(-x).toFixed(2)}px,0,0)`; }
  requestAnimationFrame(boucle);
}
function animer(){ if(anime||!L.actif||!visible) return; anime=true; requestAnimationFrame(boucle); }
const heure=()=>{ $('.heure').textContent=new Date().toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'}); };
heure(); setInterval(()=>{ if(L.actif) heure(); },2000);

/* Orateur */
let minuteur=null, attO=null;
function orateur(o,retard=0){
  const el=$('#orateur'); if(!el) return; clearTimeout(minuteur); clearTimeout(attO);
  const poser=()=>{ const m=attO; Promise.all(['700 72px Titre','600 30px Texte'].map(f=>document.fonts.load(f).catch(()=>{}))).then(()=>{ if(m===attO&&etat.orateur.on&&visible) montrer(); }); };
  const montrer=()=>{
    const n=el.querySelector('.nom'), t=el.querySelector('.titre'); n.innerHTML=''; let i=0;
    for(const c of o.nom.toLocaleUpperCase('fr')){ const s=document.createElement('span'); s.textContent=c; s.style.setProperty('--i',i++); n.append(s); }
    n.style.fontSize=o.nom.length>30?'calc(50px*var(--kt,1))':o.nom.length>22?'calc(60px*var(--kt,1))':'';
    t.innerHTML='<span></span>'; t.firstChild.textContent=o.titre; t.style.display=o.titre?'':'none';
    /* La carte s'elargit si la fonction est plus longue que le nom */
    const c=el.querySelector('.carte'); c.style.width=''; const l=Math.max(c.offsetWidth,o.titre?t.offsetWidth+210:0); c.style.width=l+'px'; c.style.clipPath=carte(l,140);
    void el.offsetWidth; el.classList.add('on');
    if(o.duree>0) minuteur=setTimeout(()=>el.classList.remove('on'),o.duree*1000);
  };
  if(!o.on||!visible){ el.classList.remove('on'); return; }
  if(el.classList.contains('on')){ el.classList.remove('on'); attO=setTimeout(poser,1000); } else if(retard) attO=setTimeout(poser,retard); else poser();
}
/* Verset. En bas : carte arrondie a coin biseaute, hauteur ajustee au texte, reference dans une pastille.
   Une mention de droits (©) reste ecrite en entier sous le texte. */
const sigle=v=>v?`(${S.sigle(v)})`:'';
const carte=(l,h)=>{ const d=Math.min(74,h*.45-18), x=l-d-34*d/(h-74), a=v=>Math.round(v*10)/10;   /* biseau : la courbe prolonge la pente */
  return `path('M44 0 H${l} V40 L${a(l-d)} ${h-34} Q${a(x)} ${h} ${a(x-38)} ${h} H44 Q0 ${h} 0 ${h-44} V44 Q0 0 44 0 Z')`; };
let attV=null;
const mentions=v=>[v.version||'',...S.autres(v).map(x=>x.version||'')].filter(x=>x.includes('©')).join(' · ');
/* Taille du texte et hauteur de la carte, avec la disposition choisie */
function ajuster(el,v,{d}){
  const bas=v.position==='bas', t=el.querySelector('.texte'), z=el.querySelector('.zone'), c=el.querySelector('.carte'), multi=S.autres(v).length, droits=bas&&!!mentions(v);
  z.style.height=''; if(!bas) el.style.height='';   /* sinon la hauteur de la carte du bas fausse la mesure */
  const max=bas?d.hauteur*(multi?1.2:1):z.clientHeight, mini=multi?24:26; let f=Math.round((bas?52:58)*d.taille/100); do{ t.style.fontSize=f+'px'; f-=1; }while(t.scrollHeight>max&&f>mini);
  if(!bas){ c.style.clipPath=''; if(d.ref==='dessous') z.style.height=Math.min(max,t.scrollHeight)+'px'; return; }
  const dedans=d.ref==='dessus'||d.ref==='dessous', h=Math.max(d.hauteur<208?140:190,t.scrollHeight+(dedans?el.querySelector('.ref').offsetHeight+84:96)+(droits?26:0));
  el.style.height=h+'px'; c.style.clipPath=d.forme==='charte'?carte(d.largeur-20,h):d.forme==='arrondie'?'inset(0 round 34px)':''; }
function verset(v,retard=0){
  const el=$('#verset'); if(!el) return; clearTimeout(attV);
  const poser=()=>{
    const ouvert=el.classList.contains('on');
    el.className=v.position+(ouvert?' on change':''); const mise=S.styles.vetir(el,etat,v);
    const p=S.pagesVerset(v), trads=S.autres(v), n=Math.min(v.page||0,p.length-1), t=el.querySelector('.texte');
    el.querySelector('.ref b').textContent=v.ref; const bas=v.position==='bas';
    el.querySelector('.ref span').textContent=trads.length?'':bas?sigle(v.version):v.version||''; el.querySelector('.mention').textContent=bas?mentions(v):''; t.innerHTML='';
    const chiffre=x=>{ const e=document.createElement('b'); e.className='num'; e.textContent=x; return e; };   /* page qui commence au milieu d'un verset : son numero est rappele */
    const ecrire=(ou,j)=>{ const suite=S.versetsPage(p.map(x=>x[j]),n).suite; S.mots(p[n][j]).forEach((m,i)=>{ const s=document.createElement('span'), v=S.numero(m)||(!i&&suite); s.textContent=(!i&&suite?'…':'')+S.sansMarque(m); if(v) s.prepend(chiffre(v)); s.style.setProperty('--i',Math.min(i,50)); ou.append(s,' '); }); };
    if(!trads.length) ecrire(t,0); else [v,...trads].forEach((x,j)=>{ const d=document.createElement('div'), l=document.createElement('small'), nom=x.version||''; d.className='trad'; l.textContent=(bas?S.sigle(nom):nom)+(j&&x.ref?` ${x.ref}`:''); if(!bas&&nom.includes('©')) l.className='droits'; d.append(l); t.append(d); ecrire(d,j); });
    el.querySelector('.suite').textContent=p.length>1?`${n+1} / ${p.length}`:'';
    ajuster(el,v,mise);
    void el.offsetWidth; el.classList.remove('change'); el.classList.add('on');
  };
  if(!v.on||!visible){ el.classList.remove('on'); return; }
  const go=()=>{ const m=attV; Promise.all(['400 50px Verset','600 50px Verset','700 46px Titre','600 30px Texte'].map(f=>document.fonts.load(f,v.texte||'A').catch(()=>{}))).then(()=>{ if(m===attV&&etat.verset.on&&visible) poser(); }); };   /* la hauteur se mesure avec la vraie police */
  const a=el.dataset.anim, ferme=a==='coupe'?0:a==='fondu'?parseInt(el.style.getPropertyValue('--v-dur'))||300:480;
  if(el.classList.contains('on')){
    if(el.classList.contains(v.position)){ if(a!=='coupe') el.classList.add('change'); attV=setTimeout(go,a==='coupe'?0:260); }   /* panneau deja ouvert : seul le texte change */
    else { el.classList.remove('on'); attV=setTimeout(go,ferme); }
  } else if(retard) attV=setTimeout(go,retard); else go();
}
/* Style modifie dans la regie : applique sur place, sans rejouer l'entree ni faire clignoter le texte */
function restyler(){ const el=$('#verset'); if(!el||!el.classList.contains('on')||!el.classList.contains(etat.verset.position)) return;
  const v=etat.verset, faire=()=>{ if(el.classList.contains('on')&&etat.verset.position===v.position) ajuster(el,etat.verset,S.styles.vetir(el,etat,etat.verset)); }; faire(); document.fonts.load('600 50px Verset').then(faire).catch(()=>{}); }
/* Paroles : la diapositive change en fondu court, la taille s'ajuste aux lignes */
let attP=null;
function paroles(l,retard=0){
  const el=$('#paroles'); if(!el) return; clearTimeout(attP);
  const d=S.diapos(l.texte), n=Math.max(0,Math.min(l.page||0,d.length-1));
  if(!l.on||!visible||!d.length){ el.classList.remove('on'); return; }
  const poser=()=>{
    const z=el.querySelector('.lignes'); z.replaceChildren(...d[n].lignes.map(x=>{ const e=document.createElement('div'); e.textContent=x.replace(/ ([;:!?»])/g,'\u00a0$1'); return e; }));
    el.querySelector('.chant').textContent=n?'':[l.titre,l.auteur].filter(Boolean).join(' · ');
    el.classList.toggle('acote',$('#appel').classList.contains('on'));   /* laisse la place au QR code de l'appel */
    let f=70; do{ z.style.fontSize=f+'px'; f-=2; }while((z.scrollHeight>340||z.scrollWidth>z.clientWidth)&&f>32);
    el.classList.remove('change'); el.classList.add('on');
  };
  const go=()=>{ const m=attP; document.fonts.load('600 70px Texte').catch(()=>{}).then(()=>{ if(m===attP&&etat.louange.on&&visible) poser(); }); };
  if(el.classList.contains('on')){ el.classList.add('change'); attP=setTimeout(go,180); } else if(retard) attP=setTimeout(go,retard); else go();
}
/* QR code de l'appel : a droite, sous le badge direct, au-dessus des paroles et des bandes */
function appel(s){
  const el=$('#appel'); if(!el) return; const lien=S.lienWhatsApp(s.qr.numero,s.qr.message2), dessin=s.appel.on&&visible&&lien?S.dessinQR(lien,344):'';
  if(!dessin){ el.classList.remove('on'); return; }
  const t=el.querySelector('strong'); t.textContent=s.qr.titre2.trim().replace(/ ([;:!?»])/g,'\u00a0$1'); t.style.display=t.textContent?'':'none';
  el.querySelector('.carre').innerHTML=dessin; el.classList.add('on');
}
/* Bande du programme : le theme passe sur deux lignes puis retrecit s'il est long */
function programme(p){
  const b=$('#programme'), pose=(sel,t)=>{ b.querySelector(sel).textContent=t||''; }, montre=(sel,on)=>{ b.querySelector(sel).style.display=on?'':'none'; };
  pose('.type b',p.type); pose('.type span',p.date); montre('.type',p.type||p.date); montre('.type span',p.date); b.querySelector('.type').classList.toggle('long',(p.type||'').length>16);
  pose('.theme strong',p.titre); b.querySelector('.theme').style.visibility=p.titre?'':'hidden'; pose('.avec b',p.avec); montre('.avec',p.avec);
  const t=b.querySelector('.theme strong'); let f=54; do{ t.style.fontSize=f+'px'; f-=2; }while(t.scrollHeight>86&&f>=24);
}
/* Programmation : chaque element a sa propre origine de cycle, partagee entre les scenes
   pour que la cadence continue sans saut quand on passe de la camera au verset */
const ELEMENTS=['logo','direct','programme','ticker'], ORIGINES='cemg-cadence';
let origines={}, demande={}, montres='';
const present=()=>Date.now()/1000;
function garder(){ if(!L.apercu) try{ localStorage.setItem(ORIGINES,JSON.stringify(origines)); }catch(e){} }
function relire(){ try{ Object.assign(origines,JSON.parse(localStorage.getItem(ORIGINES))||{}); }catch(e){} }
/* Reglage change dans la regie : l'element repart tout de suite, sans son delai d'entree */
function relancer(avant,apres){
  const on=(s,k)=>k==='logo'?s.logo:s[k].on;
  ELEMENTS.forEach(k=>{ const a=avant.cadence[k], b=apres.cadence[k], change=JSON.stringify(a)!==JSON.stringify(b);
    if(change||(on(apres,k)&&!on(avant,k))) origines[k]=present()-Math.max(0,+b.delai||0)+(a.style!==b.style?1:0); });
  garder();
}
function placer(){
  const t=present(), a={}; ELEMENTS.forEach(k=>{ a[k]=!!(visible&&demande[k]&&S.estAffiche(etat.cadence[k],origines[k]??t,t)); });
  const cle=JSON.stringify(a); if(cle===montres) return; montres=cle;
  if(a.programme) $('#programme').classList.toggle('surticker',a.ticker);   /* masquee, la bande garde sa place pour ne pas glisser */
  racine.style.setProperty('--bas',(a.ticker?76:0)+(a.programme?116:0)+'px');
  ELEMENTS.forEach(k=>$('#'+k).classList.toggle('off',!a[k]));
}
setInterval(()=>{ if(L.actif) placer(); },200);
const diff=(k,v)=>{ const j=JSON.stringify(v); if(vieux[k]===j) return false; vieux[k]=j; return true; };
function rendre(s,retards){
  etat=s; S.peindre(s); racine.style.setProperty('--r',s.habillage.rythme);
  const p=s.programme, t=s.ticker, items=t.items.map(x=>x.trim()).filter(Boolean), tk=!!(t.on&&items.length), pg0=!!(p.on&&(p.type||p.titre));
  /* Lecture en cours : le programme et le bandeau s'effacent pour laisser l'image et le texte */
  const lecture=!!(s.habillage.discret&&((scene==='verset'&&s.verset.on)||(scene==='louange'&&s.louange.on))), pg=pg0&&!lecture, bandeau=tk&&!lecture;
  $('#direct span').textContent=s.direct.texte;
  if(diff('programme',[p,s.polices])) programme(p);
  $('.heure').style.display=t.heure?'':'none';
  if(diff('items',[items,s.polices])) construireRuban(items);
  $('#direct').style.width=s.direct.on?$('#direct .dedans').offsetWidth+'px':'0px';
  ELEMENTS.forEach(k=>{ const c=$('#'+k).classList, st=s.cadence[k].style; ['fondu','glisse','zoom','coupe'].forEach(n=>c.toggle('s-'+n,n===st)); c.toggle('libre',st!=='volet'); });
  demande={logo:s.logo,direct:s.direct.on,programme:pg,ticker:bandeau}; montres=''; placer();
  const bas=(bandeau?76:0)+(pg?116:0); racine.style.setProperty('--plancher',lecture?'36px':'76px'); racine.style.setProperty('--resa',(bas||16)+'px'); racine.style.setProperty('--bandes',bas+'px');   /* place reservee : l'orateur et le verset ne bougent pas a chaque cycle */
  if(diff('orateur',[s.orateur,visible,s.polices])||retards) orateur(s.orateur,retards&&retards.orateur);
  const stylee=scene==='verset'&&diff('style',S.styles.resoudre(s,s.verset.position));
  if(diff('verset',[s.verset,bas,visible,s.polices])||retards) verset(s.verset,retards&&retards.verset); else if(stylee) restyler();
  if(diff('appel',[s.appel,s.qr,visible])||retards) appel(s);
  if(diff('louange',[s.louange,s.appel,visible,s.polices])||retards) paroles(s.louange,retards&&retards.verset);
  animer();
}
/* Entree en scene. Si l'autre scene habillee est deja a l'antenne, logo, programme et
   bandeau restent en place : seuls l'orateur ou le verset s'animent. */
function entrer(continuite){
  clearTimeout(fini); const r=+etat.habillage.rythme||1, on=etat.habillage.on;
  racine.classList.add('fige'); visible=false; ['#orateur','#verset','#paroles','#appel'].forEach(i=>$(i)&&$(i).classList.remove('on'));
  if(!continuite) document.querySelectorAll('.brique').forEach(b=>b.classList.add('off'));
  void document.body.offsetWidth; racine.classList.remove('fige');
  if(continuite) relire(); else { ELEMENTS.forEach(k=>origines[k]=present()); garder(); }
  visible=on; heure(); if(!on){ rendre(etat); return; }
  Object.entries(ORDRE).forEach(([i,d])=>$(i).style.setProperty('--d',continuite?'0s':d+'s'));
  rendre(etat,{orateur:(continuite?.3:RETARD.orateur)*1000*r,verset:(continuite?.3:RETARD.verset)*1000*r});
  fini=setTimeout(()=>Object.keys(ORDRE).forEach(i=>$(i).style.removeProperty('--d')),3000*r);
}
function recevoir(s){ s=lu(s);
  const rejouer=s.habillage.jeton!==jeton, bascule=s.habillage.on!==etat.habillage.on; jeton=s.habillage.jeton; relancer(etat,s); etat=s;
  if(rejouer||(bascule&&s.habillage.on)) entrer(false); else { visible=s.habillage.on; rendre(s); }
}
Promise.all([document.fonts.ready,document.fonts.load('400 50px "Pancarte CEMG"').catch(()=>{})]).then(()=>{ rendre(etat); entrer(false); });
/* Scene hors antenne : on arrete les minuteries en attente */
function repos(){ clearTimeout(attO); clearTimeout(attV); clearTimeout(attP); clearTimeout(minuteur); clearTimeout(fini); montres=''; }
L.suivre((actif,voisine)=>{ if(actif) entrer(voisine); else repos(); });
if(S.canal) S.canal.addEventListener('message',e=>{ if(e.data.t==='etat') recevoir(e.data.s); });
window.addEventListener('storage',e=>{ if(e.key===S.CLE) recevoir(S.lire()); });
})();
