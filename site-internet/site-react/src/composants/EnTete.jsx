import { useEffect, useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import embleme from '../assets/cemg-embleme-blanc.svg'

const LIENS = [['/le-centre', 'Le Centre'], ['/programmes', 'Programmes'], ['/predications', 'Prédications'], ['/gaou-de-jesus', 'Gaou de Jésus'], ['/contact', 'Contact']]

/* Remonte a chaque changement de page (key dans App) : le menu mobile se referme donc seul */
export default function EnTete() {
  const [ouvert, setOuvert] = useState(false)
  useEffect(() => {
    if (!ouvert) return
    const fermer = e => e.key === 'Escape' && setOuvert(false)
    document.body.classList.add('fige')
    addEventListener('keydown', fermer)
    return () => { document.body.classList.remove('fige'); removeEventListener('keydown', fermer) }
  }, [ouvert])
  return (
    <header className={'entete' + (ouvert ? ' ouvert' : '')}>
      <Link className="marque" to="/" aria-label="Moisson Glorieuse, accueil">
        <img src={embleme} alt="" width="66" height="45" />
        <span><b>MOISSON GLORIEUSE</b><small>CENTRE D’ÉVANGÉLISATION</small></span>
      </Link>
      <button className="menu" aria-expanded={ouvert} aria-controls="navigation" aria-label={ouvert ? 'Fermer le menu' : 'Ouvrir le menu'} onClick={() => setOuvert(!ouvert)}><i /><i /><i /></button>
      <nav id="navigation" aria-label="Menu principal">
        {LIENS.map(([vers, nom]) => <NavLink key={vers} to={vers} onClick={() => setOuvert(false)}>{nom}</NavLink>)}
        <Link className="bouton rouge point" to="/predications" onClick={() => setOuvert(false)}>Suivre le direct</Link>
      </nav>
    </header>
  )
}
