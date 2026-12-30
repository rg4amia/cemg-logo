/* Scene Infos : cultes, cellules, departements, nettoyage. Les pages se tournent comme celles d'un livre */
(function(){
const S=window.CEMG, L=S.liaison, $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const DOUX='cubic-bezier(.2,.8,.2,1)', LISSE='cubic-bezier(.65,0,.35,1)', REBOND='cubic-bezier(.3,1.5,.5,1)';
const NOMS={cultes:'Cultes',cellules:'Cellules',departements:'Départements',nettoyage:'Nettoyage'};
const JOURS=['lundi','mardi','mercredi','jeudi','vendredi','samedi','dimanche'];
const feuille=c=>`<svg viewBox="0 0 3600 1080" preserveAspectRatio="none"><path fill="var(--${c})" d="M0 0H3330C3560 330 3620 700 3480 1080H0C190 720 200 340 0 0Z"/></svg>`;
document.body.innerHTML=`<div id="ecran" class="panneau"><div id="aube"></div><div id="rayons"></div><canvas id="grains" width="960" height="540"></canvas>
  <div id="page"></div><svg class="logo" viewBox="270 144.8 256.8 176.4">${LOGO_EMBLEME}</svg><div id="pied"></div></div><div id="feuilles">${feuille('clair')}${feuille('ton')}${feuille('fond')}</div>`;
let etat=S.lire(), page='', minuteries=[], enCours=false, tourne=false;
const infinies=[];   /* animations sans fin : mises en pause hors antenne */
const A=(el,images,retard,duree,courbe=DOUX,plus={})=>{ if(!el) return; const a=el.animate(images,{delay:retard,duration:duree,easing:courbe,fill:'both',...plus}); if(plus.iterations===Infinity) infinies.push(a); return a; };
const plus=(f,ms)=>minuteries.push(setTimeout(f,ms));
const el=(n,c,t)=>{ const e=document.createElement(n); if(c) e.className=c; if(t!==undefined) e.textContent=t.replace(/ ([;:!?»])/g,'\u00a0$1').replace(/(\d) h\b/g,'$1\u00a0h').replace(/h (\d)/g,'h\u00a0$1'); return e; };
const lignes=k=>etat.info[k].map(x=>x.split('|').map(y=>y.trim())).filter(x=>x.some(Boolean));
const duree=()=>Math.max(6,+etat.info.duree||12)*1000;
const jourDe=t=>JOURS.findIndex(j=>(t||'').toLowerCase().startsWith(j)), aujourdhui=()=>(new Date().getDay()+6)%7;
const dateDe=i=>{ const d=S.lundi(); d.setDate(d.getDate()+i); return d; };
/* Reduit le texte jusqu'a ce qu'il tienne dans son cadre */
function ajuster(e,max,min,haut){ let f=max; do{ e.style.fontSize=f+'px'; f-=2; }while(f>=min&&(e.scrollWidth>e.clientWidth+1||(haut&&e.scrollHeight>haut))); }
/* Titre dont les mots montent un a un */
function titre(t,sous){ const b=el('header'), h=el('h1'); el('i','',t).textContent.split(' ').forEach(m=>{ const s=el('span'); s.append(el('i','',m)); h.append(s,' '); }); b.append(h); if(sous) b.append(el('p','',sous)); return b; }
function entrerTitre(t0){ $$('#page h1 i').forEach((e,i)=>A(e,[{transform:'translateY(115%) rotate(5deg)'},{transform:'none'}],t0+i*85,800)); $$('#page header p').forEach(e=>A(e,[{opacity:0,transform:'translateX(-40px)'},{opacity:1,transform:'none'}],t0+450,700)); }
const badge=()=>el('b','jour-j','Aujourd’hui');

const PAGES={
  cultes(z,t0){
    const l=lignes('cultes'), g=el('div','cultes'); z.append(titre('Cette semaine, venez rencontrer Dieu'),g);
    l.forEach(([jour,nom,heure,note],i)=>{
      const c=el('article'), h=el('h2'), j=jourDe(jour), corps=el('div','corps'); [...(jour||'')].forEach(x=>h.append(el('span','',x)));
      const bande=el('div','bande'); bande.append(h,el('i','reflet')); if(j===aujourdhui()) bande.append(badge());
      corps.append(el('strong','',nom||'')); if(heure) corps.append(el('div','heure',heure)); c.append(bande,corps);
      if(note){ const m=note.match(/^dernier (\S+) du mois/i), k=m?jourDe(m[1]):-1; let vif=false;
        if(k>=0){ const d=dateDe(k), s=dateDe(k+7); vif=d.getMonth()!==s.getMonth(); }
        c.append(el('div','precision'+(vif?' vif':''),vif?note.replace(/^dernier (\S+) du mois/i,'Ce $1, dernier du mois'):note)); }
      g.append(c);
      A(c,[{clipPath:'inset(0 0 100% 0)',transform:'translateY(90px)'},{clipPath:'inset(0 0 0 0)',transform:'none'}],t0+450+i*220,950);
      [...h.children].forEach((e,n)=>A(e,[{transform:'translateY(110%)'},{transform:'none'}],t0+800+i*220+n*35,650));
      A(c.querySelector('strong'),[{opacity:0,transform:'translateY(30px)'},{opacity:1,transform:'none'}],t0+1150+i*220,650);
      A(c.querySelector('.heure'),[{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0 0 0)'}],t0+1400+i*220,800,LISSE);
      A(c.querySelector('.precision'),[{transform:'translateY(100%)'},{transform:'none'}],t0+1900+i*220,600);
      A(c.querySelector('.reflet'),[{transform:'translateX(-300px) skewX(-18deg)'},{transform:'translateX(1900px) skewX(-18deg)',offset:.4},{transform:'translateX(1900px) skewX(-18deg)'}],t0+2300+i*350,4200,'ease-in-out',{iterations:Infinity});
    });
    /* Toutes les cartes sont en place : meme taille pour tous les jours, celle du plus long */
    const hs=$$('#page .cultes h2'); hs.forEach(e=>ajuster(e,150,60)); const mini=Math.min(...hs.map(e=>parseFloat(e.style.fontSize))); hs.forEach(e=>e.style.fontSize=mini+'px');
    $$('#page .cultes strong').forEach(e=>ajuster(e,72,36,160)); $$('#page .cultes .heure').forEach(e=>ajuster(e,118,50));
  },
  /* Un chemin se trace d'une maison a l'autre, une lumiere le parcourt */
  cellules(z,t0){
    const l=lignes('cellules'), n=l.length, w=1700/n, y=i=>i%2?150:80, x=i=>w*i+58, g=el('div','cellules');
    let d='M-140 170'; l.forEach((_,i)=>{ const px=i?x(i-1):-140, py=i?y(i-1):170, m=(px+x(i))/2; d+=` C${m} ${py} ${m} ${y(i)} ${x(i)} ${y(i)}`; }); d+=` C${x(n-1)+w*.5} ${y(n-1)} ${x(n-1)+w*.5} 40 1900 60`;
    g.innerHTML=`<svg width="1700" height="240" viewBox="0 0 1700 240"><path class="trace" pathLength="1" d="${d}"/></svg><i class="lueur"></i>`; z.append(titre('Une cellule près de chez vous','Prier, partager la Parole et grandir ensemble, à la maison.'),g);
    A(g.querySelector('.trace'),[{strokeDashoffset:1},{strokeDashoffset:0}],t0+500,2000,LISSE);
    const lu=g.querySelector('.lueur'); lu.style.offsetPath=`path('${d}')`; A(lu,[{offsetDistance:'0%',opacity:0},{opacity:1,offset:.08},{opacity:1,offset:.92},{offsetDistance:'100%',opacity:0}],t0+2600,4500,'ease-in-out',{iterations:Infinity});
    l.forEach(([jour,lieu,qui,heure],i)=>{
      const p=el('div','repere'), c=el('article'), h=el('h2','',jour||''), t=t0+850+i*430; p.style.left=x(i)+'px'; p.style.top=y(i)+'px'; p.innerHTML='<i></i><svg viewBox="0 0 64 84"><path d="M32 0C14 0 0 14 0 32c0 23 32 52 32 52s32-29 32-52C64 14 50 0 32 0Z"/><path class="toit" d="M32 14 14 30h5v16h9V36h8v10h9V30h5Z"/></svg>';
      c.style.cssText=`left:${w*i}px;top:${y(i)+34}px;width:${w-36}px`; if(jourDe(jour)===aujourdhui()) h.append(badge());
      c.append(h,el('strong','',lieu||''),el('p','',qui||'')); if(heure) c.append(el('div','heure',heure)); g.append(p,c);
      A(p.lastChild,[{transform:'translateY(-260px)',opacity:0},{transform:'none',opacity:1}],t,700,REBOND); A(p.firstChild,[{transform:'scale(.3)',opacity:.9},{transform:'scale(2.6)',opacity:0}],t+500,2400,'ease-out',{iterations:Infinity});
      [...c.children].forEach((e,k)=>A(e,[{opacity:0,transform:'translateY(40px)'},{opacity:1,transform:'none'}],t+250+k*110,650)); });
  },
  /* Une bande de lumiere passe d'un departement a l'autre */
  departements(z,t0){
    const l=etat.info.departements.map(x=>x.trim()).filter(Boolean), h=Math.min(98,690/l.length), g=el('div','deps'), b=el('i','bande-dep'), liste=el('ul'); z.classList.add('cote');
    z.append(titre('Servez avec nous','Chaque talent compte. Choisissez votre département et parlez-en à un responsable après le culte.'),g); g.append(b,liste); b.style.height=h+'px';
    const li=l.map((x,i)=>{ const e=el('li'), s=el('span','',x); e.style.height=h+'px'; e.append(s); liste.append(e); ajuster(s,Math.min(80,h*.76),30); A(e,[{opacity:0,transform:'translateX(220px)'},{opacity:1,transform:'none'}],t0+350+i*90,800); return e; });
    let k=-1; const pas=Math.max(900,(duree()-3000)/l.length);
    const suivant=()=>{ k=(k+1)%l.length; li.forEach((e,i)=>e.classList.toggle('vif',i===k)); b.style.transform=`translateY(${k*h}px)`; b.classList.add('on'); plus(suivant,pas); };
    plus(suivant,t0+1300+l.length*60);
  },
  nettoyage(z,t0){
    const i=etat.info, nom=i.semaine===S.semaine()?i.famille.trim():'', f=(d,o)=>d.toLocaleDateString('fr-FR',o), g=el('div','semaine'), jour={weekday:'long',day:'numeric',month:'long'};
    const c=el('div','famille'); c.append(el('small','','Au service cette semaine'),el('strong','',nom||'La famille de service'),el('i','reflet'));
    z.append(titre('Merci de servir la maison de Dieu',`Nettoyage de l’église, du ${f(dateDe(0),jour)} au ${f(dateDe(6),jour)}`),c,g); ajuster(c.querySelector('strong'),150,60);
    A(c,[{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0 0 0)'}],t0+600,1000,LISSE); A(c.querySelector('strong'),[{transform:'translateX(-120px)',opacity:0},{transform:'none',opacity:1}],t0+950,900);
    A(c.querySelector('.reflet'),[{transform:'translateX(-300px) skewX(-18deg)'},{transform:'translateX(1900px) skewX(-18deg)',offset:.45},{transform:'translateX(1900px) skewX(-18deg)'}],t0+2200,4000,'ease-in-out',{iterations:Infinity});
    JOURS.forEach((j,k)=>{ const e=el('div',k===aujourdhui()?'vif':''); e.append(el('span','',j),el('b','',String(dateDe(k).getDate()))); g.append(e);
      A(e,[{opacity:0,transform:'translateY(120px) rotate(6deg)'},{opacity:1,transform:'none'}],t0+1200+k*90,750,REBOND); A(e.lastChild,[{transform:'none'},{transform:'translateY(-14px)',offset:.08},{transform:'none',offset:.16},{transform:'none'}],t0+3000+k*130,3600,'ease-in-out',{iterations:Infinity}); });
  }
};
const dispo=()=>Object.keys(NOMS).filter(k=>k==='nettoyage'?etat.info.nettoyage:etat.info[k].some(x=>x.trim()));
const voulues=()=>{ const d=dispo(), p=etat.info.page; return p&&d.includes(p)?[p]:d; };

function vider(){ minuteries.forEach(clearTimeout); minuteries=[]; }
function montrer(k,t0){
  const z=$('#page'), l=voulues(); vider(); page=k; z.replaceChildren(); z.className=k||'';
  if(k){ PAGES[k](z,t0); entrerTitre(t0); }
  /* Pied : une barre par page, celle en cours se remplit */
  const pied=$('#pied'); pied.style.display=l.length>1?'':'none';
  pied.replaceChildren(...l.map(n=>{ const e=el('div',n===k?'vif':''), b=el('i'), r=el('u'); b.append(r); e.append(b,el('span','',NOMS[n])); if(n===k&&enCours) A(r,[{transform:'scaleX(0)'},{transform:'none'}],0,duree(),'linear'); else r.style.transform=l.indexOf(n)<l.indexOf(k)?'none':'scaleX(0)'; return e; }));
  if(enCours&&l.length>1) plus(()=>tourner(l[(l.indexOf(k)+1)%l.length]),duree());
  if(!enCours) infinies.forEach(a=>a.pause());
}
/* Trois grandes feuilles balaient l'ecran ; la page change quand elles le couvrent */
function tourner(k){
  vider(); $('#feuilles').style.display='block';
  $$('#feuilles svg').forEach((e,i)=>A(e,[{transform:'translateX(-3700px)'},{transform:'translateX(2000px)'}],i*110,1500,'cubic-bezier(.55,.1,.45,.9)'));
  plus(()=>{ montrer(k,150); plus(()=>{ $('#feuilles').style.display='none'; },900); },930);
}
/* La boucle d'images et les animations sans fin ne tournent que si la scene est a l'antenne */
function animer(){ if(!enCours||tourne) return; tourne=true;
  infinies.forEach(a=>{ try{ if(a.playState==='paused'&&a.effect.target.isConnected) a.play(); }catch(e){} });
  requestAnimationFrame(boucle); }
function jouer(){ enCours=true; $('#feuilles').style.display='none'; animer(); montrer(voulues()[0]||'',200); }
function repos(){ enCours=false; $('#feuilles').style.display='none'; montrer(voulues()[0]||'',0); }
function recevoir(s){
  const a=etat; etat=s; S.peindre(s); if(JSON.stringify([a.info,a.polices])===JSON.stringify([s.info,s.polices])) return;
  const l=voulues(); if(enCours&&a.info.page!==s.info.page&&l.length&&!(l.length===1&&l[0]===page)) return tourner(l[0]);
  montrer(l.includes(page)?page:l[0]||'',0);
}

/* Grains dores qui montent */
const G=[...Array(70)].map((_,i)=>{ const h=n=>{ const x=Math.sin(i*127.1+n*311.7)*43758.5; return x-Math.floor(x); }; return {x:h(1)*960,y:h(2)*600,v:10+h(3)*26,r:.7+h(4)*2.1,f:h(5)*6.3}; });
const ctx=$('#grains').getContext('2d');
function boucle(t){
  if(!enCours){ tourne=false; return; }   /* hors antenne : la boucle s'arrete */
  ctx.clearRect(0,0,960,540); ctx.fillStyle=S.couleurs(etat)[2];
  G.forEach(g=>{ const y=((g.y-g.v*t/1000)%600+600)%600-30; ctx.globalAlpha=(.15+.35*Math.abs(Math.sin(t/1300+g.f)))*Math.max(0,Math.min(1,(540-y)/90)); ctx.beginPath(); ctx.ellipse(g.x+Math.sin(t/1900+g.f)*14,y,g.r,g.r*1.7,g.f,0,7); ctx.fill(); });
  requestAnimationFrame(boucle);
}
const rayons=A($('#rayons'),[{transform:'rotate(0deg)'},{transform:'rotate(360deg)'}],0,160000,'linear',{iterations:Infinity}); rayons.pause();
const aube=A($('#aube'),[{opacity:.8},{opacity:.55},{opacity:.8}],0,9000,'ease-in-out',{iterations:Infinity}); aube.pause();
S.peindre(etat);
Promise.all(['700 50px Titre','600 30px Texte','400 30px Texte','400 50px "Pancarte CEMG"'].map(f=>document.fonts.load(f).catch(()=>{}))).then(async()=>{ S.peindre(etat);
  if(L.actif) return jouer(); repos(); await L.pret; if(L.actif&&!enCours) jouer(); });
L.suivre(actif=>actif?jouer():repos());
if(S.canal) S.canal.addEventListener('message',e=>{ if(e.data.t==='etat') recevoir(e.data.s); });
window.addEventListener('storage',e=>{ if(e.key===S.CLE) recevoir(S.lire()); });
})();
