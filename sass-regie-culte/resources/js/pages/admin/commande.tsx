import { Head, Link, router } from '@inertiajs/react';
import { bouton, Carte, fcfa, Statut, Titre } from '@/components/site/kit';
import {
    index,
    preuve,
    rejeter,
    renvoyer,
    valider,
} from '@/routes/admin/commandes';
import type { Commande } from '@/types';

export default function FicheCommande({ commande }: { commande: Commande }) {
    const agir = (url: string, question?: string) => {
        if (!question || window.confirm(question)) {
            router.post(url, {}, { preserveScroll: true });
        }
    };

    return (
        <section className="min-h-[70vh] bg-sky-wash px-4 py-12">
            <Head title={commande.reference} />
            <div className="mx-auto max-w-2xl space-y-6">
                <Titre className="text-6xl">{commande.eglise}</Titre>
                <Carte className="space-y-2">
                    <div className="flex justify-between gap-2">
                        <strong>{commande.reference}</strong>
                        <Statut commande={commande} />
                    </div>
                    <p>
                        {commande.offre} ·{' '}
                        <strong>{fcfa(commande.montant)}</strong>
                    </p>
                    <p>{commande.moyen_libelle}</p>
                    <p>
                        {commande.nom} · {commande.telephone} · {commande.email}
                    </p>
                    <p className="text-sm">
                        {commande.date} ·{' '}
                        {commande.livree ? 'Accès ouvert' : 'Accès fermé'} ·{' '}
                        {commande.mail_envoye
                            ? 'Mail envoyé'
                            : 'Mail non envoyé'}
                        {commande.code && ` · Code ${commande.code}`}
                    </p>
                </Carte>

                {commande.preuve && (
                    <Carte>
                        <a
                            href={preuve.url(commande.id)}
                            target="_blank"
                            rel="noreferrer"
                        >
                            <img
                                src={preuve.url(commande.id)}
                                alt="Capture du paiement"
                                className="mx-auto max-h-[60vh] rounded-[16px] border border-carbon"
                            />
                        </a>
                    </Carte>
                )}

                <div className="flex flex-wrap gap-2">
                    {commande.statut !== 'payee' && (
                        <button
                            type="button"
                            className={bouton(true)}
                            onClick={() =>
                                agir(
                                    valider.url(commande.id),
                                    `Avez-vous bien reçu ${fcfa(commande.montant)} ?`,
                                )
                            }
                        >
                            {commande.moyen === 'especes'
                                ? 'Espèces encaissées'
                                : 'Paiement reçu, valider'}
                        </button>
                    )}
                    {commande.statut !== 'rejetee' && (
                        <button
                            type="button"
                            className={bouton()}
                            onClick={() =>
                                agir(
                                    rejeter.url(commande.id),
                                    'Rejeter et couper l’accès ?',
                                )
                            }
                        >
                            Rejeter
                        </button>
                    )}
                    {commande.livree && (
                        <button
                            type="button"
                            className={bouton()}
                            onClick={() => agir(renvoyer.url(commande.id))}
                        >
                            Renvoyer le mail
                        </button>
                    )}
                    <Link href={index()} className={bouton()}>
                        Retour
                    </Link>
                </div>
            </div>
        </section>
    );
}
