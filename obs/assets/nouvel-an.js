/* Scene Nouvel An : attente, derniere minute, voeux avec feu d'artifice, puis camera.
   La phase se deduit de l'horloge a chaque image : une page rechargee reprend donc au bon endroit. */
(function(){
const S=window.CEMG, L=S.liaison, $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)], racine=document.documentElement;
const DOUX='cubic-bezier(.2,.8,.2,1)', LISSE='cubic-bezier(.65,0,.35,1)', REBOND='cubic-bezier(.3,1.5,.5,1)', PLEIN=15000;   /* duree des voeux en plein ecran */
document.body.innerHTML=`${L.apercu?'<div id="demo" style="display:block;background:radial-gradient(circle at 50% 30%,#8d7a6a,#4a3f3a 50%,#191516)"></div>':''}
<div id="nuit"><div id="aube"></div><div id="rayons"></div></div><canvas id="feux" width="1280" height="720"></canvas>
<div id="logo"><div class="forme"><img src="assets/cemg-embleme-blanc.svg" alt=""><div><b>MOISSON GLORIEUSE</b><span class="monte">CENTRE D’ÉVANGÉLISATION</span></div></div></div>
<section id="attente"><h1></h1><div id="compte2"></div><blockquote><p></p><cite></cite></blockquote></section>
<section id="bande"><strong></strong><div id="compte3"></div></section>
<section id="minute"><svg viewBox="-500 -500 1000 1000">${[...Array(60)].map((_,i)=>`<path d="M0 -468V-${i%5?438:420}" transform="rotate(${i*6})"/>`).join('')}</svg><b></b></section>
<section id="voeux"><h2></h2><div id="an"></div><p></p><cite></cite></section>
<section id="apres"><strong></strong><p></p></section><div id="eclair"></div>`;
let etat=S.lire(), actif=false, phase='', debut=0, decal=0, vu='', tour=0, prochaine=0;
const A=(e,i,retard,duree,courbe=DOUX,plus={})=>e&&e.animate(i,{delay:retard,duration:duree,easing:courbe,fill:'both',...plus});
const fr=t=>(t||'').replace(/ ([;:!?»])/g,'\u00a0$1'), z=n=>String(n).padStart(2,'0');
const reste=()=>{ const {an,minuit}=S.nouvelAn(); return !decal&&etat.fete.annonce===an?0:Math.max(0,Math.ceil((minuit-(Date.now()+decal))/1000)); };
const attendue=()=>{ const r=reste(); return r>60?'attente':r>0?'minute':phase==='voeux'&&performance.now()-debut>PLEIN||phase==='apres'?'apres':'voeux'; };

function chiffres(boite,t){ if(boite.children.length!==t.length) boite.replaceChildren(...[...t].map(c=>{ const s=document.createElement('span'), i=document.createElement('i'); if(c===':') s.className='deux'; i.textContent=c; s.append(i); return s; }));
  else [...t].forEach((c,k)=>{ const i=boite.children[k].firstChild; if(i.textContent!==c){ i.textContent=c; i.animate([{transform:'translateY(-45%)',opacity:0},{transform:'none',opacity:1}],{duration:380,easing:DOUX}); } }); }
function textes(){
  const f=etat.fete, {an}=S.nouvelAn(); racine.dataset.mode=f.mode;
  $('#attente h1').textContent=fr(f.titre); $('#bande strong').textContent=an+' dans';
  $('#voeux h2').textContent=fr(f.voeux); $('#voeux p').textContent=fr(f.verset); $('#voeux cite').textContent=f.ref;
  $('#apres strong').textContent=fr(f.voeux)+' '+an; $('#apres p').textContent=fr(f.verset)+(f.ref?` (${f.ref})`:'');
}
function parole(){ const l=etat.fete.paroles.map(x=>x.split('|').map(y=>y.trim())).filter(x=>x[0]), b=$('#attente blockquote'); b.style.display=l.length?'':'none'; if(!l.length) return;
  const [t,r]=l[tour++%l.length]; b.querySelector('p').textContent=fr(t); b.querySelector('cite').textContent=r||''; A(b,[{opacity:0,transform:'translateY(34px)'},{opacity:1,transform:'none'}],0,900); }
