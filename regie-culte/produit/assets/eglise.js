/* Onglet Église : nom, logo, coordonnees. Ce qui est saisi ici remplit aussi le bandeau, l'ecran Fin et les QR codes */
(function(){
const CHAMPS={egNom:'nom',egSous:'sous',egContact:'contact',egAdresse:'adresse'};
/* Lignes ecrites d'apres l'identite. Une ligne retouchee par l'utilisateur n'est plus reconnue, donc plus modifiee */
const LIGNES={nom:[['ticker','items',v=>`${v} vous souhaite la bienvenue`]],contact:[['ticker','items',v=>`Nous contacter : ${v}`],['fin','lignes',v=>v]],adresse:[['ticker','items',v=>v],['fin','lignes',v=>v]]};
function suivre(cle,avant,apres){
  (LIGNES[cle]||[]).forEach(([g,k,f])=>{ const l=s[g][k], i=avant?l.indexOf(f(avant)):-1;
    if(i>=0) apres?l[i]=f(apres):l.splice(i,1); else if(!avant&&apres&&!l.includes(f(apres))) l.push(f(apres)); });
  if(cle==='contact'&&s.qr.numero.trim()===avant) s.qr.numero=apres; }
Object.entries(CHAMPS).forEach(([id,cle])=>$(id).addEventListener('input',()=>{ const avant=s.eglise[cle].trim(), apres=$(id).value.trim();
  s.eglise[cle]=$(id).value; suivre(cle,avant,apres);
  $('tItems').value=s.ticker.items.join('\n'); $('fLignes').value=s.fin.lignes.join('\n'); $('qNum').value=s.qr.numero; plusTard(); }));

/* Logo : marges vides retirees, reduit, puis garde dans les reglages. Il suit donc la sauvegarde */
const dit=(t,e)=>{ $('egMsg').textContent=t; $('egMsg').classList.toggle('err',!!e); };
const toile=(l,h)=>{ const c=document.createElement('canvas'); c.width=l; c.height=h; return c; };
function cadrer(img){
  const L=img.naturalWidth||600, H=img.naturalHeight||600, z=Math.min(1,1200/Math.max(L,H)), a=toile(Math.max(1,Math.round(L*z)),Math.max(1,Math.round(H*z))), x=a.getContext('2d',{willReadFrequently:true});
  x.drawImage(img,0,0,a.width,a.height); const p=x.getImageData(0,0,a.width,a.height).data; let g=a.width,d=-1,h=a.height,b=-1,vide=0;
  for(let j=0;j<a.height;j++) for(let i=0;i<a.width;i++){ if(p[(j*a.width+i)*4+3]>12){ if(i<g) g=i; if(i>d) d=i; if(j<h) h=j; if(j>b) b=j; } else vide++; }
  if(d<0) return null; const l=d-g+1, m=b-h+1;
  for(const max of [640,420,280]){ const k=Math.min(1,max/Math.max(l,m)), c=toile(Math.max(1,Math.round(l*k)),Math.max(1,Math.round(m*k))); c.getContext('2d').drawImage(a,g,h,l,m,0,0,c.width,c.height); const u=c.toDataURL('image/png'); if(u.length<420000||max===280) return {u,plein:vide<a.width*a.height*.02}; } }
$('egFichier').onchange=()=>{ const f=$('egFichier').files[0]; $('egFichier').value=''; if(!f) return; const u=URL.createObjectURL(f), i=new Image();
  i.onerror=()=>{ URL.revokeObjectURL(u); dit('Cette image ne s’ouvre pas. Choisissez un PNG, un JPG ou un SVG.',1); };
  i.onload=()=>{ const r=cadrer(i); URL.revokeObjectURL(u); if(!r) return dit('Cette image est entièrement transparente.',1);
    s.eglise.logo=r.u; if(r.plein) s.eglise.blanc=false; $('egBlanc').checked=s.eglise.blanc; env();
    dit(r.plein?'Logo enregistré. Son fond n’est pas transparent : un PNG sans fond sera plus beau à l’écran.':'Logo enregistré. S’il est sombre, activez « Logo tout en blanc ».'); };
  i.src=u; };
$('egChoisir').onclick=()=>$('egFichier').click();
$('egRetirer').onclick=()=>{ s.eglise.logo=''; env(); dit('Logo retiré : l’emblème fourni est de retour.'); };
$('egBlanc').addEventListener('input',()=>{ s.eglise.blanc=$('egBlanc').checked; env(); });
window.remplirEglise=()=>{ Object.entries(CHAMPS).forEach(([id,c])=>$(id).value=s.eglise[c]); $('egBlanc').checked=s.eglise.blanc; };
window.majEglise=()=>{ S.identite(s); $('egRetirer').hidden=!s.eglise.logo; $('egBlancL').hidden=!s.eglise.logo; };
remplirEglise(); majEglise();
/* Premier lancement : on commence par l'identite */
if(!localStorage.getItem(S.CLE)) onglet('eglise');

/* ---------- Mises a jour ---------- */
const V=window.REGIE_VERSION, plusRecent=(a,b)=>{ const x=String(a).split('.').map(Number), y=String(b).split('.').map(Number); for(let i=0;i<3;i++) if((x[i]||0)!==(y[i]||0)) return (x[i]||0)>(y[i]||0); return false; };
$('majVersion').textContent=`Version installée : ${V.version}`;
if(V.serveur) fetch(V.serveur.replace(/\/+$/,'')+'/api.php?action=version',{cache:'no-store'}).then(r=>r.json()).then(d=>{
  if(!d.version) return; const neuf=plusRecent(d.version,V.version);
  $('majEtat').textContent=neuf?`La version ${d.version} est disponible${d.nouveautes?` : ${d.nouveautes}`:'.'}`:'Vous avez la dernière version.'; $('majEtat').classList.toggle('neuf',neuf); }).catch(()=>{ $('majEtat').textContent='Pas de connexion Internet : la recherche de mise à jour se fera au prochain lancement.'; });
else $('majEtat').textContent='';
})();
