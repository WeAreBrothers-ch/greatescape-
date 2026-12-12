/* La page introuvable : une phrase, puis la liste géante pour repartir. */

import type { ContenuGreat } from "../../commun/types.ts";
import { html, type Html } from "../html.ts";
import { listeGeante } from "./liste-geante.ts";

export function pageIntrouvable(contenu: ContenuGreat, racine: string, instant: string): Html {
  return html`<div class="page page--introuvable">
  <header class="page__tete">
    <h1 class="page__titre">Cette page n’existe pas</h1>
    <p class="page__chapo">L’adresse a peut-être changé avec le nouveau site. Tout est encore là :</p>
  </header>
</div>
${listeGeante(contenu, racine, instant)}`;
}
