/* Diffusion en direct : destinations, demarrage, arret et bascule.
   Passe par le serveur WebSocket integre a OBS (Outils > Parametres du serveur WebSocket).
   Les cles de diffusion et le mot de passe restent dans le stockage local de ce navigateur :
   ils ne sont ni dans l'etat partage avec les scenes, ni dans les fichiers du projet. */
(function(){
const $=id=>document.getElementById(id), cree=(n,c,t)=>{ const e=document.createElement(n); if(c) e.className=c; if(t!==undefined) e.textContent=t; return e; };
const CLE='regie-culte-direct', attendre=ms=>new Promise(r=>setTimeout(r,ms));
const MODELES=[
  {id:'youtube',nom:'YouTube',serveur:'rtmps://a.rtmps.youtube.com:443/live2',page:'https://studio.youtube.com',aide:'YouTube Studio > Créer > Passer en direct : copiez la clé de flux. Elle reste la même d’un direct à l’autre.'},
  {id:'facebook',nom:'Facebook',serveur:'rtmps://rtmp-api.facebook.com:443/rtmp/',page:'https://www.facebook.com/live/producer',aide:'Live Producer > Logiciel de streaming : copiez la clé. Activez la clé persistante pour ne pas la changer à chaque direct. Selon le réglage du direct, il faut encore cliquer sur « Passer en direct » dans Facebook.'},
  {id:'tiktok',nom:'TikTok',serveur:'',page:'https://livecenter.tiktok.com/producer',aide:'TikTok donne une adresse de serveur et une clé, à recopier avant chaque direct. Votre compte doit avoir accès au direct par logiciel.'},
  {id:'instagram',nom:'Instagram',serveur:'',page:'https://www.instagram.com/',aide:'Sur ordinateur, Créer > Vidéo en direct donne l’adresse et la clé, à recopier avant chaque direct. Le format attendu est vertical.'}
];
const lire=()=>{ let d={}; try{ d=JSON.parse(localStorage.getItem(CLE))||{}; }catch(e){}
  return {port:d.port||4455,mdp:d.mdp||'',lie:!!d.lie,choix:d.choix||'youtube',origine:d.origine||null,autres:d.autres||[],multi:!!d.multi,dest:Object.fromEntries(MODELES.map(m=>[m.id,{serveur:m.serveur,cle:'',...(d.dest||{})[m.id]}]))}; };
let d=lire(); const garder=()=>{ try{ localStorage.setItem(CLE,JSON.stringify(d)); }catch(e){} };
const liste=()=>[...MODELES.map(m=>({...m,...d.dest[m.id]})),...d.autres.map(a=>({...a,libre:true,aide:'Recopiez l’adresse du serveur et la clé données par la plateforme.'})),{id:'obs',nom:'Réglage d’OBS',obs:true}];
const trouver=id=>liste().find(x=>x.id===id);
const defaut=x=>x.obs?'':!/^(rtmps?|srt):\/\/\S+$/i.test(x.serveur)?'adresse du serveur à remplir':!x.cle&&!/^srt:/i.test(x.serveur)?'clé à remplir':/\s/.test(x.cle)?'la clé contient un espace':'';

/* ---------- Liaison WebSocket (protocole obs-websocket 5) ---------- */
let ws=null, pret=false, num=0, demandes={}, relance, refus=false, soucis='';
let module={la:null,actives:0};   /* module Multiple RTMP : la = commandes presentes dans OBS, actives = sorties en cours */
let flux={actif:false,etat:'',debut:0,reconnexion:false,perdues:0,total:0}, actuelle=null, occupe='';
async function empreinte(t){ const h=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t)); return btoa(String.fromCharCode(...new Uint8Array(h))); }
function demander(type,donnees){ return new Promise((ok,non)=>{ if(!pret) return non(new Error('OBS n’est pas relié.')); const id=String(++num), t=setTimeout(()=>{ delete demandes[id]; non(new Error('OBS ne répond pas.')); },8000);
  demandes[id]=r=>{ clearTimeout(t); r.requestStatus.result?ok(r.responseData||{}):non(new Error(r.requestStatus.comment||`OBS a refusé (code ${r.requestStatus.code}).`)); };
  ws.send(JSON.stringify({op:6,d:{requestType:type,requestId:id,requestData:donnees}})); }); }
