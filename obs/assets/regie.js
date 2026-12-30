const S=CEMG, Bi=S.bible, $=id=>document.getElementById(id), cree=(n,c,t)=>{ const e=document.createElement(n); if(c) e.className=c; if(t!==undefined) e.textContent=t; return e; };
let s=S.lire(), delai;
const env=()=>{ clearTimeout(delai); S.ecrire(s); maj(); };
const plusTard=(ms=350)=>{ clearTimeout(delai); delai=setTimeout(env,ms); };

/* ---------- Liaison avec OBS ---------- */
const ROLES={intro:'Intro',camera:'Caméra',louange:'Louange',verset:'Verset',info:'Infos',annee:'Nouvel An',pause:'Pause',fin:'Fin'};
let relais={}, obs={scenes:[],courante:null,transitions:[],transition:null};
const vivants=()=>Object.values(relais).filter(r=>r.obs&&!r.apercu&&Date.now()-r.vu<8000);
const relaisSur=()=>vivants().find(r=>r.niveau>=4);
const dire=m=>S.canal&&S.canal.postMessage(m);
const alerte=t=>{ $('alerte').textContent=t||''; $('alerte').hidden=!t; };
let verif;
function aller(role){
  montrer(role);
  const n=s.scenes[role], r=relaisSur();
  if(!r) return alerte(vivants().length?'OBS refuse le changement de scène : dans les propriétés d’une source Navigateur CEMG, mettez « Autorisations de la page » sur « Accès avancé à OBS ».':'OBS n’est pas relié : seul l’aperçu change.');
  if(obs.scenes.length&&!obs.scenes.includes(n)) return alerte(`La scène « ${n} » n’est pas encore dans OBS. Quittez OBS, double-cliquez sur « Installer dans OBS.command », puis rouvrez OBS.`);
  alerte(); if(obs.courante===n) return;
  dire({t:'scene!',cible:r.id,nom:n}); clearTimeout(verif);
  verif=setTimeout(()=>{ if(obs.courante!==n) alerte('OBS n’a pas confirmé le changement de scène.'); },2500);
}
function etatLien(){
  const v=vivants(), ok=!!relaisSur(), c=obs.courante; $('lien').className=ok?'ok':'';
  $('lien').textContent=ok?(c?`À l’antenne : ${c}`:'OBS relié'):v.length?'OBS relié, sans droit de changer de scène':'OBS non relié';
  document.querySelectorAll('#scenes button').forEach(b=>b.setAttribute('aria-current',enAntenne(b.dataset.r)));
  majVers(); majVifs();
}
const enAntenne=r=>!!(relaisSur()&&obs.courante&&s.scenes[r]===obs.courante);
if(S.canal){
  S.canal.addEventListener('message',e=>{ const m=e.data;
    if(m.t==='pong'){ const neuf=!relais[m.id]; relais[m.id]={...m,vu:Date.now()}; if(neuf&&m.obs&&m.niveau>=2) dire({t:'infos?',cible:m.id}); etatLien(); }
    if(m.t==='scene'){ obs.courante=m.nom; clearTimeout(verif); etatLien(); }
    if(m.t==='infos'){ const avant=JSON.stringify([obs.scenes,obs.transitions,obs.transition]); obs={scenes:m.scenes||[],courante:m.courante||obs.courante,transitions:m.transitions||[],transition:m.transition,direct:!!(m.statut&&m.statut.streaming)}; if(avant!==JSON.stringify([obs.scenes,obs.transitions,obs.transition])) reglagesScenes(); etatLien(); }
  });
  const ping=()=>{ dire({t:'ping'}); const r=relaisSur(); if(r) dire({t:'infos?',cible:r.id}); setTimeout(etatLien,500); }; ping(); setInterval(ping,3000);
}
Object.entries(ROLES).forEach(([r,n],i)=>{ const b=cree('button','',n), k=cree('span','touche',String(i+1)); k.setAttribute('aria-hidden','true'); b.append(k); b.dataset.r=r;
  b.title=`${n} : Alt+${i+1}`; b.setAttribute('aria-keyshortcuts','Alt+'+(i+1)); b.onclick=()=>aller(r); $('scenes').append(b);
  const a=cree('option','',n); a.value=r; $('aChoix').append(a); });
/* Alt + 1 a 8 : changement de scene, sans quitter l'onglet ouvert */
document.addEventListener('keydown',e=>{ if(!e.altKey||e.ctrlKey||e.metaKey||e.shiftKey) return; const m=/^Digit([1-8])$/.exec(e.code); if(!m) return;
  const b=document.querySelectorAll('#scenes button')[+m[1]-1]; if(b){ e.preventDefault(); aller(b.dataset.r); } });
$('aChoix').onchange=()=>montrer($('aChoix').value,true); $('aRejouer').onclick=()=>montrer(vue,true); $('aVers').onclick=()=>aller(vue);
function majVers(){ const la=enAntenne(vue); $('aVers').disabled=la; $('aVers').textContent=la?`${ROLES[vue]} est à l’antenne`:`Passer ${ROLES[vue]} à l’antenne`; }
function reglagesScenes(){
  $('rScenes').innerHTML='';
  Object.entries(ROLES).forEach(([r,n])=>{ const l=cree('label','',n), e=cree('select'); const noms=[...new Set([...obs.scenes,s.scenes[r]])];
    noms.forEach(x=>{ const o=cree('option','',x+(obs.scenes.length&&!obs.scenes.includes(x)?' (absente d’OBS)':'')); o.value=x; e.append(o); }); e.value=s.scenes[r]; e.onchange=()=>{ s.scenes[r]=e.value; env(); etatLien(); }; l.append(e); $('rScenes').append(l); });
  $('rTransL').hidden=!obs.transitions.length; $('rTrans').innerHTML=''; obs.transitions.forEach(t=>$('rTrans').append(cree('option','',t))); if(obs.transition) $('rTrans').value=obs.transition;
}
$('rTrans').onchange=()=>{ const r=relaisSur(); if(r) dire({t:'transition!',cible:r.id,nom:$('rTrans').value}); };

/* ---------- Aperçu et onglets ---------- */
const PAGES={intro:'scene-intro.html',camera:'scene-1-camera-habillage.html',louange:'scene-louange.html',verset:'scene-2-camera-habillage-verset.html',info:'scene-info.html',annee:'scene-nouvel-an.html',pause:'scene-pause.html',fin:'scene-fin.html'};
const APERCU='cemg-regie-apercu';   /* apercu ouvert ou replie : choix garde d'une fois sur l'autre */
let vue='camera', charge='';
function taille(){ const f=$('aEcran').firstChild; if(f) f.style.transform=`scale(${$('aEcran').clientWidth/1920})`; }
function montrer(r,force){ vue=r; $('aChoix').value=r; majVers(); if(!$('voir').open){ $('aEcran').innerHTML=''; charge=''; return; }
  if(charge===r&&!force) return; charge=r; const f=cree('iframe'); f.src=PAGES[r]+'?apercu'; f.title='Aperçu '+ROLES[r]; $('aEcran').replaceChildren(f); taille(); }
$('voir').ontoggle=()=>{ montrer(vue); try{ localStorage.setItem(APERCU,$('voir').open?'1':'0'); }catch(e){} }; new ResizeObserver(taille).observe($('aEcran'));
const VUE_ONGLET={annee:'annee',infos:'info',louange:'louange',verset:'verset',orateur:'camera',habillage:'camera',ecrans:'intro'};
/* Deux groupes : ce qui sert pendant le culte, puis ce qui se prepare avant */
const GROUPES=[['Pendant le culte',['verset','louange','orateur','infos','direct']],['Préparation',['habillage','stylev','ecrans','annee','reglages']]], ONGLET='cemg-regie-onglet';
GROUPES.forEach(([nom,l])=>{ const g=cree('div'); g.setAttribute('role','presentation'); g.title=nom; $('onglets').append(g); l.forEach(o=>{ const p=document.querySelector(`.panneau[data-o="${o}"]`), b=cree('button','',p.dataset.nom); b.setAttribute('role','tab'); b.dataset.o=p.dataset.o; p.setAttribute('role','tabpanel'); p.setAttribute('aria-label',p.dataset.nom); b.onclick=()=>onglet(o); g.append(b); }); });
$('onglets').onkeydown=e=>{ const d={ArrowRight:1,ArrowLeft:-1}[e.key]; if(!d) return; e.preventDefault(); const l=[...document.querySelectorAll('#onglets button')], b=l[(l.indexOf(document.activeElement)+d+l.length)%l.length]; b.focus(); onglet(b.dataset.o); };
function onglet(o){ document.body.dataset.onglet=o; document.querySelectorAll('.panneau').forEach(p=>p.classList.toggle('on',p.dataset.o===o)); document.querySelectorAll('#onglets button').forEach(b=>{ b.setAttribute('aria-selected',b.dataset.o===o); b.tabIndex=b.dataset.o===o?0:-1; }); try{ localStorage.setItem(ONGLET,o); }catch(e){} if(VUE_ONGLET[o]) montrer(VUE_ONGLET[o]); if(window.ongletStyles) ongletStyles(); window.scrollTo(0,0); }

