/* Scene Nouvel An : attente, derniere minute, voeux avec feu d'artifice, puis camera.
   La phase se deduit de l'horloge a chaque image : une page rechargee reprend donc au bon endroit. */
(function(){
const S=window.CEMG, L=S.liaison, $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)], racine=document.documentElement;
const DOUX='cubic-bezier(.2,.8,.2,1)', LISSE='cubic-bezier(.65,0,.35,1)', REBOND='cubic-bezier(.3,1.5,.5,1)', PLEIN=15000;   /* duree des voeux en plein ecran */
document.body.innerHTML=`${L.apercu?'<div id="demo" style="display:block;background:radial-gradient(circle at 50% 30%,#8d7a6a,#4a3f3a 50%,#191516)"></div>':''}
<div id="nuit"><div id="aube"></div><div id="rayons"></div></div><canvas id="feux" width="1280" height="720"></canvas>
<div id="logo"><div class="forme"><img src="assets/cemg-embleme-blanc.svg" alt=""><div><b>MOISSON GLORIEUSE</b><span class="monte">CENTRE D’ÉVANGÉLISATION</span></div></div></div>
<section id="attente"><h1></h1><div id="compte2"><div class="jours"><b></b><span></span></div><div class="temps"></div></div><blockquote><p></p><cite></cite></blockquote></section>
<section id="bande"><strong></strong><div id="compte3"><div class="jours"><b></b><span></span></div><div class="temps"></div></div></section>
<section id="minute"><svg viewBox="-500 -500 1000 1000">${[...Array(60)].map((_,i)=>`<path d="M0 -468V-${i%5?438:420}" transform="rotate(${i*6})"/>`).join('')}</svg><b></b></section>
<section id="voeux"><h2></h2><div id="an"></div><p></p><cite></cite></section>
<section id="apres"><strong></strong><p></p></section><div id="eclair"></div>`;
let etat=S.lire(), actif=false, phase='', debut=0, vu='', tour=0, prochaine=0, tourne=false, minuteurMusique=null, rayon=null, pret=false;
const A=(e,i,retard,duree,courbe=DOUX,plus={})=>e&&e.animate(i,{delay:retard,duration:duree,easing:courbe,fill:'both',...plus});
const fr=t=>(t||'').replace(/ ([;:!?»])/g,'\u00a0$1'), z=n=>String(n).padStart(2,'0');
/* Repetition : un faux minuit partage par toutes les pages, oublie 30 s apres. Le vrai minuit passe toujours avant */
const zero=()=>{ const {an,minuit}=S.nouvelAn(), n=Date.now(), e=+etat.fete.essai||0;
  return e&&n<e+30000&&Math.abs(minuit-n)>Math.max(60,S.musique(etat).avant+10)*1000?e:etat.fete.annonce===an?+etat.fete.lance||1:minuit; };
const reste=()=>Math.max(0,Math.ceil((zero()-Date.now())/1000));
/* Musique : la position se calcule sur l'horloge, le moment fort du morceau tombe donc a minuit meme si la page est rechargee */
let son=null, depuis=0;
function musique(){
  const m=S.musique(etat), t=(Date.now()-zero())/1000, pos=m.fort+t, voulu=actif&&!L.apercu&&m.on&&t>=-m.avant&&t<m.apres&&pos>=0;
  if(son&&(son.dataset.a!==m.adresse)){ son.pause(); son=null; }
  /* Chargee et placee au bon endroit jusqu'a 90 s avant : elle part alors sans attente */
  if(!son&&!L.apercu&&m.on&&t>=-m.avant-90&&t<m.apres){ son=new Audio(m.adresse); son.dataset.a=m.adresse; son.preload='auto'; son.volume=0; depuis=0; }
  if(son&&son.paused&&t<-m.avant&&son.readyState>0){ const d=Math.max(0,m.fort-m.avant); if(Math.abs(son.currentTime-d)>.05) son.currentTime=d; }
  if(!son) return;
  if(!voulu){ if(son.paused) return; son.volume=Math.max(0,son.volume-.08); if(son.volume<=0) son.pause(); return; }
  if(son.error||son.ended||son.duration&&pos>=son.duration) return;
  if(son.seeking) return;
  if(son.paused||Math.abs(son.currentTime-pos)>.6){ if(Math.abs(son.currentTime-pos)>.25) son.currentTime=pos+.15; if(son.paused){ depuis=Date.now(); son.play().catch(()=>{}); } }
  const retard=pos-son.currentTime; son.playbackRate=Math.abs(retard)>.04?1+Math.sign(retard)*(Math.abs(retard)>.15?.06:.03):1;   /* rattrape le temps de demarrage sans saut audible */
  son.volume=m.volume*Math.min(1,(Date.now()-depuis)/600)*Math.max(0,Math.min(1,(m.apres-t)/3));
}
const attendue=()=>{ const r=reste(); return r>60?'attente':r>0?'minute':phase==='voeux'&&performance.now()-debut>PLEIN||phase==='apres'?'apres':'voeux'; };