function connecter(){
  clearTimeout(relance); if(ws){ ws.onclose=null; ws.close(); } pret=false; refus=false; soucis='Connexion à OBS…'; peindre();
  let w; try{ w=ws=new WebSocket(`ws://127.0.0.1:${d.port}`); }catch(e){ soucis='Le port n’est pas valable.'; return peindre(); }
  w.onmessage=async e=>{ const m=JSON.parse(e.data);
    if(m.op===0){ const a=m.d.authentication, r={rpcVersion:1,eventSubscriptions:64};
      if(a) r.authentication=await empreinte(await empreinte(d.mdp+a.salt)+a.challenge); w.send(JSON.stringify({op:1,d:r})); }
    if(m.op===2){ pret=true; soucis=''; d.lie=true; garder(); peindre(); try{ await actualiser(); await reconnaitre(); await chercherModule(); }catch(x){} peindre(); }
    if(m.op===7&&demandes[m.d.requestId]){ const f=demandes[m.d.requestId]; delete demandes[m.d.requestId]; f(m.d); }
    if(m.op===5&&m.d.eventType==='StreamStateChanged'){ flux.etat=m.d.eventData.outputState.replace('OBS_WEBSOCKET_OUTPUT_',''); flux.reconnexion=flux.etat==='RECONNECTING';
      if(flux.etat==='STARTED'){ flux.actif=true; flux.debut=Date.now(); if(!occupe) reconnaitre().then(peindre,()=>{}); } if(flux.etat==='STOPPED') flux.actif=false; peindre(); } };
  w.onclose=e=>{ if(w!==ws) return; const avant=pret; pret=false; Object.values(demandes).forEach(f=>f({requestStatus:{result:false,comment:'La liaison avec OBS est coupée.'}})); demandes={};
    refus=e.code===4009; soucis=refus?'OBS refuse le mot de passe.':avant?'Liaison perdue avec OBS. Le direct, s’il était lancé, continue dans OBS.':'OBS ne répond pas. Ouvrez OBS et activez son serveur WebSocket.'; peindre();
    if(!refus&&d.lie) relance=setTimeout(connecter,avant?1500:8000); };
}
async function actualiser(){ const r=await demander('GetStreamStatus'); flux.actif=r.outputActive; flux.reconnexion=!!r.outputReconnecting; flux.perdues=r.outputSkippedFrames||0; flux.total=r.outputTotalFrames||0; if(r.outputActive) flux.debut=Date.now()-(r.outputDuration||0); await sorties(); }
async function sorties(){ const r=await demander('GetOutputList'); module.actives=(r.outputs||[]).filter(o=>o.outputName.startsWith('multi-output')&&o.outputActive).length; }
async function chercherModule(){ const r=await demander('GetHotkeyList'); module.la=(r.hotkeys||[]).includes('obs-multi-rtmp.start_all'); }
const tousLesAutres=a=>demander('TriggerHotkeyByName',{hotkeyName:'obs-multi-rtmp.'+a});
const meme=(x,r)=>!x.obs&&x.serveur===r.streamServiceSettings.server&&x.cle===r.streamServiceSettings.key;
/* Quelle destination est reglee dans OBS en ce moment ? */
async function reconnaitre(){ const r=await demander('GetStreamServiceSettings'), x=r.streamServiceType==='rtmp_custom'&&liste().find(y=>meme(y,r)); actuelle=x?x.id:'obs'; return r; }

