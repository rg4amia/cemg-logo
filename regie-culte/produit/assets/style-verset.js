/* Style des versets. Un style (fond, texte, reference) est separe de sa disposition (place, taille, animation) :
   chaque position, « bas » et « droite », a son style et sa disposition. Une valeur vide laisse celle de la charte. */
(function(){
const S=window.REGIE;
const couleur={t:'couleur'}, oui={t:'bool',d:true}, non={t:'bool',d:false}, choix=(...l)=>({t:'choix',l,d:l[0]}), nombre=(a,b,d)=>({t:'nombre',a,b,d});
const STYLE={
  fond:choix('charte','uni','degrade','image','aucun'), c1:couleur, c2:couleur, angle:nombre(0,360,100), opacite:nombre(20,100,100), image:{t:'image'}, voileC:couleur, voile:nombre(0,90,0), filigrane:oui,
  texte:couleur, police:{t:'police'}, gras:non, contour:nombre(0,6,0), contourC:couleur, ombre:nombre(0,100,0), num:oui, accent:couleur,
  refC:couleur, refFond:choix('charte','couleur','aucun'), refFondC:couleur, refTaille:nombre(60,140,100), refSouligne:non, version:oui };
const anim={anim:choix('charte','fondu','coupe'),duree:nombre(100,1500,300)}, commun={style:{t:'id'},align:choix('gauche','centre','droite'),taille:nombre(50,130,100),...anim};
const DISPO={
  bas:{...commun,trads:choix('colonnes','lignes'),ref:choix('droite','centre','gauche','dessus','dessous'),forme:choix('charte','arrondie','droite'),largeur:nombre(1100,1920,1776),calage:choix('centre','gauche','droite'),hauteur:nombre(110,300,208),decalage:nombre(-72,300,0)},
  droite:{...commun,trads:choix('lignes','colonnes'),ref:choix('dessus','dessous'),forme:choix('charte','droite'),largeur:nombre(600,960,800)} };
/* Styles fournis : on ne les modifie pas, « Personnaliser » en fait une copie */
const FOURNIS=[
  {id:'charte',nom:'Style d’origine'},
  {id:'nuit',nom:'Nuit',fond:'uni',c1:'#10151f',texte:'#f5f1e8',accent:'#e6b06a',filigrane:false},
  {id:'veillee',nom:'Veillée',fond:'degrade',c1:'#1b1033',c2:'#4a1f5c',texte:'#ffffff',accent:'#f1c4e4',refFond:'couleur',refFondC:'#7a2f86'},
  {id:'olivier',nom:'Olivier',fond:'degrade',c1:'#0e2a20',c2:'#1d5a41',texte:'#f4f7ee',accent:'#cfe6a0',refFond:'couleur',refFondC:'#2f7d56'},
  {id:'lin',nom:'Lin',fond:'uni',c1:'#f3ece0',texte:'#2a211a',accent:'#7a4a1c',filigrane:false},
  {id:'aurore',nom:'Aurore',fond:'degrade',c1:'#fff4df',c2:'#f7c98b',texte:'#3a1d08',accent:'#7d380a',refFond:'couleur',refFondC:'#7d380a'},
  {id:'verre',nom:'Verre sombre',fond:'uni',c1:'#000000',opacite:65,texte:'#ffffff',accent:'#ffd79a',filigrane:false},
  {id:'texte',nom:'Texte seul',fond:'aucun',texte:'#ffffff',accent:'#ffd79a',contour:2,contourC:'#000000',ombre:70}
];
/* Dispositions toutes pretes : le style et l'animation choisis restent */
const MODELES={
  bas:[['Charte',{}],['Centré',{ref:'centre',align:'centre',forme:'arrondie'}],['À gauche',{ref:'gauche',calage:'gauche',largeur:1200,forme:'arrondie'}],['À droite',{calage:'droite',largeur:1200,forme:'arrondie'}],
    ['Bande large',{ref:'dessus',align:'centre',forme:'droite',largeur:1920,decalage:-72}],['Compact',{ref:'dessus',forme:'arrondie',hauteur:120,taille:75}]],
  droite:[['Charte',{}],['Centré',{align:'centre',forme:'droite'}],['Référence dessous',{ref:'dessous'}],['Étroit',{largeur:640,taille:80}],['Large',{largeur:960}]] };

const IMAGE=/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/;
/* Tout ce qui vient d'un fichier passe par ici : une valeur inconnue ou hors limites redevient celle de la charte */
function valeur(c,v){ switch(c.t){
  case 'couleur': return typeof v==='string'&&/^#[0-9a-f]{6}$/i.test(v)?v:'';
  case 'bool': return typeof v==='boolean'?v:c.d;
  case 'choix': return c.l.includes(v)?v:c.d;
  case 'nombre': return typeof v==='number'&&isFinite(v)?Math.max(c.a,Math.min(c.b,v)):c.d;
  case 'police': return typeof v==='string'?S.nette(v).slice(0,80):'';
  case 'image': return typeof v==='string'&&IMAGE.test(v)?v:'';
  default: return typeof v==='string'&&/^[\w-]{1,40}$/.test(v)?v:'charte'; } }
const remplir=(schema,o)=>Object.fromEntries(Object.entries(schema).map(([k,c])=>[k,valeur(c,(o||{})[k])]));
const style=o=>({id:valeur({t:'id'},o&&o.id),nom:String(o&&o.nom||'').trim().slice(0,40)||'Sans nom',...remplir(STYLE,o)});
function propre(v){ v=v&&typeof v==='object'?v:{}; const vus=new Set(FOURNIS.map(x=>x.id));
  const perso=(Array.isArray(v.perso)?v.perso:[]).filter(x=>x&&typeof x==='object').map(style).filter(x=>!vus.has(x.id)&&vus.add(x.id));
  return {bas:remplir(DISPO.bas,v.bas),droite:remplir(DISPO.droite,v.droite),perso}; }
const trouver=(v,id)=>v.perso.find(x=>x.id===id)||FOURNIS.find(x=>x.id===id)||FOURNIS[0];
/* Style et disposition d'une position, toutes valeurs remplies */
const resoudre=(s,pos)=>{ pos=pos==='droite'?'droite':'bas'; const v=s.styleVerset, d=remplir(DISPO[pos],v[pos]); return {st:style(trouver(v,d.style)),d}; };

const rgba=(h,a)=>`rgba(${[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)).join(',')},${a})`;
function fond(st){ const c1=st.c1||'var(--papier)', c2=st.c2||'var(--clair)';
  if(st.fond==='uni') return c1; if(st.fond==='degrade') return `linear-gradient(${st.angle}deg,${c1},${c2})`;
  if(st.fond==='image'){ const v=rgba(st.voileC||'#000000',st.voile/100); return st.image?`linear-gradient(${v},${v}),url("${st.image}") center/cover`:c1; }
  return ''; }
function ombres(st){ const l=[], w=st.contour, c=st.contourC||'#000000';
  if(w) for(let i=0;i<16;i++) l.push(`${(Math.cos(i*Math.PI/8)*w).toFixed(1)}px ${(Math.sin(i*Math.PI/8)*w).toFixed(1)}px 1px ${c}`);
  if(st.ombre) l.push(`0 4px ${Math.round(6+st.ombre*.14)}px rgba(0,0,0,${st.ombre/100})`); return l.join(','); }

/* Pose le style sur #verset. Rien n'est ecrit pour une valeur de la charte : habillage.css garde alors son dessin d'origine */
function vetir(el,s,v){
  const bas=v.position!=='droite', {st,d}=resoudre(s,v.position), r=el.style;
  const p=(k,x)=>x===''?r.removeProperty(k):r.setProperty(k,x), a=(k,x)=>x===''||x==='charte'?delete el.dataset[k]:el.dataset[k]=x;
  a('fond',st.fond); a('forme',d.forme); a('ref',d.ref===DISPO[bas?'bas':'droite'].ref.d?'':d.ref); a('align',d.align==='gauche'?'':d.align);
  a('reffond',st.refFond==='aucun'?'aucun':''); a('anim',d.anim); a('simple',d.anim==='charte'?'':'1');
  a('num',st.num?'':'non'); a('filigrane',st.filigrane?'':'non'); a('souligne',st.refSouligne?'1':'');
  a('version',st.version||(!bas&&(v.version||'').includes('©'))?'':'non');   /* une mention de droits reste toujours ecrite */
  /* Traductions : des colonnes trop etroites pour etre lues passent l'une sous l'autre */
  const n=S.autres(v).length+1, col=d.trads==='colonnes'&&(bas||(d.largeur-176)/n>=240); a('trads',n>1?(col?'colonnes':'lignes'):''); p('--v-n',n>1&&col?n:'');
  const l=d.largeur; p('--v-l',l===DISPO[bas?'bas':'droite'].largeur.d?'':l+'px');
  p('--v-g',!bas||l===1776?'':(l>1776||d.calage==='centre'?(1920-l)/2:d.calage==='gauche'?72:1848-l)+'px'); p('--v-dec',bas&&d.decalage?d.decalage+'px':'');
  p('--v-texte',st.texte); p('--v-accent',st.accent); p('--v-refc',st.refC); p('--v-reff',st.refFond==='couleur'?st.refFondC||'var(--ton)':'');
  p('--v-rk',st.refTaille===100?'':st.refTaille/100); p('--v-gras',st.gras?600:''); p('--v-ts',ombres(st)); p('--v-dur',d.anim==='fondu'?d.duree+'ms':'');
  p('--v-op',st.fond==='charte'||st.opacite===100?'':st.opacite/100); p('--v-filtre',st.fond==='aucun'||(st.fond!=='charte'&&st.opacite<100)?'none':'');
  p('--fv',st.police&&S.installee(st.police)?`"${st.police}",Verset`:'');
  const f=el.querySelector('.fond.p3'), b=fond(st); if(f.dataset.b!==b){ f.dataset.b=b; f.style.background=b; }
  return {st,d}; }

/* Contraste WCAG entre deux couleurs (1 a 21) */
const lum=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(x=>x<=.03928?x/12.92:((x+.055)/1.055)**2.4).reduce((t,x,i)=>t+x*[.2126,.7152,.0722][i],0);
const contraste=(a,b)=>{ const x=lum(a), y=lum(b); return (Math.max(x,y)+.05)/(Math.min(x,y)+.05); };
/* Conseil de lisibilite, vide si tout va bien */
function conseil(s,st){ const encre=S.couleurs(s)[0], t=st.texte||encre, protege=st.contour>0;
  if(st.fond==='aucun') return protege||st.ombre>=40?'':'Sans fond, ajoutez un contour ou une ombre : le texte se perdrait sur une image claire.';
  if(st.fond==='image') return !st.image?'Choisissez une image.':protege||st.voile>=30?'':'Sur une image, montez le voile à 30 % ou plus, ou ajoutez un contour.';
  const f=st.fond==='charte'?['#fbf6ee']:st.fond==='uni'?[st.c1||'#fbf6ee']:[st.c1||'#fbf6ee',st.c2||S.couleurs(s)[2]], pire=c=>Math.min(...f.map(x=>contraste(c,x)));
  if(!protege&&pire(t)<4.5) return `Texte peu lisible sur ce fond (contraste ${pire(t).toFixed(1)}, il faut au moins 4,5).`.replace(/(\d)\.(\d)/,'$1,$2');
  return !protege&&st.num&&pire(st.accent||S.couleurs(s)[1])<3?'Les numéros de versets se voient mal sur ce fond : changez leur couleur.':''; }

S.styles={STYLE,DISPO,FOURNIS,MODELES,propre,style,trouver,resoudre,vetir,fond,conseil,remplir};
})();
