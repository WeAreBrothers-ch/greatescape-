/* Les rubriques du site, dans l'ordre du visiteur : le menu d'abord (réponse d'Eliott). */

export type IdPage = "accueil" | "menu" | "matchs" | "bar" | "infos" | "introuvable";

export interface Rubrique {
  readonly id: IdPage;
  readonly libelle: string;
  readonly chemin: string;
}

export const RUBRIQUES: readonly Rubrique[] = [
  { id: "menu", libelle: "Menu", chemin: "menu/" },
  { id: "matchs", libelle: "Matchs", chemin: "matchs/" },
  { id: "bar", libelle: "Le bar", chemin: "le-bar/" },
  { id: "infos", libelle: "Infos", chemin: "infos/" },
];

/** Le chemin du site dans son adresse, avec ses deux barres : « / » sur le domaine du bar,
    « /greatescape-/ » pour l'exemple publié sur GitHub Pages. */
export function racineDuSite(url: string): string {
  return new URL(url).pathname;
}

/** Préfixe des liens : relatif depuis une page à une profondeur connue, depuis la racine du site
    (`racineDuSite`) pour la page introuvable, servie à toute adresse. */
export function racineDe(id: IdPage, url: string): string {
  if (id === "accueil") return "./";
  if (id === "introuvable") return racineDuSite(url);
  return "../";
}