/* ---------- Champs appliques en direct : [champ, groupe, cle] ---------- */
const lies=[['dOn','direct','on'],['dTexte','direct','texte'],['pOn','programme','on'],['pType','programme','type'],['pTitre','programme','titre'],['pDate','programme','date'],['pAvec','programme','avec'],['tOn','ticker','on'],['tVit','ticker','vitesse'],['tHeure','ticker','heure'],
 ['hOn','habillage','on'],['hRythme','habillage','rythme'],['hDiscret','habillage','discret'],['fProchain','fin','prochain'],['foPage','info','page'],['foDuree','info','duree'],['foNet','info','nettoyage'],['foFam','info','famille'],['mOn','musique','on'],['mAuto','musique','auto'],['mAvant','musique','avant'],['mFichier','musique','fichier'],['mFort','musique','fort'],['mApres','musique','apres'],['mVol','musique','volume'],['nMode','fete','mode'],['nTitre','fete','titre'],['nVoeux','fete','voeux'],['nVerset','fete','verset'],['nRef','fete','ref'],['qOn','qr','on'],['qNum','qr','numero'],['qT1','qr','titre1'],['qM1','qr','message1'],['qT2','qr','titre2'],['qM2','qr','message2'],['iCompte','intro','compte'],['iMode','intro','mode'],['iMin','intro','minutes'],['iHeure','intro','heure'],['iAccroche','intro','accroche'],['iAuto','intro','auto'],['paTitre','pause','titre'],['paTexte','pause','texte'],['fTitre','fin','titre'],['fTexte','fin','texte'],['vAuto','regie','autoVerset']];
const LIGNES=[['tItems','ticker','items'],['fLignes','fin','lignes'],['nParoles','fete','paroles'],['foCultes','info','cultes'],['foCellules','info','cellules'],['foDeps','info','departements']];
lies.forEach(([i,a,b])=>$(i).addEventListener('input',()=>{ const e=$(i), c=e.type==='checkbox';
  if(i==='tVit'){ const t=s.ticker, n=Date.now()/1000; t.x0=(+t.x0||0)+t.vitesse*(n-(+t.t0||0)); t.t0=n; }   /* le bandeau ne saute pas quand la vitesse change */
  if(i==='iMin'&&!(+e.value>0)) return;
  s[a][b]=c?e.checked:(e.type==='range'||e.type==='number'||i==='hRythme')?+e.value:e.value; (c||i==='tVit'||e.tagName==='SELECT')?env():plusTard(); }));
LIGNES.forEach(([i,a,b])=>$(i).addEventListener('input',()=>{ s[a][b]=$(i).value.split('\n'); plusTard(900); }));
/* ---------- Programmation : style, delai et cadence de chaque element ---------- */
const STYLES={volet:'Volet de couleur',fondu:'Fondu',glisse:'Glissement',zoom:'Zoom',coupe:'Sans animation'}, MODES={toujours:'Toujours affiché',boucle:'Apparaît et disparaît en boucle',une:'S’affiche une seule fois'};
const cadences=[...document.querySelectorAll('.cadence[data-k]')].map(d=>{
  const k=d.dataset.k, titre=cree('summary'), corps=cree('div','grille'), ch={}, rang={};
  const champ=(cle,nom,e)=>{ const l=cree('label','',nom); l.append(e); ch[cle]=e; rang[cle]=l; return l; };
  const choix=o=>{ const e=cree('select'); Object.entries(o).forEach(([v,n])=>{ const x=cree('option','',n); x.value=v; e.append(x); }); return e; };
  const nombre=min=>{ const e=cree('input'); e.type='number'; e.min=min; e.max=3600; e.step=1; return e; };
  const temps=cree('div','duo'); temps.append(champ('duree','Affiché pendant (secondes)',nombre(1)),champ('pause','Masqué pendant (secondes)',nombre(1)));
  corps.append(champ('style','Style d’affichage',choix(STYLES)),champ('delai','Délai avant la première apparition (secondes)',nombre(0)),champ('mode','Cadence',choix(MODES)),temps); d.append(titre,corps);
  Object.entries(ch).forEach(([cle,e])=>e.addEventListener('input',()=>{ const num=e.type==='number'; if(num&&(e.value===''||!e.checkValidity())) return; s.cadence[k][cle]=num?+e.value:e.value; num?plusTard(700):env(); }));
  return { remplir(){ Object.entries(ch).forEach(([cle,e])=>e.value=s.cadence[k][cle]); },
    maj(){ const c=s.cadence[k]; temps.hidden=c.mode==='toujours'; rang.pause.hidden=c.mode!=='boucle';
      titre.textContent='Programmation : '+[STYLES[c.style].toLowerCase(),c.delai?`après ${c.delai} s`:'',c.mode==='boucle'?`${c.duree} s affiché, ${c.pause} s masqué`:c.mode==='une'?`une fois, ${c.duree} s`:'toujours affiché'].filter(Boolean).join(', '); } };
});
/* ---------- Polices ---------- */
const CHAMPS_POLICE=[['titre','Titres (thème, noms, références)','Barlow Condensed','La moisson est grande','700 26px','Titre'],['texte','Textes (infos, fonctions)','Source Sans','Bienvenue au Centre d’Évangélisation','600 18px','Texte'],['verset','Texte du verset','Source Serif','Car Dieu a tant aimé le monde','400 21px','Verset']];
const polices=CHAMPS_POLICE.map(([k,nom,charte,phrase,taille,base])=>{
  const bloc=cree('div','grille'), l=cree('label','',nom), e=cree('select'), la=cree('label','','Nom exact de la police installée'), autre=cree('input'), essai=cree('span','essai',phrase), msg=cree('p','note err'); autre.spellcheck=false; msg.setAttribute('role','status');
  l.append(e); la.append(autre); bloc.append(l,la,essai,msg); $('polices').append(bloc); let libre=false;
  const option=(v,t)=>{ const o=cree('option','',t); o.value=v; e.append(o); };
  const lister=()=>{ e.replaceChildren(); option('',`${charte} (charte)`); S.POLICES.filter(S.installee).forEach(n=>option(n,n)); option('*','Autre police installée…'); };
  const montrer=()=>{ const n=s.polices[k], connue=[...e.options].some(o=>o.value===n); if(n&&!connue) libre=true; e.value=libre?'*':n; la.hidden=!libre; if(document.activeElement!==autre) autre.value=libre?n:'';
    essai.style.font=`${taille}/1.3 ${n?`"${S.nette(n)}",`:''}${base}`; msg.textContent=n&&!S.installee(n)?`« ${n} » est introuvable sur cet ordinateur : la police de la charte reste affichée.`:''; };
  e.onchange=()=>{ libre=e.value==='*'; if(libre){ montrer(); autre.focus(); return; } s.polices[k]=e.value; env(); };
  autre.oninput=()=>{ s.polices[k]=S.nette(autre.value); plusTard(600); };
  lister(); return {maj:montrer,charte(){ libre=false; s.polices[k]=''; },relire(){ libre=false; lister(); montrer(); }};
});
document.fonts.load('400 20px "Pancarte CEMG"').then(()=>polices.forEach(p=>p.relire())).catch(()=>{});
$('fCharte').onclick=()=>{ polices.forEach(p=>p.charte()); env(); };
$('lOn').onchange=()=>{ s.logo=$('lOn').checked; env(); };
$('hRejouer').onclick=()=>{ s.habillage.jeton=Date.now(); env(); };
[0,1,2].forEach(i=>$('c'+i).oninput=()=>{ s.perso[i]=$('c'+i).value; s.theme='perso'; env(); });
Object.entries(S.THEMES).forEach(([k,t])=>{ const b=cree('button'); b.dataset.k=k; b.append(cree('i'),t.nom); b.onclick=()=>{ s.theme=k; env(); }; $('themes').append(b); });
$('iGo').onclick=()=>{ if(obs.courante!==s.scenes.intro||!relaisSur()) return alerte('Le générique se lance quand la scène Intro est à l’antenne.'); alerte(); s.intro.jeton=Date.now(); env(); };
$('iVoir').onclick=()=>{ $('voir').open=true; const pret=charge==='intro'; montrer('intro'); setTimeout(()=>dire({t:'generique?'}),pret?0:900); $('voir').scrollIntoView({block:'nearest',behavior:'smooth'}); };

