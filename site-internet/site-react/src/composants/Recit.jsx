import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Livre } from './Commun'
import { logo } from '../contenu'

/* L'accueil anime : une sequence d'images 3D (dossier animation) avance ou recule avec le defilement.
   Chaque etape apparait entre "de" et "a", en fraction du film (0 = haut de page, 1 = embleme complet). */
const FORMATS = { ordi: { nb: 121, l: 1600, h: 900 }, mobile: { nb: 91, l: 720, h: 1560 } }
const PORTRAIT = '(max-aspect-ratio: 1/1)'
const PAUSE = .93 // la fin du defilement laisse l'embleme immobile
const ETAPES = [['Le livre', .15, .34], ['Les épis', .41, .55], ['Le globe', .62, .75], ['La croix', .80, .89]]
  .map(([nom, de, a]) => ({ nom, de, a, texte: logo.find(([t]) => t === nom)?.[1] }))

const image = (format, i) => `/moisson/${format}/${String(i).padStart(3, '0')}.webp`
const borne = x => Math.max(0, Math.min(1, x))

/* Mouvement reduit, economie de donnees ou reseau tres lent : on montre une image fixe */
const immobile = () => matchMedia('(prefers-reduced-motion: reduce)').matches || !!navigator.connection?.saveData || /2g/.test(navigator.connection?.effectiveType || '')

/* Une image sur 16, puis sur 8, 4, 2 : le film est utilisable avant d'etre entierement charge */
function ordre(nb) {
  const vus = new Set([0, nb - 1])
  for (let pas = 16; pas >= 1; pas /= 2) for (let i = 0; i < nb; i += pas) vus.add(i)
  return [...vus]
}

export default function Recit({ children }) {
  const section = useRef(null), toile = useRef(null)
  const [fixe] = useState(immobile)
  const [format, setFormat] = useState(() => matchMedia(PORTRAIT).matches ? 'mobile' : 'ordi')

  useEffect(() => {
    const m = matchMedia(PORTRAIT), suivre = () => setFormat(m.matches ? 'mobile' : 'ordi')
    m.addEventListener('change', suivre)
    return () => m.removeEventListener('change', suivre)
  }, [])

  useEffect(() => {
    if (fixe) return
    const { nb, l, h } = FORMATS[format], zone = section.current, ctx = toile.current.getContext('2d')
    const blocs = [...zone.querySelectorAll('[data-de]')].map(el => ({ el, de: +el.dataset.de, a: +el.dataset.a }))
    const images = [], file = ordre(nb)
    let actif = true, trame = 0, p = -1, dessinee = -1

    const cible = () => borne(-zone.getBoundingClientRect().top / (zone.offsetHeight - innerHeight) / PAUSE)

    const dessiner = () => {
      const voulue = Math.round(p * (nb - 1))
      let i = voulue
      for (let d = 0; d < nb && !images[i]; d++) i = images[voulue - d] ? voulue - d : voulue + d
      if (!images[i] || i === dessinee) return
      ctx.drawImage(images[i], 0, 0, l, h); dessinee = i
    }

    const avancer = () => {
      trame = 0
      const c = cible(), avant = p
      p = p < 0 || Math.abs(c - p) < .0004 ? c : p + (c - p) * .16
      dessiner()
      if (p !== avant) blocs.forEach(({ el, de, a }) => {
        const o = Math.min(de <= 0 ? 1 : borne((p - de) / .03 + 1), a >= 1 ? 1 : borne((a - p) / .03 + 1))
        el.style.opacity = o
        el.style.visibility = o ? 'visible' : 'hidden'
        el.style.transform = `translateY(${(1 - o) * (p < de ? 26 : -26)}px)`
      })
      if (p !== c) demander()
    }
    const demander = () => { trame ||= requestAnimationFrame(avancer) }

    const charger = async () => {
      while (actif && file.length) {
        const i = file.shift(), img = new Image()
        img.src = image(format, i)
        try { await img.decode() } catch { continue }
        if (!actif) return
        images[i] = img; demander()
      }
    }
    for (let k = 0; k < 6; k++) charger()

    demander()
    addEventListener('scroll', demander, { passive: true })
    addEventListener('resize', demander)
    return () => { actif = false; cancelAnimationFrame(trame); removeEventListener('scroll', demander); removeEventListener('resize', demander) }
  }, [fixe, format])

  const { nb, l, h } = FORMATS[format]
  const passer = () => document.getElementById('suite')?.scrollIntoView({ behavior: 'instant' })

  if (fixe) return (
    <>
      <section className="recit fixe">
        <div className="scene">
          <img className="toile" src={image(format, 0)} alt="" width={l} height={h} fetchPriority="high" />
          <div className="etape debut"><div className="cadre">{children}</div></div>
          <Livre />
        </div>
      </section>
      <span id="suite" />
    </>
  )

  return (
    <>
      <section className="recit" ref={section}>
        <div className="scene">
          <img className="toile" src={image(format, 0)} alt="" width={l} height={h} fetchPriority="high" />
          <canvas className="toile" key={format} ref={toile} width={l} height={h} aria-hidden="true" />
          <div className="etape debut" data-de="0" data-a=".05"><div className="cadre">{children}</div></div>
          {ETAPES.map(e => (
            <div className="etape" key={e.nom} data-de={e.de} data-a={e.a}><div className="cadre"><h2>{e.nom}</h2><p>{e.texte}</p></div></div>
          ))}
          <div className="etape fin" data-de=".97" data-a="1"><div className="cadre"><h2>Moisson Glorieuse</h2><Link className="bouton ble" to="/le-centre">Découvrir le Centre</Link></div></div>
          <button className="passer" onClick={passer}>Passer l’animation</button>
          <Livre />
        </div>
      </section>
      <span id="suite" />
    </>
  )
}
