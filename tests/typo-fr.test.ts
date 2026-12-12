import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { majusculeInitiale, typographier } from "../src/commun/typo-fr.ts";

const FINE = " ";
const INSECABLE = " ";

describe("typographie française romande", () => {
  it("pose les apostrophes et les guillemets", () => {
    assert.equal(typographier("L'apéro du \"Great\""), `L’apéro du «${FINE}Great${FINE}»`);
  });

  it("met une espace fine insécable avant ; ! ? :", () => {
    assert.equal(typographier("Réservations : par téléphone ! Une table ?"), `Réservations${FINE}: par téléphone${FINE}! Une table${FINE}?`);
  });

  it("écrit les prix ronds comme sur une carte", () => {
    assert.equal(typographier("Fish & chips 26.-"), "Fish & chips 26.–");
  });

  it("lie le nombre et son unité", () => {
    assert.equal(typographier("Smash burger 160 g"), `Smash burger 160${INSECABLE}g`);
  });

  it("ne touche pas une heure ni une adresse web", () => {
    assert.equal(typographier("De 12h30 à 14h"), "De 12h30 à 14h");
    assert.equal(typographier("https://the-great.ch/fr/"), "https://the-great.ch/fr/");
  });

  it("met une majuscule en tête", () => {
    assert.equal(majusculeInitiale("samedi 12 décembre"), "Samedi 12 décembre");
  });
});
