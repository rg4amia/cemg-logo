import { Link, usePage } from '@inertiajs/react';
import { BookOpen, Check, Church, Music } from 'lucide-react';
import { bouton, Ruban, Sticker } from '@/components/site/kit';
import { home } from '@/routes';
import type { AuthLayoutProps } from '@/types';

const avantages = [
    'Retrouvez vos commandes',
    'Téléchargez à nouveau vos fichiers',
    'Gardez votre code d’abonné sous la main',
];

/* Les champs et boutons partagés passent en pilules sur ces pages seulement. */
const pilules =
    '[&_[data-slot=button]]:h-11 [&_[data-slot=button]]:rounded-full [&_[data-slot=button]]:font-bold [&_[data-slot=button]]:tracking-[0.03em] [&_[data-slot=button]]:shadow-none [&_[data-slot=input]]:h-11 [&_[data-slot=input]]:rounded-full [&_[data-slot=input]]:px-4 [&_[data-slot=input]]:shadow-none';

export default function AuthSimpleLayout({
    children,
    title,
    description,
}: AuthLayoutProps) {
    const { regie } = usePage().props;

    return (
        <div className="clair grid min-h-svh overflow-x-clip bg-sky-wash text-carbon lg:grid-cols-2">
            <aside className="relative hidden flex-col justify-between gap-8 overflow-hidden border-r border-carbon p-12 lg:flex">
                <Ruban className="top-[38%] left-0 h-72" />
                <Sticker className="top-10 right-12 rotate-12 bg-ember text-white">
                    <Church />
                </Sticker>
                <Sticker className="top-[34%] right-[18%] -rotate-12 bg-sunburst">
                    <BookOpen />
                </Sticker>
                <Sticker className="bottom-[30%] left-[12%] rotate-6 bg-mint">
                    <Music />
                </Sticker>

                <p className="relative font-display text-[clamp(5rem,10vw,10rem)] leading-[0.95] font-bold uppercase">
                    <span className="block">Régie</span>
                    <span className="block">Culte</span>
                </p>

                <div className="relative rounded-[20px] border border-carbon bg-white p-6">
                    <ul className="space-y-3 font-medium">
                        {avantages.map((avantage) => (
                            <li key={avantage} className="flex gap-3">
                                <Check className="size-5 shrink-0" />
                                {avantage}
                            </li>
                        ))}
                    </ul>
                    <p className="mt-4 text-sm">Assistance : {regie.numero}</p>
                </div>
            </aside>

            <main className="flex flex-col items-center justify-center gap-6 p-4 py-10 md:p-10">
                <Link href={home()} className={bouton()}>
                    Retour au site
                </Link>
                <div
                    className={`w-full max-w-md rounded-[40px] border border-carbon bg-white p-6 md:p-10 ${pilules}`}
                >
                    <div className="mb-8 space-y-3 text-center">
                        <h1 className="font-display text-4xl leading-[1.05] font-bold uppercase md:text-5xl">
                            {title}
                        </h1>
                        <p className="text-sm font-medium text-muted-foreground">
                            {description}
                        </p>
                    </div>
                    {children}
                </div>
            </main>
        </div>
    );
}
