/* Liaison entre une scene et OBS. Chaque page chargee dans une source Navigateur
   sert de relais : la regie lui demande de changer de scene, elle le fait via window.obsstudio. */
(function(){
const S=window.REGIE, O=window.obsstudio, apercu=new URLSearchParams(location.search).has('apercu');
const nom=document.documentElement.dataset.scene, ANTENNE='regie-culte-antenne', suivis=[];
const L=S.liaison={id:Math.random().toString(36).slice(2), apercu, nom, niveau:0, actif:apercu||!O,
  suivre(f){ suivis.push(f); },
  /* Change de scene dans OBS. Renvoie false si la page n'en a pas le droit. */
  aller(role){ const n=S.lire().scenes[role]; if(apercu||!O||L.niveau<4||!n) return false; O.setCurrentScene(n); return true; },
  /* Une autre scene habillee est-elle a l'antenne (ou l'etait il y a un instant) ? */
  voisine(){ const a=antenne(); return Object.keys(a).some(k=>k!==nom&&(k==='camera'||k==='verset'||k==='louange')&&(a[k]===true||Date.now()-a[k]<1500)); }
};
function antenne(){ try{ return JSON.parse(localStorage.getItem(ANTENNE))||{}; }catch(e){ return {}; } }
function noter(v){ if(apercu||!O) return; const a=antenne(); a[nom]=v; try{ localStorage.setItem(ANTENNE,JSON.stringify(a)); }catch(e){} }
const dire=m=>S.canal&&S.canal.postMessage(m);
const demander=f=>new Promise(ok=>{ const t=setTimeout(()=>ok(null),1500); try{ O[f](r=>{ clearTimeout(t); ok(r); }); }catch(e){ clearTimeout(t); ok(null); } });
const pong=()=>dire({t:'pong',id:L.id,scene:nom,apercu,obs:!!O,niveau:L.niveau});
async function infos(){
  if(!O||L.niveau<2) return;
  const [scenes,c,transitions,transition,statut]=await Promise.all(['getScenes','getCurrentScene','getTransitions','getCurrentTransition','getStatus'].map(demander));
  dire({t:'infos',scenes,courante:c&&c.name,transitions,transition,statut});
}
function activer(v){ const avant=L.actif; L.actif=v; const voisine=v&&L.voisine(); noter(v?true:Date.now()); if(avant!==v||v) suivis.forEach(f=>f(v,voisine)); }
L.pret=(async()=>{
  if(apercu||!O) return;
  noter(0);
  L.niveau=await demander('getControlLevel')||0;
  if(L.niveau>=2){ const c=await demander('getCurrentScene'); if(c&&c.name===S.lire().scenes[nom]){ L.actif=true; noter(true); } }
  pong(); infos();
})();
if(O&&!apercu){
  window.addEventListener('obsSourceActiveChanged',e=>activer(!!e.detail.active));
  window.addEventListener('obsSceneChanged',e=>dire({t:'scene',nom:e.detail.name}));
  ['obsSceneListChanged','obsTransitionChanged','obsTransitionListChanged','obsStreamingStarted','obsStreamingStopped','obsRecordingStarted','obsRecordingStopped'].forEach(n=>window.addEventListener(n,infos));
}
S.canal&&S.canal.addEventListener('message',e=>{ const m=e.data;
  if(m.t==='ping') pong();
  if(m.cible!==L.id||!O) return;
  if(m.t==='infos?') infos();
  if(m.t==='scene!'&&L.niveau>=4) O.setCurrentScene(m.nom);
  if(m.t==='transition!'&&L.niveau>=4){ O.setCurrentTransition(m.nom); setTimeout(infos,300); }
});
pong();
})();
