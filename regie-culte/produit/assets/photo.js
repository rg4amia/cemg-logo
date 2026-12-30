/* Versets lus sur une photo : retrouver les references malgre les erreurs de lecture, puis faire verifier avant l'ajout */
const PH=(function(){
/* Une ecriture penchee est parfois lue en cyrillique : lettres latines de meme dessin */
const CYR={а:'a',б:'b',в:'b',г:'r',д:'d',е:'e',ё:'e',з:'j',и:'u',й:'u',к:'k',л:'l',м:'m',н:'n',о:'o',п:'n',р:'p',с:'c',т:'m',у:'y',х:'x',ч:'r',ш:'m',щ:'m',ь:'b',э:'e',я:'r',і:'i',ј:'j',ѕ:'s',Н:'H',Т:'T',В:'B',Р:'P',С:'C',З:'J'};
const net=t=>[...String(t)].map(c=>CYR[c]||CYR[c.toLowerCase()]||c).join('').normalize('NFC').replace(/\bJ[0oO][38](?=\d)/g,'Job ');   /* « J0313:15 » : Job 13:15 */
const simple=t=>t.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g,'').replace(/(?!^)[0158]/g,c=>({0:'o',1:'l',5:'s',8:'b'})[c]);
const NOMS=Array.from({length:66},(_,i)=>[simple(Bi.nomLivre(i,'lsg'))]); NOMS[39].push('mathieu'); NOMS[22].push('isaie');
/* Distance entre deux mots ; confondre deux lettres qui se ressemblent a la main coute moitie moins */
const PROCHES=['hmnru','aeouc','ltfi','jfgyi','bhk','gq','sz'], proche=(a,b)=>PROCHES.some(g=>g.includes(a)&&g.includes(b));
function ecart(a,b){ let p=Array.from({length:b.length+1},(_,j)=>j);
  for(let i=1;i<=a.length;i++){ const q=[i]; for(let j=1;j<=b.length;j++) q[j]=Math.min(p[j]+1,q[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:proche(a[i-1],b[j-1])?.5:1)); p=q; } return p[b.length]; }
/* Livres possibles pour un mot, le plus proche d'abord : [{i, e}] ; e = 0 pour un nom ou une abreviation connus */
function livres(num,mot){ const w=simple(mot), out=[]; if(w.length<2) return out;
  const x=Bi.lireRef(num+w+' 1'); if(x&&!x.err) return [{i:x.i,e:0}];
  if(w.length<3) return out;
  NOMS.forEach((l,i)=>{ const m=/^[123]/.test(l[0])?l[0][0]:''; if(m!==num) return;
    const e=Math.min(...l.map(n=>{ const c=n.slice(m.length); if(c.slice(1).startsWith(w)) return .21;   /* premiere lettre perdue : « ean » */
      return Math.min(...[w.length-1,w.length,w.length+1,c.length].map(k=>ecart(w,c.slice(0,k))))/w.length+(w[0]===c[0]||proche(w[0],c[0])?0:.1); })); if(e<=.42) out.push({i,e}); });
  return out.sort((a,b)=>a.e-b.e); }
const existe=(B,r)=>{ const L=B[r.i], c=L&&L[r.c-1]; return !!c&&(!r.a||r.a<=c.length&&r.b<=c.length&&r.b>=r.a); };
const NUM='(?:^|[^\\p{L}\\d])((?:[123]\\s*|I{1,3}\\s+)?)', MOTS='(\\p{L}[\\p{L}\\d]*?(?:\\.?\\s\\p{L}+){0,3}?)[^\\p{L}\\d]{0,8}(\\d{1,3})';
const REF=()=>new RegExp(NUM+MOTS+'((?:\\s*[:=.,;–—-]\\s*){1,3}|\\s*\\bv(?:ersets?)?\\.?\\s*|\\s+)(\\d{1,3})(?!\\d)','gu');
const SUITE=/^\s*(?:[-–—.]|à|au)\s*(\d{1,3})(?!\d|\s*[:=]\s*\d)/, AUTRE=/^\s*(?:[,;/&]|et)\s*(?:v(?:ersets?)?\s*\.?)?\s*[:=]?\s*(\d{1,3})(?!\d|\s*[:=.]\s*\d|\s*\p{L})/iu, CHAPITRE=new RegExp(NUM+MOTS+'[^\\p{L}\\d]*$','u');
const SEMEUR=/(?<!\p{L})s[ae]m\p{L}{1,4}/iu;
/* Le livre le plus proche dont le chapitre et le verset existent. A egalite, celui de la ligne d'avant : le pasteur groupe ses versets */
function choisir(B,num,mots,r,avant){
  num=num.trim(); if(/^I/.test(num)) num=String(num.length); const m=mots.split(/\s+/); let l=[];
  for(let d=0;d<m.length&&!(l[0]&&!l[0].e);d++) livres(d?'':num,m.slice(d).join('')).forEach(x=>{ const y=l.find(y=>y.i===x.i); y?y.e=Math.min(y.e,x.e):l.push(x); });
  l.forEach(x=>{ x.v=x.e-(x.e&&x.i===avant?.06:0); x.ok=existe(B,{...r,i:x.i}); }); l.sort((a,b)=>b.ok-a.ok||a.v-b.v);
  const x=l[0]; if(!x) return null; const y=l.find(z=>z!==x&&z.ok);
  return {i:x.i,e:x.e,ok:x.ok,sur:x.ok&&x.e<=.2&&(!x.e||!y||y.e-x.e>=.1)}; }
function phrase(B,t,avant){
  const out=[], re=REF(); let m, fin=0;
  while((m=re.exec(t))){ const r={c:+m[3],a:+m[5],b:+m[5]}; let reste=t.slice(re.lastIndex), p=SUITE.exec(reste);
    if(p&&+p[1]>r.a){ r.b=+p[1]; re.lastIndex+=p[0].length; }
    const l=choisir(B,m[1],m[2],r,avant); if(!l){ re.lastIndex=m.index+Math.max(1,m[0].search(/\p{L}/u)+m[2].length); continue; }
    /* « 1. Jean 3:16 » : numero de liste ou premiere epitre ? */
    const liste=/[123][.)]\s*$/.test(t.slice(0,m.index+1))&&!m[1]&&livres(t.slice(0,m.index+1).match(/([123])[.)]\s*$/)[1],m[2]).some(x=>!x.e);
    const debut=out.length; avant=l.i; out.push({r:{i:l.i,...r},e:l.e,ok:l.ok,sur:l.sur&&!liste&&!/^\s*[–—-]\s*$/.test(m[4])});
    while((p=AUTRE.exec(t.slice(re.lastIndex)))){ re.lastIndex+=p[0].length; const q={i:l.i,c:r.c,a:+p[1],b:+p[1]}, f=SUITE.exec(t.slice(re.lastIndex)); if(f&&+f[1]>q.a){ q.b=+f[1]; re.lastIndex+=f[0].length; } const ok=existe(B,q); out.push({r:q,e:l.e,ok,sur:l.sur&&ok}); }
    fin=re.lastIndex; reste=t.slice(fin); const n=REF().exec(reste); if(SEMEUR.test(n?reste.slice(0,n.index+1):reste)) out.slice(debut).forEach(x=>x.semeur=true); }
  /* « Jean 15 » en fin de ligne : tout le chapitre, a confirmer */
  const c=CHAPITRE.exec(t.slice(fin)); if(c){ const l=choisir(B,c[1],c[2],{c:+c[3],a:0,b:0},avant); if(l&&!l.e&&l.ok) out.push({r:{i:l.i,c:+c[3],a:1,b:B[l.i][+c[3]-1].length},e:0,ok:true,sur:false,chapitre:true}); }
  return out; }
