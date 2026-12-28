import { useEffect } from 'react'
import { Link, Route, Routes, useLocation } from 'react-router-dom'
import EnTete from './composants/EnTete'
import PiedDePage from './composants/PiedDePage'
import { Bandeau } from './composants/Commun'
import Accueil from './pages/Accueil'
import Centre from './pages/Centre'
import Programmes from './pages/Programmes'
import Predications from './pages/Predications'
import Gaou from './pages/Gaou'
import Contact from './pages/Contact'

/* Nouvelle page : on repart du haut, ou de l'ancre demandee */
function Defilement() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    const cible = hash && document.getElementById(decodeURIComponent(hash.slice(1)))
    if (cible) cible.scrollIntoView()
    else window.scrollTo(0, 0)
  }, [pathname, hash])
  return null
}

const Introuvable = () => (
  <>
    <Bandeau page="Page introuvable" titre="Cette page n’existe pas" texte="Le lien est peut-être ancien. Repartez de l’accueil, tout y est." />
    <section className="bloc"><div className="cadre"><Link className="bouton bronze" to="/">Revenir à l’accueil</Link></div></section>
  </>
)

export default function App() {
  const { pathname } = useLocation()
  return (
    <>
      <a className="evitement" href="#contenu">Aller au contenu</a>
      <Defilement />
      <EnTete key={pathname} />
      <main id="contenu" tabIndex={-1}>
        <Routes>
          <Route path="/" element={<Accueil />} />
          <Route path="/le-centre" element={<Centre />} />
          <Route path="/programmes" element={<Programmes />} />
          <Route path="/predications" element={<Predications />} />
          <Route path="/gaou-de-jesus" element={<Gaou />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="*" element={<Introuvable />} />
        </Routes>
      </main>
      <PiedDePage />
    </>
  )
}
