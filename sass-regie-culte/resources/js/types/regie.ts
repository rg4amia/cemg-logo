export type Offre = {
    valeur: 'licence' | 'pack' | 'abonnement';
    libelle: string;
    description: string;
    prix: number;
};

export type Commande = {
    id: string;
    reference: string;
    offre: string;
    montant: number;
    moyen: 'paystack' | 'transfert' | 'especes';
    moyen_libelle: string;
    statut: 'en_attente' | 'preuve_recue' | 'payee' | 'rejetee';
    statut_libelle: string;
    nom: string;
    eglise: string;
    email: string;
    telephone: string;
    preuve: boolean;
    livree: boolean;
    mail_envoye: boolean;
    telechargeable: boolean;
    code: string | null;
    date: string;
};

export type Page<T> = {
    data: T[];
    current_page: number;
    last_page: number;
    prev_page_url: string | null;
    next_page_url: string | null;
};
