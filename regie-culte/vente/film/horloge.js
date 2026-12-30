/* Horloge pilotee : le temps n'avance que quand le film le demande. Chaque image est donc nette, sans saccade.
   Injectee dans toutes les pages (film, regie, scenes) avant leurs propres scripts. */
(()=>{ const T0=new Date(2027,0,10,9,24,0).getTime(), D=Date, nat={st:window.setTimeout.bind(window)}; let t=0, n=0; const file=new Map(); let raf=[];
  class F extends D{ constructor(...a){ a.length?super(...a):super(T0+t); } static now(){ return T0+t; } }
  window.Date=F; performance.now=()=>t;
  const poser=(f,d,rep,a)=>{ file.set(++n,{f,a,q:t+Math.max(+d||0,rep?1:0),rep:rep?Math.max(1,+d||0):0}); return n; };
  window.setTimeout=(f,d,...a)=>poser(f,d,false,a); window.setInterval=(f,d,...a)=>poser(f,d,true,a); window.clearTimeout=window.clearInterval=i=>{ file.delete(i); };
  window.requestAnimationFrame=f=>{ raf.push([++n,f]); return n; }; window.cancelAnimationFrame=i=>{ raf=raf.filter(x=>x[0]!==i); };
  const P=Animation.prototype, pause=P.pause, jouer=P.play, vus=new WeakMap(), etat=a=>{ let e=vus.get(a); if(!e) vus.set(a,e={arret:false,c:0,fini:false}); return e; };
  P.pause=function(){ etat(this).arret=true; return pause.call(this); }; P.play=function(){ const e=etat(this); e.arret=false; e.fini=false; };
  window.__natif=nat.st;
  window.__avance=dt=>{ const but=t+dt;
    for(let g=0;g<4000;g++){ let k=null; for(const [i,x] of file) if(x.q<=but&&(k===null||x.q<file.get(k).q)) k=i; if(k===null) break; const x=file.get(k); t=Math.max(t,x.q); if(x.rep) x.q=t+x.rep; else file.delete(k); try{ typeof x.f==='function'&&x.f(...x.a); }catch(e){ console.error(e); } }
    t=but; const l=raf; raf=[]; for(const [,f] of l) try{ f(t); }catch(e){ console.error(e); }
    for(const a of document.getAnimations({subtree:true})){ const e=etat(a); if(e.fini||e.arret) continue; const neuf=!e.vu; e.vu=true; if(neuf) pause.call(a); e.c+=neuf?0:dt; const fin=a.effect?a.effect.getComputedTiming().endTime:0;
      try{ if(isFinite(fin)&&e.c>=fin){ e.fini=true; a.finish(); } else a.currentTime=e.c; }catch(x){ e.fini=true; } }
    for(const f of document.querySelectorAll('iframe')) try{ f.contentWindow.__avance&&f.contentWindow.__avance(dt); }catch(e){} };
  /* OBS simule : les pages parlent au film comme elles parlent a OBS */
  if(window!==window.top&&!/apercu/.test(location.search)&&/scene-/.test(location.pathname)){ const O=()=>window.top.OBS; window.obsstudio={getControlLevel:f=>f(4),getCurrentScene:f=>f({name:O().courante}),getScenes:f=>f(O().scenes),getTransitions:f=>f(['Coupure','Fondu']),getCurrentTransition:f=>f('Fondu'),getStatus:f=>f({streaming:false}),setCurrentScene:n=>O().passer(n),setCurrentTransition(){}}; }
})();
