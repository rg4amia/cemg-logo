/* Moteur biblique de la regie : versions, references en francais ou en anglais, recherche par mots */
(function(){
const VERSIONS={
  lsg:{nom:'Louis Segond 1910',l:'fr'},
  /* Texte protege (Biblica) : lu en ligne chez YouVersion, jamais stocke ici. « plan » = version locale au meme decoupage */
  bds:{nom:'Bible du Semeur',l:'fr',note:'en ligne',affiche:'Bible du Semeur © 1992, 1999, 2015 Biblica, Inc.',enLigne:21,plan:'darby'},
  sbl:{nom:'Sainte Bible libre',l:'fr',note:'français courant'}, darby:{nom:'Darby',l:'fr'}, ostervald:{nom:'Ostervald',l:'fr'}, martin:{nom:'Martin 1744',l:'fr'},
  kjv:{nom:'King James Version',l:'en'}, bsb:{nom:'Berean Standard Bible',l:'en',note:'anglais courant'}, web:{nom:'World English Bible',l:'en'}, asv:{nom:'American Standard Version',l:'en'}
};
const FR='Genèse|Exode|Lévitique|Nombres|Deutéronome|Josué|Juges|Ruth|1 Samuel|2 Samuel|1 Rois|2 Rois|1 Chroniques|2 Chroniques|Esdras|Néhémie|Esther|Job|Psaume|Proverbes|Ecclésiaste|Cantique des Cantiques|Ésaïe|Jérémie|Lamentations|Ézéchiel|Daniel|Osée|Joël|Amos|Abdias|Jonas|Michée|Nahum|Habacuc|Sophonie|Aggée|Zacharie|Malachie|Matthieu|Marc|Luc|Jean|Actes|Romains|1 Corinthiens|2 Corinthiens|Galates|Éphésiens|Philippiens|Colossiens|1 Thessaloniciens|2 Thessaloniciens|1 Timothée|2 Timothée|Tite|Philémon|Hébreux|Jacques|1 Pierre|2 Pierre|1 Jean|2 Jean|3 Jean|Jude|Apocalypse'.split('|');
const EN='Genesis|Exodus|Leviticus|Numbers|Deuteronomy|Joshua|Judges|Ruth|1 Samuel|2 Samuel|1 Kings|2 Kings|1 Chronicles|2 Chronicles|Ezra|Nehemiah|Esther|Job|Psalm|Proverbs|Ecclesiastes|Song of Solomon|Isaiah|Jeremiah|Lamentations|Ezekiel|Daniel|Hosea|Joel|Amos|Obadiah|Jonah|Micah|Nahum|Habakkuk|Zephaniah|Haggai|Zechariah|Malachi|Matthew|Mark|Luke|John|Acts|Romans|1 Corinthians|2 Corinthians|Galatians|Ephesians|Philippians|Colossians|1 Thessalonians|2 Thessalonians|1 Timothy|2 Timothy|Titus|Philemon|Hebrews|James|1 Peter|2 Peter|1 John|2 John|3 John|Jude|Revelation'.split('|');
const norm=t=>t.toLowerCase().replace(/œ/g,'oe').replace(/æ/g,'ae').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]/g,'');
const nFR=FR.map(norm), nEN=EN.map(norm);
const ALIAS={};
'gn:0 ge:0 ex:1 lv:2 nb:3 nu:3 dt:4 jos:5 jg:6 jdg:6 rt:7 1s:8 2s:9 1r:10 2r:11 ne:15 est:16 jb:17 ps:18 psaumes:18 psalms:18 pr:19 ec:20 ct:21 cantique:21 sg:21 song:21 songofsongs:21 es:22 is:22 isaie:22 jr:23 lm:24 ez:25 ezk:25 dn:26 os:27 jl:28 am:29 ab:30 mi:32 na:33 ha:34 so:35 ag:36 za:37 ml:38 mt:39 mat:39 math:39 mathieu:39 mc:40 mk:40 mr:40 lc:41 lk:41 jn:42 jo:42 ac:43 rm:44 ro:44 ga:47 ep:48 ph:49 php:49 phil:49 phm:56 he:57 hb:57 jc:58 ja:58 jas:58 ap:65 apoc:65 rv:65 1co:45 2co:46 1th:51 2th:52 1ti:53 2ti:54 1tm:53 2tm:54 1pi:59 2pi:60 1pe:59 2pe:60 1p:59 2p:60 1jn:61 2jn:62 3jn:63 1jo:61 2jo:62 3jo:63 1ch:12 2ch:13'
 .split(' ').forEach(x=>{ const [a,i]=x.split(':'); ALIAS[a]=+i; });
