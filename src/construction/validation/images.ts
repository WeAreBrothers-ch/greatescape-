/* Une image du site décrite dans le contenu. */

import type { ImageDuSite } from "../../commun/types.ts";
import { ContenuInvalide, liste, nombre, objet, texte } from "./lecture.ts";

export function lireImage(valeur: unknown, chemin: string): ImageDuSite {
  const brut = objet(valeur, chemin);
  const largeurs = liste(brut["largeurs"], `${chemin}.largeurs`).map((largeur, index) => nombre(largeur, `${chemin}.largeurs[${index}]`));
  const nom = texte(brut["nom"], `${chemin}.nom`);
  if (!/^[a-z0-9-]+$/u.test(nom)) throw new ContenuInvalide(`${chemin}.nom`, "lettres minuscules, chiffres et tirets seulement");
  return {
    nom,
    largeurs,
    largeur: nombre(brut["largeur"], `${chemin}.largeur`),
    hauteur: nombre(brut["hauteur"], `${chemin}.hauteur`),
    alt: texte(brut["alt"], `${chemin}.alt`),
  };
}
