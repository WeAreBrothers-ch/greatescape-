/* « Ouvert maintenant, jusqu'à 1h » : calculé à l'heure de Lausanne, quel que soit le fuseau
   du visiteur. Les horaires viennent de l'attribut data-ouverture écrit à la construction ;
   data-service dit s'ils sont ceux du bar ou de la cuisine. */

import { SERVICES, statutOuverture, type Service } from "../commun/horaires.ts";
import { instantLocal } from "../commun/temps.ts";
import { JOURS, type Horaires, type Plage } from "../commun/types.ts";

function estPlage(valeur: unknown): valeur is Plage | null {
  if (valeur === null) return true;
  if (typeof valeur !== "object") return false;
  const plage = valeur as Record<string, unknown>;
  return typeof plage["ouverture"] === "string" && typeof plage["fermeture"] === "string";
}

function lireHoraires(brut: string | undefined): Horaires | undefined {
  if (brut === undefined) return undefined;
  try {
    const valeur: unknown = JSON.parse(brut);
    if (typeof valeur !== "object" || valeur === null) return undefined;
    const jours = valeur as Record<string, unknown>;
    return JOURS.every((jour) => estPlage(jours[jour])) ? (valeur as Horaires) : undefined;
  } catch {
    return undefined;
  }
}

function lireService(brut: string | undefined): Service | undefined {
  return SERVICES.find((service) => service === brut);
}

function afficher(element: HTMLElement, maintenant: Date): void {
  const horaires = lireHoraires(element.dataset["ouverture"]);
  /* Horaires illisibles : l'élément reste caché, les horaires complets restent dans le pied de page. */
  if (horaires === undefined) return;
  const statut = statutOuverture(horaires, instantLocal(maintenant), lireService(element.dataset["service"]));
  /* La suite de la phrase (« ouvre aujourd'hui à 10h ») passe à la ligne (demande d'Anaïs du
     18.12.2026) */
  const [etat, ...suite] = statut.phrase.split(", ");
  const texte = document.createElement("span");
  texte.append(etat ?? "");
  if (suite.length > 0) texte.append(document.createElement("br"), suite.join(", "));
  element.replaceChildren(texte);
  element.classList.toggle("ouverture--ouvert", statut.ouvert);
  element.hidden = false;
}

export function initOuverture(): void {
  const elements = [...document.querySelectorAll<HTMLElement>("[data-ouverture]")];
  if (elements.length === 0) return;
  const mettreAJour = (): void => elements.forEach((element) => afficher(element, new Date()));
  mettreAJour();
  window.setInterval(mettreAJour, 60_000);
}