/* ---------- Orateur ---------- */
let fin;
const champO=()=>({nom:$('oNom').value.trim(),titre:$('oTitre').value.trim()});
const modifO=()=>{ const o=champO(); return o.nom!==s.orateur.nom||o.titre!==s.orateur.titre; };
$('oGo').onclick=()=>{ if(s.orateur.on&&!modifO()) s.orateur.on=false; else { const o=champO(); if(!o.nom) return $('oNom').focus(); s.orateur={on:true,...o,duree:+$('oDuree').value,jeton:Date.now()}; }
  clearTimeout(fin); if(s.orateur.on&&s.orateur.duree) fin=setTimeout(()=>{ s.orateur.on=false; env(); },s.orateur.duree*1000); env(); };
$('oAdd').onclick=()=>{ const o=champO(); if(!o.nom) return $('oNom').focus(); const i=s.orateurs.findIndex(x=>x.nom===o.nom); i<0?s.orateurs.push(o):s.orateurs[i]=o; listes(); env(); };
function rangee(titre,suite,clic,suppr,vif){ const d=cree('div'), b=cree('button',vif?'vif':''); b.append(cree('b','',titre),suite?' · '+suite:''); b.onclick=clic; d.append(b); if(suppr){ const x=cree('button','x','✕'); x.setAttribute('aria-label','Supprimer '+titre); x.onclick=suppr; d.append(x); } return d; }
/* Position des versets prepares : une pour tous (s.regie.position, reprise par les prochains versets lus sur une photo), ou changee verset par verset */
const estVif=v=>s.verset.on&&s.verset.ref===v.ref&&s.verset.version===v.version;
/* Un changement qui redecoupe le verset garde la page la plus proche */
function garderPage(f){ const nb=()=>S.pagesVerset(s.verset).length, avant=nb(); f(); s.verset.page=Math.min(nb()-1,Math.floor((s.verset.page||0)*nb()/avant)); }
function placerVerset(v,p){ if(v.position===p) return; v.position=p;
  if($('vRef').value.trim()===v.ref&&$('vVersion').value.trim()===v.version) $('vPos').value=p;
  if(estVif(v)&&s.verset.position!==p){ garderPage(()=>{ s.verset.position=p; }); } }   /* deja a l'antenne : il se deplace, a la page la plus proche */
function majPositions(){ [...$('vListe').children].forEach((d,i)=>{ const v=s.versets[i], b=d.querySelector('.pos'), a=v.position==='droite'; b.textContent=a?'Droite':'Bas'; b.classList.toggle('droite',a); b.title=a?'Panneau à droite. Cliquer pour le mettre en bas':'En bas. Cliquer pour le mettre à droite'; b.setAttribute('aria-label',`Position de ${v.ref} : ${a?'à droite':'en bas'}. Changer`); });
  const l=new Set(s.versets.map(v=>v.position==='droite'?'droite':'bas')); $('vPosTous').value=l.size>1?'':l.size?[...l][0]:s.regie.position; }
$('vPosTous').onchange=()=>{ const p=$('vPosTous').value; if(!p) return; s.regie.position=p; s.versets.forEach(v=>placerVerset(v,p)); majPositions(); env(); };
/* Suppression : dix secondes pour revenir en arriere */
let attSuppr; function oter(i){ const [v]=s.versets.splice(i,1); if(rang>=i) rang--; listes(); env();
  $('vSuppr').firstChild.textContent=`${v.ref} retiré de la liste.`; $('vSuppr').hidden=false; const fin=()=>{ clearTimeout(attSuppr); $('vSuppr').hidden=true; };
  $('vSuppr').lastChild.onclick=()=>{ if(rang>=i) rang++; s.versets.splice(Math.min(i,s.versets.length),0,v); fin(); listes(); env(); }; clearTimeout(attSuppr); attSuppr=setTimeout(fin,10000); }
function listes(){
  $('oListe').replaceChildren(...s.orateurs.map((o,i)=>rangee(o.nom,o.titre,()=>{ $('oNom').value=o.nom; $('oTitre').value=o.titre; maj(); },()=>{ s.orateurs.splice(i,1); listes(); env(); })));
  $('vListe').replaceChildren(...s.versets.map((v,i)=>{ const d=rangee(v.ref,'',()=>montrerPrepare(i),()=>oter(i),estVif(v)), b=cree('button','pos'), t=d.firstChild;
    t.append(cree('small','',S.sigle(v.version||'')),cree('span','',S.sansMarque(v.texte)||'Texte lu en ligne au moment de l’afficher')); t.setAttribute('aria-current',estVif(v));
    b.onclick=()=>{ placerVerset(v,v.position==='droite'?'bas':'droite'); majPositions(); env(); }; d.insertBefore(b,d.lastChild); return d; })); majPositions();
  $('vNb').textContent=s.versets.length||''; $('vOutils').hidden=!s.versets.length;
  $('vVide').hidden=!!s.versets.length; const vif=$('vListe').querySelector('.vif'); if(vif){ const L=$('vListe'), r=vif.getBoundingClientRect(), l=L.getBoundingClientRect(); if(r.top<l.top) L.scrollTop-=l.top-r.top; else if(r.bottom>l.bottom) L.scrollTop+=r.bottom-l.bottom; }
}

/* ---------- Verset ---------- */
let pose={ref:'',texte:''};   /* dernier couple reference + texte coherent */
let trouve=null;   /* passage affiche dans les champs : {r, k, texte} */
for(const [l,n] of [['fr','Français'],['en','English']]){ const g=cree('optgroup'); g.label=n; Object.entries(Bi.VERSIONS).filter(([,v])=>v.l===l).forEach(([k,v])=>{ const o=cree('option','',v.nom+(v.note?` (${v.note})`:'')); o.value=k; g.append(o); }); $('vBible').append(g); }
const dit=(t,err)=>{ $('vMsg').className='note'+(err?' err':''); $('vMsg').textContent=t; };
const champV=()=>({ref:$('vRef').value.trim(),texte:$('vTexte').value.trim(),version:$('vVersion').value.trim(),position:$('vPos').value});
const modifV=()=>{ const v=champV(); return Object.keys(v).some(k=>v[k]!==s.verset[k]); };
function poser(v){ $('vRef').value=v.ref; $('vTexte').value=v.texte; $('vVersion').value=v.version; if(v.position) $('vPos').value=v.position; pose={ref:v.ref,texte:v.texte}; trouve=v.r?{r:v.r,k:v.k,texte:v.texte}:null; $('vResultats').replaceChildren(); if(v.k&&v.k!==s.regie.version){ s.regie.version=v.k; $('vBible').value=v.k; } dit(''); maj(); }
let demande=0;
async function prendre(r,k,note){
  const n0=++demande, p=await Bi.passage(r,k); if(n0!==demande) return false;   /* une demande plus recente a pris la main */
  if(p.coller){ poser({ref:p.ref,texte:'',version:p.version,k}); dit(`${p.err||'Lecture en ligne non configurée (voir Réglages).'} Collez ici le texte de ${p.ref}.`,!!p.err); $('vTexte').focus(); return false; }
  if(p.err){ dit(p.err,1); return false; }
  if(p.chapitre){ $('vResultats').replaceChildren(...p.chapitre.map(x=>rangee(String(x.r.a),x.t,()=>prendre(x.r,k)))); dit(`${p.nom} compte ${p.n} versets. Choisissez-en un.${p.repere?` Texte de repère : ${p.repere}.`:''}`); return false; }
  poser({ref:p.ref,texte:p.texte,version:p.version,r:p.r,k}); const n=S.pagesVerset({...champV(),autres:traductions().autres}).length;
  dit([note,n>1?`Le passage s’affichera en ${n} pages.`:'',p.mention].filter(Boolean).join(' ')); return true;
}
let tour=0;
async function tache(f){ const t=++tour; const attente=setTimeout(()=>t===tour&&dit('Ouverture de la Bible…'),120); try{ await f(); }catch(e){ dit('Cette version n’a pas pu être ouverte. Vérifiez le dossier assets/bibles.',1); } clearTimeout(attente); }
const lancer=()=>tache(async()=>{
  fermerSugg(); const q=$('vRef').value.trim().replace(/[\s:.,-]+$/,''), k=$('vBible').value; if(!q) return $('vRef').focus(); $('vResultats').replaceChildren();
  const r=Bi.lireRef(q); if(r) return r.err?dit(r.err,1):prendre(r,k);
  const ici=Bi.VERSIONS[k].enLigne?'lsg':k;   /* une version en ligne n'est pas cherchable : on cherche dans Louis Segond */
  const {out,total}=await Bi.chercherMots(q,ici); $('vResultats').replaceChildren(...out.map(x=>rangee(Bi.ecrireRef(x.r,ici),x.t,()=>tache(async()=>{ const t=await Bi.traduire(x.r,ici,k); await prendre(t.r,k,t.note); }))));
  dit(total?`${total} verset${total>1?'s':''} trouvé${total>1?'s':''}${total>out.length?`, les ${out.length} premiers sont affichés`:''}${ici!==k?' dans Louis Segond 1910':''}.`:'Aucun verset ne contient ces mots dans cette version.',!total);
});
/* Reference changee sans chercher : le texte affiche ne lui correspond plus. On cherche d'abord. */
async function accorder(){ const v=champV(); if(v.ref===pose.ref||v.texte!==pose.texte) return true; await lancer(); return pose.ref===$('vRef').value.trim(); }
$('vCherche').onclick=lancer;

