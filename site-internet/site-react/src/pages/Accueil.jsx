import { Link } from 'react-router-dom'
import ecran from '../assets/direct.webp'
import carte from '../assets/accueil-carte.webp'
import recto from '../assets/tshirt-blanc-recto.webp'
import verso from '../assets/tshirt-noir-verso.webp'
import blanc from '../assets/cemg-embleme-blanc.svg'
import { Horaire, Meta } from '../composants/Commun'
import Cartes from '../composants/Predication'
import Recit from '../composants/Recit'
import { centre, direct, predications, programmes } from '../contenu'
import { lienCarte, lienTel } from '../outils'

export default function Accueil() {
  const rdv = ['culte', 'etude', 'seminaire'].map(id => programmes.find(p => p.id === id))
  return (
    <>
      <Meta texte="Centre d’Évangélisation La Moisson Glorieuse, à Bonoua en Côte d’Ivoire : cultes, séminaires, veillées de prière et campagne Gaou de Jésus." />
      <Recit>
        <h1>La moisson<br />est grande.</h1>
        <p>Bienvenue au Centre d’Évangélisation La Moisson Glorieuse, à Bonoua.</p>
        <div className="boutons"><Link className="bouton ble" to="/programmes">Voir les programmes</Link><Link className="bouton contour" to="/contact">Venir nous voir</Link></div>
      </Recit>

      <section className="bloc"><div className="cadre deux">
        <div>
          <h2>Vivez le culte<br />en direct</h2>
          <p>Le culte et les séminaires sont filmés et diffusés ici, avec les versets affichés à l’écran.</p>
          <h3 className="serre">Prochain direct</h3>
          <p><Horaire quand={direct.quand} sujet="prochain culte en direct" /></p>
          <Link className="bouton rouge point" to="/predications">Suivre le direct</Link>
        </div>
        <Link className="ecran" to="/predications" aria-label="Aller au direct"><img src={ecran} alt="Aperçu de la diffusion du culte" width="1920" height="1080" loading="lazy" /><i className="lecture" /></Link>
      </div></section>

      <section className="bloc sable"><div className="cadre">
        <h2 className="large">Annoncer l’Évangile, former des disciples, baptiser les croyants</h2>
        <div className="deux">
          <blockquote>« Allez, faites de toutes les nations des disciples, les baptisant au nom du Père, du Fils et du Saint-Esprit. »</blockquote>
          <div><p className="reference">Matthieu 28:19</p><p>Ce verset accompagne le Centre depuis son premier logo. Il résume tout ce que nous faisons.</p><Link className="lien" to="/le-centre">Découvrir le Centre</Link></div>
        </div>
      </div></section>

      <section className="bloc"><div className="cadre">
        <div className="titre-lien"><h2>Nos rendez-vous</h2><Link className="lien" to="/programmes">Tout l’agenda</Link></div>
        <ul className="agenda">
          {rdv.map(p => <li key={p.id}><div className="rang"><span className="type">{p.type}</span><div><h3>{p.court}</h3><p>{p.note}</p></div><Horaire quand={p.quand} sujet={p.titre} /><Link className="lien" to={'/programmes#' + p.id} aria-label={'Détails : ' + p.type}>Détails</Link></div></li>)}
        </ul>
      </div></section>

      <section className="campagne">
        <img className="filigrane gauche" src={blanc} alt="" />
        <div className="cadre">
          <div><h2>Gaou de<br />Jésus</h2><p className="cite">« Nous sommes fous à cause de Christ. »<br />1 Corinthiens 4:10</p><p>Notre campagne d’évangélisation descend dans la rue. Portez le message, rejoignez l’équipe.</p><Link className="bouton ambre" to="/gaou-de-jesus">Rejoindre la campagne</Link></div>
          <div className="paire"><img src={verso} alt="T-shirt noir, verso : Christ, mon refuge" width="900" height="1069" loading="lazy" /><img src={recto} alt="T-shirt blanc, recto : Gaou de Jésus, lui seul sauve" width="900" height="1069" loading="lazy" /></div>
        </div>
      </section>

      <section className="bloc"><div className="cadre">
        <div className="titre-lien"><h2>{predications.some(p => p.video) ? 'Dernières prédications' : 'La Parole à méditer'}</h2><Link className="lien" to="/predications#revoir">Tout voir</Link></div>
        <Cartes liste={predications.slice(0, 3).map((p, i) => ({ p, i }))} />
      </div></section>

      <section className="venir"><img className="fond" src={carte} alt="" loading="lazy" />
        <div className="kraft"><h2>Venez comme vous êtes</h2><p>{centre.adresse}<br /><a href={lienTel}>{centre.telephone}</a></p><a className="bouton nuit" href={lienCarte}>Voir l’itinéraire</a></div>
      </section>
    </>
  )
}
