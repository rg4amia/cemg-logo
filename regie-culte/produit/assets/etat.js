/* Etat partage entre la regie et les scenes (meme navigateur : OBS ou Chrome) */
(function(){
const CLE='regie-culte-v1';
const THEMES={
  bronze:{nom:'Bronze',c:['#24130a','#8a5a2b','#e6b06a']},
  turquoise:{nom:'Turquoise',c:['#0b2f31','#2b8a86','#86e3d8']},
  petrole:{nom:'Pétrole et or',c:['#0f3136','#1d545b','#eba72f']},
  bleu:{nom:'Bleu',c:['#0d2147','#2a65ab','#a4cdf7']},
  violet:{nom:'Violet',c:['#2a0a20','#6f2150','#eaa8cc']},
  vert:{nom:'Vert',c:['#0b2a1f','#1f6b4a','#9adbb8']},
  fete:{nom:'Fin d’année',c:['#0a1233','#8f6512','#f6d06f']},
  perso:{nom:'Personnalisé',c:null}
};
const DEFAUT={
  theme:'bleu', perso:['#0d2147','#2a65ab','#a4cdf7'],
  /* Identite de l'eglise. logo : image reduite, en texte (data:). blanc : logo rendu tout en blanc */
  eglise:{nom:'Votre église',sous:'',logo:'',blanc:false,contact:'',adresse:''},
  polices:{titre:'',texte:'',verset:''},   /* vide : police de la charte */
  logo:true,
  direct:{on:true,texte:'DIRECT'},
  programme:{on:true,type:'Culte',titre:'Bienvenue au culte',date:'',avec:''},
  ticker:{on:true,vitesse:110,heure:true,x0:0,t0:0,items:['Votre église vous souhaite la bienvenue']},
  /* Programmation de chaque element. mode : toujours, boucle (duree / pause) ou une (une seule fois). Temps en secondes */
  cadence:Object.fromEntries(['logo','direct','programme','ticker'].map(k=>[k,{style:'volet',delai:0,mode:'toujours',duree:30,pause:60}])),
  orateurs:[],
  orateur:{on:false,nom:'',titre:'',duree:0,jeton:0},
  verset:{on:false,ref:'Matthieu 9:37',texte:'Alors il dit à ses disciples : La moisson est grande, mais il y a peu d’ouvriers.',version:'Louis Segond 1910',position:'bas',page:0,autres:[]},   /* autres : le meme passage dans une ou deux autres traductions */
  /* Style des versets, par position (style-verset.js). perso : styles crees dans la regie */
  styleVerset:{bas:{style:'charte'},droite:{style:'charte'},perso:[]},
  versets:[],
  chants:[],
  louange:{on:false,titre:'',auteur:'',texte:'',page:-1},   /* page -1 : chant pret, rien d'affiche encore */
  habillage:{on:true,rythme:1,jeton:0,discret:true},   /* discret : programme et bandeau s'effacent pendant un verset ou des paroles */
  scenes:{intro:'Culte Intro',camera:'Culte Caméra',louange:'Culte Louange',verset:'Culte Verset',info:'Culte Infos',annee:'Culte Nouvel An',pause:'Culte Pause',fin:'Culte Fin'},
  intro:{compte:true,mode:'duree',minutes:5,heure:'09:30',accroche:'Le programme commence dans',auto:true,jeton:0},
  pause:{titre:'Nous revenons dans un instant',texte:'Restez avec nous.'},
  qr:{on:true,numero:'',titre1:'Besoin de prière ? Écrivez-nous',message1:'Bonjour, j’ai besoin de prière.',titre2:'Je veux Jésus-Christ !!!',message2:'Bonjour, je veux Jésus-Christ !'},
  /* Fin d'annee. avant : textes et couleurs d'origine, rendus quand on quitte l'habillage. annonce : annee dont les voeux sont lances a la main */
  fete:{on:false,avant:null,mode:'plein',annonce:0,lance:0,essai:0,   /* essai : heure du faux minuit pendant une repetition */
    titre:'Ensemble, entrons dans la nouvelle année',voeux:'Bonne et heureuse année',verset:'Que l’Éternel te bénisse, et qu’il te garde !',ref:'Nombres 6:24',
    paroles:['Jusqu’ici l’Éternel nous a secourus. | 1 Samuel 7:12','Tu couronnes l’année de tes biens. | Psaume 65:12','Voici, je vais faire une chose nouvelle, sur le point d’arriver. | Ésaïe 43:19']},
  /* Decompte. avant : secondes avant minuit ou la musique et la bascule partent. fort : instant du morceau cale sur minuit. apres : duree apres minuit */
  musique:{on:true,auto:true,avant:20,fichier:'decompte.mp3',fort:20,apres:25,volume:80},
  /* Scene Infos. Cultes et cellules : « Jour | Titre | Horaire ou lieu | ... », une ligne par rendez-vous. page vide : toutes en boucle */
  info:{v:3,page:'',duree:12,nettoyage:false,famille:'',familles:['Équipe 1','Équipe 2','Équipe 3','Équipe 4'],semaine:'',
    cultes:['Mercredi | Étude biblique | 18 h 30 – 20 h','Vendredi | Soirée de prière | 18 h 30 – 20 h','Dimanche | Culte de célébration | 9 h – 11 h 30'],
    cellules:[],
    departements:['Accueil','Intercession','Louange','Jeunesse','Femmes','Multimédia','École du dimanche']},
  appel:{on:false},   /* second QR code par-dessus la camera ou la louange */
  fin:{prochain:'',titre:'Merci d’avoir été avec nous',texte:'Que Dieu vous bénisse et vous garde.',lignes:[]},
  regie:{version:'lsg',v2:'',v3:'',autoVerset:true,position:'bas'}
};
const copie=o=>JSON.parse(JSON.stringify(o)), objet=o=>o&&typeof o==='object'&&!Array.isArray(o);
function fusion(a,b){ for(const k in b) if(objet(b[k])&&objet(a[k])) fusion(a[k],b[k]); else if(b[k]!==undefined&&b[k]!==null) a[k]=b[k]; return a; }
function lire(){ let s=null; try{ s=JSON.parse(localStorage.getItem(CLE)); }catch(e){} return fusion(copie(DEFAUT),s||{}); }
const canal='BroadcastChannel' in window?new BroadcastChannel(CLE):null;
/* La ponctuation reste collee au mot qui precede */
const mots=t=>(t||'').trim().replace(/\s+/g,' ').replace(/ ([;:!?»])/g,'\u00a0$1').replace(/« /g,'«\u00a0').split(' ').filter(Boolean);
/* Numero de verset dans un passage : chiffres en exposant colles au premier mot (« ⁵Confie-toi »). Ils se corrigent a la main comme le reste du texte */
const EXPOSANTS='⁰¹²³⁴⁵⁶⁷⁸⁹', MARQUE=/^[⁰¹²³⁴-⁹]+/, marque=n=>[...String(n)].map(c=>EXPOSANTS[c]).join('');
const numero=w=>{ const m=MARQUE.exec(w); return m?+[...m[0]].map(c=>EXPOSANTS.indexOf(c)).join(''):0; };
/* Versets montres par la page i. suite : numero du verset deja commence sur la page d'avant */
function versetsPage(l,i){ const nums=t=>t.split(' ').map(numero).filter(Boolean), ici=nums(l[i]||''), avant=l.slice(0,i).flatMap(nums), suite=avant.length&&!numero(l[i]||'')?avant[avant.length-1]:0;
  return {suite,de:suite||ici[0]||0,a:ici[ici.length-1]||suite}; }
/* Coupe un passage long en pages, de preference a un debut de verset ou a une ponctuation */
function pages(texte,position){
  const max=position==='droite'?300:210, m=mots(texte), tout=m.join(' ');
  if(tout.length<=max*1.15) return [tout];
  const out=[]; let p='';
  for(const w of m){
    if(p&&((p+' '+w).length>max||(p.length>max*.5&&MARQUE.test(w)))){ out.push(p); p=''; }
    p=p?p+' '+w:w;
    if(p.length>max*.62&&/[.;:!?»”]$/.test(w)){ out.push(p); p=''; }
  }
  if(p){ if(out.length&&p.length<50) out[out.length-1]+=' '+p; else out.push(p); }
  return out;
}
/* Pages d'un verset avec ses traductions : une ligne par page, un texte par traduction. Les pages changent au meme verset dans toutes les langues */
const PAR_PAGE={bas:[170,130],droite:[170,150]};
const autres=v=>(Array.isArray(v.autres)?v.autres:[]).filter(x=>x&&x.texte).slice(0,2);
function enVersets(t){ const l=[]; mots(t).forEach(m=>{ if(!l.length||MARQUE.test(m)) l.push(m); else l[l.length-1]+=' '+m; }); return l; }
/* Coupe un texte en n parts a peu pres egales, si possible a une ponctuation */
function parts(t,n){ const m=t.split(' '), out=[]; let i=0;
  for(let k=1;k<n;k++){ const but=t.length*k/n, marge=t.length/n*.3; let l=m.slice(0,i).join(' ').length, mieux=i+1, score=1/0;
    for(let j=i+1;j<=m.length-(n-k);j++){ l+=m[j-1].length+(j>1?1:0); const e=Math.abs(l-but)-(/[.;:!?»”]$/.test(m[j-1])?marge:/,$/.test(m[j-1])?marge/2:0); if(e<score){ score=e; mieux=j; } }
    out.push(m.slice(i,mieux).join(' ')); i=mieux; }
  out.push(m.slice(i).join(' ')); return out; }
function pagesVerset(v){ const a=autres(v); if(!a.length) return pages(v.texte,v.position).map(t=>[t]);
  const max=PAR_PAGE[v.position==='droite'?'droite':'bas'][a.length-1], textes=[v.texte,...a.map(x=>x.texte)]; let l=textes.map(enVersets); if(l.some(x=>x.length!==l[0].length)) l=textes.map(t=>[mots(t).join(' ')]);
  const out=[]; let p=null; const long=x=>Math.max(...x.map(t=>t.length));
  l[0].forEach((_,i)=>{ const u=l.map(x=>x[i]||''), n=long(u)>max*1.15?Math.min(Math.ceil(long(u)/max),...u.map(t=>t.split(' ').length)):1;
    if(n>1){ if(p) out.push(p); p=null; const c=u.map(t=>parts(t,n)); for(let k=0;k<n;k++) out.push(c.map(x=>x[k])); return; }
    const q=p&&p.map((t,j)=>t+' '+u[j]); if(q&&long(q)<=max) p=q; else { if(p) out.push(p); p=u; } });
  if(p) out.push(p); return out; }
/* L'element est-il affiche a l'instant t (s), pour un cycle commence a l'instant o ? */
function estAffiche(c,o,t){ const a=t-o-Math.max(0,+c.delai||0), d=Math.max(1,+c.duree||1), p=Math.max(1,+c.pause||1);
  return a<0?false:c.mode==='une'?a<d:c.mode==='boucle'?a%(d+p)<d:true; }
/* ---------- Polices ---------- */
const POLICES=['Bebas Neue','Oswald','Avenir Next Condensed','Impact','Futura','Avenir Next','Helvetica Neue','Gill Sans','Optima','Cinzel','Georgia','Baskerville','Palatino','Didot'];
const toile=document.createElement('canvas').getContext('2d'), nette=n=>String(n||'').replace(/["'\\;{}<>]/g,'').trim();
const mesure=(police,graisse)=>{ toile.font=`${graisse} 100px ${police}`; return toile.measureText('LA MOISSON EST GRANDE la moisson est grande 0123').width; };
const installee=n=>{ n=nette(n); return !!n&&['monospace','serif'].some(r=>mesure(`"${n}",${r}`,400)!==mesure(r,400)); };
/* Largeur du texte de mesure dans les polices de la charte : une police plus large est reduite d'autant */
const CHARTE={titre:1883,texte:2272};
function polices(s){ const r=document.documentElement.style, p=s.polices;
  [['titre','--ft','--kt','Titre',700,1.15],['texte','--fx','--kx','Texte',600,1.05],['verset','--fv','','Verset']].forEach(([k,f,e,base,g,marge])=>{ const n=nette(p[k]);
    if(!n||!installee(n)){ r.removeProperty(f); e&&r.removeProperty(e); return; }
    r.setProperty(f,`"${n}",${base}`); if(e) r.setProperty(e,Math.max(.5,Math.min(1,CHARTE[k]*marge/mesure(`"${n}",sans-serif`,g))).toFixed(3)); }); }
/* Paroles : une ligne vide separe deux diapositives, quatre lignes au plus par diapositive.
   « Refrain », « Couplet 2 » ou [Pont] seuls sur une ligne servent de repere dans la regie, jamais a l'ecran. */
const REPERE=/^(?:\[(.+)\]|((?:pré-?refrain|refrain|couplet|strophe|pont|intro|final|fin|chorus|verse|bridge)\s*\d*)\s*:?)$/i;
function diapos(texte){
  const out=[]; let nom='';
  (texte||'').replace(/\r/g,'').split(/\n\s*\n/).forEach(bloc=>{ const l=[];
    const vider=()=>{ if(!l.length) return; const par=Math.ceil(l.length/Math.ceil(l.length/4)); for(let i=0;i<l.length;i+=par) out.push({nom,lignes:l.slice(i,i+par)}); l.length=0; nom=''; };
    bloc.split('\n').map(x=>x.trim()).filter(Boolean).forEach(x=>{ const r=x.match(REPERE); if(r){ vider(); nom=(r[1]||r[2]).trim(); } else l.push(x); }); vider(); });
  return out;
}
/* Lien WhatsApp : numero complet avec indicatif, message deja ecrit. Vide si le numero est incomplet */
const lienWhatsApp=(numero,message)=>{ const n=String(numero||'').replace(/\D/g,'').replace(/^00/,''); return n.length<10||n.length>15?'':`https://wa.me/${n}`+(message&&message.trim()?'?text='+encodeURIComponent(message.trim()):''); };

/* QR code calcule sur place (qrcode.js), modules de taille entiere pour rester net. Vide si le message est trop long */
function dessinQR(lien,taille){
  let k; try{ k=qrcode(0,'M'); k.addData(lien); k.make(); }catch(e){ return ''; }
  const m=k.getModuleCount(), p=Math.max(3,Math.floor(taille/m)); let d=''; for(let y=0;y<m;y++) for(let x=0;x<m;x++) if(k.isDark(y,x)) d+=`M${x} ${y}h1v1h-1z`;
  return `<svg viewBox="0 0 ${m} ${m}" width="${m*p}" height="${m*p}" shape-rendering="crispEdges"><path d="${d}"/></svg>`;
}

/* Lundi de la semaine en cours, et sa cle AAAA-MM-JJ : le nom de la famille de nettoyage ne vaut que pour sa semaine */
const lundi=()=>{ const d=new Date(); d.setHours(12,0,0,0); d.setDate(d.getDate()-(d.getDay()+6)%7); return d; };
const semaine=()=>{ const d=lundi(), z=n=>String(n).padStart(2,'0'); return `${d.getFullYear()}-${z(d.getMonth()+1)}-${z(d.getDate())}`; };

/* Annee celebree et instant de minuit. Du 1er au 15 janvier, c'est l'annee qui vient de commencer */
const nouvelAn=()=>{ const d=new Date(), an=d.getFullYear()+(d.getMonth()===0&&d.getDate()<=15?0:1); return {an,minuit:+new Date(an,0,1)}; };

const borne=(v,a,b,d)=>v===''||!isFinite(v)?d:Math.max(a,Math.min(b,+v));
const musique=s=>{ const m=s.musique; return {on:m.on&&!!m.fichier.trim(),auto:m.auto,avant:borne(m.avant,5,120,20),fort:borne(m.fort,0,3600,20),apres:borne(m.apres,0,300,25),volume:borne(m.volume,0,100,80)/100,
  adresse:'musique/'+m.fichier.trim().replace(/^musique\//,'').split('/').map(encodeURIComponent).join('/')}; };

/* Petit mouvement joue image par image. Dans OBS, un chiffre anime par element.animate pouvait rester invisible :
   ici le texte garde toujours une opacite, et retrouve seul son etat normal a la fin. f(style, avance adoucie, avance) */
const elans=new WeakMap();
function elan(e,ms,f){ const m={}, t0=performance.now(); elans.set(e,m);
  (function pas(){ if(elans.get(e)!==m) return; const p=Math.min(1,(performance.now()-t0)/ms); if(p<1){ f(e.style,1-(1-p)**3,p); requestAnimationFrame(pas); } else e.style.transform=e.style.opacity=''; })(); }
const chiffre=e=>elan(e,380,(st,k)=>{ st.transform=`translateY(${-45*(1-k)}%)`; st.opacity=.25+.75*k; });

/* ---------- Identite de l'eglise ---------- */
const propre=t=>String(t||'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
/* Pose le logo et le nom partout ou la page les montre : .emb (images), .nom-eglise, .sous-eglise, .emb-svg (dans un svg), .emb-fil (filigrane) */
let vuIdentite='';
function identite(s){ const e=s.eglise, src=e.logo||'assets/embleme.svg', d=document, perso=!!e.logo;
  d.documentElement.classList.toggle('logo-perso',perso); d.documentElement.classList.toggle('logo-blanc',perso&&!!e.blanc);
  d.querySelectorAll('img.emb').forEach(i=>{ if(i.getAttribute('src')!==src) i.src=src; });
  d.querySelectorAll('.nom-eglise').forEach(x=>{ x.textContent=e.nom; x.classList.toggle('long',e.nom.length>24); });
  d.querySelectorAll('.sous-eglise').forEach(x=>{ x.textContent=e.sous; x.style.display=e.sous.trim()?'':'none'; });
  const cle=src; if(cle===vuIdentite) return; vuIdentite=cle;
  d.querySelectorAll('.emb-fil').forEach(x=>{ x.innerHTML=perso?`<img class="emb" src="${propre(src)}" alt="">`:window.EMBLEME||''; });
  d.querySelectorAll('.emb-svg').forEach(x=>{ x.innerHTML=pieces(s); }); }
/* Contenu du logo dans un svg au repere 270 144.8 256.8 176.4 : pieces animables, ou l'image de l'eglise */
const pieces=s=>s.eglise.logo?`<image class="emb-image" href="${propre(s.eglise.logo)}" x="288" y="148" width="221" height="170" preserveAspectRatio="xMidYMid meet"/>`:window.LOGO_EMBLEME||'';
/* Nom ecrit lettre par lettre dans le meme repere, reduit s'il est long. 398.4 : axe du logo */
function lettres(t,graisse,police,taille,espace,y,large){ toile.font=`${graisse} 100px ${police}`; const l=[...(t||'').trim()], w=l.map(c=>toile.measureText(c).width/100), somme=w.reduce((a,b)=>a+b,0);
  if(!l.length) return ''; const f=Math.min(taille,large/(somme+espace*(l.length-1))); let x=398.4-f*(somme+espace*(l.length-1))/2;
  return l.map((c,i)=>{ const r=`<g class="l"><text x="${x.toFixed(2)}" y="${y}" style="font:${graisse} ${f.toFixed(2)}px ${police}">${propre(c)}</text></g>`; x+=f*(w[i]+espace); return r; }).join(''); }

window.REGIE={identite,pieces,lettres,elan,chiffre,musique,nouvelAn,lundi,semaine,dessinQR,diapos,lienWhatsApp,CLE,POLICES,installee,nette,estAffiche,THEMES,DEFAUT,copie,fusion,lire,canal,pages,mots,
  ecrire(s){ try{ localStorage.setItem(CLE,JSON.stringify(s)); }catch(e){} canal&&canal.postMessage({t:'etat',s}); },
  couleurs:s=>s.theme==='perso'?s.perso:(THEMES[s.theme]||THEMES.bleu).c,
  embleme:s=>s.eglise.logo||'assets/embleme.svg',
  peindre(s){ polices(s); identite(s); const c=this.couleurs(s),r=document.documentElement.style; r.setProperty('--fond',c[0]); r.setProperty('--ton',c[1]); r.setProperty('--clair',c[2]); r.setProperty('--encre',c[0]); }
};
/* Nom court d'une version : LSG, BDS... */
const SIGLES={'Louis Segond 1910':'LSG','King James Version':'KJV','Berean Standard Bible':'BSB','World English Bible':'WEB','American Standard Version':'ASV'};
Object.assign(window.REGIE,{autres,pagesVerset,marque,numero,versetsPage,sansMarque:t=>(t||'').replace(/[⁰¹²³⁴-⁹]+/g,'')});
window.REGIE.sigle=v=>SIGLES[v]||(v.startsWith('Bible du Semeur')?'BDS':v.split('©')[0].trim());
})();
