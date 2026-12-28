import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { Bandeau, Formulaire, Horaire } from '../composants/Commun'
import { programmes, seminaire } from '../contenu'
import { telephoneValide } from '../outils'

const FILTRES = ['Tous', ...programmes.map(p => p.filtre)]
const CHAMPS = [
  { nom: 'nom', label: 'Nom et prénoms', placeholder: 'Votre nom complet', autoComplete: 'name', manque: 'Écrivez votre nom.' },
  { nom: 'telephone', label: 'Téléphone', placeholder: '+225', type: 'tel', autoComplete: 'tel', manque: 'Écrivez votre numéro.', verifier: telephoneValide, invalide: 'Ce numéro semble incomplet.' },
  { nom: 'ville', label: 'Ville ou commune', placeholder: 'Bonoua', autoComplete: 'address-level2', manque: 'Écrivez votre ville ou commune.' },
  { nom: 'places', label: 'Nombre de places', type: 'number', min: 1, max: 50, defaultValue: 1, manque: 'Indiquez le nombre de places.', verifier: v => +v >= 1 && +v <= 50, invalide: 'Indiquez entre 1 et 50 places.' },
]
const composer = v => `Bonjour, je m’inscris au séminaire${seminaire.theme ? ` « ${seminaire.theme} »` : ''}.\nNom : ${v.nom}\nTéléphone : ${v.telephone}\nVille : ${v.ville}\nPlaces : ${v.places}`

export default function Programmes() {
  const { hash } = useLocation()
  const [filtre, setFiltre] = useState('Tous'), [ouvert, setOuvert] = useState(hash.slice(1))
  useEffect(() => { setOuvert(hash.slice(1)); setFiltre('Tous') }, [hash])
  const lignes = [['Thème', seminaire.theme], ['Orateur', seminaire.orateur], ['Dates', seminaire.dates], ['Lieu', seminaire.lieu], ['Participation', seminaire.participation]].filter(l => l[1])
  return (
    <>
      <Bandeau page="Programmes" titre="Programmes" texte="Cultes, séminaires, veillées : choisissez votre prochain rendez-vous." />
      <section className="bloc"><div className="cadre">
        <div className="filtres" role="group" aria-label="Filtrer les programmes">{FILTRES.map(f => <button key={f} aria-pressed={f === filtre} onClick={() => setFiltre(f)}>{f}</button>)}</div>
        <ul className="agenda grand">
          {programmes.filter(p => filtre === 'Tous' || p.filtre === filtre).map(p => (
            <li key={p.id} id={p.id}>
              <div className="rang"><span className="type">{p.type}</span><div><h2>{p.titre}</h2><p>{p.note}</p></div><Horaire quand={p.quand} sujet={p.titre} />
                <button className="lien" aria-expanded={ouvert === p.id} aria-controls={'d-' + p.id} aria-label={'Détails : ' + p.titre} onClick={() => setOuvert(ouvert === p.id ? '' : p.id)}>{ouvert === p.id ? 'Fermer' : 'Détails'}</button></div>
              <div className="details" id={'d-' + p.id} hidden={ouvert !== p.id}><p>{p.details}</p>{p.inscription && <a className="lien" href="#inscription">S’inscrire au séminaire</a>}</div>
            </li>
          ))}
        </ul>
      </div></section>
      <section className="bloc inscription" id="inscription"><div className="cadre deux">
        <div><h2>S’inscrire<br />au prochain<br />séminaire</h2>
          <p>L’inscription prend une minute.{seminaire.dates ? ' Nous vous confirmons votre place par WhatsApp ou par téléphone.' : ' Nous vous recontactons avec les dates, l’orateur et les modalités.'}</p>
          <dl>{lignes.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}</dl></div>
        <Formulaire className="papier" champs={CHAMPS} bouton="M’inscrire au séminaire" composer={composer} />
      </div></section>
    </>
  )
}
