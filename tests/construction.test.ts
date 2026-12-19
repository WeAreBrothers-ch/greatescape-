import assert from "node:assert/strict";
import { access, mkdtemp, readdir, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { after, before, describe, it } from "node:test";
import { construire } from "../src/construction/construire.ts";

const CONTENU = fileURLToPath(new URL("../contenu/", import.meta.url));
const PAGES = ["index.html", "menu/index.html", "matchs/index.html", "le-bar/index.html", "infos/index.html", "404.html"] as const;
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
    const titres = new Set<string>();
    for (const fichier of PAGES) {
      const contenu = await page(fichier);
      assert.match(contenu, /<html lang="fr-CH">/u, fichier);
      assert.equal(contenu.match(/<h1[\s>]/gu)?.length, 1, `${fichier} : un seul h1`);
      titres.add(/<title>(.*?)<\/title>/u.exec(contenu)?.[1] ?? "");
    }
    assert.equal(titres.size, PAGES.length);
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
    assert.equal(bar.match(/<div class="encoche__baie encoche__baie--haut-droite"><h2 class="lieu__titre"/gu)?.length, 3, "les trois titres du même côté");
  });

  it("donne une seule photo à chaque rubrique de la liste géante, cachée aux lecteurs d'écran", async () => {
    const accueil = await page("index.html");
    const lignes = [...accueil.matchAll(/<a class="geant__lien"[\s\S]*?<\/a>/gu)].map((trouve) => trouve[0]);
    assert.equal(lignes.length, 5);
    const photos = new Set<string>();
    for (const ligne of lignes) {
      const images = [...ligne.matchAll(/<img [^>]*>/gu)].map((trouve) => trouve[0]);
      assert.equal(images.length, 1, "une image par idée");
      assert.match(images[0] ?? "", /alt=""[^>]*loading="lazy"/u);
      assert.equal(ligne.match(/class="geant__detail"/gu)?.length, 1);
      photos.add(/src="([^"]+)"/u.exec(images[0] ?? "")?.[1] ?? "");
    }
    assert.equal(photos.size, 5, "cinq photos différentes");
  });

  it("trouve chaque image et chaque partie de page appelées par un lien", async () => {
    const identifiants = new Map<string, ReadonlySet<string>>();
    for (const fichier of PAGES) identifiants.set(fichier, new Set([...(await page(fichier)).matchAll(/ id="([^"]+)"/gu)].map((trouve) => trouve[1] ?? "")));
    for (const fichier of PAGES) {
      const contenu = await page(fichier);
      const images = new Set([...contenu.matchAll(/images\/([a-z0-9-]+\.(?:webp|svg|jpg))/gu)].map((trouve) => trouve[1] ?? ""));
      for (const image of images) await access(join(sortie, "images", image));
      for (const [, chemin = "", ancre = ""] of contenu.matchAll(/href="((?:\.\.?\/)[a-z/-]*|)#([^"]+)"/gu)) {
        const cible = chemin === "" ? fichier : `${chemin.replace(/^\.\.?\//u, "")}index.html`;
        assert.ok(identifiants.get(cible)?.has(ancre), `${fichier} : le lien vers ${cible}#${ancre} ne mène nulle part`);
      }
    }
  });

  it("annonce l'événement en cours sur un aplat : le titre dans l'encoche, un prix par ligne, l'affiche", async () => {
    const accueil = await page("index.html");
    const section = /<section class="affiches"[\s\S]*?<\/section>/u.exec(accueil)?.[0] ?? "";
    assert.match(section, /encoche__baie--haut-gauche"><h2 class="affiches__titre"/u);
    const aplats = section.split(/<li class="affiche"/u).slice(1);
    assert.equal(aplats.length, 2, "Oyster Festival et Live Football, le 12 décembre");
    for (const aplat of aplats) assert.match(aplat, /<h3 class="affiche__nom">[\s\S]*?class="bouton affiche__lien"[\s\S]*?class="grain affiche__image"/u);
    assert.equal(aplats[0]?.match(/<span class="prix__montant">\d+\.–<\/span>/gu)?.length, 4);
  });

  it("propose les trois cartes du menu, chacune avec un sommaire dans l'ordre de ses rubriques", async () => {
    const menu = await page("menu/index.html");
    const choix = /<ul class="choix__liste">([\s\S]*?)<\/ul>/u.exec(menu)?.[1] ?? "";
    const cartes = [...menu.matchAll(/<section class="carte" id="([a-z-]+)"[\s\S]*?(?=<section class="carte"|<p class="menu__lettre"|<footer)/gu)];
    const ids = cartes.map((carte) => carte[1]);
    assert.deepEqual([...choix.matchAll(/href="#([a-z-]+)"/gu)].map((lien) => lien[1]), ids);
    assert.deepEqual(ids, ["tous-les-jours", "midi", "brunch"]);
    /* Le CSS place la pastille sous le nom de la carte ouverte : il connaît les trois */
    const styles = await readFile(join(sortie, "css", "choix.css"), "utf8");
    for (const id of ids) assert.match(styles, new RegExp(`:has\\(#${id}:target`, "u"), `css/choix.css ne connaît pas « ${id} »`);
    for (const [carte, id] of cartes) {
      const sommaire = /<ul class="carte__liens">([\s\S]*?)<\/ul>/u.exec(carte)?.[1] ?? "";
      const liens = [...sommaire.matchAll(/<a href="#([^"]+)">([^<]+)<\/a>/gu)].map((lien) => [lien[1], lien[2]]);
      const rubriques = [...carte.matchAll(/<section class="rubrique" id="([^"]+)"><h3 class="rubrique__titre">([^<]+)<\/h3>/gu)].map((rubrique) => [rubrique[1], rubrique[2]]);
      assert.deepEqual(liens, rubriques, `${id} : le sommaire reprend les titres, mot pour mot`);
    }
    assert.doesNotMatch(menu.replace(/<div class="fiches">[\s\S]*?<\/article><\/div>/gu, "").replace(/<header class="entree">[\s\S]*?<\/header>/u, "").replace(/<footer[\s\S]*/u, "").replace(/[\s\S]*<main/u, ""), /<img/u, "aucune photo entre les plats");
  });

  it("garde les heures de service ensemble, sur la carte et dans la liste géante", async () => {
    const heures = /Samedi et dimanche, <span class="heures">de 11h30\u00a0à\u00a015h<\/span>/u;
    assert.match(await page("menu/index.html"), heures);
    assert.match(await page("index.html"), heures);
  });

  it("loge chaque onglet du menu dans la bande, au plus court, et n'a plus de flèche hors du logo", async () => {
    const menu = await page("menu/index.html");
    const mots = [...menu.matchAll(/<li class="choix__onglet" data-carte="([a-z-]+)"><a href="#\1"><span class="choix__mot">([^<]+)<\/span>/gu)].map((onglet) => onglet[2]);
    assert.deepEqual(mots, ["Tous les jours", "Midi", "Brunch"]);
    assert.match(menu, /<h2 class="visuellement-cache" id="titre-midi">Menu midi<\/h2>/u, "le titre reste entier pour Google et les lecteurs d'écran");
    for (const feuille of await readdir(join(sortie, "css"))) {
      assert.doesNotMatch(await readFile(join(sortie, "css", feuille), "utf8"), /polygon\(/u, feuille);
    }
  });

  it("ouvre chaque page intérieure sur le mot cliqué dans la liste géante, puis sa photo à encoches", async () => {
    const accueil = await page("index.html");
    const liens = [...accueil.matchAll(/class="geant__lien" href="\.\/([^"#]+)"[^>]*><span class="geant__ligne"><span class="geant__mot">([^<]+)<\/span>/gu)];
    const pages = new Map(liens.map((lien) => [lien[1] ?? "", lien[2] ?? ""]));
    for (const [chemin, mot] of [["menu/", "Menu"], ["matchs/", "Matchs"], ["le-bar/", "Le bar"], ["infos/", "Infos"]] as const) {
      assert.equal(pages.get(chemin), mot, `la liste mène à ${chemin}`);
      const interieure = await page(`${chemin}index.html`);
      assert.match(interieure, new RegExp(`<header class="entree">\\s*<h1 class="entree__titre">${mot}</h1>\\s*<div class="encoche entree__photo">`, "u"), chemin);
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
    const env = { SITE_URL: "https://wearebrothers-ch.github.io/greatescape-" };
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

  it("garde les liens relatifs des autres pages", async () => {
    for (const fichier of ["index.html", "menu/index.html", "infos/index.html"]) {
      const contenu = await lire(fichier);
      assert.doesNotMatch(contenu, /(?:href|src)="\/(?!\/)/u, fichier);
      assert.match(contenu, /<meta property="og:url" content="https:\/\/wearebrothers-ch\.github\.io\/greatescape-\//u, fichier);
    }
  });
});
