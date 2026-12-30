import { Link, usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { bouton } from '@/components/site/kit';
import { dashboard, home, login, logout, register } from '@/routes';
import { index as abonnes } from '@/routes/admin/abonnes';
import { index as commandesAdmin } from '@/routes/admin/commandes';
import { create as commander } from '@/routes/commandes';

export default function SiteLayout({ children }: { children: ReactNode }) {
    const { auth, regie } = usePage().props;
    const bande = `Commandes au ${regie.numero}  •  Licence 5 000 F CFA  •  Mises à jour 1 000 F CFA par mois  •  Mac et Windows  •  `;

    return (
        <div className="clair min-h-screen overflow-x-clip bg-white text-carbon [color-scheme:light]">
            <div className="overflow-hidden bg-carbon whitespace-nowrap text-white">
                <p className="sr-only">{bande}</p>
                <div
                    aria-hidden
                    className="flex w-max animate-marquee py-1.5 text-xs font-bold tracking-[0.032em] uppercase motion-reduce:animate-none"
                >
                    {[0, 1].map((i) => (
                        <span key={i} className="whitespace-pre">
                            {bande.repeat(3)}
                        </span>
                    ))}
                </div>
            </div>

            <header className="flex flex-wrap items-center justify-between gap-3 bg-sky-wash px-4 py-4 md:px-10">
                <Link
                    href={home()}
                    className="flex items-center gap-2 font-bold"
                >
                    <span className="flex size-10 items-center justify-center rounded-full border border-carbon bg-white">
                        RC
                    </span>
                    Régie Culte
                </Link>
                <nav className="flex flex-wrap items-center gap-1">
                    {auth.admin && (
                        <>
                            <Link href={commandesAdmin()} className={bouton()}>
                                Ventes
                            </Link>
                            <Link href={abonnes()} className={bouton()}>
                                Abonnés
                            </Link>
                        </>
                    )}
                    {auth.user ? (
                        <>
                            <Link href={dashboard()} className={bouton()}>
                                Mes commandes
                            </Link>
                            <Link
                                href={logout()}
                                as="button"
                                className={bouton()}
                            >
                                Quitter
                            </Link>
                        </>
                    ) : (
                        <>
                            <Link href={login()} className={bouton()}>
                                Connexion
                            </Link>
                            <Link href={register()} className={bouton()}>
                                Créer un compte
                            </Link>
                        </>
                    )}
                    <Link href={commander()} className={bouton(true)}>
                        Commander
                    </Link>
                </nav>
            </header>

            <main>{children}</main>

            <footer className="bg-carbon px-4 py-8 text-center text-sm text-white">
                Commandes et assistance : {regie.numero}
                <br />
                Régie Culte fonctionne avec OBS Studio, logiciel libre distinct.
            </footer>
        </div>
    );
}
