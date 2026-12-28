import { useState } from 'react'
import blanc from '../assets/cemg-embleme-blanc.svg'
import bronze from '../assets/cemg-embleme-bronze.svg'
import { centre } from '../contenu'
import { lienWhatsApp } from '../outils'

export const Meta = ({ page, texte }) => (<><title>{page ? `${page} | Moisson Glorieuse, Bonoua` : 'Moisson Glorieuse, Centre d’Évangélisation à Bonoua'}</title><meta name="description" content={texte} /></>)

/* La courbe du livre ouvert, reprise du logo */
export const Livre = () => (
  <svg className="livre" viewBox="0 0 1200 96" preserveAspectRatio="none" aria-hidden="true">
    <path className="or" d="M0 35C210 -10 455 -28 600 66C745 -28 990 -10 1200 35V97H0Z" />
    <path className="nuit" d="M0 36C210 -3 455 -20 600 71C745 -20 990 -3 1200 36V97H0Z" />
    <path className="papier" d="M0 48C210 5 455 -8 600 78C745 -8 990 5 1200 48V97H0Z" />
  </svg>
)

export const Bandeau = ({ page, titre, texte }) => (
  <section className="bandeau">
    <Meta page={page} texte={texte} />
    <img className="filigrane" src={bronze} alt="" />
    <div className="cadre"><h1>{titre}</h1><p>{texte}</p></div>
    <Livre />
  </section>
)

export const Horaire = ({ quand, sujet }) => quand
  ? <span className="quand">{quand}</span>
  : <a className="quand" href={lienWhatsApp(`Bonjour, je voudrais connaître le jour et l’heure : ${sujet}.`)}>Demander l’horaire</a>

/* Photo du Centre, ou panneau a l'embleme tant qu'elle n'est pas fournie */
export const Tuile = ({ photo, titre, couleur = 'brun', alt }) => photo
  ? <figure className="tuile"><img src={photo} alt={alt || titre} loading="lazy" />{titre && <figcaption>{titre}</figcaption>}</figure>
  : <figure className={'tuile vide ' + couleur}><img src={couleur === 'brun' ? bronze : blanc} alt="" />{titre && <figcaption>{titre}</figcaption>}</figure>

/* Le site n'a pas de serveur : le formulaire prepare un message WhatsApp que la personne envoie elle-meme */
export function Formulaire({ champs, bouton, composer, className = '' }) {
  const [erreurs, setErreurs] = useState({}), [lien, setLien] = useState('')
  const envoyer = e => {
    e.preventDefault()
    const v = Object.fromEntries([...new FormData(e.currentTarget)].map(([k, x]) => [k, x.trim()])), err = {}
    champs.forEach(c => { if (!v[c.nom] && !c.facultatif) err[c.nom] = c.manque; else if (c.verifier && v[c.nom] && !c.verifier(v[c.nom])) err[c.nom] = c.invalide })
    setErreurs(err); setLien('')
    const premier = champs.find(c => err[c.nom])
    if (premier) return e.currentTarget.elements[premier.nom].focus()
    const url = lienWhatsApp(composer(v)); setLien(url); window.open(url, '_blank', 'noopener')
  }
  return (
    <form className={'formulaire ' + className} onSubmit={envoyer} noValidate>
      {champs.map(({ nom, label, long, facultatif, manque, invalide, verifier, ...reste }) => {
        const Champ = long ? 'textarea' : 'input'
        return (
          <label key={nom}>{label}
            <Champ name={nom} {...reste} aria-invalid={!!erreurs[nom]} aria-describedby={erreurs[nom] ? 'err-' + nom : undefined} />
            {erreurs[nom] && <span className="erreur" id={'err-' + nom}>{erreurs[nom]}</span>}
          </label>
        )
      })}
      <button className="bouton bronze">{bouton}</button>
      <p className="aide" role="status">{lien
        ? <>Votre message est prêt dans WhatsApp : appuyez sur Envoyer. Rien ne s’est ouvert ? <a href={lien}>Ouvrir WhatsApp</a> ou appelez le {centre.telephone}.</>
        : 'Votre message s’ouvrira dans WhatsApp, prêt à envoyer.'}</p>
    </form>
  )
}
