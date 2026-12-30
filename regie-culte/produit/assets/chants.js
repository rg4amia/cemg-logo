/* Louange : chants enregistres et diapositives de paroles. Charge apres regie.js, dont il partage l'etat */
(function(){
const champs=()=>({titre:$('cTitre').value.trim(),auteur:$('cAuteur').value.trim(),texte:$('cTexte').value.trim()});
const meme=c=>c.texte===s.louange.texte&&c.titre===s.louange.titre&&c.auteur===s.louange.auteur;
let vu='';
function montrerDiapo(i){
  const c=champs(), n=S.diapos(c.texte).length; if(!n) return $('cTexte').focus();
  s.louange={on:true,...c,page:Math.max(0,Math.min(n-1,i))}; env();
  if(relaisSur()||vue!=='louange') aller('louange');
}
/* Apres un passage instrumental (paroles retirees), on reprend a la diapositive suivante */
function passerDiapo(d){ const n=S.diapos($('cTexte').value).length, p=(meme(champs())?s.louange.page:-1)+d; if(p>=0&&p<n) montrerDiapo(p); }
$('cPrec').onclick=()=>passerDiapo(-1); $('cSuiv').onclick=()=>passerDiapo(1);
$('cGo').onclick=()=>{ if(s.louange.on){ s.louange.on=false; env(); } else montrerDiapo(meme(champs())?s.louange.page:0); };
$('cAdd').onclick=()=>{ const c=champs(); if(!c.titre) return $('cTitre').focus(); if(!c.texte) return $('cTexte').focus();
  const i=s.chants.findIndex(x=>x.titre===c.titre); i<0?s.chants.push(c):s.chants[i]=c; vu=''; env(); };
['cTitre','cAuteur','cTexte'].forEach(i=>$(i).addEventListener('input',()=>majChants()));
document.addEventListener('keydown',e=>{
  if((e.key!=='ArrowDown'&&e.key!=='ArrowUp')||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey) return;
  if(!document.querySelector('.panneau[data-o="louange"]').classList.contains('on')||/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
  e.preventDefault(); passerDiapo(e.key==='ArrowDown'?1:-1); });
const poser=c=>{ $('cTitre').value=c.titre; $('cAuteur').value=c.auteur||''; $('cTexte').value=c.texte; };
const choisir=x=>{ poser(x); if(!s.louange.on) s.louange={on:false,...champs(),page:-1}; env(); };

/* Recherche : les chants enregistres d'abord, puis les cantiques fournis (cantiques.js). Sans accents ni ponctuation */
const plat=t=>(t||'').replace(/œ/gi,'oe').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const fournis=(window.CANTIQUES||[]).map(([titre,auteur,texte])=>({titre,auteur,texte}));
/* Catalogue YouTube (chants-youtube.js) : titre et artiste seulement, les paroles restent a coller */
const cleC=(t,a)=>plat(t)+'|'+plat(a);
const youtube=(window.CHANTS_YOUTUBE||[]).map(([video,titre,auteur])=>({video,titre,auteur,texte:'',t:plat(titre),tout:plat(titre+' '+auteur)}));
const videos=new Map(youtube.map(x=>[cleC(x.titre,x.auteur),x.video]));
const champC=$('cCherche'), listeC=$('cSugg');
let prop=[], vise=-1;
const fermerChants=()=>{ prop=[]; vise=-1; listeC.hidden=true; champC.setAttribute('aria-expanded','false'); champC.removeAttribute('aria-activedescendant'); };
const viser=n=>{ vise=n; [...listeC.children].forEach((e,i)=>{ e.setAttribute('aria-selected',i===n); if(i===n) e.scrollIntoView({block:'nearest'}); }); n>=0?champC.setAttribute('aria-activedescendant','chant'+n):champC.removeAttribute('aria-activedescendant'); };
const prendreChant=x=>{ champC.value=''; fermerChants(); choisir(x); if(x.video) $('cTexte').focus(); };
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

window.remplirChants=()=>{ poser(s.louange); vu=''; };
window.majChants=()=>{
 const video=videos.get(cleC($('cTitre').value,$('cAuteur').value)); $('cVideo').hidden=!video; if(video) $('cVideo').href='https://www.youtube.com/watch?v='+video;
  const c=champs(), d=S.diapos(c.texte), ici=meme(c), p=ici?s.louange.page:-1, on=s.louange.on;
  $('cGo').textContent=on?'Retirer les paroles':'Afficher les paroles'; $('cGo').classList.toggle('on',on); $('cGo').disabled=!on&&!d.length;
  $('cPrec').disabled=p<1; $('cSuiv').disabled=p+1>=d.length; $('cVide').hidden=!!d.length; $('cAucun').hidden=!!s.chants.length;
  const cle=JSON.stringify([d,p,on,s.chants,c.titre]); if(cle===vu) return; vu=cle;   /* recrees seulement si quelque chose change, pour ne pas perdre un clic */
  $('cDiapos').replaceChildren(...d.map((x,i)=>{ const b=cree('button',i===p?(on?'vif':'repere'):''); b.append(cree('b','',`${i+1}${x.nom?' · '+x.nom:''}`),x.lignes.join('\n')); b.onclick=()=>montrerDiapo(i); return b; }));
  const v=$('cDiapos').children[p]; if(v) v.scrollIntoView({block:'nearest'});
  $('cListe').replaceChildren(...s.chants.map((x,i)=>rangee(x.titre,x.auteur,()=>choisir(x),()=>{ s.chants.splice(i,1); env(); },x.titre===c.titre)));
};
remplirChants(); majChants();
})();
