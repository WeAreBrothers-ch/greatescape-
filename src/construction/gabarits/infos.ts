/* La page des infos : une question par rangée, son titre à gauche et la réponse à droite, dans
   l'ordre où on se les pose (réserver, quand, où, écrire, travailler au Great). */

import type { Affiche, ContenuGreat, Reglages } from "../../commun/types.ts";
import { html, t, type Html } from "../html.ts";
import { entree } from "./entree.ts";
import { image } from "./image.ts";
import { ouverture } from "./ouverture.ts";
import { liensReseaux, lienItineraire, tableHoraires } from "./pied.ts";

interface Rangee {
  readonly id: string;
  readonly titre: string;
  readonly contenu: Html;
}

function rangee({ id, titre, contenu }: Rangee): Html {
  return html`<section class="rangee" id="${id}" aria-labelledby="titre-${id}">
    <h2 class="rangee__titre" id="titre-${id}">${t(titre)}</h2>
    <div class="rangee__contenu">${contenu}</div>
  </section>`;
}

function horaires(reglages: Reglages): Html {
  return html`<div class="infos__horaires">
      <div><h3 class="infos__sous-titre">Le bar</h3>${tableHoraires(reglages.horairesBar, "Horaires du bar")}</div>
      <div><h3 class="infos__sous-titre">La cuisine</h3>${tableHoraires(reglages.horairesCuisine, "Horaires de la cuisine")}</div>
    </div>
    <p class="infos__note">${t(reglages.remarqueHoraires)}</p>`;
}

function afficheJobs(affiches: readonly Affiche[], racine: string): Html {
  const affiche = affiches.find((element) => element.id === "on-recrute");
  if (affiche === undefined) return html``;
  return html`<div class="grain infos__affiche">${image(affiche.image, { racine, tailles: "20rem", classe: "grain__image" })}</div>`;
}

function jobs(contenu: ContenuGreat, racine: string): Html {
  const { email } = contenu.reglages;
  return html`<div class="infos__jobs">
      ${afficheJobs(contenu.affiches, racine)}
      <div>
        <p>${t(contenu.jobs.texte)}</p>
        <p class="infos__suite"><a href="mailto:${email}?subject=${encodeURIComponent("Candidature au Great")}">Envoyer sa candidature</a></p>
      </div>
    </div>`;
}

export function pageInfos(contenu: ContenuGreat, racine: string): Html {
  const { reglages } = contenu;
  const { adresse, telephone, email } = reglages;
  const rangees: readonly Rangee[] = [
    { id: "reserver", titre: "Réserver", contenu: html`<p><a class="infos__telephone" href="tel:${telephone.international}">${telephone.affiche}</a></p><p>Les réservations se font uniquement par téléphone.</p>` },
    { id: "horaires", titre: "Horaires", contenu: horaires(reglages) },
    { id: "adresse", titre: "Adresse", contenu: html`<p>${adresse.rue}<br>${adresse.npa} ${adresse.ville}</p><p class="infos__suite">${lienItineraire(reglages)}</p>` },
    { id: "ecrire", titre: "Écrire", contenu: html`<p>Pour une question, un match à demander ou un événement.</p><ul class="infos__liens"><li><a href="mailto:${email}">${email}</a></li>${liensReseaux(reglages)}</ul>` },
    { id: "jobs", titre: contenu.jobs.titre, contenu: jobs(contenu, racine) },
  ];
  return html`${entree({ titre: "Infos", photo: contenu.accueil.photos.terrasse, encoche: ouverture(reglages.horairesBar, "bar", "entree__ouverture") }, racine)}
<div class="page page--infos">
  ${rangees.map(rangee)}
</div>`;
}
