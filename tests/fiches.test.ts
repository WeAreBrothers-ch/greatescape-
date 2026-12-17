import assert from "node:assert/strict";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { after, before, describe, it } from "node:test";
import type { Carte } from "../src/commun/types.ts";
import { construire } from "../src/construction/construire.ts";
import { platsPhares } from "../src/construction/gabarits/fiches.ts";
import { chargerContenu } from "../src/construction/sources.ts";
import { ContenuInvalide } from "../src/construction/validation/lecture.ts";
import { lireFiche, refuserFichesDatees } from "../src/construction/validation/fiches.ts";

const CONTENU = fileURLToPath(new URL("../contenu/", import.meta.url));
const MAINTENANT = new Date("2026-12-17T13:00:00Z");
const IMAGE = { nom: "burger", largeurs: [400], largeur: 1178, hauteur: 1545, alt: "Un burger." };

describe("fiches des plats phares", () => {
  let dossier = "";
  let enLigne = "";
  let apercu = "";

  before(async () => {
    dossier = await mkdtemp(join(tmpdir(), "great-fiches-"));
    await construire({ maintenant: MAINTENANT, dossierContenu: CONTENU, sortie: join(dossier, "ligne") });
    await construire({ maintenant: MAINTENANT, dossierContenu: CONTENU, sortie: join(dossier, "apercu"), photosProvisoires: true });
    enLigne = await readFile(join(dossier, "ligne", "menu", "index.html"), "utf8");
    apercu = await readFile(join(dossier, "apercu", "menu", "index.html"), "utf8");
  });

  after(async () => {
    await rm(dossier, { recursive: true, force: true });
  });

  it("met trois plats phares en fiche par carte, et garde la liste complète", async () => {
    const { cartes } = await chargerContenu(CONTENU);
    const ouvertes = cartes.filter((carte) => carte.au === undefined);
    for (const carte of ouvertes) assert.equal(platsPhares(carte).length, 3, `${carte.titre} : une rangée de trois`);
    assert.equal(enLigne.match(/<article class="fiche/gu)?.length, ouvertes.length * 3);
    const plats = ouvertes.flatMap((carte) => carte.rubriques.flatMap((rubrique) => rubrique.plats));
    assert.equal(enLigne.match(/<li class="plat">/gu)?.length, plats.length);
  });

  it("donne toujours un prix dans l'encoche de la fiche", () => {
    const fiches = enLigne.split(/<article class="fiche/u).slice(1);
    for (const fiche of fiches) assert.match(fiche, /encoche__baie--haut-droite"><p class="fiche__prix">(?:Dès )?\d+\.–<\/p>/u);
  });

  it("ne met jamais en ligne une photo provisoire, et la signale dans l'aperçu", () => {
    assert.match(apercu, /Photo provisoire/u);
    assert.doesNotMatch(enLigne, /Photo provisoire|images\/burger/u);
    assert.match(enLigne, /<h4 class="fiche__nom">Great smash<\/h4>/u, "la fiche reste, sans photo");
  });

  it("refuse une fiche mal remplie, en disant où", () => {
    assert.equal(lireFiche(undefined, "x"), undefined);
    assert.equal(lireFiche({ image: IMAGE }, "x")?.photoProvisoire, false);
    assert.throws(() => lireFiche({ photoProvisoire: true }, "x"), ContenuInvalide);
    assert.throws(() => lireFiche({ photoProvisoire: "oui" }, "x"), /x\.photoProvisoire : true ou false/u);
    const datee: Carte = { id: "midi", titre: "Menu midi", service: "Midi", du: "2026-12-14", au: "2026-12-18", rubriques: [{ plats: [{ nom: "A", fiche: {} }] }] };
    assert.throws(() => refuserFichesDatees(datee, "cartes.json › [0]"), ContenuInvalide);
  });
});
