import { useEffect, useRef, useState } from 'react'
import blanc from '../assets/cemg-embleme-blanc.svg'

const COULEURS = ['bronze', 'petrole', 'brun', 'brun', 'bronze', 'petrole']
export const infos = p => [p.orateur, p.date, p.duree].filter(Boolean).join(', ') || 'Verset et méditation'

function Fiche({ p, fermer }) {
  const ref = useRef(null)
  useEffect(() => { const d = ref.current; if (!d.open) d.showModal() }, [])
  return (
    <dialog ref={ref} className="fiche" aria-labelledby="fiche-titre" onClose={fermer} onClick={e => e.target === ref.current && ref.current.close()}>
      <div className="fiche-corps">
        <button className="fermer" onClick={() => ref.current.close()} aria-label="Fermer">✕</button>
        {p.video && <iframe className="video" src={`https://www.youtube-nocookie.com/embed/${p.video}`} title={p.titre} allow="encrypted-media; picture-in-picture" allowFullScreen />}
        <h2 id="fiche-titre">{p.titre}</h2>
        {(p.orateur || p.date) && <p className="discret">{infos(p)}</p>}
        <blockquote>« {p.verset} »</blockquote>
        <p className="reference">{p.reference}</p>
        <p>{p.texte}</p>
      </div>
    </dialog>
  )
}

export default function Cartes({ liste }) {
  const [choix, setChoix] = useState(null)
  return (
    <>
      <div className="cartes">
        {liste.map(({ p, i }) => (
          <button key={p.reference} className="carte" onClick={() => setChoix(p)}>
            <span className={'vignette ' + COULEURS[i % 6]}><img src={blanc} alt="" /><b>{p.reference}</b></span>
            <strong>{p.titre}</strong><small>{infos(p)}</small>
          </button>
        ))}
      </div>
      {choix && <Fiche p={choix} fermer={() => setChoix(null)} />}
    </>
  )
}
