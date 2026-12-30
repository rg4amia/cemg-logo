import { Form, Head, usePage } from '@inertiajs/react';
import { useState } from 'react';
import InputError from '@/components/input-error';
import { bouton, Carte, fcfa, Titre } from '@/components/site/kit';
import { cn } from '@/lib/utils';
import { store } from '@/routes/commandes';
import type { Offre } from '@/types';

type Props = {
    offres: Offre[];
    offreChoisie: Offre['valeur'];
    paystackOuvert: boolean;
};

const champs = [
    ['nom', 'Votre nom', 'text', 'name'],
    ['eglise', 'Nom de l’église', 'text', 'organization'],
    ['email', 'Adresse e-mail (les fichiers y sont envoyés)', 'email', 'email'],
    ['telephone', 'Téléphone', 'tel', 'tel'],
] as const;

export default function Commander({
    offres,
    offreChoisie,
    paystackOuvert,
}: Props) {
    const { auth, regie } = usePage().props;
    const [offre, setOffre] = useState(offreChoisie);
    const [moyen, setMoyen] = useState(
        paystackOuvert ? 'paystack' : 'transfert',
    );
    const prix = offres.find((o) => o.valeur === offre)?.prix ?? 0;
    const moyens = [
        [
            'paystack',
            'Mobile money en ligne',
            paystackOuvert
                ? 'Paiement sécurisé par Paystack'
                : 'Bientôt disponible',
        ],
        ['transfert', 'Transfert direct + capture', `Vers le ${regie.numero}`],
        ['especes', 'Espèces', 'Remises en main propre'],
    ] as const;
    const choix = (actif: boolean) =>
        cn(
            'block cursor-pointer rounded-[20px] border border-carbon p-4 has-focus-visible:outline-2 has-focus-visible:outline-offset-2',
            actif ? 'bg-lavender' : 'bg-white',
        );

    return (
        <section className="min-h-[70vh] bg-sky-wash px-4 py-12">
            <Head title="Commander" />
            <div className="mx-auto max-w-3xl space-y-8">
                <Titre className="text-center">Commander</Titre>
                <Form {...store.form()} className="space-y-6">
                    {({ errors, processing }) => (
                        <>
                            <fieldset className="grid gap-3 md:grid-cols-3">
                                <legend className="mb-3 font-bold">
                                    1. Votre offre
                                </legend>
                                {offres.map((o) => (
                                    <label
                                        key={o.valeur}
                                        className={choix(offre === o.valeur)}
                                    >
                                        <input
                                            type="radio"
                                            name="offre"
                                            value={o.valeur}
                                            checked={offre === o.valeur}
                                            onChange={() => setOffre(o.valeur)}
                                            className="sr-only"
                                        />
                                        <span className="block text-sm font-bold">
                                            {o.libelle}
                                        </span>
                                        <span className="mt-2 block font-display text-3xl font-bold">
                                            {fcfa(o.prix)}
                                        </span>
                                    </label>
                                ))}
                                <InputError message={errors.offre} />
                            </fieldset>

                            <fieldset className="grid gap-3 md:grid-cols-3">
                                <legend className="mb-3 font-bold">
                                    2. Votre paiement
                                </legend>
                                {moyens.map(([valeur, titre, texte]) => (
                                    <label
                                        key={valeur}
                                        className={cn(
                                            choix(moyen === valeur),
                                            valeur === 'paystack' &&
                                                !paystackOuvert &&
                                                'cursor-not-allowed bg-mist',
                                        )}
                                    >
                                        <input
                                            type="radio"
                                            name="moyen"
                                            value={valeur}
                                            checked={moyen === valeur}
                                            disabled={
                                                valeur === 'paystack' &&
                                                !paystackOuvert
                                            }
                                            onChange={() => setMoyen(valeur)}
                                            className="sr-only"
                                        />
                                        <span className="block text-sm font-bold">
                                            {titre}
                                        </span>
                                        <span className="mt-1 block text-xs font-medium">
                                            {texte}
                                        </span>
                                    </label>
                                ))}
                                <InputError message={errors.moyen} />
                            </fieldset>

                            <Carte className="grid gap-4 md:grid-cols-2">
                                <h3 className="font-bold md:col-span-2">
                                    3. Vos coordonnées
                                </h3>
                                {champs.map(([nom, libelle, type, auto]) => (
                                    <label
                                        key={nom}
                                        className="grid content-start gap-1 text-sm font-bold"
                                    >
                                        {libelle}
                                        <input
                                            name={nom}
                                            type={type}
                                            autoComplete={auto}
                                            required
                                            defaultValue={
                                                nom === 'email'
                                                    ? auth.user?.email
                                                    : nom === 'nom'
                                                      ? auth.user?.name
                                                      : ''
                                            }
                                            className="rounded-full border border-carbon px-4 py-2.5 font-medium"
                                        />
                                        <InputError message={errors[nom]} />
                                    </label>
                                ))}
                            </Carte>

                            <div className="text-center">
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className={bouton(true)}
                                >
                                    {moyen === 'paystack'
                                        ? `Payer ${fcfa(prix)}`
                                        : `Enregistrer ma commande de ${fcfa(prix)}`}
                                </button>
                            </div>
                        </>
                    )}
                </Form>
            </div>
        </section>
    );
}