/* ---------- Suggestions pendant la frappe : livre, puis chapitre, puis verset, ou mots du texte ---------- */
let sugg=[], choisi=-1, frappe=0, attS;
function fermerSugg(){ frappe++; clearTimeout(attS); sugg=[]; choisi=-1; $('vSugg').hidden=true; $('vRef').setAttribute('aria-expanded','false'); $('vRef').removeAttribute('aria-activedescendant'); }
function marquer(n){ choisi=n; [...$('vSugg').children].forEach((e,i)=>{ e.setAttribute('aria-selected',i===n); if(i===n) e.scrollIntoView({block:'nearest'}); }); n>=0?$('vRef').setAttribute('aria-activedescendant','sugg'+n):$('vRef').removeAttribute('aria-activedescendant'); }
function ouvrirSugg(l,premier){ if(!l.length) return fermerSugg(); sugg=l;
  $('vSugg').replaceChildren(...l.map((x,i)=>{ const e=cree('div'); e.id='sugg'+i; e.setAttribute('role','option'); e.append(cree('b','',x.nom),x.suite||''); e.onmousedown=v=>v.preventDefault(); e.onclick=()=>x.va(); return e; }));
  $('vSugg').hidden=false; $('vSugg').scrollTop=0; $('vRef').setAttribute('aria-expanded','true'); marquer(premier?0:-1); }
const completer=t=>{ $('vRef').value=t; $('vRef').focus(); maj(); suggerer(); };
async function suggerer(){
  const f=++frappe, t=$('vRef').value, k=$('vBible').value; clearTimeout(attS); if(!t.trim()) return fermerSugg();
  const p=Bi.partielle(t), L=p?Bi.livres(p.livre):[], nomme=i=>Bi.nomLivre(i,k);
  try{
    if(p&&L.length&&p.c===null&&!(/\s$/.test(t)&&L[0].direct&&t.trim()!=='1'&&t.trim()!=='2'&&t.trim()!=='3')) return ouvrirSugg(L.slice(0,8).map(x=>({nom:nomme(x.i),va:()=>completer(nomme(x.i)+' ')})),L[0].direct);
    if(p&&L.length&&L[0].direct){
      const i=L[0].i, B=(await Bi.charger(k))[i]; if(f!==frappe) return;
      const seul=B.length===1, c=seul?1:+p.c, debut=seul?(p.a||(p.a===null&&p.c)||''):p.a;
      if(!seul&&p.a===null) return ouvrirSugg(B.map((ch,j)=>({j:j+1,ch})).filter(x=>!p.c||String(x.j).startsWith(p.c)).map(x=>({nom:`${nomme(i)} ${x.j}`,suite:`${x.ch.length} versets`,va:()=>completer(`${nomme(i)} ${x.j}:`)})));
      const web=Bi.VERSIONS[k].enLigne;
      return ouvrirSugg((B[c-1]||[]).map((v,j)=>({a:j+1,v})).filter(x=>x.v&&String(x.a).startsWith(debut)).map(x=>({nom:`${nomme(i)} ${c}:${x.a}`,suite:web?'':x.v,va:()=>{ fermerSugg(); tache(()=>prendre({i,c,a:x.a,b:x.a},k)); }})));
    }
  }catch(e){ return fermerSugg(); }
  if(/\d/.test(t)||t.trim().length<3) return fermerSugg();
  ouvrirSugg([]); const g=frappe;
  attS=setTimeout(async()=>{ try{ const ici=Bi.VERSIONS[k].enLigne?'lsg':k, {out}=await Bi.chercherMots(t,ici,8); if(g!==frappe) return;
    ouvrirSugg(out.map(x=>({nom:Bi.ecrireRef(x.r,ici),suite:x.t,va:()=>{ fermerSugg(); tache(async()=>{ const q=await Bi.traduire(x.r,ici,k); await prendre(q.r,k,q.note); }); }}))); }catch(e){ fermerSugg(); } },250);
}
$('vRef').addEventListener('input',suggerer); $('vRef').addEventListener('blur',fermerSugg);
$('vRef').addEventListener('focus',()=>Bi.charger($('vBible').value).catch(()=>{}));
$('vRef').onkeydown=e=>{ const n=sugg.length;
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){ e.preventDefault(); if(!n) return suggerer(); marquer(e.key==='ArrowDown'?(choisi+1)%n:(choisi<=0?n:choisi)-1); }
  else if(e.key==='Escape') fermerSugg();
  else if(e.key==='Enter'&&!e.isComposing){ e.preventDefault(); n&&choisi>=0?sugg[choisi].va():lancer(); } };

/* ---------- Navigateur livre, chapitre, verset ---------- */
let nav={i:42,c:0,a:0,b:0}, etape='', ancien=false, plusieurs=false, debutV=0, vuNav='';
const BOUTONS={livre:'nLivre',chap:'nChap',vers:'nVers'};
function majNav(){
  if(trouve){ const j=JSON.stringify(trouve.r); if(j!==vuNav){ vuNav=j; nav={...trouve.r}; if(etape) grille(''); } }
  const mettre=(id,t,v)=>$(id).replaceChildren(cree('small','',t),cree('span','',v));
  mettre('nLivre','Livre',Bi.nomLivre(nav.i,s.regie.version)); mettre('nChap','Chapitre',nav.c||'…'); mettre('nVers','Verset',nav.a?nav.a+(nav.b>nav.a?'-'+nav.b:''):'…'); $('nVers').disabled=!nav.c;
}
async function grille(e,focus){
  etape=e; Object.entries(BOUTONS).forEach(([k,id])=>$(id).setAttribute('aria-expanded',k===e)); const G=$('nGrille'); if(!e){ G.hidden=true; return; }
  const k=$('vBible').value, cases=cree('div','cases'), bouton=(t,la,clic)=>{ const b=cree('button','',t); if(la) b.setAttribute('aria-current','true'); b.onclick=clic; cases.append(b); return b; };
  let tete=null;
  if(e==='livre'){
    cases.classList.add('noms'); tete=cree('div','testaments');
    [[true,'Ancien Testament'],[false,'Nouveau Testament']].forEach(([v,t])=>{ const b=cree('button','',t); b.setAttribute('aria-pressed',v===ancien); b.onclick=()=>{ ancien=v; grille('livre'); }; tete.append(b); });
    for(let i=ancien?0:39;i<(ancien?39:66);i++) bouton(Bi.nomLivre(i,k),i===nav.i,()=>{ nav={i,c:0,a:0,b:0}; majNav(); grille('chap',true); });
  } else {
    let B; try{ B=(await Bi.charger(k))[nav.i]; }catch(x){ grille(''); return dit('Cette version n’a pas pu être ouverte. Vérifiez le dossier assets/bibles.',1); } if(etape!==e) return;
    if(e==='chap'){ if(B.length===1&&!nav.c){ nav.c=1; majNav(); return grille('vers',focus); }
      B.forEach((x,j)=>bouton(j+1,j+1===nav.c,()=>{ nav={i:nav.i,c:j+1,a:0,b:0}; majNav(); grille('vers',true); })); }
    else {
      const ch=B[nav.c-1]||[], web=Bi.VERSIONS[k].enLigne;
      ch.forEach((t,j)=>{ const a=j+1, b=bouton(a,a>=nav.a&&a<=nav.b,()=>{
        if(plusieurs&&!debutV){ debutV=a; cases.querySelectorAll('button').forEach(x=>x.classList.toggle('debut',x===b)); $('nAide').textContent=`Du verset ${a} jusqu’au… choisissez le dernier.`; return; }
        const r={i:nav.i,c:nav.c,a:debutV?Math.min(debutV,a):a,b:debutV?Math.max(debutV,a):a}; debutV=0; grille(''); $('nVers').focus(); tache(()=>prendre(r,k)); });
        if(!t&&!web) b.disabled=true; else if(!web) b.title=t; });
      tete=cree('div','ligne'); const l=cree('span','inter'), x=cree('input'); x.type='checkbox'; x.checked=plusieurs; x.setAttribute('aria-label','Choisir plusieurs versets'); x.onchange=()=>{ plusieurs=x.checked; grille('vers'); }; l.append(x,cree('i')); const aide=cree('span','note',plusieurs?'Choisissez le premier verset.':'Plusieurs versets'); aide.id='nAide'; tete.append(aide,l);
    }
  }
  debutV=0; G.replaceChildren(...[tete,cases].filter(Boolean)); G.hidden=false;
  const actif=cases.querySelector('[aria-current]'); if(actif) cases.scrollTop=actif.offsetTop-cases.offsetTop-80; if(focus) (actif||cases.querySelector('button:not(:disabled)'))?.focus({preventScroll:true});
}
Object.entries(BOUTONS).forEach(([k,id])=>$(id).onclick=()=>{ if(k==='livre') ancien=nav.i<39; grille(etape===k?'':k); });
$('navig').onkeydown=e=>{ if(e.key==='Escape'&&etape){ const id=BOUTONS[etape]; grille(''); $(id).focus(); } };
$('vBible').onchange=()=>tache(async()=>{ const k=$('vBible').value; s.regie.version=k; fermerSugg(); grille(''); env();
  if(trouve&&trouve.texte===$('vTexte').value.trim()){ const t=await Bi.traduire(trouve.r,trouve.k,k); await prendre(t.r,k,t.note); } else { await Bi.charger(k); dit(Bi.VERSIONS[k].enLigne&&!Bi.cle()?'Sans clé YouVersion, le texte se colle à la main. Voir Réglages.':''); } });
