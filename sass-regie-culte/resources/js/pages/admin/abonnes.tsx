import { Head, router } from '@inertiajs/react';
import { bouton, Carte, Pagination, Titre } from '@/components/site/kit';
import { basculer } from '@/routes/admin/abonnes';
import type { Page } from '@/types';

type Abonne = {
    id: number;
    code: string;
    eglise: string;
    email: string;
    telephone: string;
    fin: string;
    expire: boolean;
    actif: boolean;
    version: string | null;
};

export default function Abonnes({ abonnes }: { abonnes: Page<Abonne> }) {
    return (
        <section className="min-h-[70vh] bg-sky-wash px-4 py-12 md:px-10">
            <Head title="Abonnés" />
            <div className="mx-auto max-w-6xl space-y-6">
                <Titre className="text-6xl">Abonnés</Titre>
                <Carte className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead>
                            <tr className="border-b border-carbon">
                                {[
                                    'Église',
                                    'Contact',
                                    'Code',
                                    'Fin',
                                    'Version',
                                    '',
                                ].map((t) => (
                                    <th key={t} className="py-2 pr-4">
                                        {t}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {abonnes.data.map((a) => (
                                <tr key={a.id} className="border-b border-mist">
                                    <td className="py-3 pr-4 font-bold">
                                        {a.eglise}
                                    </td>
                                    <td className="pr-4">
                                        {a.telephone}
                                        <br />
                                        {a.email}
                                    </td>
                                    <td className="pr-4 font-mono whitespace-nowrap">
                                        {a.code}
                                    </td>
                                    <td
                                        className={
                                            a.expire
                                                ? 'pr-4 font-bold text-ember'
                                                : 'pr-4'
                                        }
                                    >
                                        {a.fin}
                                    </td>
                                    <td className="pr-4">{a.version ?? '—'}</td>
                                    <td>
                                        <button
                                            type="button"
                                            className={bouton()}
                                            onClick={() =>
                                                router.post(
                                                    basculer.url(a.id),
                                                    {},
                                                    { preserveScroll: true },
                                                )
                                            }
                                        >
                                            {a.actif ? 'Suspendre' : 'Rétablir'}
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {abonnes.data.length === 0 && (
                        <p className="py-6 text-center">Aucun abonné.</p>
                    )}
                </Carte>
                <Pagination page={abonnes} />
            </div>
        </section>
    );
}
