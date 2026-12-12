/* Les images décrites dans le contenu : une image du site, et les photos d'appoint. */

import type { ImageDuSite, PhotoDAppoint } from "../../commun/types.ts";
import { ContenuInvalide, liste, nombre, objet, texte, texteFacultatif } from "./lecture.ts";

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

/** Absente : aucune photo d'appoint. Présente : une liste d'une à quatre photos. */
export function lireGalerie(valeur: unknown, chemin: string): readonly PhotoDAppoint[] | undefined {
  if (valeur === undefined) return undefined;
  const elements = liste(valeur, chemin);
  if (elements.length === 0 || elements.length > 4) throw new ContenuInvalide(chemin, "une à quatre photos étaient attendues");
  return elements.map((element, index) => {
    const brut = objet(element, `${chemin}[${index}]`);
    const legende = texteFacultatif(brut["legende"], `${chemin}[${index}].legende`);
    return { image: lireImage(brut["image"], `${chemin}[${index}].image`), ...(legende === undefined ? {} : { legende }) };
  });
}
