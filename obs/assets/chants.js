/* Louange : chants enregistres et diapositives de paroles. Charge apres regie.js, dont il partage l'etat */
(function(){
const champs=()=>({titre:$('cTitre').value.trim(),auteur:$('cAuteur').value.trim(),texte:$('cTexte').value.trim()});
const meme=c=>c.texte===s.louange.texte&&c.titre===s.louange.titre&&c.auteur===s.louange.auteur;
let vu='';
function antenne(c,i){ const n=S.diapos(c.texte).length; s.louange={on:true,titre:c.titre,auteur:c.auteur,texte:c.texte,page:Math.max(0,Math.min(n-1,i))}; env(); }
function montrerDiapo(i){
  const c=champs(); if(!S.diapos(c.texte).length) return $('cTexte').focus();
  if(rec) return noter(i);
  antenne(c,i); recaler(i);
  if(relaisSur()||vue!=='louange') aller('louange');
}
/* Apres un passage instrumental (paroles retirees), on reprend a la diapositive suivante */
const pageVue=()=>rec?rec.page:meme(champs())?s.louange.page:-1;
function passerDiapo(d){ const n=S.diapos($('cTexte').value).length, p=pageVue()+d; if(p>=0&&p<n) montrerDiapo(p); }
$('cPrec').onclick=()=>passerDiapo(-1); $('cSuiv').onclick=()=>passerDiapo(1);
$('cGo').onclick=()=>{ if(rec) return rec.on?noter(-1):montrerDiapo(Math.max(0,rec.page));
  if(s.louange.on){ s.louange.on=false; env(); recaler(-1); } else montrerDiapo(meme(champs())?s.louange.page:0); };
const rang=c=>s.chants.findIndex(x=>x.titre===c.titre);
/* Une correction des paroles garde le cadencement tant que le nombre de diapositives ne change pas */
function garder(c,cadence){ const i=rang(c), a=s.chants[i];
  if(!cadence&&a&&a.cadence&&S.diapos(a.texte).length===S.diapos(c.texte).length) cadence=a.cadence;
  if(cadence) c.cadence=cadence; i<0?s.chants.push(c):s.chants[i]=c; vu=''; env(); }
$('cAdd').onclick=()=>{ const c=champs(); if(!c.titre) return $('cTitre').focus(); if(!c.texte) return $('cTexte').focus(); garder(c); };

/* Cadencement : liste de [secondes depuis le depart, diapositive], -1 quand les paroles sont retirees.
   Il s'enregistre hors antenne. A la lecture, un clic sur le passage suivant recale l'horloge ; tout autre geste rend la main. */
let rec=null, joue=null, minuteur=0;
const minutes=t=>{ t=Math.max(0,Math.round(t)); return Math.floor(t/60)+':'+String(t%60).padStart(2,'0'); };
const ecoule=x=>(Date.now()-x.t0)/1000;
function cadenceDe(c){ const x=s.chants[rang(c)], n=S.diapos(c.texte).length; if(!x||x.texte!==c.texte||!Array.isArray(x.cadence)) return null;
  const l=x.cadence.filter(e=>Array.isArray(e)&&e[0]>=0&&Number.isInteger(e[1])&&e[1]>=-1&&e[1]<n).sort((a,b)=>a[0]-b[0]); return l.length?l:null; }
function noter(p){ rec.etapes.push([Math.round(ecoule(rec)*10)/10,p]); rec.on=p>=0; if(p>=0) rec.page=p; majChants(); }
function arreter(){ clearTimeout(minuteur); joue=null; majChants(); }
function attendre(){ clearTimeout(minuteur); if(!joue) return; const e=joue.etapes[joue.i]; if(!e) return arreter();
  minuteur=setTimeout(avancer,Math.max(0,joue.t0+e[0]*1000-Date.now())); }
function avancer(){ if(!joue) return; const l=s.louange, c=joue.chant;
  /* paroles retirees ou changees ailleurs dans la regie : on ne reprend pas la main */
  if(l.on!==joue.on||l.texte!==c.texte||l.titre!==c.titre) return arreter();
  const p=joue.etapes[joue.i++][1]; joue.on=p>=0; if(p<0){ s.louange.on=false; env(); } else antenne(c,p); attendre(); }
function recaler(p){ if(!joue) return; const e=joue.etapes[joue.i];
  if(!e||e[1]!==p||s.louange.texte!==joue.chant.texte||s.louange.titre!==joue.chant.titre) return arreter();
  joue.t0=Date.now()-e[0]*1000; joue.i++; joue.on=p>=0; attendre(); majChants(); }
$('kRec').onclick=()=>{ const c=champs();
  if(rec){ if(rec.on) noter(-1); const l=rec.etapes; rec=null; if(l.length) garder(c,l); return majChants(); }
  if(!c.titre) return $('cTitre').focus(); if(!c.texte) return $('cTexte').focus();
  if(joue) arreter(); rec={t0:Date.now(),etapes:[],page:-1,on:false}; majChants(); };
$('kJoue').onclick=()=>{ if(rec){ rec=null; return majChants(); } if(joue) return arreter();
  const c=champs(), etapes=cadenceDe(c); if(!etapes) return;
  s.louange={on:false,...c,page:-1}; joue={t0:Date.now(),etapes,i:0,on:false,chant:c}; env(); if(relaisSur()||vue!=='louange') aller('louange'); attendre(); };
$('kOte').onclick=()=>{ const x=s.chants[rang(champs())]; if(x){ delete x.cadence; vu=''; env(); } };
function majCadence(c,n){ const l=cadenceDe(c), e=joue&&joue.etapes[joue.i];
  $('kRec').textContent=rec?'Terminer et enregistrer':l?'Refaire le cadencement':'Enregistrer le cadencement'; $('kRec').disabled=!n||!!joue;
  $('kJoue').textContent=rec?'Annuler':joue?'Arrêter le cadencement':'Lancer le cadencement'; $('kJoue').disabled=!rec&&!joue&&!l; $('kJoue').classList.toggle('on',!!joue);
  $('kOte').hidden=!l||!!rec||!!joue;
  $('kEtat').textContent=rec?`Enregistrement hors antenne : ${minutes(ecoule(rec))}, ${rec.etapes.length} passage${rec.etapes.length>1?'s':''}. Cliquez sur chaque diapositive quand elle est chantée.`
    :joue?`« ${joue.chant.titre} » : ${minutes(ecoule(joue))}. ${e?(e[1]<0?'Paroles retirées':`Diapositive ${e[1]+1}`)+` dans ${Math.max(0,Math.ceil(e[0]-ecoule(joue)))} s`:''}`
    :l?`Cadencement prêt : ${l.filter(x=>x[1]>=0).length} passages, ${minutes(l[l.length-1][0])}.`:'Aucun cadencement pour ce chant.'; }
setInterval(()=>{ if(rec||joue) majCadence(champs(),1); },500);
const oublier=()=>{ rec=null; };   /* le chant change : l'enregistrement en cours ne lui correspond plus */
['cTitre','cAuteur','cTexte'].forEach(i=>$(i).addEventListener('input',()=>{ oublier(); lacher(); majChants(); }));
document.addEventListener('keydown',e=>{
  if((e.key!=='ArrowDown'&&e.key!=='ArrowUp')||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey) return;
  if(!document.querySelector('.panneau[data-o="louange"]').classList.contains('on')||/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
  e.preventDefault(); passerDiapo(e.key==='ArrowDown'?1:-1); });
const poser=c=>{ $('cTitre').value=c.titre; $('cAuteur').value=c.auteur||''; $('cTexte').value=c.texte; };
const choisir=x=>{ oublier(); lacher(); poser(x); if(!s.louange.on) s.louange={on:false,...champs(),page:-1}; env(); };

/* Recherche : les chants enregistres d'abord, puis les cantiques fournis (cantiques.js). Sans accents ni ponctuation */
const plat=t=>(t||'').replace(/œ/gi,'oe').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const fournis=(window.CANTIQUES||[]).map(([titre,auteur,texte])=>({titre,auteur,texte}));
/* Catalogue YouTube (chants-youtube.js) : titre et artiste seulement ; les paroles se lisent a la demande, voir recuperer() */
const cleC=(t,a)=>plat(t)+'|'+plat(a);
const youtube=(window.CHANTS_YOUTUBE||[]).map(([video,titre,auteur])=>({video,titre,auteur,texte:'',t:plat(titre),tout:plat(titre+' '+auteur)}));
const videos=new Map(youtube.map(x=>[cleC(x.titre,x.auteur),x.video]));
/* Paroles : le service installe sur ce Mac (installation/paroles.py) les cherche dans la description de la video,
   puis dans celle des autres versions du meme titre, puis dans les sous-titres de la video,
   et en dernier recours ecoute le chant (Whisper, sur ce Mac), jamais tout seul pendant un direct. Rien n'est ecrase ni mis a l'antenne */
const PAROLES='http://127.0.0.1:28418/'; let tourP=0, enCours=false, brouillon='';   /* brouillon : sous-titres ou autre version, encore intacts, que l'ecoute peut remplacer */
const dire=t=>{ $('cMsg').textContent=t; $('cMsg').hidden=!t; };
const jauge=(p,t)=>{ $('cJauge').hidden=p==null; if(p!=null) $('cJauge').value=p; if(t) dire(t); };
let coupe=null;   /* arrete l'ecoute en cours quand on change de chant */
const lacher=()=>{ tourP++; enCours=false; if(coupe) coupe.abort(); coupe=null; jauge(null); dire(''); };
const fin=m=>{ enCours=false; jauge(null); dire(m); majChants(); };
/* Paroles trouvees : enregistrees aussitot, marquees « à relire ». Un chant deja enregistre avec un autre texte n'est pas touche */
function ranger(avant){ const c=champs(), a=s.chants[rang(c)];
  if(a&&a.texte&&a.texte!==avant&&a.texte!==c.texte) return ' Un chant du même titre est déjà enregistré : « Enregistrer ce chant » le remplacera.';
  garder({...c,relire:true}); return ' Le chant est enregistré : après une correction, cliquez sur « Enregistrer ce chant ».'; }
const mettre=v=>{ $('cTexte').value=v; oublier(); if(!s.louange.on) s.louange={on:false,...champs(),page:-1}; env(); };
async function ecouter(x){
  const t=++tourP; let r={},d={}; const avant=brouillon; enCours=true; coupe=new AbortController(); jauge(0,'Écoute du chant sur ce Mac…'); majChants();
  /* une ligne JSON par etape, la derniere porte le texte */
  try{ r=await fetch(PAROLES+'?ecoute=1&video='+encodeURIComponent(x.video),{signal:coupe.signal}); const lit=r.body.getReader(), dec=new TextDecoder(); let reste='';
    const ligne=l=>{ if(!l.trim()) return; d=JSON.parse(l); if(t===tourP&&d.pct!=null) jauge(d.pct,`${d.phase} : ${d.pct} %`); };
    for(;;){ const {done,value}=await lit.read(); reste+=dec.decode(value,{stream:!done}); const l=reste.split('\n'); reste=l.pop(); l.forEach(ligne); if(done){ ligne(reste); break; } }
  }catch(e){} if(t!==tourP) return; coupe=null; const bon=r.ok&&typeof d.texte==='string';
  if(bon&&d.texte){ brouillon=''; mettre(d.texte); return fin('Paroles écrites en écoutant le chant. Des mots peuvent être faux : relisez-les avec la vidéo.'+ranger(avant)); }
  fin(bon?'Aucune parole reconnue dans ce chant. Collez-les dans le champ Paroles.'
    :r.status===501?'Ni paroles écrites ni sous-titres. Pour que ce Mac écoute les chants, double-cliquez une fois sur « Activer l’écoute des chants.command » dans le dossier obs.'
    :'Le chant n’a pas pu être écouté. Relancez « Activer l’écoute des chants.command » pour mettre l’outil à jour, ou collez les paroles.'); }
async function recuperer(x){
  const t=++tourP, titre=plat(x.titre), ici=()=>t===tourP;
  const essais=[x,...youtube.filter(y=>y.t===titre&&y.video!==x.video).slice(0,5)]; let panne=0;
  enCours=true; jauge(5,'Recherche des paroles sur YouTube…'); majChants();
  for(const [i,y] of essais.entries()){ let r,d; jauge(Math.max(5,Math.round(100*i/(essais.length+1))));
    try{ r=await fetch(PAROLES+'?video='+encodeURIComponent(y.video)); }catch(e){ if(!ici()) return;
      return fin('Une seule fois sur ce Mac : dans le dossier obs, double-cliquez sur « Activer les paroles YouTube.command », puis cliquez sur « Récupérer les paroles ».'); }
    d=await r.json().catch(()=>({})); if(!ici()) return; if(!r.ok){ panne++; continue; } if(!d.texte) continue;
    mettre(d.texte); brouillon=y===x?'':champs().texte;
    const note=ranger(''); return fin((y===x?'Paroles trouvées. Relisez-les.'
      :`Paroles trouvées sur une autre version${y.auteur?` (${y.auteur})`:''}. Vérifiez que c’est bien le même chant, ou faites écouter la vidéo choisie.`)+note); }
  if(panne===essais.length) return fin('YouTube ne répond pas. Vérifiez la connexion Internet, puis réessayez.');
  jauge(Math.round(100*essais.length/(essais.length+1)),'Pas de paroles écrites. Lecture des sous-titres de la vidéo…'); let r={},d={};
  try{ r=await fetch(PAROLES+'?soustitres=1&video='+encodeURIComponent(x.video)); d=await r.json(); }catch(e){} if(!ici()) return;
  if(r.ok&&d.texte){ mettre(d.texte); brouillon=champs().texte; return fin('Paroles tirées des sous-titres de la vidéo, souvent automatiques : des mots peuvent être faux. Corrigez-les, ou faites écouter le chant pour un meilleur texte.'+ranger('')); }
  if(obs.direct) return fin('Ni paroles écrites ni sous-titres. L’écoute du chant attend la fin du direct, pour ne pas ralentir OBS.');
  ecouter(x); }
const champC=$('cCherche'), listeC=$('cSugg');
let prop=[], vise=-1;
const fermerChants=()=>{ prop=[]; vise=-1; listeC.hidden=true; champC.setAttribute('aria-expanded','false'); champC.removeAttribute('aria-activedescendant'); };
const viser=n=>{ vise=n; [...listeC.children].forEach((e,i)=>{ e.setAttribute('aria-selected',i===n); if(i===n) e.scrollIntoView({block:'nearest'}); }); n>=0?champC.setAttribute('aria-activedescendant','chant'+n):champC.removeAttribute('aria-activedescendant'); };
const prendreChant=x=>{ champC.value=''; fermerChants(); choisir(x); if(x.video) recuperer(x); };
function proposer(){
  const q=plat(champC.value), mots=q.split(' ').filter(Boolean), miens=new Set(s.chants.map(x=>plat(x.titre)));
  prop=[...s.chants.map(x=>({x,mien:true})),...fournis.filter(x=>!miens.has(plat(x.titre))).map(x=>({x}))]
    .filter(o=>{ const t=plat(`${o.x.titre} ${o.x.auteur} ${o.x.texte}`); return mots.every(m=>t.includes(m)); });
  if(q) prop.sort((a,b)=>plat(b.x.titre).includes(q)-plat(a.x.titre).includes(q));
 if(q.length>1){ const deja=new Set(s.chants.map(x=>cleC(x.titre,x.auteur)));
  prop.push(...youtube.filter(x=>mots.every(m=>x.tout.includes(m))&&!deja.has(cleC(x.titre,x.auteur))).sort((a,b)=>b.t.includes(q)-a.t.includes(q)).slice(0,60).map(x=>({x}))); }
  listeC.replaceChildren(...prop.map((o,i)=>{ const e=cree('div'); e.id='chant'+i; e.setAttribute('role','option'); e.append(cree('b','',o.x.titre||'Sans titre'),[o.mien?'Enregistré':'',o.x.auteur,o.x.video?'YouTube':''].filter(Boolean).join(' · ')); e.onmousedown=v=>v.preventDefault(); e.onclick=()=>prendreChant(o.x); return e; }));
  if(!prop.length) listeC.append(cree('div','','Aucun chant trouvé. Collez les paroles plus bas.'));
  listeC.hidden=false; listeC.scrollTop=0; champC.setAttribute('aria-expanded','true'); viser(q&&prop.length?0:-1);
}
champC.oninput=champC.onfocus=proposer; champC.onclick=()=>{ if(listeC.hidden) proposer(); }; champC.onblur=fermerChants;
champC.onkeydown=e=>{
  if(e.key==='Escape') return fermerChants();
  if(e.key==='Enter'){ e.preventDefault(); if(prop[vise]) prendreChant(prop[vise].x); return; }
  if(e.key!=='ArrowDown'&&e.key!=='ArrowUp') return;
  e.preventDefault(); if(listeC.hidden) return proposer(); const n=prop.length; if(n) viser(e.key==='ArrowDown'?(vise+1)%n:(vise<1?n:vise)-1);
};

$('cPrendre').onclick=()=>{ const c=champs(), video=videos.get(cleC(c.titre,c.auteur)); if(video&&!c.texte) recuperer({...c,video}); };
$('cEcoute').onclick=()=>{ const c=champs(), video=videos.get(cleC(c.titre,c.auteur)); if(video&&(!c.texte||c.texte===brouillon)) ecouter({...c,video}); };
window.remplirChants=()=>{ oublier(); lacher(); poser(s.louange); vu=''; };
window.majChants=()=>{
 const video=videos.get(cleC($('cTitre').value,$('cAuteur').value)); $('cVideo').hidden=!video; if(video) $('cVideo').href='https://www.youtube.com/watch?v='+video;
  $('cPrendre').hidden=!video||!!$('cTexte').value.trim(); $('cPrendre').disabled=enCours;
  const tx=$('cTexte').value.trim(); $('cEcoute').hidden=!video||!!tx&&tx!==brouillon; $('cEcoute').disabled=enCours||!!obs.direct;
  const c=champs(), d=S.diapos(c.texte), p=pageVue(), on=rec?rec.on:s.louange.on;
  majCadence(c,d.length);
  $('cGo').textContent=on?'Retirer les paroles':'Afficher les paroles'; $('cGo').classList.toggle('on',on); $('cGo').disabled=!on&&!d.length;
  $('cPrec').disabled=p<1; $('cSuiv').disabled=p+1>=d.length; $('cVide').hidden=!!d.length; $('cAucun').hidden=!!s.chants.length;
  const cle=JSON.stringify([d,p,on,s.chants,c.titre]); if(cle===vu) return; vu=cle;   /* recrees seulement si quelque chose change, pour ne pas perdre un clic */
  $('cDiapos').replaceChildren(...d.map((x,i)=>{ const b=cree('button',i===p?(on?'vif':'repere'):''); b.append(cree('b','',`${i+1}${x.nom?' · '+x.nom:''}`),x.lignes.join('\n')); b.onclick=()=>montrerDiapo(i); return b; }));
  const v=$('cDiapos').children[p]; if(v) v.scrollIntoView({block:'nearest'});
  $('cListe').replaceChildren(...s.chants.map((x,i)=>rangee(x.titre,[x.auteur,x.relire?'à relire':'',x.cadence?'cadencé':''].filter(Boolean).join(' · '),()=>choisir(x),()=>{ s.chants.splice(i,1); env(); },x.titre===c.titre)));
};
remplirChants(); majChants();
})();