function livre(t){ const n=norm(t); if(!n) return -1; if(n in ALIAS) return ALIAS[n];
  for(const f of [x=>x===n,x=>x.startsWith(n)]) for(const L of [nFR,nEN]){ const i=L.findIndex(f); if(i>=0) return i; } return -1; }
/* Livres possibles pour un debut de saisie. direct : la saisie commence le nom ou est une abreviation */
function livres(t){ const n=norm(t), out=[]; if(!n) return out;
  const mettre=(i,direct)=>{ if(i>=0&&!out.some(x=>x.i===i)) out.push({i,direct}); };
  [nFR,nEN].forEach(L=>L.forEach((x,i)=>x===n&&mettre(i,true))); if(n in ALIAS) mettre(ALIAS[n],true);
  [nFR,nEN].forEach(L=>L.forEach((x,i)=>x.startsWith(n)&&mettre(i,true)));
  if(n.length>1) [nFR,nEN].forEach(L=>L.forEach((x,i)=>x.replace(/^[123]/,'').startsWith(n)&&mettre(i,false)));
  return out; }
/* Reference en cours de frappe : « jea », « jean 3 », « jean 3:1 ». c et a restent des debuts de nombre, a=null tant que le chapitre n'est pas fini */
function partielle(t){
  if(/^\s*[123]\s*$/.test(t)) return {livre:t,c:null,a:null};
  const m=t.match(/^\s*((?:[123]\s*)?[^\d]+?)\.?\s*(?:(\d+)(?:\s*[:.,v\s]\s*(\d*))?)?\s*$/i); return m&&{livre:m[1],c:m[2]||null,a:m[3]===undefined?null:m[3]}; }
const attente={};
function charger(k){ k=VERSIONS[k].plan||k; window.BIBLES=window.BIBLES||{}; if(BIBLES[k]) return Promise.resolve(BIBLES[k]);
  return attente[k]=attente[k]||new Promise((ok,non)=>{ const s=document.createElement('script'); s.src='assets/bibles/'+k+'.js'; s.onload=()=>BIBLES[k]?ok(BIBLES[k]):non(); s.onerror=()=>{ delete attente[k]; non(new Error('fichier absent')); }; document.head.append(s); }); }
