/* Le document HTML commun à toutes les pages : métadonnées propres à chaque page,
   feuilles de style liées une par une (pas d'@import, UI-30), un seul module JavaScript. */

import type { Reglages } from "../../commun/types.ts";
import { Html, html } from "../html.ts";
import { donneesStructurees } from "./donnees-structurees.ts";
import { entete } from "./entete.ts";
import { pied } from "./pied.ts";
import { racineDe, type IdPage } from "./rubriques.ts";

const FEUILLES_COMMUNES = ["jetons", "polices", "reset", "base", "entete", "pied"] as const;

export interface DescriptionPage {
  readonly id: IdPage;
  /** Adresse de la page depuis la racine du site : « », « menu/ »… */
  readonly chemin: string;
  readonly titre: string;
  readonly description: string;
  readonly feuilles: readonly string[];
  readonly corps: Html;
  readonly fiche?: boolean;
}

function metadonnees(page: DescriptionPage, reglages: Reglages, horsIndex: boolean): Html {
  const adresse = `${reglages.url}${page.chemin}`;
  const image = `${reglages.url}images/partage.jpg`;
  const indexation = page.id === "introuvable" || horsIndex ? html`<meta name="robots" content="noindex">` : html`<link rel="canonical" href="${adresse}">`;
  return html`<title>${page.titre}</title>
<meta name="description" content="${page.description}">
${indexation}
<meta property="og:type" content="website">
<meta property="og:locale" content="fr_CH">
<meta property="og:site_name" content="${reglages.nom}">
<meta property="og:title" content="${page.titre}">
<meta property="og:description" content="${page.description}">
<meta property="og:url" content="${adresse}">
<meta property="og:image" content="${image}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="La terrasse du Great Escape un soir d’été, sous les arbres.">
<meta name="twitter:card" content="summary_large_image">`;
}

/** `horsIndex` : une page à tenir hors des moteurs de recherche (l'exemple publié sur GitHub Pages). */
export function documentHtml(page: DescriptionPage, reglages: Reglages, horsIndex = false): string {
  const racine = racineDe(page.id, reglages.url);
  const feuilles = [...FEUILLES_COMMUNES, ...page.feuilles].map((nom) => html`<link rel="stylesheet" href="${racine}css/${nom}.css">`);
  const fiche = page.fiche === true
    ? new Html(`<script type="application/ld+json">${donneesStructurees(reglages)}</script>`)
    : "";
  return html`<!DOCTYPE html>
<html lang="fr-CH">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
${metadonnees(page, reglages, horsIndex)}
<meta name="theme-color" content="#14361d">
<link rel="icon" href="${racine}favicon.png" type="image/png">
<link rel="apple-touch-icon" href="${racine}apple-touch-icon.png">
<link rel="preload" href="${racine}polices/special-elite-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
${feuilles}
${fiche}
</head>
<body class="corps corps--${page.id}">
<a class="evitement" href="#contenu">Aller au contenu</a>
${entete(page.id, racine, reglages)}
<main id="contenu" tabindex="-1">
${page.corps}
</main>
${pied(racine, reglages)}
<script type="module" src="${racine}js/navigateur/main.js"></script>
</body>
</html>
`.valeur;
}
