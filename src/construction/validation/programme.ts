/* Les fichiers qui changent chaque semaine : les cartes, les matchs, les affiches. */

import type { Affiche, Carte, IdCarte, Match, Plat, Rubrique, Sport } from "../../commun/types.ts";
import { lireImage } from "./images.ts";
import { ContenuInvalide, date, instant, lienInterne, liste, objet, parmi, texte, texteFacultatif } from "./lecture.ts";

const IDS_CARTES: readonly IdCarte[] = ["midi", "tous-les-jours", "brunch"];
const SPORTS: readonly Sport[] = ["foot", "rugby", "hockey"];

function prix(valeur: unknown, chemin: string): string | undefined {
  const brut = texteFacultatif(valeur, chemin);
  if (brut !== undefined && !/^\+?\d+\.(–|-|\d{2})$/u.test(brut)) {
    throw new ContenuInvalide(chemin, `un prix comme « 26.– », « +5.– » ou « 7.50 » était attendu, reçu « ${brut} »`);
  }
  return brut;
}

function plat(valeur: unknown, chemin: string): Plat {
  const brut = objet(valeur, chemin);
  const description = texteFacultatif(brut["description"], `${chemin}.description`);
  const montant = prix(brut["prix"], `${chemin}.prix`);
  return {
    nom: texte(brut["nom"], `${chemin}.nom`),
    ...(description === undefined ? {} : { description }),
    ...(montant === undefined ? {} : { prix: montant }),
  };
}

function rubrique(valeur: unknown, chemin: string): Rubrique {
  const brut = objet(valeur, chemin);
  const titre = texteFacultatif(brut["titre"], `${chemin}.titre`);
  const note = texteFacultatif(brut["note"], `${chemin}.note`);
  const image = brut["image"] === undefined ? undefined : lireImage(brut["image"], `${chemin}.image`);
  const plats = liste(brut["plats"], `${chemin}.plats`).map((element, index) => plat(element, `${chemin}.plats[${index}]`));
  if (plats.length === 0 && note === undefined) throw new ContenuInvalide(chemin, "une rubrique a des plats ou une note");
  return { ...(titre === undefined ? {} : { titre }), ...(note === undefined ? {} : { note }), ...(image === undefined ? {} : { image }), plats };
}

export function lireCartes(valeur: unknown): readonly Carte[] {
  const cartes = liste(valeur, "cartes.json").map((element, index): Carte => {
    const chemin = `cartes.json › [${index}]`;
    const brut = objet(element, chemin);
    const du = brut["du"] === undefined ? undefined : date(brut["du"], `${chemin}.du`);
    const au = brut["au"] === undefined ? undefined : date(brut["au"], `${chemin}.au`);
    const image = brut["image"] === undefined ? undefined : lireImage(brut["image"], `${chemin}.image`);
    if (du !== undefined && au !== undefined && au < du) throw new ContenuInvalide(`${chemin}.au`, "la fin tombe avant le début");
    const rubriques = liste(brut["rubriques"], `${chemin}.rubriques`).map((r, i) => rubrique(r, `${chemin}.rubriques[${i}]`));
    return {
      id: parmi(brut["id"], IDS_CARTES, `${chemin}.id`),
      titre: texte(brut["titre"], `${chemin}.titre`),
      service: texte(brut["service"], `${chemin}.service`),
      ...(du === undefined ? {} : { du }),
      ...(au === undefined ? {} : { au }),
      ...(image === undefined ? {} : { image }),
      rubriques,
    };
  });
  for (const id of IDS_CARTES) {
    if (cartes.filter((carte) => carte.id === id).length !== 1) throw new ContenuInvalide("cartes.json", `la carte « ${id} » doit exister une fois`);
  }
  return cartes;
}

export function lireMatchs(valeur: unknown): readonly Match[] {
  return liste(valeur, "matchs.json").map((element, index) => {
    const chemin = `matchs.json › [${index}]`;
    const brut = objet(element, chemin);
    return {
      sport: parmi(brut["sport"], SPORTS, `${chemin}.sport`),
      debut: instant(brut["debut"], `${chemin}.debut`),
      affiche: texte(brut["affiche"], `${chemin}.affiche`),
    };
  });
}

export function lireAffiches(valeur: unknown): readonly Affiche[] {
  return liste(valeur, "affiches.json").map((element, index) => {
    const chemin = `affiches.json › [${index}]`;
    const brut = objet(element, chemin);
    const lien = objet(brut["lien"], `${chemin}.lien`);
    const du = brut["du"] === undefined ? undefined : date(brut["du"], `${chemin}.du`);
    const au = brut["au"] === undefined ? undefined : date(brut["au"], `${chemin}.au`);
    const id = texte(brut["id"], `${chemin}.id`);
    if (!/^[a-z0-9-]+$/u.test(id)) throw new ContenuInvalide(`${chemin}.id`, "lettres minuscules, chiffres et tirets seulement");
    return {
      id,
      titre: texte(brut["titre"], `${chemin}.titre`),
      quand: texte(brut["quand"], `${chemin}.quand`),
      texte: texte(brut["texte"], `${chemin}.texte`),
      image: lireImage(brut["image"], `${chemin}.image`),
      lien: { href: lienInterne(lien["href"], `${chemin}.lien.href`), libelle: texte(lien["libelle"], `${chemin}.lien.libelle`) },
      ...(du === undefined ? {} : { du }),
      ...(au === undefined ? {} : { au }),
    };
  });
}