/* ---------- Deuxieme et troisieme traductions ---------- */
[['vDeux','v2'],['vTrois','v3']].forEach(([id,c])=>{ const o=cree('option','','Aucune'); o.value=''; $(id).append(o,...[...$('vBible').children].map(g=>g.cloneNode(true)));
  $(id).onchange=()=>{ s.regie[c]=$(id).value; if(c==='v2'&&!s.regie.v2) s.regie.v3=''; if(s.regie.v3===s.regie.v2) s.regie.v3=''; majTraductions(); env(); }; });
const clesTrad=()=>[s.regie.v2,s.regie.v3].filter(k=>k&&Bi.VERSIONS[k]);
/* Passage d'origine : celui trouve dans la Bible, sinon celui qu'indique la reference ecrite */
function origine(v,t){ if(t) return {r:t.r,k:t.k}; const k=Object.keys(Bi.VERSIONS).find(k=>[Bi.VERSIONS[k].nom,Bi.VERSIONS[k].affiche].includes(v.version))||'lsg', r=Bi.lireRef(v.ref||''); return r&&!r.err&&r.a&&r.b>=r.a?{r,k}:null; }
/* Traductions deja en memoire, et celles qu'il faut encore lire */
function traductions(v=champV(),t=trouve&&pose.ref===$('vRef').value.trim()?trouve:null){ const o=origine(v,t), l=clesTrad().filter(k=>!o||k!==o.k), p=o?l.map(k=>Bi.parallele(o.r,o.k,k)):[];
  const notes=!o&&l.length?['Référence non reconnue : les autres traductions ne s’affichent pas.']:p.map(x=>x&&(x.err||x.note)).filter(Boolean);
  return {o,l,p,notes,autres:p.filter(x=>x&&x.texte).map(({k,version,ref,texte})=>({k,version,ref,texte}))}; }
let tourT=0;
/* Pose les traductions sur s.verset. Celles qui manquent (fichier pas encore ouvert, lecture en ligne) arrivent des qu'elles sont lues */
function poserTraductions(t){ const n=++tourT, vise=s.verset, noter=()=>{ $('vTradMsg').textContent=t.notes.join(' '); }; noter(); garderPage(()=>{ vise.autres=t.autres; });
  const manque=t.l.filter((k,i)=>t.o&&t.p[i]===null); if(!manque.length) return;
  Promise.all(manque.map(async k=>{ try{ await Promise.all([Bi.charger(t.o.k),Bi.charger(k)]); let x=Bi.parallele(t.o.r,t.o.k,k);
      if(!x){ const q=await Bi.traduire(t.o.r,t.o.k,k), y=await Bi.passage(q.r,k); x=y.texte?{k,version:y.version,ref:q.r.a===t.o.r.a?'':`${q.r.c}:${q.r.a}${q.r.b>q.r.a?'-'+q.r.b:''}`,texte:y.texte,note:q.note}:{err:`${Bi.VERSIONS[k].nom} : ${y.err||'il faut une clé YouVersion (onglet Réglages).'}`}; }
      t.p[t.l.indexOf(k)]=x; }catch(e){ t.p[t.l.indexOf(k)]={err:`${Bi.VERSIONS[k].nom} n’a pas pu être ouverte.`}; } }))
  .then(()=>{ if(n!==tourT||s.verset!==vise) return; t.notes=t.p.map(x=>x&&(x.err||x.note)).filter(Boolean); noter(); garderPage(()=>{ vise.autres=t.p.filter(x=>x&&x.texte).map(({k,version,ref,texte})=>({k,version,ref,texte})); }); env(); }); }
/* Choix modifie : le verset affiche (ou montre dans l'apercu) suit tout de suite */
function majTraductions(){ const v=s.verset, meme=trouve&&pose.ref===v.ref&&v.version===$('vVersion').value.trim(); poserTraductions(traductions(v,meme?trouve:null)); }
function afficher(){ const t=traductions(); s.verset={on:true,...champV(),page:0,autres:[]}; poserTraductions(t); env(); listes(); }
$('vGo').onclick=async()=>{
  if(!await accorder()) return;
  if(!$('vTexte').value.trim()) return $('vRef').focus();
  envoyer();
};
function retirerVerset(){ s.verset.on=false; env(); listes(); if(s.regie.autoVerset&&obs.courante===s.scenes.verset) setTimeout(()=>{ if(!s.verset.on) aller('camera'); },650); }
function envoyer(){ afficher(); if(s.regie.autoVerset&&(relaisSur()||vue!=='verset')) aller('verset'); }
/* Versets prepares : un clic affiche, les fleches haut et bas passent de l'un a l'autre */
let rang=-1;
function montrerPrepare(i){ const v=s.versets[i]; if(!v) return; rang=i;
  if(!v.enLigne){ tour++; demande++; poser({position:'bas',...v}); dit(''); return envoyer(); }
  tache(async()=>{ if(await prendre(v.r,v.k)===true&&rang===i){ $('vPos').value=v.position||'bas'; envoyer(); } }); }
/* Place dans la liste du verset affiche ; a defaut, du dernier verset prepare montre */
const rangVif=()=>s.versets.findIndex(estVif);
const suivreRang=()=>{ const vu=rangVif(); if(vu>=0&&!(s.versets[rang]&&s.versets[rang].enLigne)) rang=vu; return vu; };
function passer(d){
  const vu=suivreRang();
  if(vu>=0&&vu===rang){ const n=S.pagesVerset(s.verset).length, p=Math.min(s.verset.page||0,n-1); if(p+d>=0&&p+d<n) return page(d); }   /* un verset long montre d'abord ses pages */
  passerVerset(d); }
