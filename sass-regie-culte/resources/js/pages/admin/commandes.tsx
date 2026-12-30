import { Head, Link } from '@inertiajs/react';
import {
    bouton,
    Carte,
    fcfa,
    Pagination,
    Statut,
    Titre,
} from '@/components/site/kit';
import { index, show } from '@/routes/admin/commandes';
import type { Commande, Page } from '@/types';

type Props = {
    commandes: Page<Commande>;
    statut: Commande['statut'] | null;
    totaux: { encaisse: number; a_verifier: number; en_attente: number };
};

const filtres = [
    [null, 'Toutes'],
    ['preuve_recue', 'À vérifier'],
    ['en_attente', 'En attente'],
    ['payee', 'Payées'],
    ['rejetee', 'Rejetées'],
] as const;

export default function Ventes({ commandes, statut, totaux }: Props) {
    return (
        <section className="min-h-[70vh] bg-sky-wash px-4 py-12 md:px-10">
            <Head title="Ventes" />
            <div className="mx-auto max-w-6xl space-y-6">
                <Titre className="text-6xl">Ventes</Titre>
                <div className="grid gap-3 sm:grid-cols-3">
                    {[
                        ['Encaissé', fcfa(totaux.encaisse), 'bg-mint'],
                        ['À vérifier', totaux.a_verifier, 'bg-lavender'],
                        ['En attente', totaux.en_attente, 'bg-sunburst'],
                    ].map(([libelle, valeur, couleur]) => (
                        <Carte key={libelle} className={String(couleur)}>
                            <p className="text-sm font-bold">{libelle}</p>
                            <p className="font-display text-4xl font-bold">
                                {valeur}
                            </p>
                        </Carte>
                    ))}
                </div>
                <nav className="flex flex-wrap gap-1">
                    {filtres.map(([valeur, libelle]) => (
                        <Link
                            key={libelle}
                            href={index({
                                query: valeur ? { statut: valeur } : {},
                            })}
                            className={bouton(statut === valeur)}
                        >
                            {libelle}
                        </Link>
                    ))}
                </nav>
                <Carte className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead>
                            <tr className="border-b border-carbon">
                                {[
                                    'Date',
                                    'Église',
                                    'Offre',
                                    'Paiement',
                                    'Montant',
                                    'Statut',
                                    '',
                                ].map((t) => (
                                    <th key={t} className="py-2 pr-4">
                                        {t}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {commandes.data.map((c) => (
                                <tr key={c.id} className="border-b border-mist">
                                    <td className="py-3 pr-4 whitespace-nowrap">
                                        {c.date}
                                    </td>
                                    <td className="pr-4 font-bold">
                                        {c.eglise}
                                    </td>
                                    <td className="pr-4">{c.offre}</td>
                                    <td className="pr-4">{c.moyen_libelle}</td>
                                    <td className="pr-4 whitespace-nowrap">
                                        {fcfa(c.montant)}
                                    </td>
                                    <td className="pr-4">
                                        <Statut commande={c} />
                                    </td>
                                    <td>
                                        <Link
                                            href={show(c.id)}
                                            className={bouton()}
                                        >
                                            Ouvrir
                                        </Link>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {commandes.data.length === 0 && (
                        <p className="py-6 text-center">Aucune commande.</p>
                    )}
                </Carte>
                <Pagination page={commandes} />
            </div>
        </section>
    );
}