/* lignes : [{lectures, variantes}, ...]. Des lectures nettes qui se contredisent : a verifier. Rend [{brut, ref, r, ok, sur, semeur}] ; ref vide si le livre reste inconnu */
async function analyser(lignes){ const B=await Bi.charger('lsg'), out=[]; let avant=-1;
  const cle=x=>x.map(y=>Bi.ecrireRef(y.r,'lsg')).join();
  lignes.forEach(({lectures,variantes})=>{ const n=lectures.length, voix={};
    const l=[...lectures,...(variantes||[])].map((brut,j)=>{ const x=phrase(B,net(brut),avant), k=cle(x), clair=x.length&&x.every(y=>y.e<=.2&&!y.chapitre); if(j<n&&clair) voix[k]=(voix[k]||0)+1; return {brut,x,k,net:clair,vote:j<n}; });
    /* La lecture la plus sure : livre reconnu, verset existant, puis le plus grand nombre de voix */
    l.forEach(y=>y.note=y.x.length?Math.max(...y.x.map(z=>z.e+(z.ok?0:1)+(z.chapitre&&y.x.length===1?.5:0)))-.05*(y.x.length-1)-.04*Math.min(5,voix[y.k]||0)+(y.vote?0:.12):3);
    const m=l.reduce((a,b)=>b.note<a.note?b:a);
    if(m.x.length){ const pour=voix[m.k]||0, contre=Object.entries(voix).filter(([k])=>k!==m.k&&!m.k.includes(k)).reduce((a,[,v])=>a+v,0), fache=contre*3>=Math.max(1,pour);
      m.x.forEach(y=>out.push({brut:m.brut,ref:Bi.ecrireRef(y.r,'lsg'),...y,sur:y.sur&&!fache})); avant=m.x[m.x.length-1].r.i;
      /* Autre livre vu sur la meme ligne par une autre lecture : propose, mais pas coche */
      const vus=new Set(m.x.map(y=>y.r.i)); l.filter(y=>y.vote).forEach(y=>y.x.forEach(z=>{ if(z.ok&&z.e<=.2&&!z.chapitre&&!vus.has(z.r.i)){ vus.add(z.r.i); out.push({brut:y.brut,ref:Bi.ecrireRef(z.r,'lsg'),...z,sur:false,aussi:true}); } })); }
    else { const x=lectures.find(y=>/\d\s*[:=]\s*\d/.test(y)); if(x) out.push({brut:x,ref:'',ok:false,sur:false}); } });
  return out; }
