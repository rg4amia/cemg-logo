import { useState } from 'react'
import visuel from '../assets/gaou-visuel.webp'
import blanc from '../assets/cemg-embleme-blanc.svg'
import petroleR from '../assets/tshirt-petrole-recto.webp'
import petroleV from '../assets/tshirt-petrole-verso.webp'
import noirR from '../assets/tshirt-noir-recto.webp'
import noirV from '../assets/tshirt-noir-verso.webp'
import blancR from '../assets/tshirt-blanc-recto.webp'
import blancV from '../assets/tshirt-blanc-verso.webp'
import { Meta } from '../composants/Commun'
import { tshirt } from '../contenu'
import { lienWhatsApp } from '../outils'

const COULEURS = { petrole: ['Pétrole', petroleR, petroleV], noir: ['Noir', noirR, noirV], blanc: ['Blanc', blancR, blancV] }

export default function Gaou() {
  const [couleur, setCouleur] = useState('petrole'), [taille, setTaille] = useState('L')
  const [nom, recto, verso] = COULEURS[couleur]
  return (
    <div className="page-gaou">
      <Meta page="Gaou de Jésus" texte="La campagne d’évangélisation du Centre dans les rues de Bonoua, et son t-shirt." />
      <section className="affiche">
        <img className="filigrane" src={blanc} alt="" />
        <div className="cadre">
          <div><h1><img src={visuel} alt="Gaou de Jésus, lui seul sauve. Actes 4:12" width="900" height="1856" fetchPriority="high" /></h1><p>Des croyants assez « gaous » pour parler de Jésus à tout le monde, partout, sans avoir honte.</p></div>
          <img className="porte" src={noirR} alt="T-shirt noir de la campagne" width="900" height="1069" />
        </div>
      </section>
      <section className="bloc"><div className="cadre deux haut">
        <h2>Gaou, et<br />fier de l’être</h2>
        <div><blockquote>« Nous sommes fous à cause de Christ ; mais vous, vous êtes sages en Christ. »</blockquote><p className="reference">1 Corinthiens 4:10</p><p>En nouchi, le gaou est celui dont on se moque. Nous reprenons le mot à notre compte : si suivre Jésus passe pour une folie, nous voulons bien être ses gaous.</p></div>
      </div></section>
      <section className="bloc sable" id="tshirt"><div className="cadre deux">
        <div className="paire"><img src={verso} alt={`T-shirt ${nom.toLowerCase()}, verso : Christ, mon refuge`} width="900" height="1069" /><img src={recto} alt={`T-shirt ${nom.toLowerCase()}, recto : Gaou de Jésus, lui seul sauve`} width="900" height="1069" /></div>
        <div>
          <h2>Le t-shirt de<br />la campagne</h2><p>Au recto, « Gaou de Jésus, lui seul sauve ». Au verso, « Christ, mon refuge ».</p>
          <fieldset className="pastilles"><legend>Couleur : {nom}</legend>{Object.entries(COULEURS).map(([k, [n]]) => <label key={k} className={k}><input type="radio" name="couleur" checked={k === couleur} onChange={() => setCouleur(k)} aria-label={n} /></label>)}</fieldset>
          <fieldset className="tailles"><legend>Taille</legend>{tshirt.tailles.map(t => <label key={t}><input type="radio" name="taille" checked={t === taille} onChange={() => setTaille(t)} /><span>{t}</span></label>)}</fieldset>
          {tshirt.prix ? <p className="prix">{tshirt.prix}</p> : <p>Le prix et le retrait vous sont confirmés dans la conversation.</p>}
          <a className="bouton petrole" target="_blank" rel="noopener" href={lienWhatsApp(`Bonjour, je voudrais commander le t-shirt Gaou de Jésus.\nCouleur : ${nom}\nTaille : ${taille}\nQuantité : 1`)}>Commander sur WhatsApp</a>
        </div>
      </div></section>
      <section className="bloc"><div className="cadre"><h2>Trois façons de participer</h2>
        <div className="trois">
          <div><h3>Sortir avec l’équipe</h3><p>Rejoignez une sortie dans les rues de Bonoua. Nous vous préparons avant de partir.</p><a className="lien" target="_blank" rel="noopener" href={lienWhatsApp('Bonjour, je voudrais participer à une sortie Gaou de Jésus.\nNom : ')}>S’inscrire à une sortie</a></div>
          <div><h3>Prier</h3><p>Recevez les lieux et les noms à porter dans la prière avant chaque sortie.</p><a className="lien" target="_blank" rel="noopener" href={lienWhatsApp('Bonjour, je voudrais rejoindre le groupe de prière de la campagne Gaou de Jésus.\nNom : ')}>Rejoindre le groupe de prière</a></div>
          <div><h3>Inviter</h3><p>Partagez le visuel de la campagne et amenez un proche au prochain culte.</p><a className="lien" href="/gaou-de-jesus-visuel.png" download>Télécharger le visuel</a></div>
        </div></div></section>
    </div>
  )
}
