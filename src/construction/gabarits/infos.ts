/* La page des infos : horaires, réservation, adresse, contact et recrutement.
   L'entrée : la terrasse, l'adresse, ouvert ou fermé et le téléphone dans ses encoches.
   Le recrutement : une photo de la cuisine, son titre dans l'encoche (principe 1), et l'affiche. */

import type { Affiche, ContenuGreat } from "../../commun/types.ts";
import { html, t, type Html } from "../html.ts";
import { ouverture } from "./accueil.ts";
import { entree, ligneEncoche, reserverEncoche } from "./entree.ts";
import { photoEncochee } from "./encoche.ts";
import { image } from "./image.ts";
import { tableHoraires } from "./pied.ts";

function afficheJobs(affiches: readonly Affiche[], racine: string): Html {
  const affiche = affiches.find((element) => element.id === "on-recrute");
  if (affiche === undefined) return html``;
  return html`<div class="grain infos__affiche">${image(affiche.image, { racine, tailles: "(min-width: 64em) 24vw, 70vw", classe: "grain__image" })}</div>`;
}

function titreJobs(contenu: ContenuGreat, racine: string): Html {
  const titre = html`<h2 class="infos__titre" id="titre-jobs">${t(contenu.jobs.titre)}</h2>`;
  if (contenu.jobs.image === undefined) return titre;
  return photoEncochee(contenu.jobs.image, { racine, tailles: "(min-width: 64em) 20rem, (min-width: 28.5em) 26rem, 100vw", classe: "infos__photo" }, [
    { place: "haut-droite", contenu: titre },
  ]);
}

function entreeInfos(contenu: ContenuGreat, racine: string): Html {
  const { adresse, telephone, horairesBar } = contenu.reglages;
  return entree({
    titre: "Infos",
    affiche: {
      photo: contenu.accueil.photos.terrasse,
      encoches: [
        { place: "haut-droite", contenu: ligneEncoche(`${adresse.rue}, ${adresse.npa} ${adresse.ville}`) },
        { place: "droite", contenu: ouverture(horairesBar, "entree__ouverture") },
        { place: "bas-gauche", contenu: reserverEncoche("Réserver par téléphone", telephone) },
      ],
    },
  }, racine);
}

export function pageInfos(contenu: ContenuGreat, racine: string): Html {
  const { reglages, jobs } = contenu;
  const { adresse } = reglages;
  return html`${entreeInfos(contenu, racine)}
<div class="page page--infos">
  <div class="infos">
    <section class="infos__bloc infos__bloc--horaires" aria-labelledby="titre-horaires">
      <h2 class="infos__titre" id="titre-horaires">Horaires</h2>
      <h3 class="infos__sous-titre">Le bar</h3>
      ${tableHoraires(reglages.horairesBar, "Horaires du bar")}
      <h3 class="infos__sous-titre">La cuisine</h3>
      ${tableHoraires(reglages.horairesCuisine, "Horaires de la cuisine")}
      <p class="infos__note">${t(reglages.remarqueHoraires)}</p>
    </section>
    <section class="infos__bloc" aria-labelledby="titre-adresse">
      <h2 class="infos__titre" id="titre-adresse">Adresse</h2>
      <p>${reglages.nom}<br>${adresse.rue}<br>${adresse.npa} ${adresse.ville}</p>
      <p><a href="${reglages.carte}" rel="noopener" target="_blank">Itinéraire <span class="visuellement-cache">(Google Maps, nouvel onglet)</span><span aria-hidden="true">↗</span></a></p>
    </section>
    <section class="infos__bloc" aria-labelledby="titre-ecrire">
      <h2 class="infos__titre" id="titre-ecrire">Écrire</h2>
      <p>Pour une question, un match à demander ou un événement :</p>
      <p><a href="mailto:${reglages.email}">${reglages.email}</a></p>
      <p><a href="${reglages.instagram.lien}" rel="noopener" target="_blank">Instagram <span class="visuellement-cache">(nouvel onglet)</span><span aria-hidden="true">↗</span></a> et <a href="${reglages.facebook.lien}" rel="noopener" target="_blank">Facebook <span class="visuellement-cache">(nouvel onglet)</span><span aria-hidden="true">↗</span></a></p>
    </section>
    <section class="infos__bloc infos__bloc--jobs" id="jobs" aria-labelledby="titre-jobs">
      ${titreJobs(contenu, racine)}
      <div class="infos__jobs">
        <p>${t(jobs.texte)}</p>
        <p><a href="mailto:${reglages.email}?subject=${encodeURIComponent("Candidature au Great")}">Envoyer sa candidature à ${reglages.email}</a></p>
      </div>
      ${afficheJobs(contenu.affiches, racine)}
    </section>
  </div>
</div>`;
}
