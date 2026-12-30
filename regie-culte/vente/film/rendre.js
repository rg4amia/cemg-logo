/* node rendre.js images 3,8,20        : quelques images de controle
   node rendre.js film [processus]     : tout le film, en morceaux paralleles   (PLAYWRIGHT = dossier de playwright-core) */
const {chromium}=require(process.env.PLAYWRIGHT||'playwright-core'), http=require('http'), fs=require('fs'), path=require('path'), {spawn}=require('child_process');
const RACINE=path.resolve(__dirname,'../..'), FPS=30, sortie=process.env.SORTIE||path.join(__dirname,'rendu'); fs.mkdirSync(sortie,{recursive:true});
const TYPES={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css','.svg':'image/svg+xml','.ttf':'font/ttf','.mp3':'audio/mpeg'};
const serveur=http.createServer((q,r)=>{ const f=path.join(RACINE,decodeURIComponent(q.url.split('?')[0])); if(!f.startsWith(RACINE)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){ r.writeHead(404); return r.end(); } r.writeHead(200,{'Content-Type':TYPES[path.extname(f)]||'application/octet-stream'}); fs.createReadStream(f).pipe(r); });
async function ouvrir(nav){ const c=await nav.newContext({viewport:{width:1920,height:1080}}), p=await c.newPage(); p.on('pageerror',e=>console.log('ERREUR',e.message)); p.on('console',m=>m.type()==='error'&&!/404/.test(m.text())&&console.log('console',m.text()));
  await p.addInitScript({path:path.join(__dirname,'horloge.js')}); const v=JSON.parse(fs.readFileSync(path.join(RACINE,'vente.json'))); await p.addInitScript(v=>{ window.VENTE=v; },v);
  await p.goto(`http://127.0.0.1:${serveur.address().port}/vente/film/film.html`); await p.evaluate(()=>film.pret()); return p; }
const avancer=(p,de,a)=>p.evaluate(async([de,a,F])=>{ for(let i=de;i<a;i++) await film.image(i/F,1000/F); },[de,a,FPS]);
(async()=>{ await new Promise(r=>serveur.listen(0,'127.0.0.1',r)); const nav=await chromium.launch(), [mode,arg]=process.argv.slice(2), t0=Date.now();
  if(mode==='images'){ const l=arg.split(',').map(Number).sort((a,b)=>a-b), n=Math.min(3,l.length), lots=Array.from({length:n},(_,k)=>l.filter((_,i)=>i%n===k));
    await Promise.all(lots.map(async lot=>{ const p=await ouvrir(nav); let i=0; for(const t of lot){ const b=Math.round(t*FPS)+1; await avancer(p,i,b); i=b; await p.screenshot({path:path.join(sortie,`image-${String(t).padStart(5,'0')}.jpg`),type:'jpeg',quality:88}); } })); }
  else { const n=+arg||4, p0=await ouvrir(nav), {d,sons}=await p0.evaluate(()=>({d:DUREE,sons:SONS})); await p0.close(); fs.writeFileSync(path.join(sortie,'sons.json'),JSON.stringify({duree:d,sons}));
    const N=Math.round(d*FPS), bornes=Array.from({length:n+1},(_,i)=>Math.round(N*Math.pow(i/n,.93)));   /* les derniers morceaux rattrapent plus de temps : ils sont plus courts */
    const seul=process.env.MORCEAU;   /* MORCEAU=4 : refait un seul morceau, les autres sont gardes */
    await Promise.all(Array.from({length:n},async(_,k)=>{ if(seul&&+seul!==k) return; const p=await ouvrir(nav); await avancer(p,0,bornes[k]); const ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-framerate',FPS,'-c:v','mjpeg','-i','-','-c:v','libx264','-preset','veryfast','-crf','12','-pix_fmt','yuv420p',path.join(sortie,`m${k}.mp4`)],{stdio:['pipe','inherit','inherit']});
      for(let i=bornes[k];i<bornes[k+1];i++){ await avancer(p,i,i+1); const b=await p.screenshot({type:'jpeg',quality:95}); if(!ff.stdin.write(b)) await new Promise(r=>ff.stdin.once('drain',r)); if(i%150===0) console.log(`morceau ${k} : ${i-bornes[k]}/${bornes[k+1]-bornes[k]}`); }
      ff.stdin.end(); await new Promise(r=>ff.on('close',r)); await p.close(); }));
    fs.writeFileSync(path.join(sortie,'liste.txt'),Array.from({length:n},(_,k)=>`file 'm${k}.mp4'`).join('\n')); }
  console.log(`${((Date.now()-t0)/1000).toFixed(0)} s`); await nav.close(); serveur.close(); })();
