/* Onglet « Style verset » : bibliotheque de styles, disposition et apercu. Charge apres regie.js, dont il partage l'etat */
(function(){
const T=S.styles, SCENE='scene-2-camera-habillage-verset.html', PLACE=3.5e6;   /* localStorage : environ 5 millions de caracteres, on garde une marge */
let pos='bas', vuListe='', neufs=new Set();
const V=()=>s.styleVerset, dispo=()=>T.resoudre(s,pos).d, choisi=()=>T.trouver(V(),V()[pos].style), perso=()=>V().perso.find(x=>x.id===V()[pos].style);
const dit=(t,err)=>{ $('stMsg').textContent=t; $('stMsg').classList.toggle('err',!!err); };
const nouvelId=()=>'p'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const NOMS={bas:'En bas',droite:'Panneau à droite'};

/* ---------- Champs : [cle, nom, options, visible si] ---------- */
const FOND=st=>st.fond==='uni'||st.fond==='degrade', P=v=>v+' %', PX=v=>v+' px';
const GROUPES_ST=[
  ['Fond',[
    ['fond','Type de fond',{charte:'Papier de la charte',uni:'Couleur unie',degrade:'Dégradé',image:'Image',aucun:'Aucun, texte seul'}],
    ['c1','Couleur',null,FOND],['c2','Seconde couleur',null,st=>st.fond==='degrade'],['angle','Angle du dégradé',v=>v+'°',st=>st.fond==='degrade'],
    ['image','Image',null,st=>st.fond==='image'],['voileC','Couleur du voile',null,st=>st.fond==='image'],['voile','Force du voile',P,st=>st.fond==='image'],
    ['opacite','Opacité du fond',P,st=>FOND(st)||st.fond==='image'],['filigrane','Emblème en filigrane',null,st=>st.fond!=='aucun']]],
  ['Texte',[
    ['texte','Couleur du texte'],['police','Police du verset'],['gras','Texte plus épais'],['contour','Contour',PX],['contourC','Couleur du contour',null,st=>st.contour>0],['ombre','Ombre',P],
    ['num','Numéros des versets'],['accent','Couleur des numéros et de l’accent']]],
  ['Référence',[
    ['refC','Couleur de la référence'],['refTaille','Taille de la référence',P],['refFond','Fond de la pastille',{charte:'Couleurs de la charte',couleur:'Couleur au choix',aucun:'Sans fond'}],['refFondC','Couleur de la pastille',null,st=>st.refFond==='couleur'],
    ['refSouligne','Souligner la référence'],['version','Afficher la version de la Bible']]] ];
const DISPO_CH={ref:['Place de la référence',{bas:{droite:'Pastille à droite',centre:'Pastille au centre',gauche:'Pastille à gauche',dessus:'Au-dessus du texte',dessous:'Sous le texte'},droite:{dessus:'Au-dessus du texte',dessous:'Sous le texte'}}],
  align:['Alignement du texte',{gauche:'À gauche',centre:'Centré',droite:'À droite'}],forme:['Forme',{bas:{charte:'Coin biseauté (charte)',arrondie:'Coins arrondis',droite:'Rectangle'},droite:{charte:'Bord courbe (charte)',droite:'Bord droit'}}],
  largeur:['Largeur',PX],calage:['Placement dans l’image',{centre:'Au centre',gauche:'À gauche',droite:'À droite'}],hauteur:['Hauteur maximale du texte',PX],decalage:['Remonter ou descendre',PX],taille:['Taille du texte',P]};
const ANIM_CH={trads:['Plusieurs traductions',{colonnes:'Côte à côte',lignes:'L’une sous l’autre'}],anim:['Apparition',{charte:'Volets et mot à mot (charte)',fondu:'Fondu',coupe:'Immédiate, sans animation'}],duree:['Durée du fondu',v=>v+' ms']};

/* Un controle par champ. lire() donne l'objet vise, ecrire(cle, valeur) le modifie */
function champ(schema,cle,nom,aide,lire,ecrire){
  const c=schema[cle], bloc=cree('div','reg'); let e, val, defaut;
  const poser=(v,vite)=>{ ecrire(cle,v); vite?plusTard(60):env(); };
  if(c.t==='bool'){ const l=cree('div','ligne'), i=cree('span','inter'); e=cree('input'); e.type='checkbox'; e.setAttribute('aria-label',nom); i.append(e,cree('i')); l.append(cree('span','',nom),i); bloc.append(l); e.onchange=()=>poser(e.checked);
    return {bloc,cle,maj(o){ e.checked=o[cle]; }}; }
  const l=cree('label'), titre=cree('span','regNom',nom); l.append(titre); bloc.append(l);
  if(c.t==='choix'){ e=cree('select'); Object.entries(aide).forEach(([v,n])=>{ const x=cree('option','',n); x.value=v; e.append(x); }); l.append(e); e.onchange=()=>poser(e.value); return {bloc,cle,maj(o){ e.value=o[cle]; }}; }
  if(c.t==='nombre'){ val=cree('b'); titre.append(val); e=cree('input'); e.type='range'; e.min=c.a; e.max=c.b; e.step=cle==='duree'?50:cle==='largeur'?10:cle==='decalage'?4:1; l.append(e);
    const ecrit=v=>{ val.textContent=aide(v); e.setAttribute('aria-valuetext',aide(v)); }; e.oninput=()=>{ ecrit(+e.value); poser(+e.value,true); }; e.ondblclick=()=>poser(c.d); e.title='Double-clic : valeur d’origine';
    return {bloc,cle,maj(o){ e.value=o[cle]; ecrit(o[cle]); }}; }
  if(c.t==='police'){ e=cree('select'); l.append(e);
    return {bloc,cle,maj(o){ const v=o[cle], noms=['',...new Set([...S.POLICES.filter(S.installee),...(v?[v]:[])])], k=noms.join('|'); if(e.dataset.k!==k){ e.dataset.k=k; e.replaceChildren(...noms.map(n=>{ const x=cree('option','',n?n+(S.installee(n)?'':' (absente de cet ordinateur)'):'Police des réglages'); x.value=n; return x; })); }
      e.value=v; e.onchange=()=>poser(e.value); }}; }
  if(c.t==='image'){ const f=cree('input'), b=cree('button','','Choisir une image'); l.remove(); f.type='file'; f.accept='image/png,image/jpeg,image/webp'; f.hidden=true; b.onclick=()=>f.click(); bloc.append(b,f);
    f.onchange=async()=>{ const x=f.files[0]; f.value=''; if(!x) return; const cible=perso(); b.disabled=true; try{ const d=await reduire(x); if(taille()+d.length-(cible.image||'').length>PLACE) dit('Plus assez de place pour cette image. Supprimez un style avec image, puis recommencez.',1); else { cible.image=d; dit(''); env(); } }catch(err){ dit('Cette image n’est pas lisible. Essayez un fichier JPG ou PNG.',1); } b.disabled=false; };
    return {bloc,cle,maj(o){ b.textContent=o.image?'Changer l’image':'Choisir une image'; }}; }
  /* couleur : vide, c'est celle de la charte */
  const r=cree('div','champ'); e=cree('input'); e.type='color'; e.setAttribute('aria-label',nom); defaut=cree('button','','Charte'); defaut.title='Reprendre la couleur de la charte'; r.append(e,defaut); titre.remove(); l.remove(); bloc.append(titre,r);
  e.oninput=()=>poser(e.value,true); defaut.onclick=()=>poser('');
  return {bloc,cle,maj(o){ const v=o[cle]; e.value=v||charteDe(cle,o); defaut.disabled=!v; defaut.setAttribute('aria-label',`${nom} : ${v?'revenir à la charte':'couleur de la charte'}`); }};
}
function charteDe(cle,st){ const c=S.couleurs(s); return {c1:'#fbf6ee',c2:c[2],texte:c[0],accent:c[1],refC:V()[pos].ref==='dessus'||V()[pos].ref==='dessous'||pos==='droite'||st.refFond==='aucun'?st.accent||c[1]:'#ffffff',refFondC:c[1]}[cle]||'#000000'; }
const taille=()=>JSON.stringify(s).length;
/* Image ramenee a 1600 px de large et compressee, pour tenir dans la memoire du navigateur */
async function reduire(f){ const i=await createImageBitmap(f); let l=Math.min(1600,i.width), q=.82, d='';
  for(let n=0;n<6;n++){ const c=document.createElement('canvas'); c.width=l; c.height=Math.max(1,Math.round(i.height*l/i.width)); c.getContext('2d').drawImage(i,0,0,c.width,c.height); d=c.toDataURL('image/webp',q); if(d.length<450000) break; l=Math.round(l*.8); q=Math.max(.6,q-.06); }
  i.close(); return d; }

/* ---------- Editeur du style ---------- */
const controles=[];
GROUPES_ST.forEach(([titre,l],i)=>{ const d=cree('details','cadence'), g=cree('div','grille'); d.open=!i; d.append(cree('summary','',titre),g); $('stEditeur').append(d);
  l.forEach(([cle,nom,aide,si])=>{ const c=champ(T.STYLE,cle,nom,aide,null,(k,v)=>{ const p=perso(); if(p) p[k]=v; }); c.si=si; controles.push(c); g.append(c.bloc); }); });
/* ---------- Disposition : refaite quand on change de position ---------- */
let reglages=[], vuPos='';
function dessinerDispo(){ if(vuPos===pos) return; vuPos=pos; const sch=T.DISPO[pos], ecrire=(k,v)=>{ V()[pos][k]=v; };
  const faire=(ch,ou)=>{ const l=Object.entries(ch).filter(([k])=>sch[k]).map(([k,[nom,a]])=>champ(sch,k,nom,a&&a[pos]&&typeof a[pos]==='object'?a[pos]:a,null,ecrire)); ou.replaceChildren(...l.map(c=>c.bloc)); return l; };
  reglages=[...faire(DISPO_CH,$('stDispo')),...faire(ANIM_CH,$('stAnim'))];
  $('stModeles').replaceChildren(...T.MODELES[pos].map(([nom,m])=>{ const b=cree('button','',nom); b.onclick=()=>{ const {style,anim,duree,trads}=dispo(); V()[pos]={...T.remplir(sch,m),style,anim,duree,trads}; env(); }; return b; })); }
const memeModele=(m,d)=>Object.entries(T.remplir(T.DISPO[pos],m)).every(([k,v])=>['style','anim','duree','trads'].includes(k)||d[k]===v);

/* ---------- Bibliotheque ---------- */
function vignette(st){ const i=cree('i','vignette','Aa'), c=S.couleurs(s), f=T.fond(T.style(st)); i.style.background=st.fond==='aucun'?'repeating-conic-gradient(#555 0 25%,#777 0 50%) 0 0/12px 12px':f?f.replace('var(--papier)','#fbf6ee').replace('var(--clair)',c[2]):'#fbf6ee'; i.style.color=st.texte||c[0]; i.style.borderColor=st.accent||c[1]; return i; }
function dessinerListe(){ const cle=JSON.stringify([V().perso,V()[pos].style,s.theme,s.perso,[...neufs]]); if(cle===vuListe) return; vuListe=cle;
  const tuile=st=>{ const b=cree('button',neufs.has(st.id)?'neuf':''); b.append(vignette(st),cree('span','',st.nom)); b.setAttribute('aria-pressed',choisi().id===st.id); b.onclick=()=>{ V()[pos].style=st.id; neufs.delete(st.id); dit(''); env(); }; return b; };
  $('stFournis').replaceChildren(...T.FOURNIS.map(tuile)); $('stPerso').replaceChildren(...V().perso.map(tuile)); $('stPersoBloc').hidden=!V().perso.length; }
function libre(nom){ const pris=new Set([...T.FOURNIS,...V().perso].map(x=>x.nom)); let n=nom.slice(0,36), i=2; while(pris.has(n)) n=`${nom.slice(0,34)} ${i++}`; return n; }
function copier(){ const o=choisi(), n=T.style(S.copie(o)); if(taille()+JSON.stringify(n).length>PLACE) return dit('Plus assez de place pour copier ce style. Supprimez un style avec image.',1);
  n.id=nouvelId(); n.nom=libre(perso()?o.nom:o.nom+' modifié'); V().perso.push(n); V()[pos].style=n.id; dit(`« ${n.nom} » est créé. Chaque changement est enregistré tout seul.`); env(); $('stNom').focus(); $('stNom').select(); }
$('stCopier').onclick=copier; $('stDoubler').onclick=copier;
$('stNom').oninput=()=>{ const p=perso(); if(p){ p.nom=$('stNom').value.slice(0,40); plusTard(500); } };
$('stNom').onblur=()=>{ const p=perso(); if(p&&!p.nom.trim()){ p.nom='Sans nom'; env(); } };
let attSup; const nonSup=()=>{ clearTimeout(attSup); delete $('stSuppr').dataset.id; $('stSuppr').textContent='Supprimer'; };
$('stSuppr').onclick=()=>{ const p=perso(), b=$('stSuppr'); if(!p) return; if(b.dataset.id!==p.id){ b.dataset.id=p.id; b.textContent='Supprimer ? Cliquer encore'; clearTimeout(attSup); attSup=setTimeout(nonSup,4000); return; }
  nonSup(); V().perso=V().perso.filter(x=>x.id!==p.id); ['bas','droite'].forEach(k=>{ if(V()[k].style===p.id) V()[k].style='charte'; }); dit(`« ${p.nom} » est supprimé.`); env(); };
/* ---------- Fichiers de style ---------- */
$('stExport').onclick=()=>{ const p=perso(); if(!p) return; const nom=`regie-culte-style-${p.nom.normalize('NFD').replace(/[^\w]+/g,'-').replace(/^-|-$/g,'').toLowerCase()||'verset'}.json`, a=cree('a');
  a.href=URL.createObjectURL(new Blob([JSON.stringify({app:'regie-culte-style-verset',format:1,style:p},null,1)],{type:'application/json'})); a.download=nom; document.body.append(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(a.href),60000);
  dit(`Fichier ${nom} proposé.${p.police?` La police « ${p.police} » doit être installée sur l’autre ordinateur.`:''}`); };
$('stImport').onclick=()=>$('stFichier').click();
$('stFichier').onchange=async()=>{ const l=[...$('stFichier').files]; $('stFichier').value=''; if(!l.length) return; let bons=0, refus=[], plein=[];
  for(const f of l){ let d=null; try{ d=JSON.parse(await f.text()); }catch(e){} if(!d||d.app!=='regie-culte-style-verset'||!d.style||typeof d.style!=='object'){ refus.push(f.name); continue; }
    const n=T.style(d.style); if(taille()+JSON.stringify(n).length>PLACE){ plein.push(f.name); continue; } n.id=nouvelId(); n.nom=libre(n.nom); V().perso.push(n); neufs.add(n.id); bons++; }
  env(); dit([bons?`${bons} style${bons>1?'s':''} importé${bons>1?'s':''}. Cliquez dessus pour l’utiliser.`:'',refus.length?`Pas un style de Régie Culte : ${refus.join(', ')}.`:'',plein.length?`Plus assez de place pour : ${plein.join(', ')}.`:''].filter(Boolean).join(' '),refus.length||plein.length); };

/* ---------- Apercu : une vraie scene, avec le verset toujours visible ---------- */
function echelle(){ const f=$('stEcran').firstChild; if(f) f.style.transform=`scale(${$('stEcran').clientWidth/1920})`; }
function apercu(){ if(document.body.dataset.onglet!=='stylev'){ $('stEcran').replaceChildren(); return; }
  const f=cree('iframe'); f.src=`${SCENE}?apercu&essai=${pos}`; f.title='Aperçu du verset, '+NOMS[pos].toLowerCase(); $('stEcran').replaceChildren(f); echelle(); }
new ResizeObserver(echelle).observe($('stEcran')); $('stRejouer').onclick=apercu; window.ongletStyles=apercu;
document.querySelectorAll('#stPos button').forEach(b=>b.onclick=()=>{ if(pos===b.dataset.p) return; pos=b.dataset.p; nonSup(); dit(''); majStyles(); apercu(); });

window.majStyles=()=>{
  if(!V()) return; dessinerDispo(); dessinerListe(); const p=perso(), {st,d}=T.resoudre(s,pos), autre=pos==='bas'?'droite':'bas';
  document.querySelectorAll('#stPos button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.p===pos));
  $('stVerrou').hidden=!!p; $('stCopier').textContent=`Personnaliser « ${choisi().nom} »`; $('stOutils').hidden=$('stEditeur').hidden=!p; if($('stSuppr').dataset.id&&(!p||$('stSuppr').dataset.id!==p.id)) nonSup();
  if(p&&document.activeElement!==$('stNom')) $('stNom').value=p.nom;
  $('stPartage').hidden=!p||V()[autre].style!==p.id; $('stPartage').textContent=`Ce style sert aussi à la position « ${NOMS[autre]} » : elle change en même temps. Dupliquez-le pour les séparer.`;
  controles.forEach(c=>{ c.maj(st); c.bloc.hidden=!!(c.si&&!c.si(st)); });
  reglages.forEach(c=>{ c.maj(d); c.bloc.hidden=c.cle==='duree'?d.anim!=='fondu':c.cle==='calage'?d.largeur>=1776:false; });
  [...$('stModeles').children].forEach((b,i)=>b.setAttribute('aria-pressed',memeModele(T.MODELES[pos][i][1],d)));
  $('stConseil').textContent=T.conseil(s,st);
  $('stAntenne').hidden=!(s.verset.on&&enAntenne('verset')&&(s.verset.position==='droite'?'droite':'bas')===pos);
};
majStyles(); apercu();
})();
