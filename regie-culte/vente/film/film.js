/* Le film pilote la vraie regie et les vraies scenes du produit. Une image = film.image(t), t en secondes */
const $=s=>document.querySelector(s), PR='../../produit/', V=window.VENTE||{prix:'5 000 F CFA',abonnement:'1 000 F CFA',periode:'',contact:''};
const NOMS={intro:'Intro',camera:'Caméra',louange:'Louange',verset:'Verset',info:'Infos',annee:'Nouvel An',pause:'Pause',fin:'Fin'}, PAGES={intro:'scene-intro',camera:'scene-1-camera-habillage',louange:'scene-louange',verset:'scene-2-camera-habillage-verset',info:'scene-info',fin:'scene-fin'};
const cadre={}; let fondu=null, T=0;
window.OBS={courante:'Culte Caméra',scenes:Object.values(NOMS).map(n=>'Culte '+n),
  passer(n){ if(n===this.courante) return; const av=cadre[role(this.courante)], ap=cadre[role(n)]; this.courante=n; fondu={t:T,av,ap};
    const dire=(f,type,d)=>f&&f.contentWindow.dispatchEvent(new f.contentWindow.CustomEvent(type,{detail:d})); dire(ap,'obsSourceActiveChanged',{active:true}); setTimeout(()=>{ if(cadre[role(this.courante)]!==av) dire(av,'obsSourceActiveChanged',{active:false}); },400); Object.values(cadre).forEach(f=>dire(f,'obsSceneChanged',{name:n})); }};
const role=n=>Object.keys(NOMS).find(k=>'Culte '+NOMS[k]===n);

/* ---------- Deroule ---------- */
const re=()=>$('#regie').contentWindow, el=s=>re().document.querySelector(s);
const TEMPS=[], a=(t,f)=>TEMPS.push({t,f,fait:false}), SOURIS=[], sons=window.SONS=[];
const clic=(t,sel,f)=>{ SOURIS.push({t,sel}); sons.push(['clic',t]); a(t,()=>{ const e=el(sel); if(!e) return console.error('absent',sel); f?f(e):e.click(); }); };
const onglet=(t,o)=>clic(t,`#onglets button[data-o="${o}"]`);
const taper=(t,sel,texte,duree)=>{ [...texte].forEach((c,i)=>{ const q=t+duree*i/texte.length; sons.push(['touche',q]); a(q,()=>{ const e=el(sel); e.value=texte.slice(0,i+1); e.dispatchEvent(new (re().InputEvent)('input',{bubbles:true})); }); }); };
const vider=(t,sel)=>clic(t,sel,e=>{ e.focus(); e.value=''; e.dispatchEvent(new (re().InputEvent)('input',{bubbles:true})); });
const defiler=(t,sel,d,marge=200)=>{ let y0=null,y1; for(let i=0;i<=d*30;i++) a(t+i/30,()=>{ if(y0===null||i===0){ y0=re().scrollY; y1=Math.max(0,y0+el(sel).getBoundingClientRect().top-marge); } const p=doux(i/(d*30)); re().scrollTo({top:y0+(y1-y0)*p,behavior:'instant'}); }); };

/* 1. Identite */
vider(6.2,'#egNom'); taper(6.5,'#egNom','Église de l’Espérance',1.7);
clic(9.2,'#egChoisir',()=>{ const w=re(), f=new w.File([LOGO],'logo.svg',{type:'image/svg+xml'}), d=new w.DataTransfer(); d.items.add(f); const i=el('#egFichier'); i.files=d.files; i.dispatchEvent(new w.Event('change')); });
defiler(10.3,'#themes',.7,300); clic(11.7,'#themes [data-k=violet]'); clic(12.9,'#themes [data-k=vert]'); clic(14.1,'#themes [data-k=petrole]');
/* 2. Generique */
clic(16.7,'#scenes [data-r=intro]'); onglet(17.7,'ecrans'); defiler(18.1,'#iGo',.5,430); clic(19.7,'#iGo');
/* 3. Orateur */
onglet(31.6,'orateur'); defiler(32,'#oListe',.4,430); clic(33,'#oListe button'); clic(34.3,'#oGo');
/* 4. Verset */
onglet(38.4,'verset'); vider(39.3,'#vRef'); taper(39.6,'#vRef','jean 3 16',.9); a(41,()=>el('#vRef').dispatchEvent(new (re().KeyboardEvent)('keydown',{key:'Enter',bubbles:true}))); sons.push(['touche',41]);
defiler(41.05,'#vGo',.4,430); clic(42.1,'#vGo'); onglet(46.6,'stylev'); clic(47.8,'#stFournis button:nth-child(3)');
/* 5. Louange */
onglet(51,'louange'); defiler(51.3,'#cDiapos',.6,260); clic(52.7,'#cDiapos button:nth-child(1)'); clic(55.6,'#cDiapos button:nth-child(2)');
/* 6. Infos, 7. Fin */
clic(59.1,'#scenes [data-r=info]'); clic(65.3,'#scenes [data-r=fin]');
TEMPS.sort((x,y)=>x.t-y.t);

