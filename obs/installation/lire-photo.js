/* Lit les versets ecrits sur une ou plusieurs photos, avec la reconnaissance de texte de macOS (rien ne part sur Internet).
   Usage : osascript -l JavaScript lire-photo.js SORTIE.js [photo ...]   Sans photo : une fenetre propose de les choisir. */
ObjC.import('Vision'); ObjC.import('CoreImage'); ObjC.import('AppKit');

/* Lignes de texte d'une image, chacune avec ses lectures possibles, la meilleure d'abord */
function lire(image){
  const r=$.VNRecognizeTextRequest.alloc.init; r.recognitionLevel=0; r.usesLanguageCorrection=true; r.recognitionLanguages=$(['fr-FR']);
  $.VNImageRequestHandler.alloc.initWithCIImageOptions(image,$.NSDictionary.dictionary).performRequestsError($([r]),null);
  const e=image.extent.size, l=[], n=r.results.isNil()?0:r.results.count;
  for(let i=0;i<n;i++){ const o=r.results.objectAtIndex(i), b=o.boundingBox, c=o.topCandidates(3), t=[]; for(let j=0;j<c.count;j++) t.push(ObjC.unwrap(c.objectAtIndex(j).string));
    l.push({t,x:b.origin.x,l:b.size.width,h:b.size.height,m:b.origin.y+b.size.height/2,dx:(o.topRight.x-o.topLeft.x)*e.width,dy:(o.topRight.y-o.topLeft.y)*e.height}); }
  return l;
}
/* Morceaux d'une meme ligne : meme hauteur et cote a cote */
function assembler(l,rapport){
  const rangs=[]; l.sort((a,b)=>b.m-a.m).forEach(o=>{ const r=rangs.find(r=>r.every(p=>Math.abs(p.m-o.m)<.5*Math.min(p.h,o.h)&&(p.x+p.l<=o.x+.02||o.x+o.l<=p.x+.02))); r?r.push(o):rangs.push([o]); });
  return rangs.map(r=>({t:r.length===1?r[0].t:[r.sort((a,b)=>a.x-b.x).map(o=>o.t[0]).join(' ')],h:Math.min(...r.map(o=>o.h)),m:r.reduce((n,o)=>n+o.m,0)/r.length}));
}
const taille=(image,cote)=>{ const e=image.extent.size, k=cote/Math.max(e.width,e.height); return image.imageByApplyingFilterWithInputParameters('CILanczosScaleTransform',$({inputScale:k,inputAspectRatio:1})); };
/* Plusieurs lectures a des tailles differentes : ce que l'une manque, l'autre le voit. lectures = la meilleure de chaque taille ; la regie les fait voter */
function croiser(image){
  const rangs=[];
  [3200,2800,2400,2000,1600,1200,1000,800,0].forEach(cote=>{ const pris=new Set(); assembler(lire(cote?taille(image,cote):image)).forEach(o=>{
    const r=rangs.filter(r=>!pris.has(r)&&Math.abs(r.m-o.m)<.5*Math.min(r.h,o.h)).sort((a,b)=>Math.abs(a.m-o.m)-Math.abs(b.m-o.m))[0];
    if(r){ pris.add(r); r.lectures.push(o.t[0]); r.variantes.push(...o.t.slice(1)); } else { const n={m:o.m,h:o.h,lectures:[o.t[0]],variantes:o.t.slice(1)}; pris.add(n); rangs.push(n); } }); });
  return rangs.sort((a,b)=>b.m-a.m).map(r=>({lectures:r.lectures,variantes:[...new Set(r.variantes)]}));
}
function photo(chemin){
  const nom=chemin.split('/').pop(), base=$.CIImage.imageWithContentsOfURLOptions($.NSURL.fileURLWithPath(chemin),$({kCIImageApplyOrientationProperty:true}));
  if(base.isNil()) return {nom,erreur:'Cette image ne s’ouvre pas.',lignes:[]};
  /* Photo couchee : la direction des lignes dit dans quel sens la redresser */
  const sens={}; lire(base).forEach(o=>{ const q=(Math.round(Math.atan2(o.dy,o.dx)*2/Math.PI)+4)%4; sens[q]=(sens[q]||0)+Math.hypot(o.dx,o.dy); });
  const q=Object.keys(sens).sort((a,b)=>sens[b]-sens[a])[0]||0, image=+q?base.imageByApplyingOrientation([1,6,3,8][q]):base, e=image.extent.size, cote=Math.max(e.width,e.height);
  const petite=taille(image,Math.min(1100,cote));
  const jpeg=$.NSBitmapImageRep.alloc.initWithCIImage(petite).representationUsingTypeProperties($.NSBitmapImageFileTypeJPEG,$({NSImageCompressionFactor:.6}));
  return {nom,image:jpeg.isNil()?'':'data:image/jpeg;base64,'+ObjC.unwrap(jpeg.base64EncodedStringWithOptions(0)),lignes:croiser(image)};
}
function run(a){
  const app=Application.currentApplication(); app.includeStandardAdditions=true;
  let l=a.slice(1);
  if(!l.length){ try{ l=app.chooseFile({withPrompt:'Choisissez la ou les photos des versets',ofType:['public.image'],multipleSelectionsAllowed:true}).map(String); }catch(e){ return 'Aucune photo choisie.'; } }
  const photos=l.map(photo), texte='window.PHOTO_VERSETS='+JSON.stringify({date:new Date().toISOString(),photos})+';\n';
  if(!$(texte).writeToFileAtomicallyEncodingError($(a[0]),true,$.NSUTF8StringEncoding,null)) return 'La lecture n’a pas pu être enregistrée dans '+a[0];
  return photos.map(p=>`${p.nom} : ${p.erreur||p.lignes.length+' lignes lues'}`).join('\n')+'\n\nDans la régie, onglet Verset, cliquez sur « Voir la photo lue ».';
}
