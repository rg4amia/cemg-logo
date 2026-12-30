import { Head, Link } from '@inertiajs/react';
import { bouton, Carte, fcfa, Statut, Titre } from '@/components/site/kit';
import { create, show } from '@/routes/commandes';
import type { Commande } from '@/types';

export default function Dashboard({ commandes }: { commandes: Commande[] }) {
    return (
        <section className="min-h-[70vh] bg-sky-wash px-4 py-12">
            <Head title="Mes commandes" />
            <div className="mx-auto max-w-3xl space-y-4">
                <Titre className="text-6xl">Mes commandes</Titre>
                {commandes.length === 0 && (
                    <Carte>
                        <p className="mb-4 font-medium">
                            Aucune commande avec votre adresse e-mail.
                        </p>
                        <Link href={create()} className={bouton(true)}>
                            Commander
                        </Link>
                    </Carte>
                )}
                {commandes.map((commande) => (
                    <Carte
                        key={commande.id}
                        className="flex flex-wrap items-center justify-between gap-3"
                    >
                        <div>
                            <strong>{commande.offre}</strong>
                            <p className="text-sm">
                                {commande.reference} · {commande.date} ·{' '}
                                {fcfa(commande.montant)}
                            </p>
                        </div>
                        <div className="flex items-center gap-2">
                            <Statut commande={commande} />
                            <Link href={show(commande.id)} className={bouton()}>
                                Ouvrir
                            </Link>
                        </div>
                    </Carte>
                ))}
            </div>
        </section>
    );
}
