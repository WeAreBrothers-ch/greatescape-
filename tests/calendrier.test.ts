import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { affichesEnCours, enCours, finDuMatch, matchsAVenir, parJour } from "../src/commun/calendrier.ts";
import type { Affiche, Match } from "../src/commun/types.ts";

const MATCHS: readonly Match[] = [
  { sport: "foot", debut: "2026-12-12T21:00", affiche: "Liverpool vs Brighton" },
  { sport: "rugby", debut: "2026-12-05T14:30", affiche: "Toulouse vs Racing 92" },
  { sport: "foot", debut: "2026-12-12T16:00", affiche: "Arsenal vs Chelsea" },
  { sport: "foot", debut: "2026-12-13T15:00", affiche: "Leeds vs Everton" },
];

describe("ce qui est encore d'actualité", () => {
  it("garde un match pendant qu'il se joue, puis le retire", () => {
    assert.equal(finDuMatch({ sport: "foot", debut: "2026-12-12T21:00", affiche: "x" }), "2026-12-12T23:30");
    assert.deepEqual(matchsAVenir(MATCHS, "2026-12-12T18:00").map((m) => m.affiche), ["Arsenal vs Chelsea", "Liverpool vs Brighton", "Leeds vs Everton"]);
    assert.deepEqual(matchsAVenir(MATCHS, "2026-12-12T18:31").map((m) => m.affiche), ["Liverpool vs Brighton", "Leeds vs Everton"]);
  });

  it("range les matchs par jour, chaque jour finit avec son dernier match", () => {
    const jours = parJour(matchsAVenir(MATCHS, "2026-12-10T12:00"));
    assert.deepEqual(jours.map((j) => [j.date, j.matchs.length, j.fin]), [
      ["2026-12-12", 2, "2026-12-12T23:30"],
      ["2026-12-13", 1, "2026-12-13T17:30"],
    ]);
  });

  it("une carte « au 11 décembre » vaut jusqu'au soir du 11", () => {
    assert.equal(enCours({ au: "2026-12-11" }, "2026-12-11T22:00"), true);
    assert.equal(enCours({ au: "2026-12-11" }, "2026-12-12T00:00"), false);
    assert.equal(enCours({}, "2030-01-01T00:00"), true);
  });

  it("retire une affiche périmée et garde celles sans date", () => {
    const base: Omit<Affiche, "id"> = {
      titre: "Oyster Festival", quand: "Tout le mois", texte: "Huîtres et Guinness",
      image: { nom: "affiche", largeurs: [400], largeur: 1080, hauteur: 1518, alt: "L’affiche" },
      lien: { href: "menu/", libelle: "Voir la carte" },
    };
    const affiches: readonly Affiche[] = [{ ...base, id: "passee", au: "2026-12-01" }, { ...base, id: "toujours" }];
    assert.deepEqual(affichesEnCours(affiches, "2026-12-10T12:00").map((a) => a.id), ["toujours"]);
  });
});