return {analyser,existe}; })();

/* ---------- Verification dans la regie ---------- */
let phLignes=[], phTour=0;
const phMsg=(t,err)=>{ $('phMsg').textContent=t; $('phMsg').classList.toggle('err',!!err); };
const phSemeur=()=>phLignes.some(x=>x.coche&&x.semeur)&&!Bi.cle();
function phTotal(){ const n=phLignes.filter(x=>x.coche).length; $('phAdd').disabled=!n; $('phAdd').textContent=n?`Ajouter ${n} verset${n>1?'s':''} aux versets préparés`:'Cochez les versets à ajouter'; $('phCle').hidden=!phSemeur(); }
async function phMontrer(photos){ const t=++phTour, B=await Bi.charger('lsg'), l=[]; for(const p of photos) l.push(...await PH.analyser(p.lignes)); if(t!==phTour) return;
  const net=new Set(l.filter(x=>x.ref&&!x.aussi).map(x=>x.ref)), vus=new Set(); phLignes=l.filter(x=>{ if(!x.ref) return true; if(vus.has(x.ref)||(x.aussi&&net.has(x.ref))) return false; vus.add(x.ref); return true; });
  $('phImages').replaceChildren(...photos.filter(p=>p.image).map(p=>{ const i=cree('img'); i.src=p.image; i.alt='Feuille du pasteur'; return i; })); $('phImages').hidden=!$('phImages').children.length;
  $('phListe').replaceChildren(...phLignes.map(x=>{ const d=cree('div','lue'), c=cree('input'), r=cree('input'), i=cree('p','note'); c.type='checkbox'; r.value=x.ref||x.brut; r.spellcheck=false; r.autocomplete='off'; r.setAttribute('aria-label',`Référence lue « ${x.brut} »`);
    x.coche=x.ok&&!x.chapitre&&!x.aussi;
    const dire=()=>{ c.checked=x.coche; c.disabled=!x.ok; c.setAttribute('aria-label','Ajouter '+r.value); d.classList.toggle('doute',!x.sur); i.classList.toggle('err',!x.ok);
      const v=x.ok?B[x.r.i][x.r.c-1].slice(x.r.a-1,x.r.b).join(' '):''; i.textContent=(x.ok?(x.sur?'':x.chapitre?'Chapitre entier, à préciser. ':`À vérifier, lu « ${x.brut} ». `)+(x.semeur?'(Semeur) ':'')+(v.length>110?v.slice(0,110)+'…':v):`${x.err||'Ce verset n’existe pas : corrigez la référence.'} Lu « ${x.brut} ».`); phTotal(); };
    c.onchange=()=>{ x.coche=c.checked; phTotal(); };
    r.oninput=()=>{ const q=Bi.lireRef(r.value.replace(/=/g,':')); x.r=q&&!q.err?q:null; x.err=q&&q.err; x.chapitre=false; x.ok=!!x.r&&!!x.r.a&&PH.existe(B,x.r); if(x.r&&!x.r.a) x.err='Ajoutez le numéro du verset.'; x.sur=x.ok; x.coche=x.ok; dire(); };
    d.append(c,r,i); dire(); return d; }));
  $('phVue').hidden=!phLignes.length; phTotal(); const f=phLignes.filter(x=>!x.sur).length;
  if(!phLignes.length) return phMsg('Aucune référence trouvée. Prenez la photo de plus près, bien droite et bien éclairée.',1);
  phMsg(`${phLignes.length} référence${phLignes.length>1?'s':''} lue${phLignes.length>1?'s':''}${f?`, dont ${f} à vérifier`:''}. Comparez avec la photo : un chiffre peut être mal lu et une ligne barrée peut manquer.`); }
