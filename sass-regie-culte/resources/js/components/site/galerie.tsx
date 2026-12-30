import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useState } from 'react';
import { bouton, Titre } from '@/components/site/kit';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogTitle,
} from '@/components/ui/dialog';

/* Captures produites par regie-culte/vente/film/galerie.js */
const groupes = [
    {
        nom: 'La régie, dans OBS',
        texte: 'Le panneau que le technicien utilise pendant le culte.',
        grille: 'grid-cols-2 lg:grid-cols-3',
        cadre: 'aspect-square object-top',
        photos: [
            ['regie-verset', 'Chercher et afficher un verset'],
            ['regie-louange', 'Paroles des chants, strophe par strophe'],
            ['regie-orateur', 'Nom de l’orateur'],
            ['regie-style', 'Style des versets avec aperçu'],
            ['regie-eglise', 'Logo et couleurs de votre église'],
            ['regie-ecrans', 'Générique et compte à rebours'],
        ],
    },
    {
        nom: 'Ce que voit le public',
        texte: 'Le résultat à l’antenne, avec une église d’exemple.',
        grille: 'sm:grid-cols-2 lg:grid-cols-3',
        cadre: 'aspect-video',
        photos: [
            ['antenne-verset', 'Verset à l’écran'],
            ['antenne-orateur', 'Orateur et bandeau du programme'],
            ['antenne-louange', 'Paroles pendant la louange'],
            ['antenne-generique', 'Générique d’ouverture'],
            ['antenne-infos', 'Programme de la semaine'],
            ['antenne-fin', 'Écran de fin avec codes QR'],
        ],
    },
];

const photos = groupes.flatMap((g) => g.photos);
const source = (nom: string) => `/images/galerie/${nom}.jpg`;

export default function Galerie() {
    const [ouverte, setOuverte] = useState<number | null>(null);
    const avancer = (pas: number) =>
        setOuverte((i) =>
            i === null ? i : (i + pas + photos.length) % photos.length,
        );

    return (
        <section id="galerie" className="bg-white px-4 py-16 md:px-10">
            <div className="mx-auto max-w-6xl space-y-10">
                <Titre>La régie en images</Titre>
                {groupes.map((groupe) => (
                    <div key={groupe.nom} className="space-y-4">
                        <div>
                            <h3 className="text-2xl font-bold">{groupe.nom}</h3>
                            <p className="font-medium">{groupe.texte}</p>
                        </div>
                        <ul className={`grid gap-4 ${groupe.grille}`}>
                            {groupe.photos.map(([nom, legende]) => (
                                <li key={nom}>
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setOuverte(
                                                photos.findIndex(
                                                    (p) => p[0] === nom,
                                                ),
                                            )
                                        }
                                        className="block w-full cursor-zoom-in overflow-hidden rounded-[20px] border border-carbon bg-sky-wash text-left transition-transform hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-carbon"
                                    >
                                        <img
                                            src={source(nom)}
                                            alt={legende}
                                            loading="lazy"
                                            className={`w-full border-b border-carbon object-cover ${groupe.cadre}`}
                                        />
                                        <span className="block p-3 text-sm font-bold">
                                            {legende}
                                        </span>
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </div>
                ))}
            </div>

            <Dialog
                open={ouverte !== null}
                onOpenChange={(etat) => !etat && setOuverte(null)}
            >
                {ouverte !== null && (
                    <DialogContent
                        className="clair max-h-[95svh] w-[calc(100vw-1rem)] max-w-none justify-items-center rounded-[20px] bg-white p-4 text-carbon sm:w-fit sm:min-w-md sm:max-w-5xl"
                        onKeyDown={(e) => {
                            if (e.key === 'ArrowLeft') {
                                avancer(-1);
                            }

                            if (e.key === 'ArrowRight') {
                                avancer(1);
                            }
                        }}
                    >
                        <DialogTitle className="px-8 text-center text-base">
                            {photos[ouverte][1]}
                        </DialogTitle>
                        <DialogDescription className="sr-only">
                            Photo {ouverte + 1} sur {photos.length}. Les flèches
                            du clavier changent de photo.
                        </DialogDescription>
                        <img
                            src={source(photos[ouverte][0])}
                            alt={photos[ouverte][1]}
                            className="max-h-[70svh] max-w-full rounded-[16px] border border-carbon object-contain"
                        />
                        <div className="flex items-center gap-4 text-sm font-bold whitespace-nowrap">
                            <button
                                type="button"
                                className={bouton()}
                                onClick={() => avancer(-1)}
                                aria-label="Photo précédente"
                            >
                                <ChevronLeft className="size-4" />
                            </button>
                            {ouverte + 1} / {photos.length}
                            <button
                                type="button"
                                className={bouton()}
                                onClick={() => avancer(1)}
                                aria-label="Photo suivante"
                            >
                                <ChevronRight className="size-4" />
                            </button>
                        </div>
                    </DialogContent>
                )}
            </Dialog>
        </section>
    );
}