/* ---------- Mouvements des deux fenetres : [t, x, y, largeur, opacite], duree du passage en 5e place de MVT ---------- */
const MVT=1.0;
const RG=[60,196,890,1], RB=[60,1200,890,0], AD=[1000,262,860,1], PLEIN=[0,0,1920,1], GRAND=[250,196,1420,1];
const CR=[[0,...RB],[5.2,...RG],[20,-960,196,890,1],[30.2,...RG],[42.9,-960,196,890,1],[45.8,...RG],[59.7,-960,196,890,1],[64.3,...RG],[66,-960,196,890,1]];
const CA=[[0,930,250,1240,1],[5.2,...AD],[20,...PLEIN],[30.2,...AD],[42.9,...GRAND],[45.8,...AD],[59.7,...GRAND],[64.3,...AD],[66,...GRAND],[70.6,2100,196,1420,1]];
const TX=[[.5,5,130,330,'Le direct de\nvotre église,\nhabillé comme\nà la télé.','',{f:112}],
 [5.6,15.8,60,60,'Votre nom, votre logo, vos couleurs','',{}],[6.4,15.8,1000,800,'','Vous écrivez une fois.\nTous les écrans suivent.',{}],
 [16.2,20,60,60,'Un générique à votre nom','',{}],[17,20,1000,800,'','Compte à rebours, générique,\npuis passage seul à la caméra.',{}],
 [31,37.9,60,60,'L’orateur et le thème en un clic','',{}],[31.6,37.9,1000,800,'','La régie s’ouvre dans OBS,\nà côté de votre caméra.',{}],
 [38.2,42.9,60,60,'Tapez « jean 3 16 », le verset s’affiche','',{}],[39,42.9,1000,800,'','9 Bibles en français et en anglais,\nsans Internet.',{}],
 [43.3,45.8,250,60,'Jean 3 verset 16, à l’antenne','',{}],[46.4,50.4,60,60,'Un clic pour changer de style','',{}],
 [50.8,58.3,60,60,'Les paroles des chants, bien lisibles','',{}],[51.4,58.3,1000,800,'','Collez les paroles, puis cliquez\nsur la strophe chantée.',{}],
 [60.1,64.3,250,60,'Les rendez-vous de la semaine','',{}],[66.4,70.6,250,60,'Un QR code pour vous écrire sur WhatsApp','',{}]];
const LISTE=[['9 Bibles','sans Internet'],['YouTube, Facebook, TikTok','le direct se lance depuis la régie'],['Nouvel An','décompte, musique et feu d’artifice'],['Vos réglages','enregistrés dans un fichier'],['Mac et Windows','avec OBS, qui est gratuit']];
const L0=71, L1=77, P0=77.2; window.DUREE=84.5;
sons.push(...[5.2,20,30.2,42.9,45.8,59.7,64.3,66,70.7,P0].map(t=>['passage',t]));