/* ---------- Actions ---------- */
async function jusqua(test,ms){ const fin=Date.now()+ms; while(Date.now()<fin){ if(!pret) throw new Error('La liaison avec OBS est coupée.'); if(test()) return true; await attendre(200); } return false; }
async function regler(x){
  const r=await reconnaitre();
  if(actuelle==='obs'){ if(x.obs) return; d.origine={type:r.streamServiceType,reglages:r.streamServiceSettings}; garder(); }   /* on garde le reglage d'origine avant de le remplacer */
  if(x.obs){ if(!d.origine) throw new Error('Le réglage d’origine d’OBS n’a pas été conservé.'); await demander('SetStreamServiceSettings',{streamServiceType:d.origine.type,streamServiceSettings:d.origine.reglages}); }
  else await demander('SetStreamServiceSettings',{streamServiceType:'rtmp_custom',streamServiceSettings:{server:x.serveur,key:x.cle,use_auth:false}});
  actuelle=x.id;
}
async function arreter(){ if(module.actives&&module.la) await tousLesAutres('stop_all'); await demander('StopStream'); if(!await jusqua(()=>!flux.actif,25000)) throw new Error('OBS n’a pas confirmé l’arrêt. Vérifiez dans OBS.'); }
async function demarrer(x){ await regler(x); flux.etat=''; await demander('StartStream');
  await jusqua(()=>flux.etat==='STARTED'||flux.etat==='STOPPED',30000);
  if(flux.etat==='STARTED') return d.multi?autres(x):undefined; if(flux.etat==='STOPPED') throw new Error(`${x.nom} a refusé la connexion. Vérifiez l’adresse et la clé.`);
  throw new Error(`${x.nom} n’a pas répondu. Vérifiez l’état dans OBS avant de réessayer.`); }
/* Le direct principal tourne : on lance les autres reseaux, puis on compte ceux qui diffusent vraiment */
async function autres(x){
  if(module.la) await tousLesAutres('start_all');
  let avant=-1; for(let i=0;i<10;i++){ await attendre(1000); await sorties(); if(module.actives&&module.actives===avant) break; avant=module.actives; }
  if(!module.actives) throw new Error(`${x.nom} est en direct, mais aucun autre réseau n’a démarré. ${module.la?'Ajoutez-les dans le dock Multiple RTMP d’OBS et vérifiez leurs clés.':'Dans le dock Multiple RTMP d’OBS, cochez pour chaque réseau le démarrage avec OBS.'}`);
}
async function agir(texte,f){ if(occupe) return; occupe=texte; note(''); peindre(); try{ await actualiser(); await f(); }catch(e){ note(e.message,true); } occupe=''; peindre(); }
const lancer=()=>{ const x=trouver(d.choix); agir(`Lancement sur ${x.nom}…`,async()=>{ if(flux.actif) throw new Error('Un direct est déjà en cours dans OBS.'); await demarrer(x); }); };
const stopper=()=>agir('Arrêt du direct…',async()=>{ if(flux.actif) await arreter(); });
const basculer=()=>{ const x=trouver(d.choix), de=trouver(actuelle); agir(`Bascule vers ${x.nom}…`,async()=>{ if(flux.actif) await arreter();
  try{ await demarrer(x); }catch(e){ throw new Error(`Le direct ${de?'sur '+de.nom+' ':''}est arrêté. ${e.message}`); } }); };

