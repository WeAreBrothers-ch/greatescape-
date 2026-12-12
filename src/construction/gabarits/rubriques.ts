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

/** Préfixe des liens : relatif depuis une page à une profondeur connue, depuis la racine pour la page introuvable (servie à toute adresse). */
export function racineDe(id: IdPage): string {
  if (id === "accueil") return "./";
  if (id === "introuvable") return "/";
  return "../";
}
