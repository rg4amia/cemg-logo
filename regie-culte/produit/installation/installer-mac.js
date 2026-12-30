/* Installation sur Mac, sans rien a telecharger : osascript est fourni avec macOS.
   osascript -l JavaScript installer-mac.js DOSSIER [DOSSIER_CONFIG_OBS] */
ObjC.import('Foundation'); ObjC.import('AppKit');
const fm=$.NSFileManager.defaultManager;
const existe=f=>fm.fileExistsAtPath(f);
const lire=f=>{ const t=$.NSString.stringWithContentsOfFileEncodingError(f,$.NSUTF8StringEncoding,null); return t.isNil()?null:ObjC.unwrap(t).replace(/^\uFEFF/,''); };
const ecrire=(f,t)=>{ if(!$(t).writeToFileAtomicallyEncodingError(f,true,$.NSUTF8StringEncoding,null)) throw new Error('Écriture impossible : '+f); };
const copier=f=>{ const d=new Date(), z=n=>String(n).padStart(2,'0'); fm.copyItemAtPathToPathError(f,`${f}.avant-regie-culte-${d.getFullYear()}${z(d.getMonth()+1)}${z(d.getDate())}-${z(d.getHours())}${z(d.getMinutes())}${z(d.getSeconds())}`,null); };
const CAMERAS=['macos-avcapture','macos-avcapture-fast','av_capture_input','av_capture_input_v2'], TITRE='Régie Culte';
function run(args){
  const dossier=args[0], config=args[1]||ObjC.unwrap($.NSHomeDirectory())+'/Library/Application Support/obs-studio';
  const ini=[config+'/user.ini',config+'/global.ini'].find(existe);
  if(!ini) return 'OBS n’a jamais été ouvert sur ce Mac. Installez OBS, ouvrez-le, quittez-le, puis recommencez.';
  if(!args[1]&&$.NSRunningApplication.runningApplicationsWithBundleIdentifier('com.obsproject.obs-studio').count>0) return 'OBS est ouvert. Quittez-le (Cmd+Q), puis recommencez. Rien n’a été modifié.';
  const base=ObjC.unwrap($.NSURL.fileURLWithPathIsDirectory(dossier,true).absoluteString).replace(/\/$/,''), scenes=config+'/basic/scenes', dest=scenes+'/Regie_Culte.json';
  let bilan;
  if(existe(dest)){
    copier(dest); ecrire(dest,lire(dest).replace(/"file:[^"]*\/(scene-[a-z0-9-]+\.html)"/g,(m,f)=>`"${base}/${f}"`)); bilan='Scènes mises à jour. Vos réglages sont conservés.';
  }else{
    let id=CAMERAS[0], reglages={}, nom='';
    const l=fm.contentsOfDirectoryAtPathError(scenes,null), liste=l.isNil()?[]:ObjC.deepUnwrap(l).filter(f=>f.endsWith('.json'));
    const actif=(/^SceneCollectionFile=(.+)$/m.exec(lire(ini)||'')||[])[1]; if(actif){ const a=actif.trim().replace(/\.json$/,'')+'.json'; liste.sort((x,y)=>(y===a)-(x===a)); }
    for(const f of liste){ let c; try{ c=JSON.parse(lire(scenes+'/'+f)); }catch(e){ continue; }
      const cam=(c.sources||[]).find(s=>CAMERAS.includes(s.id)&&s.settings&&Object.keys(s.settings).length&&!/OBS Virtual/i.test(s.settings.device_name||'')); if(cam){ id=cam.id; reglages=cam.settings; nom=cam.settings.device_name||'reprise de vos scènes'; break; } }
    fm.createDirectoryAtPathWithIntermediateDirectoriesAttributesError(scenes,true,$(),null);
    ecrire(dest,lire(dossier+'/installation/scenes-modele.json').split('__BASE__').join(base).split('__CAMERA_ID__').join(id).replace('"__CAMERA__"',()=>JSON.stringify(reglages)));
    bilan='Scènes ajoutées. Caméra : '+(nom||'à choisir dans OBS, en double-cliquant sur la source « Caméra »')+'.';
  }
  /* Panneau de la regie, a cote des panneaux deja presents */
  let t=lire(ini); const url=base+'/regie.html', m=/^ExtraBrowserDocks=(.*)$/m.exec(t); let docks=[];
  if(m&&m[1].trim()){ try{ docks=JSON.parse(m[1]); }catch(e){ return bilan+'\nLe panneau n’a pas pu être ajouté : dans OBS, menu Docks > Docks de navigateur personnalisés, ajoutez « Régie Culte » avec l’adresse\n'+url; } }
  const d=docks.find(x=>x.title===TITRE);
  if(!d||d.url!==url){ if(d) d.url=url; else docks.push({title:TITRE,url,uuid:'c17e0b5e5a4d4c0f9b1e7e61c0de0225'});
    const ligne='ExtraBrowserDocks='+JSON.stringify(docks); copier(ini);
    t=m?t.slice(0,m.index)+ligne+t.slice(m.index+m[0].length):/^\[BasicWindow\]/m.test(t)?t.replace(/^\[BasicWindow\]/m,()=>'[BasicWindow]\n'+ligne):t.replace(/\n*$/,'')+'\n\n[BasicWindow]\n'+ligne+'\n'; ecrire(ini,t); }
  return bilan+'\n\nOuvrez OBS, puis :\n  1. menu Collection de scènes > Régie Culte\n  2. menu Docks > Régie Culte\n  3. dans la régie, onglet Église : écrivez le nom et choisissez le logo';
}