/* Les quatre chiffres : seuls ceux qui changent tournent, comme un compteur */
function rouler(){ const {an}=S.nouvelAn(), a=String(an-1), b=String(an);
  $('#an').replaceChildren(...[...b].map((c,k)=>{ const s=document.createElement('span'), i=document.createElement('i'); i.textContent=c===a[k]?c:a[k]+'\n'+c; s.append(i);
    if(c!==a[k]) A(i,[{transform:'none'},{transform:'translateY(-50%)'}],900,1300,'cubic-bezier(.6,-.25,.25,1.25)'); return s; })); }
function entrer(p){
  const avant=phase; phase=p; debut=performance.now(); racine.dataset.phase=p; vu='';
  if(p==='attente'){ parole(); A($('#attente h1'),[{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(-10% 0 -20% 0)'}],200,1100,LISSE); A($('#compte2'),[{opacity:0,transform:'scale(.92)'},{opacity:1,transform:'none'}],500,900); A($('#bande'),[{transform:'translateY(110%)'},{transform:'none'}],200,900); }
  if(p==='voeux'){ rouler(); prochaine=0; if(avant==='minute') A($('#eclair'),[{opacity:1},{opacity:0}],0,1100,'ease-out');
    A($('#an'),[{transform:'scale(.6)',opacity:0},{transform:'none',opacity:1}],100,900,REBOND); A($('#voeux h2'),[{opacity:0,transform:'translateY(70px)'},{opacity:1,transform:'none'}],1900,900);
    A($('#voeux p'),[{opacity:0,transform:'translateY(40px)'},{opacity:1,transform:'none'}],2700,900); A($('#voeux cite'),[{opacity:0},{opacity:1}],3300,900); }
  if(p==='apres') A($('#apres'),[{transform:'translateY(110%)'},{transform:'none'}],500,1100);
}

/* ---------- Feu d'artifice et etoiles ---------- */
const ctx=$('#feux').getContext('2d'), hasard=(a,b)=>a+Math.random()*(b-a);
const ETOILES=[...Array(110)].map(()=>({x:hasard(0,1280),y:hasard(0,560),r:hasard(.5,1.7),f:hasard(0,6.3)}));
let fusees=[], eclats=[], dernier=0;
function tirer(){ const h=hasard(90,330), y=720; fusees.push({x:hasard(140,1140),y,vx:hasard(-25,25),vy:-Math.sqrt(2*260*(y-h)),c:Math.random()}); }
function eclater(f){ const cl=S.couleurs(etat)[2], tons=[cl,'#ffffff','#ffb84d','#8fc3ff','#ff8f7a'], c=tons[Math.floor(f.c*tons.length)], n=120, v=hasard(300,470), coeur=Math.random()<.5;
  if(eclats.length>1000) return;
  for(let i=0;i<n;i++){ const a=i/n*6.283+hasard(-.05,.05), k=v*(coeur&&i%2?.5:1)*(i%3?hasard(.35,1):hasard(.94,1.04)); eclats.push({x:f.x,y:f.y,vx:Math.cos(a)*k,vy:Math.sin(a)*k,vie:hasard(1.4,2.5),age:0,c:coeur&&i%2?'#ffffff':c}); } }
function dessiner(t,dt){
  ctx.clearRect(0,0,1280,720); ctx.globalCompositeOperation='source-over';
  const nuit=racine.dataset.mode==='plein'&&phase!=='apres'||phase==='voeux';
  if(nuit){ ctx.fillStyle='#fff'; ETOILES.forEach(e=>{ ctx.globalAlpha=.2+.6*Math.abs(Math.sin(t/1100+e.f)); ctx.beginPath(); ctx.arc(e.x,e.y,e.r,0,7); ctx.fill(); }); }
  if(actif&&(phase==='voeux'||phase==='apres')&&t>prochaine){ tirer(); const age=(t-debut)/1000; if(phase==='voeux'&&age<3) tirer(); prochaine=t+(phase==='voeux'?hasard(260,620):age<75?hasard(900,1900):hasard(3500,6500)); }
  ctx.lineCap='round';
  fusees=fusees.filter(f=>{ f.vy+=260*dt; f.x+=f.vx*dt; f.y+=f.vy*dt; if(f.vy>-30){ eclater(f); return false; } ctx.globalAlpha=.9; ctx.strokeStyle='#ffe9b8'; ctx.lineWidth=2.4; ctx.beginPath(); ctx.moveTo(f.x,f.y); ctx.lineTo(f.x-f.vx*.05,f.y-f.vy*.05); ctx.stroke(); return true; });
  eclats=eclats.filter(p=>{ p.age+=dt; if(p.age>p.vie) return false; const fr=Math.exp(-1.7*dt); p.vx*=fr; p.vy=p.vy*fr+70*dt; p.x+=p.vx*dt; p.y+=p.vy*dt; const r=1-p.age/p.vie;
    ctx.globalAlpha=r*(p.age>.8?.55+.45*Math.random():1); ctx.strokeStyle=p.c; ctx.lineWidth=1.2+2.4*r; ctx.beginPath(); ctx.moveTo(p.x,p.y); ctx.lineTo(p.x-p.vx*.16,p.y-p.vy*.16); ctx.stroke(); if(p.age<.16){ ctx.globalAlpha=.05; ctx.fillStyle=p.c; ctx.beginPath(); ctx.arc(p.x,p.y,26,0,7); ctx.fill(); } return true; });
  ctx.globalAlpha=1;
}
function boucle(t){
  const dt=Math.min(.05,(t-dernier)/1000||0); dernier=t;
  const p=attendue(); if(p!==phase) entrer(p);
  if(phase==='attente'||phase==='minute'){ const r=reste(), h=Math.floor(r/3600), cle=phase+r;
    if(cle!==vu){ vu=cle;
      if(phase==='attente'){ const c=z(h)+':'+z(Math.floor(r/60)%60)+':'+z(r%60); $('#compte2').classList.toggle('long',h>99); chiffres($('#compte2'),c); chiffres($('#compte3'),c); if(t-debut>9000*tourVu()) parole(); }
      else { const b=$('#minute b'); b.textContent=r; $$('#minute path').forEach((e,i)=>e.classList.toggle('vif',i<r)); racine.classList.toggle('dix',r<=10);
        b.animate(r<=10?[{transform:'scale(1.5)',opacity:0},{transform:'scale(1)',opacity:1,offset:.3},{transform:'scale(.94)',opacity:1}]:[{transform:'scale(1.06)'},{transform:'none'}],{duration:r<=10?950:350,easing:DOUX}); } } }
  dessiner(t,dt); requestAnimationFrame(boucle);
}
let paroles0=0; const tourVu=()=>tour-paroles0;
function jouer(){ actif=true; decal=0; phase=''; fusees=[]; eclats=[]; paroles0=tour; }
function repos(){ actif=false; fusees=[]; eclats=[]; }
/* Repetition, dans l'apercu seulement : on avance l'horloge a 12 secondes de minuit, puis on la remet */
let fin; function essai(){ if(!L.apercu) return; decal=S.nouvelAn().minuit-12000-Date.now(); phase=''; fusees=[]; eclats=[]; paroles0=tour; clearTimeout(fin); fin=setTimeout(()=>{ decal=0; phase=''; paroles0=tour; },42000); }
function recevoir(s){ const a=etat; etat=s; S.peindre(s); if(JSON.stringify(a.fete)!==JSON.stringify(s.fete)){ textes(); if(a.fete.annonce!==s.fete.annonce){ decal=0; clearTimeout(fin); phase=''; paroles0=tour; } } }
A($('#rayons'),[{transform:'rotate(0deg)'},{transform:'rotate(360deg)'}],0,200000,'linear',{iterations:Infinity});
S.peindre(etat); textes();
Promise.all(['700 50px Titre','600 30px Texte','400 30px Texte','400 30px Verset','400 50px "Pancarte CEMG"'].map(f=>document.fonts.load(f).catch(()=>{}))).then(async()=>{ S.peindre(etat); if(L.actif) jouer(); requestAnimationFrame(boucle); await L.pret; if(L.actif&&!actif) jouer(); });
L.suivre(v=>v?jouer():repos());
if(S.canal) S.canal.addEventListener('message',e=>{ if(e.data.t==='etat') recevoir(e.data.s); if(e.data.t==='essai-annee') essai(); });
window.addEventListener('storage',e=>{ if(e.key===S.CLE) recevoir(S.lire()); });
})();
