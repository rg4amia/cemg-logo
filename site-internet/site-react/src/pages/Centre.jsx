import bible from '../assets/bible.webp'
import logoBronze from '../assets/cemg-logo-bronze.svg'
import { Bandeau, Tuile } from '../composants/Commun'
import { fondateur, galerie, logo, mission } from '../contenu'

export default function Centre() {
  return (
    <>
      <Bandeau page="Le Centre" titre={<>Une église née<br />pour la moisson</>} texte="Le Centre d’Évangélisation La Moisson Glorieuse annonce Jésus-Christ à Bonoua et au-delà." />
      <section className="bloc"><div className="cadre deux fondateur">
        <Tuile photo={fondateur.photo} alt={fondateur.nom} />
        <div>
          <h2 className="serre">{fondateur.nom}</h2><p className="role">{fondateur.titre}</p>
          {fondateur.biographie.map(t => <p key={t}>{t}</p>)}
          <hr /><h3>Notre mission</h3><p className="chapo">{mission}</p>
        </div>
      </div></section>
      <section className="bloc sable"><div className="cadre">
        <h2>Ce que dit notre logo</h2>
        <div className="deux"><img className="logo-sens" src={logoBronze} alt="Logo Moisson Glorieuse : une croix, un globe, deux épis et un livre ouvert" loading="lazy" />
          <dl className="sens">{logo.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}</dl></div>
      </div></section>
      <section className="bloc"><div className="cadre">
        <h2>La vie du Centre{galerie.every(g => g.photo) && ' en images'}</h2>
        <div className="mosaique"><Tuile {...galerie[0]} /><Tuile {...galerie[1]} couleur="bronze" /><Tuile {...galerie[2]} couleur="petrole" /><Tuile photo={bible} titre="La Parole" alt="Une Bible posée sur une table en bois" /></div>
      </div></section>
    </>
  )
}
