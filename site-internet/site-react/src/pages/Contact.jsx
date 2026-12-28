import { Bandeau, Formulaire } from '../composants/Commun'
import { centre } from '../contenu'
import { lienCarte, lienTel, lienWhatsApp, telephoneValide } from '../outils'

const CHAMPS = [
  { nom: 'nom', label: 'Nom et prénoms', placeholder: 'Votre nom complet', autoComplete: 'name', manque: 'Écrivez votre nom.' },
  { nom: 'telephone', label: 'Téléphone', placeholder: '+225', type: 'tel', autoComplete: 'tel', manque: 'Écrivez votre numéro.', verifier: telephoneValide, invalide: 'Ce numéro semble incomplet.' },
  { nom: 'sujet', label: 'Sujet (facultatif)', placeholder: 'Demande de prière', facultatif: true },
  { nom: 'message', label: 'Message', placeholder: 'Écrivez ici', long: true, rows: 6, manque: 'Écrivez votre message.' },
]
const composer = v => `Bonjour,\n${v.message}\n\nSujet : ${v.sujet || 'Message depuis le site'}\nNom : ${v.nom}\nTéléphone : ${v.telephone}`

export default function Contact() {
  return (
    <>
      <Bandeau page="Contact" titre="Parlons-nous" texte="Une question, un sujet de prière, une première visite : écrivez ou appelez." />
      <section className="bloc"><div className="cadre deux haut">
        <div>
          <h2 className="serre">Nous trouver</h2><p className="chapo">{centre.adresse}</p>
          <iframe className="carte-plan" title="Carte de Bonoua" loading="lazy" referrerPolicy="no-referrer" src={`https://maps.google.com/maps?q=${encodeURIComponent(centre.carte)}&z=${centre.carteExacte ? 17 : 14}&hl=fr&output=embed`} />
          {!centre.carteExacte && <p className="aide">La carte montre la ville de Bonoua. Au Barrage, continuez tout droit après Lantene.</p>}
          <a className="lien" href={lienCarte}>Voir l’itinéraire</a>
          <h2 className="serre espace">Nous appeler</h2><p><a className="numero" href={lienTel}>{centre.telephone}</a></p><a className="lien" href={lienWhatsApp('Bonjour, je vous écris depuis le site du Centre.')}>Écrire sur WhatsApp</a>
        </div>
        <div className="encart"><h2>Envoyer un message</h2><Formulaire champs={CHAMPS} bouton="Envoyer le message" composer={composer} /></div>
      </div></section>
    </>
  )
}
