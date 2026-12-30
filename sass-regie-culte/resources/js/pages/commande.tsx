import { Form, Head, usePage } from '@inertiajs/react';
import InputError from '@/components/input-error';
import { bouton, Carte, fcfa, Statut, Titre } from '@/components/site/kit';
import { payer, preuve, telecharger } from '@/routes/commandes';
import type { Commande } from '@/types';

export default function SuiviCommande({ commande }: { commande: Commande }) {
    const { regie } = usePage().props;
    const ouverte =
        commande.statut === 'en_attente' || commande.statut === 'preuve_recue';

    return (
        <section className="min-h-[70vh] bg-sky-wash px-4 py-12">
            <Head title={`Commande ${commande.reference}`} />
            <div className="mx-auto max-w-2xl space-y-6">
                <Titre className="text-center text-6xl">
                    {commande.livree ? 'C’est prêt' : 'Votre commande'}
                </Titre>

                <Carte className="space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <strong>{commande.reference}</strong>
                        <Statut commande={commande} />
                    </div>
                    <p className="font-medium">
                        {commande.offre} pour {commande.eglise}
                    </p>
                    <p className="font-display text-4xl font-bold">
                        {fcfa(commande.montant)}
                    </p>
                    <p className="text-sm">
                        Gardez l’adresse de cette page : elle donne accès à
                        votre commande.
                    </p>
                </Carte>

                {commande.moyen === 'transfert' && ouverte && (
                    <Carte className="space-y-4">
                        {!commande.preuve && (
                            <p className="font-medium">
                                Envoyez{' '}
                                <strong>{fcfa(commande.montant)}</strong> au{' '}
                                <strong className="whitespace-nowrap">
                                    {regie.numero}
                                </strong>{' '}
                                ({regie.moyensTransfert}), puis déposez la
                                capture d’écran du reçu.
                            </p>
                        )}
                        {commande.preuve && !commande.livree && (
                            <p className="font-medium">
                                Capture reçue. Vos fichiers partent par mail dès
                                que le paiement est vérifié.
                            </p>
                        )}
                        <Form
                            {...preuve.form(commande.id)}
                            className="space-y-3"
                        >
                            {({ errors, processing }) => (
                                <>
                                    <label className="grid gap-2 text-sm font-bold">
                                        {commande.preuve
                                            ? 'Remplacer la capture'
                                            : 'Capture du reçu (JPG ou PNG, 5 Mo maximum)'}
                                        <input
                                            type="file"
                                            name="preuve"
                                            accept="image/jpeg,image/png,image/webp"
                                            required
                                            className="rounded-[20px] border border-carbon p-3 font-medium"
                                        />
                                    </label>
                                    <InputError message={errors.preuve} />
                                    <button
                                        type="submit"
                                        disabled={processing}
                                        className={bouton(true)}
                                    >
                                        {processing
                                            ? 'Envoi…'
                                            : 'Envoyer la capture'}
                                    </button>
                                </>
                            )}
                        </Form>
                    </Carte>
                )}

                {commande.moyen === 'paystack' &&
                    commande.statut === 'en_attente' && (
                        <Carte>
                            <p className="mb-4 font-medium">
                                Le paiement n’est pas encore confirmé.
                            </p>
                            <Form {...payer.form(commande.id)}>
                                <button type="submit" className={bouton(true)}>
                                    Payer par mobile money
                                </button>
                            </Form>
                        </Carte>
                    )}

                {commande.moyen === 'especes' &&
                    commande.statut === 'en_attente' && (
                        <Carte>
                            <p className="font-medium">
                                Appelez le <strong>{regie.numero}</strong> pour
                                remettre les espèces. Vos fichiers seront
                                envoyés dès l’encaissement.
                            </p>
                        </Carte>
                    )}

                {commande.statut === 'rejetee' && (
                    <Carte>
                        <p className="font-medium">
                            Le paiement n’a pas été retrouvé. Contactez-nous au{' '}
                            <strong>{regie.numero}</strong>.
                        </p>
                    </Carte>
                )}

                {commande.livree && (
                    <Carte className="space-y-4 bg-mint">
                        <p className="font-medium">
                            {commande.mail_envoye
                                ? `Un mail avec les instructions d’installation est parti vers ${commande.email}.`
                                : 'Le mail n’est pas encore parti. Vos accès sont disponibles ici.'}
                        </p>
                        {commande.code && (
                            <p className="font-medium">
                                Code d’abonné :{' '}
                                <strong className="text-xl">
                                    {commande.code}
                                </strong>
                            </p>
                        )}
                        {commande.telechargeable && (
                            <a
                                href={telecharger.url(commande.id)}
                                className={bouton(true)}
                            >
                                Télécharger Régie Culte (.zip)
                            </a>
                        )}
                    </Carte>
                )}
            </div>
        </section>
    );
}
