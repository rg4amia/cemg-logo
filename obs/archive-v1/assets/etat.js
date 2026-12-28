/* Etat partage entre la regie et les scenes (meme navigateur : OBS ou Chrome) */
(function(){
  const CLE='cemg-obs-v1';
  const THEMES={
    bronze:{nom:'Bronze (officiel)',c:['#24130a','#8a5a2b','#e6b06a']},
    turquoise:{nom:'Turquoise',c:['#0b2f31','#2b8a86','#86e3d8']},
    gaou:{nom:'Gaou de Jésus',c:['#0f3136','#1d545b','#eba72f']},
    bleu:{nom:'Bleu',c:['#0d2147','#2a65ab','#a4cdf7']},
    violet:{nom:'Violet',c:['#2a0a20','#6f2150','#eaa8cc']},
    vert:{nom:'Vert',c:['#0b2a1f','#1f6b4a','#9adbb8']},
    perso:{nom:'Personnalisé',c:null}
  };
  const DEFAUT={
    theme:'bronze', perso:['#24130a','#8a5a2b','#e6b06a'],
    logo:true,
    direct:{on:true,texte:'DIRECT'},
    programme:{on:true,type:'Culte',titre:'La moisson est grande',date:''},
    ticker:{on:true,label:'INFOS',vitesse:110,heure:true,items:[
      'Bienvenue au Centre d’Évangélisation La Moisson Glorieuse',
      'Gaou de Jésus : la campagne d’évangélisation est lancée',
      'Nous contacter : +225 01 41 57 31 76',
      'Bonoua Barrage, tout droit après Lantene']},
    orateurs:[{nom:'Papa Kouassi',titre:'Président fondateur'}],
    orateur:{on:false,nom:'Papa Kouassi',titre:'Président fondateur',duree:0,jeton:0},
    verset:{on:false,ref:'Matthieu 9:37',texte:'Alors il dit à ses disciples : La moisson est grande, mais il y a peu d’ouvriers.',version:'Louis Segond 1910',position:'bas',page:0}
  };
  const copie=o=>JSON.parse(JSON.stringify(o));
  function fusion(a,b){ for(const k in b){ if(b[k]&&typeof b[k]==='object'&&!Array.isArray(b[k])&&a[k]&&!Array.isArray(a[k])) fusion(a[k],b[k]); else a[k]=b[k]; } return a; }
  function lire(){ let s=null; try{ s=JSON.parse(localStorage.getItem(CLE)); }catch(e){} return fusion(copie(DEFAUT),s||{}); }
  const canal='BroadcastChannel' in window?new BroadcastChannel(CLE):null;
  /* Decoupe un long passage en pages lisibles a l'ecran */
  function pages(texte,position){
    const max=position==='droite'?300:330, mots=(texte||'').trim().split(/\s+/), out=[]; let p='';
    if(texte.length<=max*1.15) return [texte.trim()];
    for(const m of mots){
      if((p+' '+m).length>max && p){ out.push(p); p=m; continue; }
      p=p?p+' '+m:m;
      if(p.length>max*.62 && /[.;:!?]$/.test(m)){ out.push(p); p=''; }
    }
    if(p){ if(out.length && p.length<50) out[out.length-1]+=' '+p; else out.push(p); }
    return out;
  }
  window.CEMG={CLE,THEMES,DEFAUT,copie,lire,canal,pages,
    ecrire(s){ try{ localStorage.setItem(CLE,JSON.stringify(s)); }catch(e){} canal&&canal.postMessage({t:'etat',s}); },
    couleurs(s){ return s.theme==='perso'?s.perso:(THEMES[s.theme]||THEMES.bronze).c; }};
})();
