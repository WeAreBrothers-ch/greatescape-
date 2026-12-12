/* Charge le contenu du bar depuis les fichiers JSON du dossier `contenu/`. */

import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { ContenuGreat } from "../commun/types.ts";
import { lireAccueil, lireBar, lireJobs, lireReglages } from "./validation/lieu.ts";
import { lireAffiches, lireCartes, lireMatchs } from "./validation/programme.ts";

async function lireJson(dossier: string, fichier: string): Promise<unknown> {
  const chemin = join(dossier, fichier);
  const brut = await readFile(chemin, "utf8").catch((erreur: unknown) => {
    throw new Error(`Fichier de contenu introuvable : ${chemin} (${erreur instanceof Error ? erreur.message : String(erreur)})`);
  });
  try {
    return JSON.parse(brut) as unknown;
  } catch (erreur) {
    throw new Error(`${fichier} n'est pas un JSON valide : ${erreur instanceof Error ? erreur.message : String(erreur)}`);
  }
}

export async function chargerContenu(dossier: string): Promise<ContenuGreat> {
  const [reglages, accueil, cartes, matchs, affiches, bar, jobs] = await Promise.all([
    lireJson(dossier, "reglages.json"),
    lireJson(dossier, "accueil.json"),
    lireJson(dossier, "cartes.json"),
    lireJson(dossier, "matchs.json"),
    lireJson(dossier, "affiches.json"),
    lireJson(dossier, "bar.json"),
    lireJson(dossier, "jobs.json"),
  ]);
  return {
    reglages: lireReglages(reglages),
    accueil: lireAccueil(accueil),
    cartes: lireCartes(cartes),
    matchs: lireMatchs(matchs),
    affiches: lireAffiches(affiches),
    bar: lireBar(bar),
    jobs: lireJobs(jobs),
  };
}
