import assert from "node:assert/strict";
import { access, mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { after, before, describe, it } from "node:test";
import { construire } from "../src/construction/construire.ts";

const CONTENU = fileURLToPath(new URL("../contenu/", import.meta.url));
let sortie = "";

async function page(fichier: string): Promise<string> {
  return readFile(join(sortie, fichier), "utf8");
}

describe("construction du site", () => {
  before(async () => {
    sortie = await mkdtemp(join(tmpdir(), "great-"));
    /* Le 12 décembre 2026 à 18h, heure de Lausanne. */
    await construire({ maintenant: new Date("2026-12-12T17:00:00Z"), dossierContenu: CONTENU, sortie });
  });

  after(async () => {
    await rm(sortie, { recursive: true, force: true });
  });

  it("écrit chaque page en français de Suisse, avec son propre titre", async () => {
    const fichiers = ["index.html", "menu/index.html", "matchs/index.html", "le-bar/index.html", "infos/index.html", "404.html"];
    const titres = new Set<string>();
    for (const fichier of fichiers) {
      const contenu = await page(fichier);
      assert.match(contenu, /<html lang="fr-CH">/u, fichier);
      assert.equal(contenu.match(/<h1[\s>]/gu)?.length, 1, `${fichier} : un seul h1`);
      titres.add(/<title>(.*?)<\/title>/u.exec(contenu)?.[1] ?? "");
    }
    assert.equal(titres.size, fichiers.length);
  });

  it("n'écrit aucun match déjà joué", async () => {
    const matchs = await page("matchs/index.html");
    assert.doesNotMatch(matchs, /Toulouse vs Racing 92/u);
    assert.doesNotMatch(matchs, /Vendredi 11\sdécembre/u);
    assert.match(matchs, /Samedi 12\u00a0décembre/u);
  });

  it("n'écrit pas le menu midi d'une semaine passée", async () => {
    const menu = await page("menu/index.html");
    assert.doesNotMatch(menu, /Semaine du 7 au 11\sdécembre/u);
    assert.match(menu, /Le menu midi de cette semaine n’est pas encore en ligne/u);
  });

  it("donne aux robots le plan du site et la fiche du bar", async () => {
    const plan = await page("sitemap.xml");
    assert.match(plan, /<loc>https:\/\/the-great\.ch\/menu\/<\/loc>/u);
    assert.doesNotMatch(plan, /404/u);
    const accueil = await page("index.html");
    assert.match(accueil, /"@type":"BarOrPub"/u);
    assert.doesNotMatch(accueil, /aggregateRating/u);
  });

  it("loge les textes de la une et les titres du bar dans les encoches des photos", async () => {
    const accueil = await page("index.html");
    assert.match(accueil, /<h1 class="une__titre" id="titre-accueil">The Great Escape<\/h1>/u);
    assert.match(accueil, /encoche__baie--haut-droite"><p class="une__adresse">Rue de la Madeleine 18, Lausanne<\/p>/u);
    const bar = await page("le-bar/index.html");
    assert.equal(bar.match(/<div class="encoche__baie encoche__baie--haut-(?:gauche|droite)"><h2 /gu)?.length, 3);
  });

  it("pose une photo par rubrique de la liste géante, cachée aux lecteurs d'écran", async () => {
    const accueil = await page("index.html");
    const caseSurvol = /<div class="geant__case" aria-hidden="true">([\s\S]*?)<\/div>/u.exec(accueil)?.[1] ?? "";
    const rubriques = [...accueil.matchAll(/class="geant__lien[^"]*" href="[^"]*" data-case="([a-z]+)"/gu)].map((trouve) => trouve[1]);
    const photos = [...caseSurvol.matchAll(/class="geant__vue" data-case="([a-z]+)"/gu)].map((trouve) => trouve[1]);
    assert.equal(rubriques.length, 5);
    assert.deepEqual(photos, rubriques);
    assert.doesNotMatch(caseSurvol, /alt="[^"]/u);
    assert.doesNotMatch(caseSurvol, /fetchpriority/u);
    /* Sur téléphone, chaque rubrique porte sa photo, l'info dans une encoche, et chacune a sa
       composition (format, encoche, place du nom) */
    const lignes = [...accueil.matchAll(/<a class="geant__lien[\s\S]*?<\/a>/gu)].map((trouve) => trouve[0]);
    assert.equal(lignes.length, 5);
    const compositions = new Set<string>();
    for (const ligne of lignes) {
      const format = /<div class="encoche geant__affiche geant__affiche--([a-z]+)">\s*<img class="encoche__photo"[^>]*alt=""[^>]*loading="lazy">/u.exec(ligne)?.[1];
      const place = /<div class="encoche__baie encoche__baie--([a-z-]+) geant__baie--telephone"><span class="geant__detail"/u.exec(ligne)?.[1];
      const nom = /geant__lien--nom-([a-z]+)/u.exec(ligne)?.[1];
      assert.ok(format !== undefined && place !== undefined && nom !== undefined, ligne.slice(0, 80));
      compositions.add(`${format} ${place} ${nom}`);
    }
    assert.equal(compositions.size, 5);
    /* Deux textes ne se touchent jamais, un bord de photo les sépare (remarque d'Eliott). Pour
       chaque rubrique : le texte posé contre son bord du haut et contre son bord du bas, s'il y
       en a un (« nom », ou la place de l'encoche) */
    const bords = lignes.map((ligne) => {
      const nom = /geant__lien--nom-([a-z]+)/u.exec(ligne)?.[1];
      const place = /encoche__baie--([a-z-]+) geant__baie--telephone"><span class="geant__detail"/u.exec(ligne)?.[1] ?? "";
      return {
        nom, place,
        haut: nom === "dessus" ? "nom" : place.startsWith("haut-") ? place : undefined,
        bas: nom === "dessous" ? "nom" : place.startsWith("bas-") ? place : undefined,
      };
    });
    const cote = (place: string): string | undefined => place.split("-")[1];
    bords.forEach((rubrique, index) => {
      /* L'info logée contre son propre nom : seulement pour le menu, comme l'adresse de la une */
      if (index > 0) assert.ok(rubrique.nom === "dessus" ? rubrique.haut === "nom" && !rubrique.place.startsWith("haut-") : !rubrique.place.startsWith("bas-"), `rubrique ${index + 1}`);
      const dessous = bords[index + 1];
      if (dessous === undefined || rubrique.bas === undefined || dessous.haut === undefined) return;
      /* Deux infos de part et d'autre du filet : seulement en diagonale */
      const diagonale = rubrique.bas !== "nom" && dessous.haut !== "nom" && cote(rubrique.bas) !== cote(dessous.haut);
      assert.ok(diagonale, `rubriques ${index + 1} et ${index + 2} : deux textes se touchent`);
    });
    /* Sur ordinateur, la photo commence juste après le mot : l'info s'ouvre à droite, et jamais
       en bas d'une rubrique quand la suivante a la sienne en haut */
    const bureau = lignes.map((ligne) => /encoche__baie--([a-z-]+) geant__baie--bureau"><span class="geant__detail"/u.exec(ligne)?.[1] ?? "");
    bureau.forEach((place, index) => {
      assert.ok(place.endsWith("droite"), `rubrique ${index + 1} : encoche à droite sur ordinateur`);
      assert.ok(!(place.startsWith("bas-") && (bureau[index + 1] ?? "").startsWith("haut-")), `rubriques ${index + 1} et ${index + 2} sur ordinateur`);
    });
    /* La case montre une autre photo que celle de la rubrique */
    const photoDe = (texte: string): string | undefined => /src="\.\/images\/([a-z-]+)-\d+\.webp"/u.exec(texte)?.[1];
    const vues = [...caseSurvol.matchAll(/<span class="geant__vue"[\s\S]*?<\/span>/gu)].map((vue) => photoDe(vue[0]));
    lignes.forEach((ligne, index) => {
      const affiche = /<div class="encoche geant__affiche[\s\S]*?<\/div>/u.exec(ligne)?.[0] ?? "";
      assert.notEqual(vues[index], photoDe(affiche), `rubrique ${index + 1} : la case répète la photo`);
    });
  });

  it("trouve chaque image appelée par les pages, et range le menu en trois niveaux, photos réparties", async () => {
    for (const fichier of ["index.html", "menu/index.html", "matchs/index.html", "le-bar/index.html", "infos/index.html", "404.html"]) {
      const html = await page(fichier);
      const images = new Set([...html.matchAll(/images\/([a-z0-9-]+\.(?:webp|svg|jpg))/gu)].map((trouve) => trouve[1] ?? ""));
      for (const image of images) await access(join(sortie, "images", image));
    }
    /* Trois niveaux, toujours dans le même ordre (remarque d'Eliott : « pas du tout
       hiérarchisé ») : la carte s'ouvre sur son titre puis sa photo, qui loge l'heure du service ;
       chaque rubrique donne son titre, ses plats, puis sa photo, qui ne s'empile donc jamais sous
       celle de la carte (« elles sont toutes au même endroit ») */
    const menu = await page("menu/index.html");
    assert.doesNotMatch(menu, /class="galerie/u);
    const cartes = menu.split(/<section class="carte" /u).slice(1);
    assert.equal(cartes.length, 3);
    let photos = 0;
    for (const carte of cartes) {
      assert.match(carte, /^[^>]*>\s*<div class="carte__tete"><h2 class="carte__titre"[^>]*>[^<]+<\/h2><div class="encoche carte__photo">[\s\S]*?<p class="carte__service">/u);
      const rangees = [...carte.matchAll(/<section class="rubrique">\s*<h3 class="rubrique__titre">[^<]+<\/h3>(?:<p class="rubrique__note">[^<]*<\/p>)?<ul class="plats">[\s\S]*?<\/ul><div class="encoche rubrique__photo">/gu)];
      assert.equal(rangees.length, (carte.match(/rubrique__photo/gu) ?? []).length, "chaque photo suit les plats de sa rubrique");
      photos += rangees.length;
    }
    assert.equal(photos, 5);
  });

  it("ouvre chaque page intérieure sur le mot cliqué dans la liste géante, puis sa photo à encoches", async () => {
    const accueil = await page("index.html");
    const liens = [...accueil.matchAll(/class="geant__lien[^"]*" href="\.\/([^"#]+)"[^>]*><span class="geant__mot">([^<]+)<\/span>/gu)];
    const pages = new Map(liens.map((lien) => [lien[1] ?? "", lien[2] ?? ""]));
    for (const [chemin, mot] of [["menu/", "Menu"], ["matchs/", "Matchs"], ["le-bar/", "Le bar"], ["infos/", "Infos"]] as const) {
      assert.equal(pages.get(chemin), mot, `la liste mène à ${chemin}`);
      const interieure = await page(`${chemin}index.html`);
      assert.match(interieure, new RegExp(`<header class="entree">\\s*<h1 class="entree__titre">${mot}</h1>`, "u"), chemin);
    }
    for (const chemin of ["menu/", "matchs/", "infos/"]) {
      const interieure = await page(`${chemin}index.html`);
      assert.match(interieure, /class="encoche entree__photo"/u, `${chemin} : la photo de l'entrée`);
      assert.match(interieure, /entree__photo[\s\S]*?fetchpriority="high"/u, `${chemin} : chargée en premier`);
    }
  });

  it("n'insère aucun texte du contenu sans l'échapper", async () => {
    const accueil = await page("index.html");
    assert.doesNotMatch(accueil, /<script>(?!.*ld\+json)/u);
  });
});

describe("construction de l'exemple publié dans un dossier (GitHub Pages)", () => {
  let dossier = "";
  const lire = async (fichier: string): Promise<string> => readFile(join(dossier, fichier), "utf8");

  before(async () => {
    dossier = await mkdtemp(join(tmpdir(), "great-pages-"));
    const env = { SITE_URL: "https://wearebrothers-ch.github.io/greatescape-", SITE_NOINDEX: "1" };
    await construire({ maintenant: new Date("2026-12-12T17:00:00Z"), dossierContenu: CONTENU, sortie: dossier, env });
  });

  after(async () => {
    await rm(dossier, { recursive: true, force: true });
  });

  it("lie les fichiers de la page introuvable depuis le dossier du site, servie à toute adresse", async () => {
    const introuvable = await lire("404.html");
    const adresses = [...introuvable.matchAll(/(?:href|src)="([^"]+)"/gu)].map((m) => m[1] ?? "");
    const locales = adresses.filter((a) => !/^(?:https?:|tel:|mailto:|#)/u.test(a));
    assert.ok(locales.length > 5);
    assert.deepEqual(locales.filter((a) => !a.startsWith("/greatescape-/")), []);
  });

  it("garde les liens relatifs des autres pages, et tient l'exemple hors des moteurs de recherche", async () => {
    for (const fichier of ["index.html", "menu/index.html", "infos/index.html"]) {
      const contenu = await lire(fichier);
      assert.doesNotMatch(contenu, /(?:href|src)="\/(?!\/)/u, fichier);
      assert.match(contenu, /<meta name="robots" content="noindex">/u, fichier);
      assert.doesNotMatch(contenu, /rel="canonical"/u, fichier);
      assert.match(contenu, /<meta property="og:url" content="https:\/\/wearebrothers-ch\.github\.io\/greatescape-\//u, fichier);
    }
    assert.equal(await lire("robots.txt"), "User-agent: *\nDisallow: /\n");
  });
});