function chiffres(boite,t){ if(boite.children.length!==t.length) boite.replaceChildren(...[...t].map(c=>{ const s=document.createElement('span'), i=document.createElement('i'); if(c===':') s.className='deux'; i.textContent=c; s.append(i); return s; }));
  else [...t].forEach((c,k)=>{ const i=boite.children[k].firstChild; if(i.textContent!==c){ i.textContent=c; S.chiffre(i); } }); }
/* Compte affiche : jours au-dela de 24 heures, puis heures, minutes et secondes */
function compte(el,r){
  const j=Math.floor(r/86400), h=Math.floor(r/3600)%24, m=Math.floor(r/60)%60, s=r%60, jb=el.querySelector('.jours');
  jb.style.display=j?'':'none';
  if(j){ const n=jb.firstChild, l=jb.lastChild; if(n.textContent!==String(j)){ n.textContent=j; S.chiffre(n); } l.textContent=j>1?'jours':'jour'; }
  el.classList.toggle('long',j>99);
  chiffres(el.querySelector('.temps'),z(h)+':'+z(m)+':'+z(s));
}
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
  if(p==='attente'){ paroles0=tour; parole(); A($('#attente h1'),[{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(-10% 0 -20% 0)'}],200,1100,LISSE); A($('#compte2'),[{opacity:0,transform:'scale(.92)'},{opacity:1,transform:'none'}],500,900); A($('#bande'),[{transform:'translateY(110%)'},{transform:'none'}],200,900); }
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
  if(!actif){ tourne=false; return; }   /* hors antenne : la boucle s'arrete */
  const dt=Math.min(.05,(t-dernier)/1000||0); dernier=t;
  const p=attendue(); if(p!==phase) entrer(p);
  if(phase==='attente'||phase==='minute'){ const r=reste(), cle=phase+r;
    if(cle!==vu){ vu=cle;
      if(phase==='attente'){ compte($('#compte2'),r); compte($('#compte3'),r); if(t-debut>9000*tourVu()) parole(); }
      else { const b=$('#minute b'); b.textContent=r; $$('#minute path').forEach((e,i)=>e.classList.toggle('vif',i<r)); racine.classList.toggle('dix',r<=10);
        r<=10?S.elan(b,950,(st,k,p)=>{ const e=Math.min(1,p/.3), v=1-(1-e)**3; st.transform=`scale(${p<.3?1.5-.5*v:1-.06*(p-.3)/.7})`; st.opacity=.25+.75*v; }):S.elan(b,350,(st,k)=>{ st.transform=`scale(${1.06-.06*k})`; }); } } }
  dessiner(t,dt); requestAnimationFrame(boucle);
}
let paroles0=0; const tourVu=()=>tour-paroles0;
function animer(){ if(!actif||tourne) return; tourne=true; requestAnimationFrame(boucle); }
function jouer(){ if(actif||!pret) return; actif=true; phase=''; fusees=[]; eclats=[]; paroles0=tour;
  rayon.play(); if(!minuteurMusique) minuteurMusique=setInterval(musique,100); animer(); }
function repos(){ actif=false; fusees=[]; eclats=[]; clearInterval(minuteurMusique); minuteurMusique=null; rayon.pause(); if(son&&!son.paused) son.pause(); }
function recevoir(s){ const a=etat; etat=s; S.peindre(s); if(JSON.stringify(a.fete)!==JSON.stringify(s.fete)){ textes(); if(a.fete.annonce!==s.fete.annonce||a.fete.essai!==s.fete.essai){ phase=''; paroles0=tour; } } }
rayon=A($('#rayons'),[{transform:'rotate(0deg)'},{transform:'rotate(360deg)'}],0,200000,'linear',{iterations:Infinity}); rayon.pause();
S.peindre(etat); textes();
Promise.all(['700 50px Titre','600 30px Texte','400 30px Texte','400 30px Verset','400 50px "Pancarte CEMG"'].map(f=>document.fonts.load(f).catch(()=>{}))).then(async()=>{ S.peindre(etat); pret=true; if(L.actif) jouer(); await L.pret; if(L.actif&&!actif) jouer(); });
L.suivre(v=>v?jouer():repos());
if(S.canal) S.canal.addEventListener('message',e=>{ if(e.data.t==='etat') recevoir(e.data.s); });
window.addEventListener('storage',e=>{ if(e.key===S.CLE) recevoir(S.lire()); });
})();