/* ---------- Outils ---------- */
const borne=x=>Math.max(0,Math.min(1,x)), doux=x=>{ x=borne(x); return x<.5?4*x*x*x:1-(-2*x+2)**3/2; }, sort=x=>1-(1-borne(x))**4;
const pose=(l,t)=>{ let i=0; while(i<l.length-1&&t>=l[i+1][0]) i++; if(!i) return l[0].slice(1); const p=doux((t-l[i][0])/MVT); return l[i].slice(1).map((v,k)=>{ const av=l[i-1][k+1]; return av+(v-av)*p; }); };
const placer=(e,[x,y,w,o],n)=>{ e.style.transform=`translate(${x}px,${y}px) scale(${w/n})`; e.style.opacity=o; e.style.visibility=o<.01||x+w<-5||x>1925||y>1085?'hidden':''; };
const boites=TX.map(([,,x,y,b,i,o])=>{ const d=document.createElement('div'); d.className='txt'; d.style.left=x+'px'; d.style.top=y+'px'; const l=(tag,t)=>t?`<${tag}>${t.split('\n').map(z=>`<span><u>${z.replace(/ ([;:!?»])/g,'\u00a0$1').replace(/« /g,'«\u00a0')}</u></span>`).join('')}</${tag}>`:''; d.innerHTML=l('b',b)+l('i',i); if(o.f) d.querySelector('b').style.fontSize=o.f+'px'; $('#textes').append(d); return d; });
$('#liste').innerHTML=LISTE.map(([x,y])=>`<p><u>${x}<small>${y}</small></u></p>`).join('');
$('#prix').innerHTML=`<img src="${PR}assets/embleme.svg"><h1>Régie Culte</h1><img class="fond-emb" src="${PR}assets/embleme.svg"><div class="gros"></div><div class="quoi">Le logiciel complet pour votre église, à installer dans OBS.</div><div class="abo"><b></b><span>Abonnement pour recevoir les prochaines mises à jour</span><em></em></div>`;
{ const [n,m]=V.prix.split(/ (?=F)/); $('.gros').textContent=n; const s=document.createElement('small'); s.textContent=m||''; $('.gros').append(s); $('.abo b').textContent=V.abonnement+(V.periode?' '+V.periode:''); $('.abo em').textContent=V.contact?`Commandez sur WhatsApp\n${V.contact}`:'Pour commander,\nrépondez à ce message.'; }

function centre(sel){ const e=el(sel); if(!e) return null; const r=e.getBoundingClientRect(), f=$('#regie').getBoundingClientRect(), k=f.width/640; return [f.left+(r.left+Math.min(r.width*.5,150))*k,f.top+(r.top+Math.min(r.height*.55,40))*k]; }
let derniere=[1500,1150];
function souris(t){ const i=SOURIS.findIndex(s=>s.t>t), s=SOURIS[i], av=SOURIS[i-1]||(i<0?SOURIS[SOURIS.length-1]:null); let p;
  const de=av&&t-av.t<.35?centre(av.sel)||derniere:derniere; if(s&&s.t-t<.75){ const c=centre(s.sel)||derniere, k=doux(1-(s.t-t)/.75); p=[depart0[0]+(c[0]-depart0[0])*k,depart0[1]+(c[1]-depart0[1])*k]; } else { p=de; depart0=p; }
  derniere=p; const visible=(s&&s.t-t<1.1)||(av&&t-av.t<.8), c=av?t-av.t:9, ap=s?s.t-t:9; $('#souris').style.opacity=visible?1:0; const z=c<.12||ap<.06?.84:1; $('#souris').style.transform=`translate(${p[0]}px,${p[1]}px) scale(${z})`;
  $('#onde').style.opacity=c<.5?(1-c/.5)*.9:0; $('#onde').style.transform=`translate(${p[0]}px,${p[1]}px) scale(${.2+sort(c/.5)})`; }
let depart0=[1500,1150];

