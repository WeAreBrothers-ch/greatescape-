/* Les fichiers qui décrivent le lieu : réglages, accueil, page du bar, recrutement. */

import { CLES_RUBRIQUES, JOURS, type Accueil, type CleRubrique, type Horaires, type ImageDuSite, type Jobs, type PageBar, type Plage, type Reglages } from "../../commun/types.ts";
import { lireGalerie, lireImage } from "./images.ts";
import { email, heure, lienExterne, liste, objet, texte } from "./lecture.ts";

function plage(valeur: unknown, chemin: string): Plage | null {
  if (valeur === null) return null;
  const brut = objet(valeur, chemin);
  return { ouverture: heure(brut["ouverture"], `${chemin}.ouverture`), fermeture: heure(brut["fermeture"], `${chemin}.fermeture`) };
}

function horaires(valeur: unknown, chemin: string): Horaires {
  const brut = objet(valeur, chemin);
  const lu = Object.fromEntries(JOURS.map((jour) => [jour, plage(brut[jour], `${chemin}.${jour}`)]));
  return lu as Horaires;
}

function newsletter(valeur: unknown, chemin: string): Reglages["newsletter"] {
  if (valeur === undefined) return undefined;
  const brut = objet(valeur, chemin);
  const menu = brut["menu"] === undefined ? undefined : lienExterne(brut["menu"], `${chemin}.menu`);
  const matchs = brut["matchs"] === undefined ? undefined : lienExterne(brut["matchs"], `${chemin}.matchs`);
  return { ...(menu === undefined ? {} : { menu }), ...(matchs === undefined ? {} : { matchs }) };
}

export function lireReglages(valeur: unknown): Reglages {
  const brut = objet(valeur, "reglages.json");
  const adresse = objet(brut["adresse"], "reglages.json › adresse");
  const telephone = objet(brut["telephone"], "reglages.json › telephone");
  const instagram = objet(brut["instagram"], "reglages.json › instagram");
  const facebook = objet(brut["facebook"], "reglages.json › facebook");
  const international = texte(telephone["international"], "reglages.json › telephone.international");
  if (!/^\+41\d{9}$/u.test(international)) throw new Error("reglages.json › telephone.international : un numéro +41 suivi de 9 chiffres était attendu");
  const lettre = newsletter(brut["newsletter"], "reglages.json › newsletter");
  return {
    nom: texte(brut["nom"], "reglages.json › nom"),
    url: lienExterne(brut["url"], "reglages.json › url"),
    adresse: {
      rue: texte(adresse["rue"], "reglages.json › adresse.rue"),
      npa: texte(adresse["npa"], "reglages.json › adresse.npa"),
      ville: texte(adresse["ville"], "reglages.json › adresse.ville"),
    },
    /* Le numéro affiché, ses groupes liés par des espaces insécables : il ne se coupe jamais */
    telephone: { affiche: texte(telephone["affiche"], "reglages.json › telephone.affiche").replaceAll(" ", "\u00a0"), international },
    email: email(brut["email"], "reglages.json › email"),
    instagram: { pseudo: texte(instagram["pseudo"], "reglages.json › instagram.pseudo"), lien: lienExterne(instagram["lien"], "reglages.json › instagram.lien") },
    facebook: { lien: lienExterne(facebook["lien"], "reglages.json › facebook.lien") },
    carte: lienExterne(brut["carte"], "reglages.json › carte"),
    horairesBar: horaires(brut["horairesBar"], "reglages.json › horairesBar"),
    horairesCuisine: horaires(brut["horairesCuisine"], "reglages.json › horairesCuisine"),
    remarqueHoraires: texte(brut["remarqueHoraires"], "reglages.json › remarqueHoraires"),
    ...(lettre === undefined ? {} : { newsletter: lettre }),
  };
}

function lireSurvol(valeur: unknown): Readonly<Record<CleRubrique, ImageDuSite>> {
  const brut = objet(valeur, "accueil.json › survol");
  const lu = Object.fromEntries(CLES_RUBRIQUES.map((cle) => [cle, lireImage(brut[cle], `accueil.json › survol.${cle}`)]));
  return lu as Record<CleRubrique, ImageDuSite>;
}

function lireAppoints(valeur: unknown): Readonly<Partial<Record<CleRubrique, ImageDuSite>>> {
  if (valeur === undefined) return {};
  const brut = objet(valeur, "accueil.json › appoints");
  const lus = CLES_RUBRIQUES.flatMap((cle) => (brut[cle] === undefined ? [] : [[cle, lireImage(brut[cle], `accueil.json › appoints.${cle}`)] as const]));
  return Object.fromEntries(lus);
}

export function lireAccueil(valeur: unknown): Accueil {
  const brut = objet(valeur, "accueil.json");
  const photos = objet(brut["photos"], "accueil.json › photos");
  const laUne = objet(brut["une"], "accueil.json › une");
  return {
    une: {
      titre: texte(laUne["titre"], "accueil.json › une.titre"),
      encoche: texte(laUne["encoche"], "accueil.json › une.encoche"),
      pied: texte(laUne["pied"], "accueil.json › une.pied"),
    },
    presentation: texte(brut["presentation"], "accueil.json › presentation"),
    photos: {
      terrasse: lireImage(photos["terrasse"], "accueil.json › photos.terrasse"),
      salle: lireImage(photos["salle"], "accueil.json › photos.salle"),
      matchs: lireImage(photos["matchs"], "accueil.json › photos.matchs"),
      huitres: lireImage(photos["huitres"], "accueil.json › photos.huitres"),
      brunch: lireImage(photos["brunch"], "accueil.json › photos.brunch"),
    },
    photoPresentation: lireImage(brut["photoPresentation"], "accueil.json › photoPresentation"),
    appoints: lireAppoints(brut["appoints"]),
    survol: lireSurvol(brut["survol"]),
  };
}

export function lireBar(valeur: unknown): PageBar {
  const brut = objet(valeur, "bar.json");
  return {
    chapo: texte(brut["chapo"], "bar.json › chapo"),
    sections: liste(brut["sections"], "bar.json › sections").map((section, index) => {
      const chemin = `bar.json › sections[${index}]`;
      const lu = objet(section, chemin);
      const image = lu["image"] === undefined ? undefined : lireImage(lu["image"], `${chemin}.image`);
      const galerie = lireGalerie(lu["galerie"], `${chemin}.galerie`);
      return {
        titre: texte(lu["titre"], `${chemin}.titre`),
        texte: texte(lu["texte"], `${chemin}.texte`),
        ...(image === undefined ? {} : { image }),
        ...(galerie === undefined ? {} : { galerie }),
      };
    }),
  };
}

export function lireJobs(valeur: unknown): Jobs {
  const brut = objet(valeur, "jobs.json");
  const image = brut["image"] === undefined ? undefined : lireImage(brut["image"], "jobs.json › image");
  return { titre: texte(brut["titre"], "jobs.json › titre"), texte: texte(brut["texte"], "jobs.json › texte"), ...(image === undefined ? {} : { image }) };
}
