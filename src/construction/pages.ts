/* Les six pages du site, avec leur titre et leur description propres (anti-slop TE-04). */

import type { ContenuGreat } from "../commun/types.ts";
import { pageAccueil } from "./gabarits/accueil.ts";
import { pageBar } from "./gabarits/bar.ts";
import type { DescriptionPage } from "./gabarits/document.ts";
import { pageInfos } from "./gabarits/infos.ts";
import { pageIntrouvable } from "./gabarits/introuvable.ts";
import { pageMatchs } from "./gabarits/matchs.ts";
import { pageMenu } from "./gabarits/menu.ts";
import { racineDuSite } from "./gabarits/rubriques.ts";

export interface PageAEcrire {
  readonly fichier: string;
  readonly page: DescriptionPage;
}

export function pagesDuSite(contenu: ContenuGreat, instant: string): readonly PageAEcrire[] {
  const { ville } = contenu.reglages.adresse;
  return [
    {
      fichier: "index.html",
      page: {
        id: "accueil", chemin: "", fiche: true,
        titre: `The Great Escape, bar-restaurant à ${ville}`,
        description: `Bar-restaurant rue de la Madeleine 18 à ${ville} depuis 2003 : terrasse, burgers au bœuf suisse, menu midi, brunch le week-end et matchs sur grand écran.`,
        feuilles: ["encoche", "une", "presentation", "liste-geante", "case-survol", "affiches"],
        corps: pageAccueil(contenu, "./", instant),
      },
    },
    {
      fichier: "menu/index.html",
      page: {
        id: "menu", chemin: "menu/",
        titre: `Menu midi, carte et brunch – The Great Escape, ${ville}`,
        description: "Le menu midi de la semaine, la carte de tous les jours (smash burgers, classic burgers, apéro, huîtres) et le brunch du samedi et du dimanche, avec les prix.",
        feuilles: ["pages", "encoche", "entree", "menu", "menu-grille"],
        corps: pageMenu(contenu, "../", instant),
      },
    },
    {
      fichier: "matchs/index.html",
      page: {
        id: "matchs", chemin: "matchs/",
        titre: `Matchs de la semaine sur grand écran – The Great Escape, ${ville}`,
        description: "Les matchs de foot, de rugby et de hockey retransmis cette semaine au Great Escape, jour par jour, avec les heures. Réservation par téléphone.",
        feuilles: ["pages", "encoche", "entree", "matchs"],
        corps: pageMatchs(contenu, "../", instant),
      },
    },
    {
      fichier: "le-bar/index.html",
      page: {
        id: "bar", chemin: "le-bar/",
        titre: `Le bar, la terrasse et le sport – The Great Escape, ${ville}`,
        description: "Le Great Escape depuis 2003 : la terrasse en plein centre de Lausanne, la salle, les bières artisanales et le sport en direct.",
        feuilles: ["pages", "encoche", "entree", "galerie", "bar"],
        corps: pageBar(contenu, "../"),
      },
    },
    {
      fichier: "infos/index.html",
      page: {
        id: "infos", chemin: "infos/", fiche: true,
        titre: `Horaires, réservation et contact – The Great Escape, ${ville}`,
        description: "Horaires du bar et de la cuisine, réservation par téléphone au 021 312 31 94, adresse rue de la Madeleine 18 et offres d’emploi du Great Escape.",
        feuilles: ["pages", "encoche", "entree", "infos"],
        corps: pageInfos(contenu, "../"),
      },
    },
    {
      fichier: "404.html",
      page: {
        id: "introuvable", chemin: "404.html",
        titre: "Page introuvable – The Great Escape",
        description: "Cette page n’existe pas sur le site du Great Escape.",
        feuilles: ["pages", "encoche", "liste-geante", "case-survol"],
        corps: pageIntrouvable(contenu, racineDuSite(contenu.reglages.url), instant),
      },
    },
  ];
}
