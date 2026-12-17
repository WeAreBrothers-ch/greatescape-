/* Les plats phares de cartes.json, montrés sur une fiche de couleur (gabarits/fiches.ts). */

import type { Carte, Fiche } from "../../commun/types.ts";
import { lireImage } from "./images.ts";
import { ContenuInvalide, objet, ouiOuNon } from "./lecture.ts";

/** Absente : le plat est seulement dans la liste. */
export function lireFiche(valeur: unknown, chemin: string): Fiche | undefined {
  if (valeur === undefined) return undefined;
  const brut = objet(valeur, chemin);
  const image = brut["image"] === undefined ? undefined : lireImage(brut["image"], `${chemin}.image`);
  const photoProvisoire = ouiOuNon(brut["photoProvisoire"], `${chemin}.photoProvisoire`);
  if (photoProvisoire && image === undefined) throw new ContenuInvalide(`${chemin}.photoProvisoire`, "une photo provisoire a besoin d'une « image »");
  return { ...(image === undefined ? {} : { image }), photoProvisoire };
}

/** Une carte datée disparaît avec sa semaine : ses plats restent en liste. */
export function refuserFichesDatees(carte: Carte, chemin: string): void {
  const datee = carte.du !== undefined || carte.au !== undefined;
  const avecFiches = carte.rubriques.some((rubrique) => rubrique.plats.some((plat) => plat.fiche !== undefined));
  if (datee && avecFiches) throw new ContenuInvalide(chemin, "une carte avec des dates (« du », « au ») n'a pas de « fiche »");
}
