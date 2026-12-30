import { Head, Link, usePage } from '@inertiajs/react';
import { BookOpen, Check, Church, Mic, Music, Radio } from 'lucide-react';
import {
    bouton,
    Carte,
    fcfa,
    Ruban,
    Sticker,
    Titre,
} from '@/components/site/kit';
import { create as commander } from '@/routes/commandes';
import type { Offre } from '@/types';

const fonctions = [
    [
        'bg-lavender',
        BookOpen,
        'Versets à l’écran',
        '9 Bibles disponibles sans Internet. Tapez la référence, elle s’affiche.',
    ],
    [
        'bg-mint',
        Music,
        'Paroles des chants',
        'Collez le texte, cliquez sur la strophe chantée.',
    ],
    [
        'bg-sunburst',
        Mic,
        'Orateur et annonces',
        'Nom de l’orateur, programme, bandeau et compte à rebours.',
    ],
    [
        'bg-sky-wash',
        Radio,
        'Direct',
        'YouTube, Facebook ou TikTok, piloté depuis OBS.',
    ],
] as const;

export default function Welcome({ offres }: { offres: Offre[] }) {
    const { regie } = usePage().props;
    const moyens = [
        [
            'Mobile money en ligne',
            'Payez par Paystack : vos fichiers partent dès la confirmation.',
        ],
        [
            'Transfert direct',
            `Envoyez le montant au ${regie.numero} (${regie.moyensTransfert}), puis déposez la capture du reçu. ${regie.livraisonAuto ? 'Le mail d’installation part aussitôt.' : 'Le mail d’installation part après vérification.'}`,
        ],
        [
            'Espèces',
            `Appelez le ${regie.numero}. Les fichiers sont envoyés à l’encaissement.`,
        ],
    ];

    return (
        <>
            <Head title="L’habillage télé de votre culte" />

            <section className="relative bg-sky-wash px-4 pt-10 pb-20 text-center">
                <Ruban className="top-24 h-80" />
                <Sticker className="top-6 left-[6%] -rotate-12 bg-ember text-white">
                    <Church />
                </Sticker>
                <Sticker className="top-40 right-[5%] rotate-12 bg-sunburst">
                    <BookOpen />
                </Sticker>
                <Titre className="text-[clamp(5rem,22vw,17rem)] leading-[0.9]">
                    <span className="block">Régie</span>
                    <span className="block">Culte</span>
                </Titre>
                <p className="relative mx-auto mt-6 max-w-xl rounded-[20px] border border-carbon bg-white p-4 text-lg font-medium md:text-2xl">
                    Versets, chants, annonces et direct : votre culte habillé
                    comme à la télé, par une seule personne.
                </p>
                <div className="relative mt-6 flex flex-wrap justify-center gap-2">
                    <Link href={commander()} className={bouton(true)}>
                        Commander à {fcfa(offres[0].prix)}
                    </Link>
                    <a href="#video" className={bouton()}>
                        Voir la vidéo
                    </a>
                </div>
            </section>

            <section id="video" className="bg-white px-4 py-16 md:px-10">
                <div className="mx-auto max-w-5xl">
                    <video
                        controls
                        preload="metadata"
                        poster="/regie-culte-affiche.jpg"
                        className="aspect-video w-full rounded-[40px] border border-carbon bg-carbon"
                    >
                        <source src="/regie-culte.mp4" type="video/mp4" />
                    </video>
                </div>
            </section>

            <section className="bg-concrete px-4 py-16 md:px-10">
                <div className="mx-auto max-w-6xl space-y-8">
                    <Titre>Tout le culte, un écran</Titre>
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                        {fonctions.map(([couleur, Icone, titre, texte]) => (
                            <Carte key={titre} className={couleur}>
                                <Icone className="mb-4 size-8" />
                                <h3 className="text-xl font-bold">{titre}</h3>
                                <p className="mt-2 text-[15px] font-medium">
                                    {texte}
                                </p>
                            </Carte>
                        ))}
                    </div>
                    <div className="grid gap-4 md:grid-cols-2">
                        {(
                            [
                                ['verset', 'Un verset affiché à l’antenne'],
                                ['infos', 'L’écran des annonces'],
                            ] as const
                        ).map(([image, texte]) => (
                            <img
                                key={image}
                                src={`/images/${image}.jpg`}
                                alt={texte}
                                loading="lazy"
                                className="w-full rounded-[20px] border border-carbon"
                            />
                        ))}
                    </div>
                </div>
            </section>

            <section className="bg-sky-wash px-4 py-16 md:px-10">
                <div className="mx-auto max-w-6xl space-y-8">
                    <Titre>Les prix</Titre>
                    <div className="grid gap-4 md:grid-cols-3">
                        {offres.map((offre, i) => (
                            <Carte
                                key={offre.valeur}
                                className={
                                    ['bg-white', 'bg-lavender', 'bg-white'][i]
                                }
                            >
                                <h3 className="text-xl font-bold">
                                    {offre.libelle}
                                </h3>
                                <p className="my-4 font-display text-6xl leading-[0.85] font-bold">
                                    {fcfa(offre.prix)}
                                </p>
                                <p className="mb-6 flex gap-2 text-[15px] font-medium">
                                    <Check className="size-5 shrink-0" />
                                    {offre.description}
                                </p>
                                <Link
                                    href={commander({
                                        query: { offre: offre.valeur },
                                    })}
                                    className={bouton(true)}
                                >
                                    Choisir
                                </Link>
                            </Carte>
                        ))}
                    </div>
                </div>
            </section>

            <section className="bg-white px-4 py-16 md:px-10">
                <div className="mx-auto max-w-6xl space-y-8">
                    <Titre>Payer</Titre>
                    <div className="grid gap-4 md:grid-cols-3">
                        {moyens.map(([titre, texte], i) => (
                            <Carte
                                key={titre}
                                className={
                                    i === 1 ? 'bg-violet-volt text-white' : ''
                                }
                            >
                                <h3 className="text-xl font-bold">{titre}</h3>
                                <p className="mt-2 text-[15px] font-medium">
                                    {texte}
                                </p>
                            </Carte>
                        ))}
                    </div>
                </div>
            </section>
        </>
    );
}