/* La photo part au service installe sur ce Mac (installation/photos.py), qui rend les lignes lues */
const LECTEUR='http://127.0.0.1:28418/'; let phAttente=null;
async function phLire(fichiers){ const l=[...fichiers].filter(f=>/^image\//.test(f.type)||/\.(heic|heif|jpe?g|png|webp|tiff?)$/i.test(f.name)); clearTimeout(phAttente);
  if(!l.length) return phMsg('Ce fichier n’est pas une photo.',1);
  phFermer(); const t=phTour, photos=[]; let rate=''; $('phZone').classList.add('lit');
  try{ for(const [i,f] of l.entries()){ phMsg(l.length>1?`Lecture de la photo ${i+1} sur ${l.length}…`:'Lecture de la photo…');
      let r; try{ r=await fetch(LECTEUR,{method:'POST',body:new Blob([f])}); }catch(e){ if(t!==phTour) return;
        phAttente=setTimeout(()=>{ if(t===phTour) phLire(l); },4000);   /* la photo reste en attente et part des que le service repond */
        return phMsg('Une seule fois sur ce Mac : dans le dossier Regie-Culte, double-cliquez sur « Activer la lecture des photos.command ». La photo sera lue juste après.',1); }
      const d=await r.json().catch(()=>({})); if(t!==phTour) return; const p=(d.photos||[])[0]; if(p&&!p.erreur) photos.push(p); else rate=d.erreur||(p&&p.erreur)||'La lecture de cette photo a échoué.'; }
    if(!photos.length) return phMsg(rate,1);
    await phMontrer(photos); if(rate) phMsg(`${$('phMsg').textContent} Une photo n’a pas pu être lue.`,1);
  }catch(e){ phMsg('La Bible Louis Segond n’a pas pu être ouverte. Vérifiez le dossier assets/bibles.',1); }finally{ $('phZone').classList.remove('lit'); } }
$('phZone').onclick=()=>$('phFichier').click();
$('phFichier').onchange=()=>{ const l=[...$('phFichier').files]; $('phFichier').value=''; if(l.length) phLire(l); };
/* Une photo lachee a cote de la zone ne doit pas remplacer la regie */
['dragover','drop'].forEach(n=>document.addEventListener(n,e=>{ if(![...e.dataTransfer.types].includes('Files')) return; e.preventDefault(); const la=$('phZone').contains(e.target); $('phZone').classList.toggle('survol',la&&n==='dragover'); if(la&&n==='drop') phLire(e.dataTransfer.files); }));
$('phZone').addEventListener('dragleave',()=>$('phZone').classList.remove('survol'));
document.addEventListener('paste',e=>{ if(e.clipboardData.files.length&&$('phZone').offsetParent){ e.preventDefault(); phLire(e.clipboardData.files); } });
const phFermer=()=>{ phTour++; phLignes=[]; $('phVue').hidden=true; $('phListe').replaceChildren(); $('phImages').replaceChildren(); };
$('phFermer').onclick=()=>{ phFermer(); $('phZone').focus(); phMsg(''); };
$('phAdd').onclick=async()=>{ const l=phLignes.filter(x=>x.coche&&x.ok), prets=[]; if(!l.length) return; $('phAdd').disabled=true;
  try{ for(const x of l){ const web=(x.semeur||Bi.VERSIONS[s.regie.version].enLigne)&&!!Bi.cle(), k=web?'bds':Bi.VERSIONS[s.regie.version].enLigne||x.semeur?'lsg':s.regie.version;
      const r=k==='lsg'?x.r:(await Bi.traduire(x.r,'lsg',k)).r;   /* la photo suit la numerotation francaise */
      if(web) prets.push({ref:Bi.ecrireRef(r,k),texte:'',version:Bi.VERSIONS[k].affiche,r,k,enLigne:true});   /* texte protege : lu en ligne au moment de l'afficher */
      else { const p=await Bi.passage({...r},k); prets.push({ref:p.ref,texte:p.texte,version:p.version,r:p.r,k}); } }
    const {ajoutes,doubles,ignores}=ajouterVersets(prets); phFermer();
    phMsg([ajoutes?`${ajoutes} verset${ajoutes>1?'s':''} ajouté${ajoutes>1?'s':''} aux versets préparés.`:'',doubles?`${doubles} déjà dans la liste.`:'',ignores?`${ignores} sans texte dans cette version.`:''].filter(Boolean).join(' '),!!ignores);
  }catch(e){ phMsg('Les versets n’ont pas pu être ajoutés. Vérifiez le dossier assets/bibles.',1); phTotal(); } };
