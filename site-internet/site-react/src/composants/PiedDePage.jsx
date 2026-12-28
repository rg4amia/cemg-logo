import { Link } from 'react-router-dom'
import logo from '../assets/cemg-logo-blanc.svg'
import { centre } from '../contenu'
import { lienCarte, lienTel, lienWhatsApp } from '../outils'

export default function PiedDePage() {
  const { facebook, youtube } = centre.reseaux
  return (
    <footer>
      <div className="cadre pied">
        <Link to="/"><img src={logo} alt="Moisson Glorieuse, Centre d’Évangélisation" width="204" height="175" /></Link>
        <div><h2>Le site</h2><Link to="/le-centre">Le Centre</Link><Link to="/programmes">Programmes</Link><Link to="/predications">Prédications</Link><Link to="/gaou-de-jesus">Gaou de Jésus</Link><Link to="/contact">Contact</Link></div>
        <div><h2>Nous suivre</h2>{facebook && <a href={facebook}>Facebook</a>}{youtube && <a href={youtube}>YouTube</a>}<a href={lienWhatsApp('Bonjour, je vous écris depuis le site du Centre.')}>WhatsApp</a></div>
        <div><h2>Nous trouver</h2><a href={lienCarte}>{centre.adresse}</a><a href={lienTel}>{centre.telephone}</a></div>
      </div>
      <p className="cadre mention">{centre.nom}, {centre.ville}</p>
    </footer>
  )
}
