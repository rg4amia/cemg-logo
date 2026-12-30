(function(){
const S=window.REGIE, L=S.liaison, scene=document.documentElement.dataset.scene, q=new URLSearchParams(location.search);
const GEL=q.has('t')?+q.get('t'):null;                       /* ?phase=generique&t=4000 : image fixe, pour controle */
if(L.apercu) document.documentElement.classList.add('apercu');
const svg=(id,mot)=>`<svg class="logo" viewBox="${mot?'252.8 144.8 291.6 250.2':'270 144.8 256.8 176.4'}"><defs>
  <mask id="mArc" maskUnits="userSpaceOnUse" x="300" y="150" width="200" height="180"><path class="t" pathLength="1" d="M398 184.4A67 67 0 0 0 332 281" fill="none" stroke="#fff" stroke-width="14" stroke-dasharray="1 1.1"/><path class="t" pathLength="1" d="M398 184.4A67 67 0 0 1 464 281" fill="none" stroke="#fff" stroke-width="14" stroke-dasharray="1 1.1"/></mask>
  ${[0,1,2].map(i=>`<clipPath id="cL${i}"><rect class="cl" x="268" y="190" width="262" height="135"/></clipPath>`).join('')}
  <clipPath id="cG"><circle class="cg" cx="398" cy="296" r="150"/></clipPath><clipPath id="cM"><rect x="240" y="328" width="320" height="39"/></clipPath></defs>
  <g class="emb-pieces">${S.pieces(etat)}</g>
  ${mot?`<g class="mot" clip-path="url(#cM)">${S.lettres(etat.eglise.nom,700,'Titre',30,.005,358,288)}</g><g class="sous">${S.lettres(etat.eglise.sous,400,'Texte',11.5,.12,383,280)}</g>`:''}</svg>`;
const feuille=c=>`<svg viewBox="0 0 3600 1080" preserveAspectRatio="none"><path fill="var(--${c})" d="M0 0H3330C3560 330 3620 700 3480 1080H0C190 720 200 340 0 0Z"/></svg>`;
document.body.innerHTML=`${L.apercu&&scene==='intro'?'<div id="demo" style="background:linear-gradient(#5d5049,#1d1817)"></div>':''}
<div id="ecran"><div id="aube"></div><div id="rayons"></div><canvas id="grains" width="960" height="540"></canvas>
 <div id="panneau"></div><div id="generique"></div></div><div id="feuilles">${feuille('clair')}${feuille('ton')}${feuille('papier')}</div>`;
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
let etat=S.lire(), phase='', anims=[], depart=0, eclat=1e9, minuteries=[], cible=0, jeton=etat.intro.jeton, tourne=false;
const DOUX='cubic-bezier(.2,.8,.2,1)', LISSE='cubic-bezier(.65,0,.35,1)', REBOND='cubic-bezier(.3,1.5,.5,1)';
/* Toutes les animations passent par ici : on peut ainsi les rejouer, les annuler ou les figer */
function A(el,images,retard,duree,courbe=DOUX,plus={}){ if(!el) return; if(!el) return; const a=el.animate(images,{delay:retard,duration:duree,easing:courbe,fill:'both',...plus}); if(GEL!==null){ a.pause(); a.currentTime=GEL; } anims.push(a); return a; }
const plus=(f,ms)=>{ if(GEL===null) minuteries.push(setTimeout(f,ms)); };
function vider(){ anims.forEach(a=>a.cancel()); anims=[]; minuteries.forEach(clearTimeout); minuteries=[]; }
const texte=(el,t)=>{ el.textContent=t; return el; };

/* Le logo se construit : pages du livre, globe, epis, croix */
function dessinerLogo(boite,t0,v=1){
  const d=s=>[...boite.querySelectorAll(s)], u=n=>t0+n*v;
  d('.cl').forEach((e,i)=>{ e.style.transformOrigin='398px 290px'; A(e,[{transform:'scaleX(0)'},{transform:'scaleX(1)'}],u(150+(2-i)*170),1200*v,LISSE); });
  d('.livre').forEach((e,i)=>A(e,[{transform:'translateY(9px)'},{transform:'none'}],u(150+(2-i)*170),1300*v));
  d('.t').forEach(e=>A(e,[{strokeDashoffset:-1.05},{strokeDashoffset:0}],u(900),1300*v,LISSE));
  A(boite.querySelector('.emb-image'),[{opacity:0,transform:'scale(.72)'},{opacity:1,transform:'none'}],u(250),1500*v);
  A(boite.querySelector('.cg'),[{r:'0px'},{r:'150px'}],u(1250),1500*v,LISSE);
  d('.ble').forEach((e,i)=>{ A(e,[{transform:`scale(.5,0) rotate(${i?16:-16}deg)`},{transform:'none'}],u(1700+i*180),1150*v,'cubic-bezier(.25,1.25,.4,1)');
    if(GEL===null) A(e,[{transform:'rotate(0deg)'},{transform:`rotate(${i?1.6:-1.4}deg)`},{transform:'rotate(0deg)'}],u(3000+i*200),4200+i*500,'ease-in-out',{iterations:Infinity,fill:'forwards',composite:'add'}); });
  A(boite.querySelector('.cv'),[{transform:'scaleY(0)'},{transform:'none'}],u(2650),620*v,'cubic-bezier(.6,0,.2,1)');
  A(boite.querySelector('.ch'),[{transform:'scaleX(0)'},{transform:'none'}],u(3080),520*v);
}

/* ---------- Generique d'ouverture ---------- */
const FIN=9300;
function generique(){
  vider(); phase='generique'; depart=performance.now(); eclat=3250;
  $('#ecran').className=''; $('#panneau').style.display='none'; $('#feuilles').style.display='none';
  const p=etat.programme, avecCarte=!!(p.titre||p.type), g=$('#generique'); g.style.display='block';
  g.innerHTML=`<div id="halo"></div>${svg('g',true)}<div id="carton"><div class="fiche"><small></small><strong></strong><em></em><div class="volet" style="background:var(--ton)"></div><div class="volet" style="background:var(--clair)"></div></div></div>`;
  texte($('#carton small'),p.titre?p.type:'').hidden=!(p.titre&&p.type); texte($('#carton strong'),p.titre||p.type); texte($('#carton em'),p.date).hidden=!p.date;
  const milieu=($$('#generique .sous .l').length-1)/2, lg=$('#generique svg.logo'), long=(p.titre||p.type||'').length; $('#carton strong').style.fontSize=long>70?'calc(66px*var(--kt,1))':long>42?'calc(84px*var(--kt,1))':'';
  $('#carton').style.display=avecCarte?'':'none';
  A($('#aube'),[{opacity:0,transform:'translateY(260px)'},{opacity:.85,transform:'none'}],0,3400,'ease-out');
  A($('#rayons'),[{opacity:0},{opacity:0,offset:.3},{opacity:.3,offset:.42},{opacity:.14}],2200,3600,'linear'); tourner();
  dessinerLogo(lg,250);
  A($('#halo'),[{opacity:0,transform:'scale(.1)'},{opacity:.85,transform:'scale(.6)',offset:.25},{opacity:0,transform:'scale(1.5)'}],3080,1300,'ease-out');
  $$('#generique .mot .l').forEach((e,i)=>A(e,[{transform:'translateY(40px)'},{transform:'none'}],3500+i*38,760));
  $$('#generique .sous .l').forEach((e,i)=>A(e,[{opacity:0,transform:`translateX(${(i-milieu)*1.5}px)`},{opacity:1,transform:'none'}],4250+Math.abs(i-milieu)*22,800));
  if(avecCarte){
    A(lg,[{transform:'none'},{transform:'translateX(-430px) scale(.9)'}],5500,1100,LISSE);
    A($('#carton .fiche'),[{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0 0 0)'}],5900,750);
    $$('#carton .volet').forEach((e,i)=>A(e,[{transform:'none'},{transform:'translateX(102%)'}],i?6080:6230,800));
    ['small','strong','em'].forEach((n,i)=>A($('#carton '+n),[{opacity:0,transform:'translateY(36px)'},{opacity:1,transform:'none'}],6350+i*130,700));
  } else A(lg,[{transform:'none'},{transform:'scale(1.05)'}],5000,4300,'ease-in-out');
  if(etat.intro.auto||L.apercu) ouverture(FIN);
}
/* Trois pages traversent l'ecran ; derriere elles, la camera */
function ouverture(t0){
  $('#feuilles').style.display='block';
  $$('#feuilles svg').forEach((e,i)=>A(e,[{transform:'translateX(-3700px)'},{transform:'translateX(2000px)'}],t0+i*130,1700,'cubic-bezier(.55,.1,.45,.9)'));
  A($('#ecran'),[{visibility:'visible'},{visibility:'hidden'}],t0+1110,1,'steps(1)');
  plus(()=>{ if(L.apercu) return minuteries.push(setTimeout(jouer,1500)); phase='fini'; if(L.actif) L.aller('camera'); },t0+2000);
}
function tourner(){ A($('#rayons'),[{transform:'rotate(0deg)'},{transform:'rotate(360deg)'}],0,240000,'linear',{iterations:Infinity}); }

/* ---------- Compte a rebours, pause, fin ---------- */
function calculerCible(){
  const i=etat.intro; if(i.mode!=='heure') return depart0+(+i.minutes||0)*60000;
  const [h,m]=(i.heure||'0:0').split(':').map(Number), d=new Date(); d.setHours(h,m||0,0,0); return +d;
}
let depart0=Date.now(), chiffres='';
function afficherCompte(anime=true){
  const el=$('#compte'); if(!el) return; const reste=Math.max(0,Math.ceil((cible-Date.now())/1000)), h=Math.floor(reste/3600), z=n=>String(n).padStart(2,'0');
  const t=(h?h+':':'')+z(Math.floor(reste/60)%60)+':'+z(reste%60); if(t===chiffres) return;
  if(t.length!==chiffres.length) el.innerHTML=[...t].map(c=>`<span class="${c===':'?'deux':''}"><i>${c}</i></span>`).join('');
  else [...t].forEach((c,k)=>{ if(c!==chiffres[k]){ const i=el.children[k].firstChild; i.textContent=c; if(anime&&GEL===null) S.chiffre(i); } });
  el.style.zoom=t.length>5?.72:1; chiffres=t;
}
/* QR codes WhatsApp, calcules sur place : aucun service en ligne */
function codes(){
  const q=etat.qr, z=$('#qr'), l=q.on?[1,2].filter(i=>q['titre'+i].trim()&&S.lienWhatsApp(q.numero,q['message'+i])):[];
  $('#panneau').classList.toggle('avecqr',!!l.length);
  z.replaceChildren(...l.map(i=>{ const c=document.createElement('div'), t=document.createElement('strong'), n=document.createElement('small'); c.className='code e';
    texte(t,q['titre'+i].trim().replace(/ ([;:!?»])/g,'\u00a0$1')); texte(n,'Scannez pour ouvrir WhatsApp');
    const dessin=S.dessinQR(S.lienWhatsApp(q.numero,q['message'+i]),344); if(!dessin) return document.createComment('message trop long');
    const s=document.createElement('div'); s.className='carre'; s.innerHTML=dessin;
    c.append(t,s,n); return c; }));
}
function panneau(entree=true){
  vider(); phase=scene==='intro'?'attente':scene; depart=performance.now(); eclat=1e9; chiffres='';
  $('#ecran').className='panneau'; $('#generique').style.display='none'; $('#feuilles').style.display='none';
  const b=$('#panneau'), p=etat.programme; b.style.display='block';
  b.innerHTML=svg('p',false)+(scene==='intro'
    ?`<div class="texte"><div class="accroche e"></div><div id="compte" class="e"></div><div class="fiche2 e"><small></small><strong></strong></div></div>`
    :`<div class="texte"><h1 class="e"></h1><p class="e"></p>${scene==='fin'?'<div class="fiche2 e"><small>Prochain culte</small><strong></strong></div><ul></ul>':''}</div>${scene==='fin'?'<div id="qr"></div>':''}`)+(scene==='fin'?'':'<div id="infos"><span></span></div>');
  if(scene==='intro'){
    texte($('.accroche'),etat.intro.accroche); texte($('.fiche2 small'),[p.titre?p.type:'',p.date].filter(Boolean).join(' · ')); texte($('.fiche2 strong'),p.titre||p.type); $('.fiche2').style.display=p.titre||p.type?'':'none';
    cible=calculerCible(); afficherCompte(false);
  } else {
    const s=etat[scene]; texte($('#panneau h1'),s.titre); texte($('#panneau p'),s.texte); if(s.titre.length>34) $('#panneau h1').style.fontSize='calc(116px*var(--kt,1))';
    if(scene==='fin'){ texte($('.fiche2 strong'),s.prochain); $('.fiche2').style.display=s.prochain.trim()?'':'none'; codes(); }
    if(scene==='fin') s.lignes.map(x=>x.trim()).filter(Boolean).forEach(x=>{ const li=document.createElement('li'); li.className='e'; $('#panneau ul').append(texte(li,x)); });
  }
  A($('#aube'),[{opacity:.8},{opacity:.62},{opacity:.8}],0,9000,'ease-in-out',{iterations:Infinity}); tourner();
  if(entree){ dessinerLogo(b,0,.75); $$('#panneau .e').forEach((e,i)=>A(e,[{clipPath:'inset(0 100% 0 0)',transform:'translateX(-40px)'},{clipPath:'inset(-10% -5% -10% -5%)',transform:'none'}],350+i*170,900)); if($('#infos')) A($('#infos'),[{transform:'translateY(110px)'},{transform:'none'}],900,700); }
  if($('#infos')) infos(0);
}
function infos(n){
  const l=etat.ticker.items.map(x=>x.trim()).filter(Boolean), el=$('#infos span'); if(!el) return; $('#infos').style.display=l.length?'':'none'; if(!l.length) return;
  texte(el,l[n%l.length]); if(GEL===null&&n) el.animate([{transform:'translateY(40px)',opacity:0},{transform:'none',opacity:1}],{duration:600,easing:DOUX});
  if(l.length>1) plus(()=>infos(n+1),6000);
}

/* Grains dores qui montent, puis s'ecartent quand la croix se pose */
const ctx=$('#grains').getContext('2d'), G=[...Array(80)].map((_,i)=>{ const h=n=>{ const x=Math.sin(i*127.1+n*311.7)*43758.5; return x-Math.floor(x); }; return {x:h(1)*960,y:h(2)*600,v:8+h(3)*22,r:.7+h(4)*2.1,f:h(5)*6.3,o:h(6)}; });
function grains(t){
  ctx.clearRect(0,0,960,540); ctx.fillStyle=getComputedStyle(document.documentElement).getPropertyValue('--clair'); const e=(t-eclat)/1000, pousse=e>0?190*(1-Math.exp(-e*1.9)):0;
  for(const g of G){ let y=((g.y-g.v*t/1000)%600+600)%600-30, x=g.x+Math.sin(t/1900+g.f)*14; if(pousse){ const dx=x-480, dy=y-180, d=Math.hypot(dx,dy)||1, k=pousse*Math.exp(-d/330); x+=dx/d*k; y+=dy/d*k; }
    ctx.globalAlpha=(.25+.5*Math.abs(Math.sin(t/1300+g.f)))*Math.min(1,(540-y)/90)*Math.min(1,t/1500+.2); ctx.beginPath(); ctx.ellipse(x,y,g.r,g.r*1.7,g.f,0,7); ctx.fill(); }
}
function boucle(){
  if(GEL===null&&!enCours){ tourne=false; return; }   /* hors antenne : la boucle s'arrete */
  if(phase!=='fini') grains(GEL!==null?GEL:performance.now()-depart);
  if(phase==='attente'&&GEL===null){
    if(enCours){ afficherCompte(); if(Date.now()>=cible) generique(); }
    else if(etat.intro.mode!=='heure'){ depart0=Date.now(); cible=calculerCible(); } else afficherCompte(false);
  }
  if(GEL===null) requestAnimationFrame(boucle);
}

/* ---------- Commandes ---------- */
let enCours=false;   /* vrai seulement a l'antenne : le decompte ne part pas en previsualisation */
function animer(){ if(!enCours||tourne) return; tourne=true; requestAnimationFrame(boucle); }
function jouer(){
  enCours=true; depart0=Date.now(); animer();
  if(scene!=='intro') return panneau(true);
  const i=etat.intro; if(i.compte&&calculerCible()>Date.now()+500) panneau(true); else generique();
}
function repos(){ enCours=false; depart0=Date.now(); panneau(true); minuteries.forEach(clearTimeout); minuteries=[]; anims.forEach(a=>a.pause()); }
function recevoir(s){
  const avant=etat, lancer=s.intro.jeton!==jeton; etat=s; jeton=s.intro.jeton; S.peindre(s);
  if(scene==='intro'){
    if(lancer&&(L.actif||L.apercu)){ if(phase!=='generique') generique(); return; }
    if(phase!=='attente') return;
    if(JSON.stringify([avant.intro,avant.programme,avant.eglise])!==JSON.stringify([s.intro,s.programme,s.eglise])){ if(!s.intro.compte&&enCours&&!L.apercu) return; panneau(false); }
  } else if(JSON.stringify([avant[scene],avant.qr,avant.eglise])!==JSON.stringify([s[scene],s.qr,s.eglise])) panneau(false);
}
S.peindre(etat);
Promise.all([document.fonts.ready,...['700 50px Titre','600 30px Texte','400 30px Texte'].map(f=>document.fonts.load(f).catch(()=>{}))]).then(async()=>{ S.peindre(etat);
  if(GEL!==null){ q.get('phase')==='generique'?generique():panneau(true); boucle(); return; }
  if(L.apercu||L.actif) return jouer();
  repos(); await L.pret; if(L.actif&&!enCours) jouer();
});
L.suivre(actif=>actif?jouer():repos());
if(S.canal) S.canal.addEventListener('message',e=>{ const m=e.data; if(m.t==='etat') recevoir(m.s); if(m.t==='generique?'&&L.apercu&&scene==='intro') generique(); });
window.addEventListener('storage',e=>{ if(e.key===S.CLE) recevoir(S.lire()); });
})();