const film=window.film={
  async pret(){ window.LOGO=await (await fetch('logo-exemple.svg')).text();
    const etat={theme:'bleu',eglise:{nom:'Votre église',sous:'',logo:'',blanc:false,contact:'+225 00 00 00 00 00',adresse:'Rue de la Paix, face au marché'},programme:{on:true,type:'Culte',titre:'Marcher par la foi',date:'',avec:'Pasteur Emmanuel'},
      ticker:{items:['Votre église vous souhaite la bienvenue','Étude biblique mercredi à 18 h 30','Nous contacter : +225 00 00 00 00 00']},orateurs:[{nom:'Pasteur Emmanuel',titre:'Pasteur principal'},{nom:'Sœur Grâce',titre:'Responsable de la louange'}],
      qr:{numero:'+225 00 00 00 00 00'},fin:{prochain:'',lignes:['+225 00 00 00 00 00','Rue de la Paix, face au marché']},intro:{minutes:5},
      louange:{on:false,titre:'À toi la gloire',auteur:'Edmond Budry',texte:'À toi la gloire,\nô Ressuscité !\nÀ toi la victoire\npour l’éternité !\n\nBrillant de lumière,\nl’ange est descendu,\nil roule la pierre\ndu tombeau vaincu.',page:-1}};
    localStorage.clear(); localStorage.setItem('regie-culte-v1',JSON.stringify(etat)); localStorage.setItem('regie-culte-onglet','eglise'); localStorage.setItem('regie-culte-apercu','0');
    const charge=(f,u)=>new Promise(ok=>{ f.onload=ok; f.src=u; });
    for(const [r,p] of Object.entries(PAGES)){ const f=document.createElement('iframe'); f.allowTransparency=true; f.style.opacity=r==='camera'?1:0; cadre[r]=f; $('#scenes').append(f); await charge(f,PR+p+'.html'); }
    await charge($('#regie'),PR+'regie.html'); await re().REGIE.bible.charger('lsg'); await document.fonts.ready;
    await Promise.all(['700 80px Titre','400 30px Texte','600 30px Texte'].map(x=>document.fonts.load(x)));
    for(let i=0;i<20;i++){ __avance(1); await attendre(8); } },
  async image(t,dt){ T=t; for(const x of TEMPS) if(!x.fait&&x.t<=t){ x.fait=true; try{ x.f(); }catch(e){ console.error('t='+x.t,e); } }
    __avance(dt); await attendre(0); await attendre(1);
    /* fondu entre scenes, comme la transition d'OBS */
    const k=fondu?borne((t-fondu.t)/.4):1, c=cadre[role(OBS.courante)]; Object.values(cadre).forEach(f=>{ const o=f===c?k:fondu&&f===fondu.av?1-k:0; f.style.opacity=o; f.style.visibility=o?'visible':'hidden'; });
    const b=Math.sin(t*1.1)*7+Math.sin(t*2.3)*3; $('#corps').setAttribute('transform',`translate(${b.toFixed(2)} ${(Math.sin(t*1.7)*3).toFixed(2)})`); $('#tete').setAttribute('transform',`rotate(${(Math.sin(t*1.3)*2.2).toFixed(2)} 960 520)`);
    [['r1',.5,0],['r2',.4,2],['r3',.3,4]].forEach(([i,v,o])=>$('#'+i).setAttribute('opacity',(.82+.18*Math.sin(t*v*2+o)).toFixed(3)));
    placer($('#A'),pose(CA,t),1920); placer($('#R'),pose(CR,t),640);
    TX.forEach(([d,f],i)=>{ const e=boites[i], on=t>=d&&t<f+.4; e.style.visibility=on?'visible':'hidden'; if(!on) return; e.querySelectorAll('u').forEach((u,j)=>{ const p=sort((t-d-j*.09)/.8), q=borne((t-f)/.35); u.style.transform=`translateY(${(1-p)*110-q*q*110}%)`; }); });
    const l=$('#liste'); l.style.visibility=t>=L0&&t<L1+.6?'visible':'hidden'; l.style.transform=`translateY(${-doux((t-L1)/.8)*1080}px)`; [...l.children].forEach((p,j)=>{ const k=sort((t-L0-.35-j*.42)/.8); p.firstChild.style.transform=`translateY(${(1-k)*140}%)`; p.style.borderImage=`linear-gradient(90deg,#2a65ab ${k*100}%,transparent ${k*100}%) 1`; });
    const P=$('#prix'); P.style.visibility=t>=P0?'visible':'hidden'; P.style.transform=`translateY(${(1-doux((t-P0)/.9))*1080}px)`; const m=(s,d,x)=>{ const k=sort((t-P0-d)/.8), e=$(s); e.style.opacity=borne(k*2); e.style.transform=`translateX(${(1-k)*x}px)`; }; m('#prix .gros',.6,-160); m('#prix .quoi',.95,-80); m('#prix .abo b',1.7,-120); m('#prix .abo span',1.95,-80); m('#prix .abo em',2.8,120);
    souris(t); }
};
const attendre=ms=>new Promise(r=>__natif(r,ms));
