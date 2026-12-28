import { centre } from './contenu'

export const lienTel = 'tel:' + centre.telephone.replace(/\s/g, '')
export const lienCarte = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(centre.carteExacte ? centre.carte : 'Bonoua Barrage, Côte d’Ivoire')
export const lienWhatsApp = texte => `https://wa.me/${centre.whatsapp}?text=${encodeURIComponent(texte)}`
/* 01 41 57 31 76, +225..., ou un numero etranger */
export const telephoneValide = t => { const n = t.replace(/\D/g, ''); return n.length >= 8 && n.length <= 15 }
