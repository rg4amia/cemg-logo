import { Link } from '@inertiajs/react';
import type { ComponentProps, ReactNode } from 'react';
import { cn } from '@/lib/utils';
import type { Commande, Page } from '@/types';

export const fcfa = (montant: number) =>
    `${new Intl.NumberFormat('fr-FR').format(montant)} F CFA`;

export const bouton = (plein = false) =>
    cn(
        'inline-flex cursor-pointer items-center justify-center gap-2 rounded-full border border-carbon px-5 py-2.5 text-[13px] font-bold tracking-[0.03em] transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-carbon disabled:pointer-events-none disabled:bg-mist disabled:text-carbon/50',
        plein ? 'bg-carbon text-white' : 'bg-white text-carbon',
    );

export function Titre({ className, ...props }: ComponentProps<'h2'>) {
    return (
        <h2
            className={cn(
                'relative font-display text-[clamp(3rem,9vw,7rem)] leading-[0.98] font-bold uppercase',
                className,
                !className?.includes('leading-') && 'leading-[0.98]',
            )}
            {...props}
        />
    );
}

export function Carte({ className, ...props }: ComponentProps<'div'>) {
    return (
        <div
            className={cn(
                'relative rounded-[20px] border border-carbon bg-white p-6',
                className,
            )}
            {...props}
        />
    );
}

export function Sticker({
    className,
    children,
}: {
    className?: string;
    children: ReactNode;
}) {
    return (
        <span
            aria-hidden
            className={cn(
                'absolute z-10 inline-flex size-16 items-center justify-center rounded-[20px] border border-carbon md:size-20 [&_svg]:size-8 md:[&_svg]:size-10',
                className,
            )}
        >
            {children}
        </span>
    );
}

/** Tube bleu en aplats : le volume vient de trois traits superposés, sans dégradé. */
export function Ruban({ className }: { className?: string }) {
    const trace =
        'M-80 250C160 20 330 40 430 190S640 390 790 210 1010 -10 1130 120s210 190 390 40';

    return (
        <svg
            aria-hidden
            viewBox="0 0 1440 400"
            preserveAspectRatio="xMidYMid slice"
            className={cn('pointer-events-none absolute w-full', className)}
            fill="none"
            strokeLinecap="round"
        >
            <path d={trace} stroke="#000" strokeWidth="78" />
            <path d={trace} stroke="#4da2ff" strokeWidth="76" />
            <path
                d={trace}
                stroke="#8cc4ff"
                strokeWidth="22"
                transform="translate(0 -16)"
            />
        </svg>
    );
}

const couleurs: Record<Commande['statut'], string> = {
    en_attente: 'bg-sunburst',
    preuve_recue: 'bg-lavender',
    payee: 'bg-mint',
    rejetee: 'bg-ember text-white',
};

export function Statut({ commande }: { commande: Commande }) {
    return (
        <span
            className={cn(
                'inline-block rounded-full border border-carbon px-3 py-1 text-xs font-bold whitespace-nowrap',
                couleurs[commande.statut],
            )}
        >
            {commande.statut_libelle}
        </span>
    );
}

export function Pagination<T>({ page }: { page: Page<T> }) {
    if (page.last_page < 2) {
        return null;
    }

    return (
        <nav className="flex items-center justify-between gap-4 text-sm">
            {page.prev_page_url ? (
                <Link href={page.prev_page_url} className={bouton()}>
                    Précédent
                </Link>
            ) : (
                <span />
            )}
            <span>
                Page {page.current_page} sur {page.last_page}
            </span>
            {page.next_page_url ? (
                <Link href={page.next_page_url} className={bouton()}>
                    Suivant
                </Link>
            ) : (
                <span />
            )}
        </nav>
    );
}
