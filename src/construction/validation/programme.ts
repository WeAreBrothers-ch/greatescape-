/* Les fichiers qui changent chaque semaine : les cartes, les matchs, les affiches. */

import type { Affiche, Carte, IdCarte, LignePrix, Match, Plat, Rubrique, Sport } from "../../commun/types.ts";
import { lireFiche, refuserFichesDatees } from "./fiches.ts";
import { lireImage } from "./images.ts";
import { ContenuInvalide, date, instant, lien, liste, objet, parmi, texte, texteFacultatif } from "./lecture.ts";

const IDS_CARTES: readonly IdCarte[] = ["midi", "tous-les-jours", "brunch"];
const SPORTS: readonly Sport[] = ["foot", "rugby", "hockey"];

function prix(valeur: unknown, chemin: string): string | undefined {
  const brut = texteFacultatif(valeur, chemin);
  if (brut !== undefined && !/^(?:Dès |\+)?\d+\.(–|-|\d{2})$/u.test(brut)) {
    throw new ContenuInvalide(chemin, `un prix comme « 26.– », « Dès 6.– », « +5.– » ou « 7.50 » était attendu, reçu « ${brut} »`);
  }
  return brut;
}

function plat(valeur: unknown, chemin: string): Plat {
  const brut = objet(valeur, chemin);
  const description = texteFacultatif(brut["description"], `${chemin}.description`);
  const montant = prix(brut["prix"], `${chemin}.prix`);
  const fiche = lireFiche(brut["fiche"], `${chemin}.fiche`);
  return {
    nom: texte(brut["nom"], `${chemin}.nom`),
    ...(description === undefined ? {} : { description }),
    ...(montant === undefined ? {} : { prix: montant }),
    ...(fiche === undefined ? {} : { fiche }),
  };
}

function rubrique(valeur: unknown, chemin: string): Rubrique {
  const brut = objet(valeur, chemin);
  const titre = texteFacultatif(brut["titre"], `${chemin}.titre`);
  const note = texteFacultatif(brut["note"], `${chemin}.note`);
  const plats = liste(brut["plats"], `${chemin}.plats`).map((element, index) => plat(element, `${chemin}.plats[${index}]`));
  if (plats.length === 0 && note === undefined) throw new ContenuInvalide(chemin, "une rubrique a des plats ou une note");
  return { ...(titre === undefined ? {} : { titre }), ...(note === undefined ? {} : { note }), plats };
}

export function lireCartes(valeur: unknown): readonly Carte[] {
  const cartes = liste(valeur, "cartes.json").map((element, index): Carte => {
    const chemin = `cartes.json › [${index}]`;
    const brut = objet(element, chemin);
    const du = brut["du"] === undefined ? undefined : date(brut["du"], `${chemin}.du`);
    const au = brut["au"] === undefined ? undefined : date(brut["au"], `${chemin}.au`);
    if (du !== undefined && au !== undefined && au < du) throw new ContenuInvalide(`${chemin}.au`, "la fin tombe avant le début");
    const rubriques = liste(brut["rubriques"], `${chemin}.rubriques`).map((r, i) => rubrique(r, `${chemin}.rubriques[${i}]`));
    const onglet = texteFacultatif(brut["onglet"], `${chemin}.onglet`);
    const carte: Carte = {
      id: parmi(brut["id"], IDS_CARTES, `${chemin}.id`),
      titre: texte(brut["titre"], `${chemin}.titre`),
      ...(onglet === undefined ? {} : { onglet }),
      service: texte(brut["service"], `${chemin}.service`),
      ...(du === undefined ? {} : { du }),
      ...(au === undefined ? {} : { au }),
      rubriques,
    };
    refuserFichesDatees(carte, chemin);
    return carte;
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

function lignePrix(valeur: unknown, chemin: string): LignePrix {
  const brut = objet(valeur, chemin);
  const montant = prix(brut["prix"], `${chemin}.prix`);
  if (montant === undefined) throw new ContenuInvalide(`${chemin}.prix`, "un prix est attendu");
  return { nom: texte(brut["nom"], `${chemin}.nom`), prix: montant };
}

export function lireAffiches(valeur: unknown): readonly Affiche[] {
  return liste(valeur, "affiches.json").map((element, index) => {
    const chemin = `affiches.json › [${index}]`;
    const brut = objet(element, chemin);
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
      lien: lien(brut["lien"], `${chemin}.lien`),
      ...(brut["prix"] === undefined ? {} : { prix: liste(brut["prix"], `${chemin}.prix`).map((ligne, rang) => lignePrix(ligne, `${chemin}.prix[${rang}]`)) }),
      ...(du === undefined ? {} : { du }),
      ...(au === undefined ? {} : { au }),
    };
  });
}
