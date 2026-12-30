/* Guirlande lumineuse de fin d'annee, posee en haut de chaque scene quand l'habillage de fete est actif */
(function(){
const S=window.REGIE, N=8, L=240, svg=[];
for(let i=0;i<N;i++){ const x=i*L; svg.push(`<path class="fil" d="M${x} -6Q${x+L/2} 58 ${x+L} -6"/>`);
  [.14,.38,.62,.86].forEach((t,k)=>{ const bx=x+L*t, by=-6+128*t*(1-t), n=(i*4+k)%3; svg.push(`<g transform="translate(${bx} ${by})"><rect x="-4" y="-2" width="8" height="8"/><g class="amp a${n}" style="animation-delay:${-((i*4+k)*.37%2.4).toFixed(2)}s"><circle class="lueur" cy="15" r="22"/><ellipse class="verre" cy="15" rx="7.5" ry="10"/></g></g>`); }); }
const st=document.createElement('style'); st.textContent=`#guirlande{position:absolute;left:0;top:0;z-index:9;pointer-events:none;transform:translateY(-90px);transition:transform 1.4s cubic-bezier(.3,1.4,.5,1)}
#guirlande.on{transform:none}#guirlande .fil{fill:none;stroke:#6e5524;stroke-width:4}#guirlande rect{fill:#6e5524}
#guirlande .amp{animation:briller 2.4s ease-in-out infinite}#guirlande .lueur{fill:url(#halo-ampoule)}#guirlande .verre{fill:var(--clair)}#guirlande .a1 .verre{fill:#fff6dc}#guirlande .a2 .verre{fill:#ffb84d}
#guirlande:not(.on) .amp{animation:none}@keyframes briller{50%{opacity:.35}}
html.repos *{animation-play-state:paused!important}`;   /* scene hors antenne : animations CSS en pause */
const g=document.createElement('div'); g.id='guirlande'; g.innerHTML=`<svg width="1920" height="90" viewBox="0 0 1920 90" style="display:block;overflow:visible"><defs><radialGradient id="halo-ampoule"><stop offset="0" stop-color="#ffd98a" stop-opacity=".75"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></radialGradient></defs>${svg.join('')}</svg>`;
document.head.append(st); document.body.append(g);
let etat=S.lire(); const LI=S.liaison, FAIT='regie-culte-bascule';
const repos=v=>document.documentElement.classList.toggle('repos',!v);
LI.suivre(repos); repos(LI.actif);
const voir=s=>{ etat=s; g.classList.toggle('on',!!s.fete.on); };
/* Passage automatique sur Nouvel An avant minuit : c'est la page a l'antenne qui s'en charge, une seule fois.
   Si l'operateur revient ensuite sur une autre scene, on respecte son choix. */
setInterval(()=>{
  if(!LI.actif) return;
  const {an,minuit}=S.nouvelAn(), r=(minuit-Date.now())/1000, m=S.musique(etat);
  if(!etat.fete.on||!m.auto||etat.fete.annonce===an||r<=0||r>m.avant||LI.apercu||!LI.actif) return;
  try{ if(+localStorage.getItem(FAIT)===minuit) return; if(LI.nom==='annee'||LI.aller('annee')) localStorage.setItem(FAIT,minuit); }catch(e){}
},250);
setTimeout(()=>voir(S.lire()),100);
if(S.canal) S.canal.addEventListener('message',e=>{ if(e.data.t==='etat') voir(e.data.s); });
window.addEventListener('storage',e=>{ if(e.key===S.CLE) voir(S.lire()); });
})();
