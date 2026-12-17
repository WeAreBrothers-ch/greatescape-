import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { regrouperHoraires, statutOuverture } from "../src/commun/horaires.ts";
import type { Horaires } from "../src/commun/types.ts";

const BAR: Horaires = {
  lundi: { ouverture: "10:00", fermeture: "01:00" },
  mardi: { ouverture: "10:00", fermeture: "01:00" },
  mercredi: { ouverture: "10:00", fermeture: "01:00" },
  jeudi: { ouverture: "10:00", fermeture: "01:00" },
  vendredi: { ouverture: "10:00", fermeture: "02:00" },
  samedi: { ouverture: "10:00", fermeture: "02:00" },
  dimanche: { ouverture: "11:00", fermeture: "01:00" },
};

describe("ouvert ou fermé", () => {
  it("est ouvert en journée, jusqu'à la fermeture après minuit", () => {
    assert.deepEqual(statutOuverture(BAR, "2026-12-10T15:00"), { ouvert: true, phrase: "Ouvert maintenant, jusqu’à 1h" });
  });

  it("reste ouvert après minuit sur les horaires de la veille", () => {
    assert.deepEqual(statutOuverture(BAR, "2026-12-12T01:30"), { ouvert: true, phrase: "Ouvert maintenant, jusqu’à 2h" });
    assert.deepEqual(statutOuverture(BAR, "2026-12-14T00:30"), { ouvert: true, phrase: "Ouvert maintenant, jusqu’à 1h" });
  });

  it("dit quand ça rouvre", () => {
    assert.deepEqual(statutOuverture(BAR, "2026-12-10T05:00"), { ouvert: false, phrase: "Fermé pour l’instant, ouvre aujourd’hui à 10h" });
    assert.deepEqual(statutOuverture(BAR, "2026-12-13T03:00"), { ouvert: false, phrase: "Fermé pour l’instant, ouvre aujourd’hui à 11h" });
  });

  it("annonce le lendemain quand le jour est fermé", () => {
    const fermeLeLundi: Horaires = { ...BAR, lundi: null };
    assert.deepEqual(statutOuverture(fermeLeLundi, "2026-12-14T12:00"), { ouvert: false, phrase: "Fermé pour l’instant, ouvre demain à 10h" });
  });

  it("parle aussi de la cuisine, qui ferme avant le bar", () => {
    const cuisine: Horaires = { ...BAR, jeudi: { ouverture: "12:00", fermeture: "22:30" }, vendredi: { ouverture: "12:00", fermeture: "22:30" } };
    assert.deepEqual(statutOuverture(cuisine, "2026-12-10T15:00", "cuisine"), { ouvert: true, phrase: "Cuisine ouverte, jusqu’à 22h30" });
    assert.deepEqual(statutOuverture(cuisine, "2026-12-10T23:00", "cuisine"), { ouvert: false, phrase: "Cuisine fermée, ouvre demain à 12h" });
  });

  it("regroupe les jours aux mêmes horaires", () => {
    assert.deepEqual(regrouperHoraires(BAR), [
      { jours: "lundi – jeudi", plage: "10h – 1h" },
      { jours: "vendredi et samedi", plage: "10h – 2h" },
      { jours: "dimanche", plage: "11h – 1h" },
    ]);
  });
});