function passerVerset(d){ suivreRang(); const j=rang<0?(d>0?0:s.versets.length-1):rang+d;
  if(j<0) return dit('C’est le premier verset préparé.'); if(j>=s.versets.length) return dit('C’est le dernier verset préparé.'); montrerPrepare(j);
}
document.addEventListener('keydown',e=>{
  if((e.key!=='ArrowDown'&&e.key!=='ArrowUp')||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey||!s.versets.length) return;
  if(!document.querySelector('.panneau[data-o="verset"]').classList.contains('on')||etape||/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
  e.preventDefault(); passer(e.key==='ArrowDown'?1:-1); });
/* Pilotage sous la liste : verset prepare d'avant ou d'apres, et paragraphes du verset affiche */
let vuPara='';
$('ppAvant').onclick=()=>passerVerset(-1); $('ppApres').onclick=()=>passerVerset(1);
$('ppPrec').onclick=()=>page(-1); $('ppSuiv').onclick=()=>page(1);
$('ppGo').onclick=()=>s.verset.on?retirerVerset():montrerPrepare(Math.max(0,rang));
function majPilote(){ suivreRang(); const on=s.verset.on, l=S.pagesVerset(s.verset).map(x=>x[0]), p=Math.min(s.verset.page||0,l.length-1), long=on&&l.length>1, v=s.versets[Math.max(0,rang)];
  $('pilote').hidden=!s.versets.length&&!on;
  $('ppEtat').textContent=on?s.verset.ref:'Aucun verset affiché'; $('pilote').classList.toggle('vif',on); const vp=S.versetsPage(l,p); $('ppNum').textContent=`Paragraphe ${p+1} sur ${l.length}${vp.de?` · ${vp.a>vp.de?`versets ${vp.de}-${vp.a}`:`verset ${vp.de}`}`:''}`;
  $('ppGo').textContent=on?'Retirer le verset':v?`Afficher ${v.ref}`:''; $('ppGo').classList.toggle('on',on); $('ppGo').hidden=!on&&!v;
  const de=rang<0?0:rang+1, av=s.versets[rang-1], ap=s.versets[de]; saut($('ppAvant'),'‹ Précédent',av&&av.ref); saut($('ppApres'),'Suivant ›',ap&&ap.ref);
  $('ppAvant').disabled=!av; $('ppApres').disabled=!ap;
  $('ppPara').hidden=!long; $('ppPrec').disabled=p<1; $('ppSuiv').disabled=p>=l.length-1; if(!long){ vuPara=''; return; }
  const cle=JSON.stringify(l), L=$('ppListe'); if(cle!==vuPara){ vuPara=cle; L.replaceChildren(...l.map((t,i)=>{ const b=cree('button'); b.append(cree('b','',String(i+1)),cree('span','',t)); b.onclick=()=>{ s.verset.page=i; env(); }; return b; })); L.scrollTop=0; }
  [...L.children].forEach((b,i)=>{ b.classList.toggle('vif',i===p); b.setAttribute('aria-current',i===p); });
  const r=L.children[p].getBoundingClientRect(), c=L.getBoundingClientRect(); if(r.top<c.top) L.scrollTop-=c.top-r.top; if(r.bottom>c.bottom) L.scrollTop+=r.bottom-c.bottom; }
/* Verset suivant : si le verset est a l'antenne, il est remplace tout de suite */
function cible(B,d){ const {r}=trouve, n=r.b-r.a+1; let {i,c}=r, a=r.a+d*n;
  if(a>B[i][c-1].length){ if(!B[i][c]) return {err:'Fin du livre.'}; c++; a=1; }
  if(a<1){ if(r.a>1) a=1; else { if(c<2) return {err:'Début du livre.'}; c--; a=Math.max(1,B[i][c-1].length-n+1); } }
  return {i,c,a,b:Math.min(a+n-1,B[i][c-1].length)}; }
const voisin=d=>tache(async()=>{ if(!trouve) return; const direct=s.verset.on&&!modifV(), {k}=trouve, r=cible(await Bi.charger(k),d); if(r.err) return dit(r.err); if(await prendre(r,k)&&direct) afficher(); });
/* Bouton a deux lignes : le sens, puis la destination */
const saut=(b,sens,ou)=>{ const t=ou||'—'; if(b.dataset.t===sens+t) return; b.dataset.t=sens+t; b.replaceChildren(cree('small','',sens),cree('span','',t)); };
function majVoisins(){ const k=trouve&&trouve.k, B=k&&(window.BIBLES||{})[Bi.VERSIONS[k].plan||k]; if(k&&!B) Bi.charger(k).then(()=>trouve&&majVoisins()).catch(()=>{});
  [['vAvant',-1,'‹ Avant, dans la Bible'],['vApres',1,'Après, dans la Bible ›']].forEach(([id,d,n])=>{ const r=B&&cible(B,d); $(id).disabled=!trouve||!!(r&&r.err); saut($(id),n,r&&!r.err?Bi.ecrireRef(r,k):''); }); }
$('vAvant').onclick=()=>voisin(-1); $('vApres').onclick=()=>voisin(1);
$('vAdd').onclick=async()=>{ if(!await accorder()) return; const v=champV(); if(!v.texte) return $('vRef').focus(); if(!s.versets.some(x=>x.ref===v.ref&&x.version===v.version)) { const l=trouve&&trouve.texte===v.texte, web=l&&!!Bi.VERSIONS[trouve.k].enLigne; s.versets.push({...v,...(l?{r:trouve.r,k:trouve.k}:{}),...(web?{texte:'',enLigne:true}:{})}); }   /* texte en ligne : on garde la reference, pas le texte */ listes(); env(); };
/* Ajout de plusieurs versets, sans doublon. enLigne : texte protege, on garde la reference seule */
function ajouterVersets(l){ let ajoutes=0, doubles=0, ignores=0;
  l.forEach(v=>{ if(!v.texte&&!v.enLigne) ignores++; else if(s.versets.some(x=>x.ref===v.ref&&x.version===v.version)) doubles++; else { s.versets.push({position:s.regie.position,...v}); ajoutes++; } });
  listes(); env(); return {ajoutes,doubles,ignores}; }
const page=d=>{ const n=S.pagesVerset(s.verset).length; s.verset.page=Math.max(0,Math.min(n-1,(s.verset.page||0)+d)); env(); };
['oNom','oTitre','vRef','vTexte','vVersion','vPos'].forEach(i=>$(i).addEventListener('input',()=>maj()));

/* ---------- Cle YouVersion ---------- */
$('yCle').value=Bi.cle();
$('yTester').onclick=async()=>{ Bi.cle($('yCle').value); const m=$('yMsg'), dis=(t,e)=>{ m.textContent=t; m.className='note'+(e?' err':''); };
  if(!Bi.cle()) return dis('Clé effacée. Le texte du Semeur se colle à la main.'); dis('Vérification…'); const f=await Bi.mention('bds'); dis(f.err||'La Bible du Semeur est prête.',!!f.err); };

/* ---------- Remise a zero et affichage ---------- */
/* Fin d'annee : un bouton change couleurs et textes d'un coup, le meme les remet comme avant */
const TEXTES_FETE=[['programme','type'],['programme','titre'],['programme','date'],['intro','accroche'],['fin','titre'],['fin','texte'],['ticker','items']];
$('nGo').onclick=()=>{
  const f=s.fete, {an}=S.nouvelAn();
  if(f.on){ const a=f.avant; f.on=false; f.avant=null; f.annonce=0; if(a){ s.theme=a.theme; TEXTES_FETE.forEach(([g,k],i)=>s[g][k]=a.textes[i]); } }
  else { f.avant=S.copie({theme:s.theme,textes:TEXTES_FETE.map(([g,k])=>s[g][k])}); f.on=true; f.annonce=0; s.theme='fete';
    const neuf=['Culte de fin d’année','Jusqu’ici l’Éternel nous a secourus','31 décembre '+(an-1),'Notre culte de fin d’année commence dans','Bonne et heureuse année '+an,'Que l’Éternel te bénisse, et qu’il te garde !',
      [`Merci Seigneur pour l’année ${an-1}`,`Le Centre d’Évangélisation La Moisson Glorieuse vous souhaite une année ${an} bénie`,...s.ticker.items]];
    TEXTES_FETE.forEach(([g,k],i)=>s[g][k]=neuf[i]); }
  remplir(); env(); };
/* Repetition : visible partout, y compris dans Apercu et Programme d'OBS. Second clic demande si un direct est en cours */
const enEssai=()=>Date.now()<(+s.fete.essai||0)+30000, dureeEssai=()=>Math.max(12,S.musique(s).avant+2); let armeEssai, finEssai;
$('nEssai').onclick=()=>{
  clearTimeout(armeEssai); clearTimeout(finEssai);
  if(enEssai()){ s.fete.essai=0; return env(); }
  if((obs.direct||!$('enDirect').hidden)&&!$('nEssai').dataset.sur){ $('nEssai').dataset.sur=1; $('nEssai').textContent='Un direct est en cours : le public verra la répétition. Cliquer encore'; armeEssai=setTimeout(()=>{ delete $('nEssai').dataset.sur; majAnnee(); },4000); return; }
  delete $('nEssai').dataset.sur; s.fete.annonce=0; const n=dureeEssai()*1000+500; s.fete.essai=Date.now()+n; env(); finEssai=setTimeout(majAnnee,n+30500); aller('annee'); };
/* Loin de minuit, un clic isole est surement une erreur : on en demande un second */
let armeLance;
$('nLance').onclick=()=>{ const {an,minuit}=S.nouvelAn(), b=$('nLance'); clearTimeout(armeLance);
  if(s.fete.annonce!==an&&Math.abs(minuit-Date.now())>900000&&!b.dataset.sur){ b.dataset.sur=1; b.classList.add('sur'); b.textContent='Minuit est encore loin. Cliquer encore pour lancer les vœux'; armeLance=setTimeout(()=>{ delete b.dataset.sur; b.classList.remove('sur'); majAnnee(); },4000); return; }
  delete b.dataset.sur; b.classList.remove('sur'); s.fete.annonce=s.fete.annonce===an?0:an; s.fete.lance=Date.now(); s.fete.essai=0; env(); if(s.fete.annonce&&(relaisSur()||vue!=='annee')) aller('annee'); };
function majAnnee(){ const f=s.fete, {an}=S.nouvelAn(), la=f.annonce===an;
  $('nGo').textContent=f.on?'Revenir à l’habillage normal':'Activer l’habillage de fin d’année'; $('nGo').classList.toggle('on',f.on);
  if(!$('nEssai').dataset.sur) $('nEssai').textContent=enEssai()?'Arrêter la répétition':`Répéter les ${dureeEssai()} dernières secondes`; $('nEssai').classList.toggle('on',enEssai());
  if(!$('nLance').dataset.sur) $('nLance').textContent=la?'Revenir au décompte':`Lancer « ${f.voeux} ${an} » maintenant`; $('nLance').classList.toggle('on',la); }
/* Ecoute dans la regie seulement, a partir du point de depart choisi ; sert aussi a verifier le fichier */
let ecoute=null;
const finEcoute=t=>{ if(ecoute){ ecoute.pause(); ecoute=null; } $('mMsg').textContent=t||''; $('mMsg').classList.toggle('err',!!t); majMusique(); };
$('mEcoute').onclick=()=>{ if(ecoute) return finEcoute();
  const m=S.musique(s), a=ecoute=new Audio(m.adresse), rate=()=>ecoute===a&&finEcoute(`Impossible de lire « ${s.musique.fichier} ». Placez le fichier (MP3 ou WAV) dans le dossier obs/musique et écrivez son nom exact.`);
  a.volume=m.volume; a.onerror=rate; a.onended=()=>finEcoute(); a.onloadedmetadata=()=>{ if(m.fort>=a.duration) return finEcoute(`Le morceau dure ${Math.floor(a.duration)} s : le moment fort doit être avant la fin.`); a.currentTime=Math.max(0,m.fort-m.avant); a.play().catch(rate); };
  $('mMsg').textContent=''; majMusique(); };
['mFichier','mFort','mAvant'].forEach(i=>$(i).addEventListener('input',()=>finEcoute())); $('mVol').addEventListener('input',()=>{ if(ecoute) ecoute.volume=+$('mVol').value/100; });
function majMusique(){ const m=S.musique(s); $('mEcoute').textContent=ecoute?'Arrêter l’écoute':'Écouter dans la régie'; $('mEcoute').classList.toggle('on',!!ecoute);
  $('mInfo').textContent=m.avant>m.fort?`Le morceau n’a que ${m.fort} s avant son moment fort : il partira ${m.fort} s avant minuit.`:`Le morceau part ${m.avant} s avant minuit, à ${Math.round(m.fort-m.avant)} s de son début.`; }
/* Famille de nettoyage : le nom saisi est lie a la semaine en cours, il ne reste pas a l'ecran la semaine suivante */
$('foFam').append(...S.TRIBUS.map(n=>cree('option','',n)));
$('foFam').addEventListener('input',()=>{ s.info.semaine=S.semaine(); env(); });
function majInfos(){ const f=s.info.famille.trim(), ici=s.info.semaine===S.semaine(); $('foMsg').classList.toggle('err',!!f&&!ici);
  $('foMsg').textContent=!f?'Sans choix, l’écran remercie la famille de service sans la nommer.':ici?'Affiché jusqu’à dimanche, puis masqué automatiquement.':`« ${f} » date d’une autre semaine et n’est plus affiché. Choisissez la famille de cette semaine.`; }
/* Elements affiches, visibles depuis tous les onglets. Rouge : la scene a l'antenne le montre. Contour : il attend sa scene */
const VIFS=[['Verset','verset',()=>s.verset.on&&s.verset.ref,()=>retirerVerset()],['Paroles','louange',()=>s.louange.on&&(s.louange.titre||'sans titre'),()=>{ s.louange.on=false; env(); }],['Orateur','camera',()=>s.orateur.on&&s.orateur.nom,()=>{ s.orateur.on=false; clearTimeout(fin); env(); }]];
let vuVifs='';
function majVifs(){ const l=VIFS.map(([n,r,f,x])=>({n,r,t:f(),x,la:enAntenne(r)})).filter(v=>v.t!==false), cle=JSON.stringify(l); if(cle===vuVifs) return; vuVifs=cle;
  $('vifs').replaceChildren(...l.map(v=>{ const b=cree('button',v.la?'vif':''); b.append(cree('b','',v.n),cree('span','',v.t),cree('i','','✕')); b.title=`Retirer : ${v.n} ${v.t}${v.la?'':` (visible seulement sur la scène ${ROLES[v.r]})`}`; b.setAttribute('aria-label',b.title); b.onclick=v.x; return b; }));
  if(!l.length) $('vifs').append(cree('span','note','Aucun verset, chant ou orateur affiché')); }
/* QR code de l'appel : reste sur Camera ou Louange si l'une des deux est a l'antenne, sinon passe sur Camera */
$('aGo').onclick=()=>{
  if(!s.appel.on&&!S.lienWhatsApp(s.qr.numero,s.qr.message2)) return alerte('Le numéro WhatsApp est incomplet : corrigez-le dans l’onglet Écrans.');
  s.appel.on=!s.appel.on; env(); if(!s.appel.on) return;
  const libre=['camera','louange']; if(relaisSur()?!libre.some(r=>s.scenes[r]===obs.courante):!libre.includes(vue)) aller('camera');
};
/* Liens des QR codes : a ouvrir une fois pour verifier le numero */
function majQR(){ let ok=true; [1,2].forEach(i=>{ const l=S.lienWhatsApp(s.qr.numero,s.qr['message'+i]), a=$('qL'+i); a.hidden=!l; if(l) a.href=l; else ok=false; });
  $('qMsg').textContent=ok?'Essayez les deux liens une fois : ils doivent ouvrir la bonne conversation WhatsApp.':'Numéro incomplet : écrivez-le avec l’indicatif, par exemple +225 01 41 57 31 76.'; $('qMsg').classList.toggle('err',!ok); }
/* ---------- Sauvegarde et restauration des reglages ---------- */
const svMsg=(t,err)=>{ const e=$('svMsg'); e.textContent=t; e.classList.toggle('err',!!err); };
/* Copie de l'etat sans ce qui est a l'antenne ni les lancements en cours */
const etatPropre=()=>{ const c=S.copie(s); c.verset.on=false; c.louange.on=false; c.orateur.on=false; c.appel.on=false;
  c.verset.page=0; c.verset.autres=[];   /* relues a la restauration */
  c.louange.page=-1; c.intro.jeton=0; c.habillage.jeton=0; c.orateur.jeton=0; c.fete.essai=0; c.fete.lance=0; c.fete.annonce=0; return c; };
const svCompte=d=>{ const v=Array.isArray(d&&d.versets)?d.versets.length:0, c=Array.isArray(d&&d.chants)?d.chants.length:0;
  return `${v} verset${v>1?'s':''} préparé${v>1?'s':''}, ${c} chant${c>1?'s':''}`; };
let svAttente=null, svMinuteur;
$('svExport').onclick=()=>{ const d=new Date(), z=n=>String(n).padStart(2,'0');
  const nom=`cemg-reglages-${d.getFullYear()}-${z(d.getMonth()+1)}-${z(d.getDate())}.json`;
  const texte=JSON.stringify({app:'cemg-regie',format:1,date:d.toISOString(),etat:etatPropre()},null,1);
  const a=cree('a'); a.href=URL.createObjectURL(new Blob([texte],{type:'application/json'})); a.download=nom; document.body.append(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(a.href),60000);
  $('svTexte').value=texte; svMsg(`Fichier ${nom} proposé (${svCompte(s)}). S’il ne s’enregistre pas, ouvrez « Copier ou coller les réglages ».`); };
$('svCopier').onclick=()=>{ const t=$('svTexte'); if(!t.value) return svMsg('Cliquez d’abord sur « Enregistrer les réglages dans un fichier ».',1);
  t.select(); let ok=false; try{ ok=document.execCommand('copy'); }catch(e){}
  if(!ok&&navigator.clipboard) return navigator.clipboard.writeText(t.value).then(()=>svMsg('Texte copié. Collez-le dans un fichier .json.'),()=>svMsg('Sélectionnez le texte ci-dessus et copiez-le (Cmd+C).',1));
  svMsg(ok?'Texte copié. Collez-le dans un fichier .json.':'Sélectionnez le texte ci-dessus et copiez-le (Cmd+C).',!ok); };
function svAppliquer(d){
  if(!d||typeof d!=='object'||d.app!=='cemg-regie'||!d.etat||typeof d.etat!=='object') return svMsg('Ce fichier n’est pas un enregistrement des réglages CEMG.',1);
  const neuf=S.fusion(S.copie(S.DEFAUT),S.copie(d.etat));
  ['versets','chants','orateurs'].forEach(k=>{ if(!Array.isArray(neuf[k])) neuf[k]=[]; });
  if(!neuf.regie||!Bi.VERSIONS[neuf.regie.version]) neuf.regie={...S.DEFAUT.regie,...(neuf.regie||{}),version:'lsg'};
  neuf.styleVerset=S.styles.propre(neuf.styleVerset); neuf.verset.autres=[]; ['v2','v3'].forEach(k=>{ if(!Bi.VERSIONS[neuf.regie[k]]) neuf.regie[k]=''; });
  /* les declencheurs gardent leur valeur : les changer relancerait le generique ou l'entree de l'habillage a l'antenne */
  neuf.intro.jeton=s.intro.jeton; neuf.habillage.jeton=s.habillage.jeton;
  s=neuf; s.verset.on=false; s.louange.on=false; s.orateur.on=false; s.appel.on=false; s.fete.essai=0; s.fete.annonce=0;
  $('svColle').value=''; $('svTexte').value=''; remplir(); majTraductions(); env(); etatLien();
  svMsg(`Réglages restaurés : ${svCompte(s)}.`); numeroterAnciens(); }
$('svImport').onclick=()=>{ if(svAttente){ clearTimeout(svMinuteur); const d=svAttente; svAttente=null; $('svImport').textContent='Restaurer depuis un fichier'; return svAppliquer(d); } $('svFichier').click(); };
$('svFichier').onchange=async()=>{ const f=$('svFichier').files[0]; $('svFichier').value=''; if(!f) return;
  let d; try{ d=JSON.parse(await f.text()); }catch(e){ return svMsg('Ce fichier n’est pas lisible (JSON attendu).',1); }
  if(!d||typeof d!=='object'||d.app!=='cemg-regie'||!d.etat||typeof d.etat!=='object') return svMsg('Ce fichier n’est pas un enregistrement des réglages CEMG.',1);
  clearTimeout(svMinuteur); svAttente=d; $('svImport').textContent='Remplacer les réglages ? Cliquer encore';
  svMsg(`Fichier lu : ${svCompte(d.etat)}. Cliquez encore sur « Remplacer les réglages ? » pour l’appliquer.`);
  svMinuteur=setTimeout(()=>{ svAttente=null; $('svImport').textContent='Restaurer depuis un fichier'; svMsg('Restauration annulée : le fichier n’a pas été appliqué.'); },8000); };
$('svAppliquer').onclick=()=>{ let d; try{ d=JSON.parse($('svColle').value); }catch(e){ return svMsg('Le texte collé n’est pas un enregistrement des réglages CEMG.',1); } svAppliquer(d); };
$('raz').onclick=()=>{ const b=$('raz'), non=()=>{ delete b.dataset.sur; b.textContent='Revenir aux réglages d’origine'; };
  if(b.dataset.sur){ const sc=s.scenes; s=S.copie(S.DEFAUT); s.scenes=sc; remplir(); env(); non(); } else { b.dataset.sur=1; b.textContent='Tout effacer ? Cliquer encore pour confirmer'; setTimeout(non,4000); } };
function maj(){
  $('aGo').textContent=s.appel.on?'Retirer le QR de l’appel':'Afficher le QR de l’appel'; $('aGo').classList.toggle('on',s.appel.on);
  majVifs(); majAnnee(); majMusique(); majInfos(); majQR(); if(window.majChants) majChants(); if(window.majStyles) majStyles();
  cadences.forEach(c=>c.maj()); polices.forEach(p=>p.maj());
  const o=s.orateur.on, mo=modifO(); $('oGo').textContent=o?(mo?'Remplacer à l’antenne':'Retirer l’orateur'):'Afficher l’orateur'; $('oGo').classList.toggle('on',o&&!mo);
  const v=s.verset.on, mv=modifV(); $('vGo').textContent=v?(mv?'Remplacer le verset':'Verset affiché'):'Afficher le verset'; $('vGo').disabled=v&&!mv; $('vOptions').textContent=`Options : ${$('vPos').value==='droite'?'panneau à droite':'en bas'}, ${s.regie.autoVerset?'change de scène':'garde la scène'}`;
  $('vDeux').value=s.regie.v2; $('vTrois').value=s.regie.v3; $('vTroisL').hidden=!s.regie.v2; [...$('vDeux').options,...$('vTrois').options].forEach(o=>{ o.disabled=!!o.value&&(o.value===s.regie.version||o.parentNode.closest('#vTrois')&&o.value===s.regie.v2); });
  majVoisins(); majNav(); majPilote();
  $('iReglages').hidden=!s.intro.compte; $('iMinL').hidden=s.intro.mode==='heure'; $('iHeureL').hidden=s.intro.mode!=='heure';
  document.querySelectorAll('#themes button').forEach(b=>{ b.setAttribute('aria-pressed',b.dataset.k===s.theme); const c=b.dataset.k==='perso'?s.perso:S.THEMES[b.dataset.k].c; b.firstChild.style.background=`linear-gradient(135deg,${c[1]} 55%,${c[2]} 55%)`; });
  $('perso').style.display=s.theme==='perso'?'':'none'; document.documentElement.style.setProperty('--clair',S.couleurs(s)[2]);
}
function remplir(){
  polices.forEach(p=>p.relire());
  cadences.forEach(c=>c.remplir());
  lies.forEach(([i,a,b])=>{ $(i).type==='checkbox'?$(i).checked=s[a][b]:$(i).value=s[a][b]; }); LIGNES.forEach(([i,a,b])=>$(i).value=s[a][b].join('\n'));
  if(window.remplirChants) remplirChants();
  $('lOn').checked=s.logo; [0,1,2].forEach(i=>$('c'+i).value=s.perso[i]); $('vBible').value=s.regie.version;
  $('oNom').value=s.orateur.nom; $('oTitre').value=s.orateur.titre; $('oDuree').value=s.orateur.duree; $('vRef').value=s.verset.ref; $('vTexte').value=s.verset.texte; $('vVersion').value=s.verset.version; $('vPos').value=s.verset.position; pose={ref:s.verset.ref,texte:s.verset.texte};
  listes(); reglagesScenes(); maj();
}
if(s.orateur.on&&s.orateur.duree){ s.orateur.on=false; S.ecrire(s); }
new ResizeObserver(()=>document.documentElement.style.setProperty('--tete',$('onglets').parentNode.offsetHeight+'px')).observe($('onglets').parentNode);
remplir(); { let a=null, o=null; try{ a=localStorage.getItem(APERCU); o=localStorage.getItem(ONGLET); }catch(e){} $('voir').open=a===null?innerWidth>=720:a==='1'; onglet(GROUPES.some(g=>g[1].includes(o))?o:'verset'); } etatLien();
/* Passages enregistres avant l'arrivee des numeros : on les ajoute si le texte n'a pas ete retouche. Celui qui est a l'antenne ne bouge pas */
async function numeroterAnciens(){ let n=0;
  for(const v of [...s.versets,s.verset]){ if(!v.texte||v.enLigne||v===s.verset&&v.on||S.sansMarque(v.texte)!==v.texte) continue;
    const k=Object.keys(Bi.VERSIONS).find(k=>Bi.VERSIONS[k].nom===v.version), r=k&&!Bi.VERSIONS[k].enLigne&&(v.r||Bi.lireRef(v.ref)); if(!r||r.err||!(r.b>r.a)) continue;
    try{ const p=await Bi.passage({...r},k), avant=v.texte; if(!p.texte||S.sansMarque(p.texte)!==avant) continue; v.texte=p.texte; n++;
      if(v===s.verset&&$('vTexte').value.trim()===avant){ $('vTexte').value=p.texte; pose.texte=p.texte; } }catch(e){} }
  if(n){ listes(); env(); } }
/* Traductions choisies : ouvertes d'avance, pour que l'affichage soit immediat pendant le culte */
clesTrad().forEach(k=>Bi.charger(k).catch(()=>{})); if(clesTrad().length) Bi.charger(s.regie.version).catch(()=>{}); if(!s.verset.on&&clesTrad().length){ majTraductions(); env(); }
/* Le verset deja en place redevient navigable apres un rechargement */
(async()=>{ await numeroterAnciens(); const k=Object.keys(Bi.VERSIONS).find(k=>Bi.VERSIONS[k].nom===s.verset.version), r=k&&!Bi.VERSIONS[k].enLigne&&Bi.lireRef(s.verset.ref); if(trouve||!r||r.err||!r.a) return; try{ const p=await Bi.passage(r,k), ici=$('vTexte').value.trim(); if(S.sansMarque(p.texte)===S.sansMarque(ici)){ trouve={r:p.r,k,texte:ici}; maj(); } }catch(e){} })();
