/* node galerie.js : captures de la vraie régie et des vraies scènes pour la galerie du site (PLAYWRIGHT = dossier de playwright-core) */
const {chromium}=require(process.env.PLAYWRIGHT||'playwright-core'), http=require('http'), fs=require('fs'), path=require('path');
const RACINE=path.resolve(__dirname,'../..'), SORTIE=path.resolve(RACINE,'../sass-regie-culte/public/images/galerie'), FPS=30;
const TYPES={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css','.svg':'image/svg+xml','.ttf':'font/ttf','.mp3':'audio/mpeg'};
/* [instant du film, fenêtre : R = régie, A = antenne, nom] */
const VUES=[[13.5,'R','regie-eglise'],[19.2,'R','regie-ecrans'],[23.5,'A','antenne-generique'],[34.8,'R','regie-orateur'],[36.5,'A','antenne-orateur'],[42.6,'R','regie-verset'],[45,'A','antenne-verset'],[48.8,'R','regie-style'],[55.9,'R','regie-louange'],[56.8,'A','antenne-louange'],[62.5,'A','antenne-infos'],[69,'A','antenne-fin']];
const serveur=http.createServer((q,r)=>{ const f=path.join(RACINE,decodeURIComponent(q.url.split('?')[0])); if(!f.startsWith(RACINE+path.sep)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){ r.writeHead(404); return r.end(); } r.writeHead(200,{'Content-Type':TYPES[path.extname(f)]||'application/octet-stream'}); fs.createReadStream(f).pipe(r); });
(async()=>{ fs.mkdirSync(SORTIE,{recursive:true}); await new Promise(r=>serveur.listen(0,'127.0.0.1',r)); const nav=await chromium.launch(), p=await (await nav.newContext({viewport:{width:1920,height:1300}})).newPage();
  p.on('pageerror',e=>console.log('ERREUR',e.message)); await p.addInitScript({path:path.join(__dirname,'horloge.js')}); await p.addInitScript(v=>{ window.VENTE=v; },JSON.parse(fs.readFileSync(path.join(RACINE,'vente.json'))));
  await p.goto(`http://127.0.0.1:${serveur.address().port}/vente/film/film.html`); await p.evaluate(()=>film.pret()); let i=0;
  for(const [t,fen,nom] of VUES){ const b=Math.round(t*FPS)+1; await p.evaluate(async([de,a,F])=>{ for(let i=de;i<a;i++) await film.image(i/F,1000/F); },[i,b,FPS]); i=b;
    /* la fenêtre seule, au premier plan, le temps de la capture ; son style est remis ensuite */
    const avant=await p.evaluate(f=>{ const e=document.getElementById(f), s=e.getAttribute('style'), z=f==='R'?2:1; Object.assign(e.style,{transform:`scale(${z})`,opacity:1,zIndex:99,boxShadow:'none',borderRadius:0}); return s; },fen);
    await p.locator('#'+fen).screenshot({path:path.join(SORTIE,nom+'.jpg'),type:'jpeg',quality:84});
    await p.evaluate(([f,s])=>document.getElementById(f).setAttribute('style',s||''),[fen,avant]); }
  await nav.close(); serveur.close(); })();
