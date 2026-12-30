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
window.remplirChants=()=>{ poser(s.louange); vu=''; };
window.majChants=()=>{
  const c=champs(), d=S.diapos(c.texte), ici=meme(c), p=ici?s.louange.page:-1, on=s.louange.on;
  $('cGo').textContent=on?'Retirer les paroles':'Afficher les paroles'; $('cGo').classList.toggle('on',on); $('cGo').disabled=!on&&!d.length;
  $('cPrec').disabled=p<1; $('cSuiv').disabled=p+1>=d.length; $('cVide').hidden=!!d.length; $('cAucun').hidden=!!s.chants.length;
  const cle=JSON.stringify([d,p,on,s.chants,c.titre]); if(cle===vu) return; vu=cle;   /* recrees seulement si quelque chose change, pour ne pas perdre un clic */
  $('cDiapos').replaceChildren(...d.map((x,i)=>{ const b=cree('button',i===p?(on?'vif':'repere'):''); b.append(cree('b','',`${i+1}${x.nom?' · '+x.nom:''}`),x.lignes.join('\n')); b.onclick=()=>montrerDiapo(i); return b; }));
  const v=$('cDiapos').children[p]; if(v) v.scrollIntoView({block:'nearest'});
  $('cListe').replaceChildren(...s.chants.map((x,i)=>rangee(x.titre,x.auteur,()=>{ poser(x); if(!s.louange.on) s.louange={on:false,...champs(),page:-1}; env(); },()=>{ s.chants.splice(i,1); env(); },x.titre===c.titre)));
};
remplirChants(); majChants();
})();
