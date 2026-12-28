import { useState } from 'react'
import attente from '../assets/attente.webp'
import poster from '../assets/direct.webp'
import { Horaire, Livre, Meta } from '../composants/Commun'
import Cartes from '../composants/Predication'
import { direct, predications } from '../contenu'

const plat = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/œ/g, 'oe').replace(/’/g, "'")
const source = direct.video ? `https://www.youtube-nocookie.com/embed/${direct.video}?autoplay=1` : direct.chaine ? `https://www.youtube-nocookie.com/embed/live_stream?channel=${direct.chaine}&autoplay=1` : ''

function Lecteur() {
  const [lance, setLance] = useState(false)
  if (lance) return <iframe className="video" src={source} title={direct.titre} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen />
  if (source) return <button className="ecran" onClick={() => setLance(true)} aria-label="Lancer la vidéo"><img src={poster} alt="" width="1920" height="1080" /><i className="lecture" /></button>
  return <div className="ecran"><img src={attente} alt="Moisson Glorieuse, Centre d’Évangélisation. Culte : La moisson est grande" width="1920" height="1080" /></div>
}

export default function Predications() {
  const [cherche, setCherche] = useState(''), [nombre, setNombre] = useState(6), [partage, setPartage] = useState('')
  const videos = predications.some(p => p.video)
  const mots = plat(cherche).split(/\s+/).filter(Boolean)
  const trouves = predications.map((p, i) => ({ p, i })).filter(({ p }) => { const t = plat([p.reference, p.titre, p.orateur, p.date, p.verset, p.texte].join(' ')); return mots.every(m => t.includes(m)) })
  const partager = async () => {
    const d = { title: direct.titre, text: 'Suivez le culte de la Moisson Glorieuse en direct.', url: location.origin + '/predications' }
    try { if (navigator.share) await navigator.share(d); else { await navigator.clipboard.writeText(d.url); setPartage('Lien copié') } }
    catch (e) { if (e.name !== 'AbortError') setPartage(d.url) }
  }
  return (
    <>
      <Meta page="Prédications" texte="Le direct du culte et les textes à méditer du Centre d’Évangélisation La Moisson Glorieuse." />
      <section className="bandeau antenne">
        <div className="cadre">
          <Lecteur />
          <div>
            {direct.enCours ? <span className="etiquette point">En direct</span> : <span className="etiquette calme">Prochain direct</span>}
            <h1>{direct.titre}</h1>
            <p>{direct.type}, avec {direct.orateur}</p>
            {!direct.enCours && <p><Horaire quand={direct.quand} sujet="prochain culte en direct" /></p>}
            <hr /><h2>Verset du message</h2><blockquote>« {direct.verset} »</blockquote><p>{direct.reference}</p>
            <button className="bouton contour plein" onClick={partager}>Partager le direct</button><p className="aide" role="status">{partage}</p>
          </div>
        </div>
        <Livre />
      </section>
      <section className="bloc" id="revoir"><div className="cadre">
        <div className="titre-lien"><h2>{videos ? 'Revoir les prédications' : 'La Parole à méditer'}</h2>
          <input type="search" aria-label="Rechercher" placeholder={videos ? 'Rechercher un thème, un verset, un orateur' : 'Rechercher un thème, un verset'} value={cherche} onChange={e => { setCherche(e.target.value); setNombre(6) }} /></div>
        {trouves.length ? <Cartes liste={trouves.slice(0, nombre)} /> : <p role="status">Aucun résultat pour « {cherche} ». Essayez un mot plus court, comme « grâce » ou « Jean ».</p>}
        {trouves.length > nombre && <p className="centre"><button className="bouton bronze" onClick={() => setNombre(nombre + 6)}>{videos ? 'Afficher plus de prédications' : 'Afficher plus de textes'}</button></p>}
      </div></section>
    </>
  )
}