const nomLivre=(i,k)=>(VERSIONS[k].l==='en'?EN:FR)[i];
const ecrireRef=(r,k)=>`${nomLivre(r.i,k)} ${r.c}:${r.a}${r.b>r.a?'-'+r.b:''}`;
/* Lit « jean 3:16 », « 1 cor 4 10 », « ps 91.1-2 », « john 3 ». null = ce n'est pas une reference */
function lireRef(t){
  const m=t.trim().match(/^((?:[123]\s*)?[^\d]+?)\.?\s*(\d+)(?:\s*[:.,v\s]\s*(\d+)(?:\s*[-–à]\s*(\d+))?)?\s*$/i); if(!m) return null;
  const i=livre(m[1]); if(i<0) return {err:`Livre « ${m[1].trim()} » introuvable.`};
  return {i,c:+m[2],a:m[3]?+m[3]:0,b:m[4]?+m[4]:(m[3]?+m[3]:0)};
}
/* Lecture en ligne, par l'API officielle de YouVersion. La cle reste sur cet ordinateur. */
const CODES='GEN EXO LEV NUM DEU JOS JDG RUT 1SA 2SA 1KI 2KI 1CH 2CH EZR NEH EST JOB PSA PRO ECC SNG ISA JER LAM EZK DAN HOS JOL AMO OBA JON MIC NAM HAB ZEP HAG ZEC MAL MAT MRK LUK JHN ACT ROM 1CO 2CO GAL EPH PHP COL 1TH 2TH 1TI 2TI TIT PHM HEB JAS 1PE 2PE 1JN 2JN 3JN JUD REV'.split(' ');
const cle=v=>{ try{ if(v!==undefined) localStorage.setItem('cemg-cle-youversion',v.trim()); return localStorage.getItem('cemg-cle-youversion')||''; }catch(e){ return ''; } };
async function api(chemin){
  const c=new AbortController(), t=setTimeout(()=>c.abort(),8000);
  try{
    const r=await fetch('https://api.youversion.com/v1/bibles/'+chemin,{headers:{'X-YVP-App-Key':cle()},signal:c.signal});
    if(r.ok) return await r.json();
    return {err:{401:'La clé YouVersion est refusée. Vérifiez-la dans Réglages.',403:'Votre clé n’a pas accès à la Bible du Semeur. Acceptez sa licence sur platform.youversion.com.',404:'Ce passage n’existe pas dans cette version.',429:'Trop de demandes à YouVersion. Attendez un instant.'}[r.status]||`YouVersion ne répond pas correctement (erreur ${r.status}).`};
  }catch(e){ return {err:'Pas de réponse de YouVersion. Vérifiez la connexion Internet, ou collez le texte.'}; } finally{ clearTimeout(t); }
}
const fiches={};
async function mention(k){ if(!fiches[k]){ const f=await api(VERSIONS[k].enLigne); if(f.err) return f; fiches[k]=f; } return {texte:fiches[k].copyright||fiches[k].promotional_content||''}; }
/* Verifie une reference et renvoie son texte */
/* Passage HTML de YouVersion : garde le texte et pose le numero au debut de chaque verset. Vide si les numeros ne sont pas reconnus */
function numeroter(html){ const d=new DOMParser().parseFromString(html||'','text/html').body; let vu='', n=0; d.querySelectorAll('.yv-vlbl').forEach(e=>e.remove());
  const lire=x=>x.nodeType===3?x.data:x.nodeType!==1?'':(()=>{ const v=x.getAttribute('v'); let t=''; if(/^\d+$/.test(v||'')&&v!==vu){ vu=v; n++; t=' \u0001'+CEMG.marque(v)+'\u0002'; } t+=[...x.childNodes].map(lire).join(''); return /^(DIV|P|BR|LI)$/.test(x.tagName)?` ${t} `:t; })();
  const t=lire(d).replace(/\u0002\s*/g,'').replace(/\u0001/g,'').replace(/\s+/g,' ').trim(); return n>1?t:''; }
