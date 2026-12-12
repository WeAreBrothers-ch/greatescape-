/* Le contenu du Great tel que le site le lit (dossier `contenu/`).
   Les dates et les heures sont celles de Lausanne, écrites sans fuseau :
   « 2026-12-12 » pour un jour, « 2026-12-12T16:00 » pour un instant. */

export const JOURS = ["lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi", "dimanche"] as const;
export type Jour = (typeof JOURS)[number];

/** Une plage d'ouverture ; une fermeture plus tôt que l'ouverture tombe le lendemain (10:00 → 01:00). */
export interface Plage {
  readonly ouverture: string;
  readonly fermeture: string;
}

/** `null` : fermé ce jour-là. */
export type Horaires = Readonly<Record<Jour, Plage | null>>;

export interface Reglages {
  readonly nom: string;
  readonly url: string;
  readonly adresse: { readonly rue: string; readonly npa: string; readonly ville: string };
  readonly telephone: { readonly affiche: string; readonly international: string };
  readonly email: string;
  readonly instagram: { readonly pseudo: string; readonly lien: string };
  readonly facebook: { readonly lien: string };
  readonly carte: string;
  readonly horairesBar: Horaires;
  readonly horairesCuisine: Horaires;
  readonly remarqueHoraires: string;
  /** Liens des formulaires d'inscription Mailchimp ; absents tant que le bar ne les a pas fournis. */
  readonly newsletter?: { readonly menu?: string; readonly matchs?: string };
}

export interface Plat {
  readonly nom: string;
  readonly description?: string;
  readonly prix?: string;
}

export interface Rubrique {
  readonly titre?: string;
  readonly note?: string;
  /** Une photo qui porte le titre de la rubrique dans son encoche. */
  readonly image?: ImageDuSite;
  readonly plats: readonly Plat[];
}

export type IdCarte = "midi" | "tous-les-jours" | "brunch";

export interface Carte {
  readonly id: IdCarte;
  readonly titre: string;
  readonly service: string;
  /** Pour le menu midi : la semaine où il vaut (jours compris). */
  readonly du?: string;
  readonly au?: string;
  /** Une photo du plat ou de la table, qui porte le titre de la carte dans son encoche. */
  readonly image?: ImageDuSite;
  readonly rubriques: readonly Rubrique[];
}

export type Sport = "foot" | "rugby" | "hockey";

export interface Match {
  readonly sport: Sport;
  readonly debut: string;
  readonly affiche: string;
}

export interface ImageDuSite {
  /** Nom du fichier sans la largeur ni l'extension (statique/images/<nom>-<largeur>.webp). */
  readonly nom: string;
  readonly largeurs: readonly number[];
  /** Proportions de l'original, pour réserver la place avant le chargement. */
  readonly largeur: number;
  readonly hauteur: number;
  readonly alt: string;
}

/** Une photo d'appoint, à côté de la photo principale ; sa légende se loge dans une encoche. */
export interface PhotoDAppoint {
  readonly image: ImageDuSite;
  readonly legende?: string;
}

export interface Affiche {
  readonly id: string;
  readonly titre: string;
  readonly quand: string;
  readonly texte: string;
  readonly image: ImageDuSite;
  readonly lien: { readonly href: string; readonly libelle: string };
  readonly du?: string;
  readonly au?: string;
}

export interface Accueil {
  /** La une : le nom en haut, le texte de l'encoche du bord droit, la ligne du bas. */
  readonly une: { readonly titre: string; readonly encoche: string; readonly pied: string };
  readonly presentation: string;
  readonly photos: {
    readonly terrasse: ImageDuSite;
    readonly salle: ImageDuSite;
    readonly matchs: ImageDuSite;
    readonly huitres: ImageDuSite;
    readonly brunch: ImageDuSite;
  };
  /** La photo à côté de la présentation, qui porte l'ouverture et le téléphone dans son encoche. */
  readonly photoPresentation: ImageDuSite;
  /** Sur ordinateur, une seconde photo à côté de celle d'une rubrique de la liste géante, quand
      la sienne, petite, serait floue sur toute la largeur qui reste après le mot. */
  readonly appoints: Readonly<Partial<Record<CleRubrique, ImageDuSite>>>;
  /** La photo de la case qui suit la souris sur chaque rubrique de la liste géante. */
  readonly survol: Readonly<Record<CleRubrique, ImageDuSite>>;
}

export const CLES_RUBRIQUES = ["menu", "matchs", "brunch", "bar", "infos"] as const;
export type CleRubrique = (typeof CLES_RUBRIQUES)[number];

export interface PageBar {
  readonly chapo: string;
  readonly sections: readonly {
    readonly titre: string;
    readonly texte: string;
    readonly image?: ImageDuSite;
    readonly galerie?: readonly PhotoDAppoint[];
  }[];
}

export interface Jobs {
  readonly titre: string;
  readonly texte: string;
  readonly image?: ImageDuSite;
}

export interface ContenuGreat {
  readonly reglages: Reglages;
  readonly accueil: Accueil;
  readonly cartes: readonly Carte[];
  readonly matchs: readonly Match[];
  readonly affiches: readonly Affiche[];
  readonly bar: PageBar;
  readonly jobs: Jobs;
}