/* ---------- Affichage ---------- */
const note=(t,err)=>{ $('dirMsg').textContent=t; $('dirMsg').className='note'+(err?' err':''); };
const duree=()=>{ const t=Math.max(0,Math.floor((Date.now()-flux.debut)/1000)); return [t/3600,t/60%60,t%60].map(n=>String(Math.floor(n)).padStart(2,'0')).join(':'); };
/* Un direct se lance et se coupe en deux clics, pour eviter un geste involontaire */
let arme=null, minuterie, choixVu='';
function deuxClics(b,question,f){ b.onclick=()=>{ if(arme===b.id){ arme=null; clearTimeout(minuterie); f(); return; } arme=b.id; b.textContent=question(); b.classList.add('sur'); clearTimeout(minuterie); minuterie=setTimeout(()=>{ arme=null; peindre(); },4000); }; }
function desarmer(){ arme=null; clearTimeout(minuterie); }
function peindre(){
  const x=trouver(d.choix)||trouver('youtube'), ici=flux.actif&&actuelle===x.id, nomA=(trouver(actuelle)||{nom:'OBS'}).nom, go=$('dirGo'), stop=$('dirStop'), manque=defaut(x);
  $('dirEtat').className='etat'+(pret&&flux.actif?' vif':''); $('dirEtat').textContent=occupe||(!pret?'OBS non relié':flux.actif?(flux.reconnexion?`Reconnexion à ${nomA}…`:`EN DIRECT sur ${nomA} · ${duree()}`):'Hors direct');
  const part=flux.total?flux.perdues/flux.total*100:0; $('dirPertes').textContent=pret&&flux.actif&&part>=1?`${part.toFixed(1).replace('.',',')} % des images sont perdues : la connexion Internet est trop lente pour le débit réglé.`:'';
  $('enDirect').hidden=!(pret&&flux.actif); $('enDirect').textContent=`EN DIRECT · ${nomA} · ${duree()}`;
  const cle=JSON.stringify([liste().map(y=>[y.id,y.nom,defaut(y)]),x.id,pret&&flux.actif&&actuelle,!!occupe]);   /* recrees seulement si quelque chose change, pour ne pas perdre un clic */
  if(cle!==choixVu){ choixVu=cle; $('dirChoix').replaceChildren(...liste().map(y=>{ const b=cree('button'), v=defaut(y), la=pret&&flux.actif&&actuelle===y.id; b.setAttribute('role','radio'); b.setAttribute('aria-checked',y.id===x.id); b.append(cree('b','',y.nom),cree('small',la?'vif':v?'':'ok',la?'en direct':v||'prêt')); b.disabled=!!occupe;
    b.onclick=()=>{ d.choix=y.id; garder(); desarmer(); note(''); peindre(); if(defaut(y)) ouvrir(y.id); }; return b; })); }
  $('dirMulti').checked=d.multi; $('dirMulti').disabled=!!occupe||flux.actif;
  $('dirMultiMsg').textContent=pret&&flux.actif?(module.actives?`${module.actives} autre${module.actives>1?'s':''} réseau${module.actives>1?'x':''} en direct par le module.`:''):!d.multi?'':pret&&module.la===false?'OBS ne propose pas la commande du module : vérifiez qu’il est installé et à jour. Sinon, cochez le démarrage avec OBS pour chacun de ses réseaux.':`Ajoutez une fois vos autres réseaux dans le dock Multiple RTMP d’OBS (menu Docks), sans y remettre ${x.nom}.`;
  if(arme!=='dirGo'){ go.classList.remove('sur'); go.textContent=flux.actif?`Basculer vers ${x.nom}`:`Lancer le direct sur ${x.nom}${d.multi?' et les autres':''}`; }
  if(arme!=='dirStop'){ stop.classList.remove('sur'); stop.textContent=module.actives?'Arrêter tous les directs':'Arrêter le direct'; }
  go.hidden=pret&&ici; go.disabled=!pret||!!occupe||!!manque; stop.hidden=!(pret&&flux.actif); stop.disabled=!!occupe;
  $('dirManque').textContent=!pret?'Reliez d’abord OBS, dans « Liaison avec OBS » plus bas.':manque&&!ici?`${x.nom} : ${manque}, ci-dessous.`:''; $('obsMsg').textContent=pret?'OBS est relié.':soucis; $('obsMsg').className='note'+(pret||soucis==='Connexion à OBS…'||!soucis?'':' err');
  $('obsAide').hidden=pret;
}
function ouvrir(id){ const e=document.querySelector(`#dirReseaux details[data-id="${id}"]`); if(e) e.open=true; }
function reseaux(){
  const ouverts=[...document.querySelectorAll('#dirReseaux details[open]')].map(e=>e.dataset.id);
  $('dirReseaux').replaceChildren(...liste().filter(x=>!x.obs).map(x=>{
    const t=cree('details','reseau'), g=cree('div','grille'), cible=x.libre?d.autres.find(a=>a.id===x.id):d.dest[x.id], titre=cree('summary','',x.nom); t.dataset.id=x.id; t.open=ouverts.includes(x.id);
    const champ=(nom,cle,type)=>{ const l=cree('label','',nom), e=cree('input'); e.type=type||'text'; e.value=cible[cle]||''; e.autocomplete='off'; e.spellcheck=false; e.dataset.c=cle; e.oninput=()=>{ cible[cle]=cle==='nom'?e.value:e.value.trim(); if(cle==='nom') titre.textContent=e.value||'Sans nom'; garder(); desarmer(); peindre(); }; l.append(e); return [l,e]; };
    if(x.libre) g.append(champ('Nom','nom')[0]); g.append(champ('Adresse du serveur','serveur')[0]);
    const [lc,ec]=champ('Clé de diffusion (secrète)','cle','password'), voir=cree('button','','Voir'), rang=cree('div','champ'); ec.autocomplete='new-password'; voir.onclick=e=>{ e.preventDefault(); const m=ec.type==='password'; ec.type=m?'text':'password'; voir.textContent=m?'Cacher':'Voir'; }; rang.append(ec,voir); lc.append(rang); g.append(lc,cree('p','note',x.aide));
    if(x.page){ const a=cree('a','lien',`Ouvrir la page de ${x.nom}`); a.href=x.page; a.target='_blank'; a.rel='noreferrer'; g.append(a); }
    if(x.libre){ const s=cree('button','','Supprimer'); s.onclick=()=>{ if(!s.dataset.sur){ s.dataset.sur=1; s.textContent='Supprimer ? Cliquer encore'; return; } d.autres=d.autres.filter(a=>a.id!==x.id); if(d.choix===x.id) d.choix='youtube'; garder(); reseaux(); peindre(); }; g.append(s); }
    t.append(titre,g); return t; }));
}
deuxClics($('dirGo'),()=>flux.actif?`Couper ${(trouver(actuelle)||{nom:'le direct'}).nom} et lancer ${trouver(d.choix).nom} ? Cliquer encore`:`Lancer pour de vrai sur ${trouver(d.choix).nom}${d.multi?' et les autres réseaux':''} ? Cliquer encore`,()=>flux.actif?basculer():lancer());
deuxClics($('dirStop'),()=>module.actives?'Couper tous les directs ? Cliquer encore':'Couper le direct ? Cliquer encore',stopper);
$('dirMulti').onchange=()=>{ d.multi=$('dirMulti').checked; garder(); desarmer(); peindre(); };
$('dirAjout').onclick=()=>{ const id='autre-'+Date.now(); d.autres.push({id,nom:'Autre plateforme',serveur:'',cle:''}); garder(); reseaux(); ouvrir(id); peindre(); document.querySelector(`#dirReseaux details[data-id="${id}"] input`).select(); };
$('obsPort').value=d.port; $('obsMdp').value=d.mdp;
$('obsLier').onclick=()=>{ d.port=+$('obsPort').value||4455; d.mdp=$('obsMdp').value; d.lie=true; garder(); connecter(); };
$('obsMdp').onkeydown=e=>{ if(e.key==='Enter') $('obsLier').click(); };
window.addEventListener('storage',e=>{ if(e.key===CLE){ d=lire(); reseaux(); peindre(); } });
setInterval(()=>{ if(pret&&flux.actif&&!occupe) peindre(); },1000);
setInterval(()=>{ if(pret&&!occupe) actualiser().then(peindre,()=>{}); },5000);
reseaux(); peindre(); if(d.lie) connecter();
})();