async function passage(r,k){
  const B=await charger(k), L=B[r.i], n=nomLivre(r.i,k); r={...r};
  if(L.length===1&&!r.a){ r.a=r.b=r.c; r.c=1; }
  const ch=L[r.c-1]; if(!ch) return {err:`${n} compte ${L.length} chapitre${L.length>1?'s':''}.`};
  const L2=VERSIONS[k];
  if(!r.a) return {repere:L2.plan&&VERSIONS[L2.plan].nom,chapitre:ch.map((t,j)=>({r:{i:r.i,c:r.c,a:j+1,b:j+1},t})).filter(x=>x.t),n:ch.length,nom:`${n} ${r.c}`};
  if(r.b<r.a||r.b>ch.length) return {err:`${n} ${r.c} compte ${ch.length} versets.`};
  if(L2.enLigne){
    const base={r,ref:ecrireRef(r,k),version:L2.affiche||L2.nom}; if(!cle()) return {...base,coller:true};
    const lire=f=>api(`${L2.enLigne}/passages/${CODES[r.i]}.${r.c}.${r.a}${r.b>r.a?'-'+r.b:''}?format=${f}`), mt=mention(k);
    const h=r.b>r.a?await lire('html'):null, num=h&&!h.err&&numeroter(h.content), [p,m]=await Promise.all([num?{content:num}:lire('text'),mt]);
    if(p.err) return {...base,coller:true,err:p.err};
    const texte=(p.content||'').replace(/\s+/g,' ').trim(); return texte?{...base,texte,mention:m.texte||''}:{...base,coller:true,err:'YouVersion a renvoyé un passage vide.'};
  }
  const texte=ch.slice(r.a-1,r.b).map((t,j)=>t&&(r.b>r.a?CEMG.marque(r.a+j):'')+t).filter(Boolean).join(' ');
  if(!texte) return {err:`${ecrireRef(r,k)} n’existe pas dans cette version.`};
  return {r,ref:ecrireRef(r,k),texte,version:VERSIONS[k].nom};
}
/* Meme passage dans une autre version. Le decoupage des versets change parfois :
   les Psaumes comptent ou non leur titre, on decale alors ; ailleurs on previent. */
async function traduire(r,de,vers){
  const [A,B]=await Promise.all([charger(de),charger(vers)]); return decaler(A,B,r); }
function decaler(A,B,r){
  const ca=A[r.i][r.c-1], cb=B[r.i][r.c-1]; let q={...r}, note='';
  if(ca&&cb&&ca.length!==cb.length){
    const d=cb.length-ca.length;
    if(r.i===18){ q.a=Math.max(1,r.a+d); q.b=Math.max(q.a,r.b+d); if(q.a!==r.a) note=`Numérotation différente : ${r.c}:${r.a} devient ${q.c}:${q.a}.`; }
    else note='Ce chapitre n’est pas découpé pareil dans cette version : vérifiez le texte.';
  } else if(A[r.i].length!==B[r.i].length) note='Les chapitres de ce livre ne sont pas découpés pareil dans cette version : vérifiez le texte.';
  return {r:q,note};
}
/* Le meme passage dans une autre traduction, tout de suite. null : version pas encore chargee, ou lue en ligne */
function parallele(r,de,vers){ const V=VERSIONS[vers], T=window.BIBLES||{}, A=T[VERSIONS[de].plan||de], B=T[vers]; if(V.enLigne||!A||!B) return null;
  if(!A[r.i]||!B[r.i]||!A[r.i][r.c-1]||!B[r.i][r.c-1]) return {err:`Passage absent de ${V.nom}.`};
  const {r:q,note}=decaler(A,B,r), ch=B[q.i][q.c-1], texte=ch.slice(q.a-1,q.b).map((t,j)=>t&&(q.b>q.a?CEMG.marque(q.a+j):'')+t).filter(Boolean).join(' ');
  return texte?{k:vers,version:V.nom,ref:q.a===r.a?'':`${q.c}:${q.a}${q.b>q.a?'-'+q.b:''}`,texte,note:note&&`${V.nom} : ${note}`}:{err:`Passage absent de ${V.nom}.`}; }
const index={};
async function chercherMots(t,k,max=40){
  const B=await charger(k), plat=x=>x.toLowerCase().replace(/œ/g,'oe').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ');
  const I=index[k]=index[k]||B.map(L=>L.map(c=>c.map(v=>' '+plat(v)+' '))), w=plat(t).trim().split(' ').filter(Boolean), out=[]; let total=0;
  if(!w.join('')) return {out,total};
  I.forEach((L,i)=>L.forEach((c,j)=>c.forEach((v,n)=>{ if(w.every(x=>v.includes(' '+x))){ total++; if(out.length<max) out.push({r:{i,c:j+1,a:n+1,b:n+1},t:B[i][j][n]}); } })));
  return {out,total};
}
window.CEMG.bible={VERSIONS,livres,partielle,nomLivre,charger,lireRef,passage,traduire,parallele,chercherMots,ecrireRef,cle,mention};
})();
