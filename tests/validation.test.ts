import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { describe, it } from "node:test";
import { chargerContenu } from "../src/construction/sources.ts";
import { ContenuInvalide, lienExterne, lienInterne } from "../src/construction/validation/lecture.ts";
import { lireCartes, lireMatchs } from "../src/construction/validation/programme.ts";

const CONTENU = fileURLToPath(new URL("../contenu/", import.meta.url));

describe("vérification du contenu du bar", () => {
  it("accepte le contenu actuel", async () => {
    const contenu = await chargerContenu(CONTENU);
    assert.equal(contenu.cartes.length, 3);
    assert.ok(contenu.matchs.length > 0);
    assert.equal(contenu.reglages.telephone.international, "+41213123194");
    assert.equal(contenu.reglages.telephone.affiche, "021\u00a0312\u00a031\u00a094", "le numéro ne se coupe pas en fin de ligne");
  });

  it("refuse un prix mal écrit, en disant où", () => {
    const cartes = [
      { id: "midi", titre: "Menu midi", service: "Midi", rubriques: [{ plats: [{ nom: "Fish & chips", prix: "26 CHF" }] }] },
      { id: "tous-les-jours", titre: "Tous les jours", service: "Soir", rubriques: [{ note: "Bientôt", plats: [] }] },
      { id: "brunch", titre: "Brunch", service: "Week-end", rubriques: [{ note: "Bientôt", plats: [] }] },
    ];
    assert.throws(() => lireCartes(cartes), (erreur: unknown) => erreur instanceof ContenuInvalide && /\[0\]\.rubriques\[0\]\.plats\[0\]\.prix/u.test(erreur.message));
  });

  it("refuse une carte manquante", () => {
    assert.throws(() => lireCartes([]), /la carte « midi » doit exister une fois/u);
  });

  it("refuse un sport inconnu ou une heure impossible", () => {
    assert.throws(() => lireMatchs([{ sport: "tennis", debut: "2026-12-12T16:00", affiche: "x" }]), ContenuInvalide);
    assert.throws(() => lireMatchs([{ sport: "foot", debut: "2026-12-12T25:00", affiche: "x" }]), ContenuInvalide);
  });

  it("n'accepte que des liens sûrs", () => {
    assert.equal(lienExterne("https://www.instagram.com/thegreatescapelausanne/", "x"), "https://www.instagram.com/thegreatescapelausanne/");
    assert.throws(() => lienExterne("javascript:alert(1)", "x"), ContenuInvalide);
    assert.throws(() => lienExterne("http://exemple.ch", "x"), ContenuInvalide);
    assert.equal(lienInterne("menu/#brunch", "x"), "menu/#brunch");
    assert.throws(() => lienInterne("//autre-site.ch/", "x"), ContenuInvalide);
  });
});
