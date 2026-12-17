/* Lire un fichier JSON du bar en vérifiant chaque valeur : une faute de frappe dans le
   contenu arrête la construction avec un message qui dit où chercher, et le site en
   ligne reste celui d'avant. */

import type { LienInterne } from "../../commun/types.ts";

export class ContenuInvalide extends Error {
  constructor(chemin: string, attendu: string) {
    super(`${chemin} : ${attendu}`);
    this.name = "ContenuInvalide";
  }
}

export type Objet = Readonly<Record<string, unknown>>;

export function objet(valeur: unknown, chemin: string): Objet {
  if (typeof valeur !== "object" || valeur === null || Array.isArray(valeur)) {
    throw new ContenuInvalide(chemin, "un objet { … } était attendu");
  }
  return valeur as Objet;
}

export function liste(valeur: unknown, chemin: string): readonly unknown[] {
  if (!Array.isArray(valeur)) throw new ContenuInvalide(chemin, "une liste [ … ] était attendue");
  return valeur;
}

export function texte(valeur: unknown, chemin: string): string {
  if (typeof valeur !== "string" || valeur.trim() === "") throw new ContenuInvalide(chemin, "un texte non vide était attendu");
  return valeur.trim();
}

export function texteFacultatif(valeur: unknown, chemin: string): string | undefined {
  return valeur === undefined ? undefined : texte(valeur, chemin);
}

/** Absent : faux. */
export function ouiOuNon(valeur: unknown, chemin: string): boolean {
  if (valeur === undefined) return false;
  if (typeof valeur !== "boolean") throw new ContenuInvalide(chemin, "true ou false était attendu, sans guillemets");
  return valeur;
}

export function nombre(valeur: unknown, chemin: string): number {
  if (typeof valeur !== "number" || !Number.isFinite(valeur) || valeur <= 0) {
    throw new ContenuInvalide(chemin, "un nombre positif était attendu");
  }
  return valeur;
}

export function parmi<T extends string>(valeur: unknown, permis: readonly T[], chemin: string): T {
  const trouve = permis.find((possible) => possible === valeur);
  if (trouve === undefined) throw new ContenuInvalide(chemin, `une de ces valeurs était attendue : ${permis.join(", ")}`);
  return trouve;
}

export function date(valeur: unknown, chemin: string): string {
  const brut = texte(valeur, chemin);
  const morceaux = /^(\d{4})-(\d{2})-(\d{2})$/u.exec(brut);
  const valide = morceaux !== null && Number(morceaux[2]) >= 1 && Number(morceaux[2]) <= 12 && Number(morceaux[3]) >= 1 && Number(morceaux[3]) <= 31;
  if (!valide) throw new ContenuInvalide(chemin, `une date AAAA-MM-JJ était attendue, reçu « ${brut} »`);
  return brut;
}

export function heure(valeur: unknown, chemin: string): string {
  const brut = texte(valeur, chemin);
  const morceaux = /^(\d{2}):(\d{2})$/u.exec(brut);
  if (morceaux === null || Number(morceaux[1]) > 23 || Number(morceaux[2]) > 59) {
    throw new ContenuInvalide(chemin, `une heure HH:MM était attendue, reçu « ${brut} »`);
  }
  return brut;
}

export function instant(valeur: unknown, chemin: string): string {
  const brut = texte(valeur, chemin);
  const [jour, horaire] = brut.split("T");
  if (jour === undefined || horaire === undefined) throw new ContenuInvalide(chemin, `un instant AAAA-MM-JJTHH:MM était attendu, reçu « ${brut} »`);
  return `${date(jour, chemin)}T${heure(horaire, chemin)}`;
}

/** Une adresse web complète, en https. */
export function lienExterne(valeur: unknown, chemin: string): string {
  const brut = texte(valeur, chemin);
  try {
    if (new URL(brut).protocol === "https:") return brut;
  } catch {
    throw new ContenuInvalide(chemin, `une adresse web était attendue, reçu « ${brut} »`);
  }
  throw new ContenuInvalide(chemin, `une adresse en https:// était attendue, reçu « ${brut} »`);
}

/** Un lien vers une page du site, relatif à l'accueil (« menu/#brunch »). */
export function lienInterne(valeur: unknown, chemin: string): string {
  const brut = texte(valeur, chemin);
  if (!/^[a-z0-9-]+\/(#[a-z0-9-]+)?$/u.test(brut)) {
    throw new ContenuInvalide(chemin, `un lien vers une page du site était attendu (ex. « menu/#brunch »), reçu « ${brut} »`);
  }
  return brut;
}

/** Un lien interne et son libellé : { "href": "menu/", "libelle": "Voir le menu" }. */
export function lien(valeur: unknown, chemin: string): LienInterne {
  const brut = objet(valeur, chemin);
  return { href: lienInterne(brut["href"], `${chemin}.href`), libelle: texte(brut["libelle"], `${chemin}.libelle`) };
}

export function email(valeur: unknown, chemin: string): string {
  const brut = texte(valeur, chemin);
  if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/iu.test(brut)) throw new ContenuInvalide(chemin, `une adresse e-mail était attendue, reçu « ${brut} »`);
  return brut;
}
