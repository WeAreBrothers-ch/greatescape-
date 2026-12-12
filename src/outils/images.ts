/* Prépare les images du site à partir de la matière du client (dossier `matiere/`) :
   photos et affiches en WebP à plusieurs largeurs, logo vectorisé, image de partage et icônes.
   À relancer quand le client fournit de nouvelles images : npm run images.
   Demande ImageMagick (magick) et potrace sur la machine de l'agence. */

import { execFile } from "node:child_process";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";

const executer = promisify(execFile);
const RACINE = fileURLToPath(new URL("../../", import.meta.url));
const MATIERE = join(RACINE, "matiere");
const SORTIE = join(RACINE, "statique", "images");

/** L'encre du lettrage de l'affiche Oyster (D5) : la couleur du logo sur le papier. */
const ENCRE = "#17120a";
/** Le papier : la couleur du logo sur le vert forêt (en-tête, pied, icônes), blanc comme l'original. */
const PAPIER = "#fcfcfc";
const FORET = "#14361d";

interface Recette {
  readonly source: string;
  readonly nom: string;
  readonly largeurs: readonly number[];
  /** Zone gardée, au format d'ImageMagick (« largeur x hauteur + x + y »), avant la réduction. */
  readonly recadrage?: string;
}

const PHOTOS: readonly Recette[] = [
  { source: "photos/terrasse.jpg", nom: "terrasse", largeurs: [640, 1024, 1600] },
  { source: "photos/salle.jpg", nom: "salle", largeurs: [480, 800, 1280, 1600] },
  { source: "photos/salle-des-matchs.jpg", nom: "salle-des-matchs", largeurs: [480, 800, 1280, 1600] },
  // Posts Instagram du Great (D3, D8) : le titre et la date du post sont coupés, seule la photo reste
  { source: "photos/instagram-huitres-guinness.jpg", nom: "huitres-guinness", largeurs: [400, 600], recadrage: "632x412+4+426" },
  { source: "photos/instagram-brunch-cafe.jpg", nom: "brunch", largeurs: [400, 600], recadrage: "632x516+4+122" },
  { source: "photos/instagram-couverts.jpg", nom: "couverts", largeurs: [400, 600], recadrage: "632x600+4+240" },
  // Photos fournies par Eliott le 12.12.2026 (D16) : provenance à confirmer avant la mise en ligne
  { source: "photos/cuisine-plateau.jpg", nom: "cuisine-plateau", largeurs: [400, 736] },
  { source: "photos/frites.jpg", nom: "frites", largeurs: [400, 500] },
  { source: "photos/brunch-table.jpg", nom: "brunch-table", largeurs: [400, 736] },
  { source: "photos/brunch-avocat.jpg", nom: "brunch-avocat", largeurs: [400, 736] },
  { source: "photos/tomates.jpg", nom: "tomates", largeurs: [400, 800, 1200] },
  { source: "photos/tacos.jpg", nom: "tacos", largeurs: [400, 736] },
  { source: "photos/wrap.jpg", nom: "wrap", largeurs: [400, 735] },
  { source: "photos/burger.jpg", nom: "burger", largeurs: [400, 800, 1178] },
  { source: "photos/cuisiniers.jpg", nom: "cuisiniers", largeurs: [400, 736] },
  { source: "photos/legumes.jpg", nom: "legumes", largeurs: [400, 928] },
  { source: "affiches/oyster-festival-2026.jpg", nom: "affiche-oyster-festival", largeurs: [400, 720, 1080] },
  { source: "affiches/live-football-12-14-decembre-2026.png", nom: "affiche-live-football-12-14-decembre", largeurs: [400, 720, 1080] },
  { source: "affiches/on-recrute.jpg", nom: "affiche-on-recrute", largeurs: [400, 720, 1080] },
];

async function magick(...arguments_: readonly string[]): Promise<void> {
  await executer("magick", [...arguments_]);
}

async function photo({ source, nom, largeurs, recadrage }: Recette): Promise<void> {
  const recadrer = recadrage === undefined ? [] : ["-crop", recadrage, "+repage"];
  for (const largeur of largeurs) {
    await magick(join(MATIERE, source), ...recadrer, "-strip", "-resize", `${largeur}x>`, "-quality", "78", join(SORTIE, `${nom}-${largeur}.webp`));
  }
}

/** Le cadre du dessin dans le PNG, agrandi comme la trame, avec une marge (en pixels de la trame). */
async function cadreDuLogo(source: string, facteur: number, marge: number): Promise<string> {
  const { stdout } = await executer("magick", [source, "-alpha", "extract", "-format", "%@", "info:"]);
  const morceaux = /^(\d+)x(\d+)\+(\d+)\+(\d+)$/u.exec(stdout.trim());
  if (morceaux === null) throw new Error(`cadre du logo illisible : ${stdout}`);
  const [largeur = 0, hauteur = 0, x = 0, y = 0] = morceaux.slice(1).map((valeur) => Number(valeur) * facteur);
  return `${x - marge} ${y - marge} ${largeur + 2 * marge} ${hauteur + 2 * marge}`;
}

/** Vectorise une trame noir sur blanc et ne garde que le groupe de tracés, coloré. */
async function tracer(trame: string, couleur: string): Promise<string> {
  const vecteur = `${trame}.svg`;
  await executer("potrace", ["-s", "--turdsize", "12", "--alphamax", "1.1", "--opttolerance", "0.4", "-o", vecteur, trame]);
  const brut = await readFile(vecteur, "utf8");
  await rm(vecteur);
  await rm(trame);
  const groupe = /<g [\s\S]*<\/g>/u.exec(brut)?.[0];
  if (groupe === undefined) throw new Error("potrace n'a rendu aucun tracé");
  return groupe.replace(/fill="#000000"/gu, `fill="${couleur}"`);
}

/** Le logo n'existe qu'en PNG blanc de 512 px (D1) : agrandi, seuillé, puis vectorisé par potrace. */
async function logo(): Promise<void> {
  const source = join(MATIERE, "logo", "logo-blanc-512.png");
  await magick(source, "-alpha", "extract", "-filter", "Lanczos", "-resize", "400%", "-negate", "-threshold", "50%", join(SORTIE, "logo.tmp.pbm"));
  const dessin = await tracer(join(SORTIE, "logo.tmp.pbm"), ENCRE);
  const cadre = await cadreDuLogo(source, 4, 8);
  await writeFile(join(SORTIE, "logo.svg"), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${cadre}">\n${dessin}\n</svg>\n`);
  const clair = dessin.replaceAll(`fill="${ENCRE}"`, `fill="${PAPIER}"`);
  await writeFile(join(SORTIE, "logo-clair.svg"), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${cadre}">\n${clair}\n</svg>\n`);
}

async function partageEtIcones(): Promise<void> {
  await magick(join(MATIERE, "photos", "terrasse.jpg"), "-strip", "-resize", "1200x630^", "-gravity", "center", "-extent", "1200x630", "-quality", "82", join(SORTIE, "partage.jpg"));
  await magick("-background", FORET, "-density", "300", join(SORTIE, "logo-clair.svg"), "-resize", "150x150", "-gravity", "center", "-extent", "180x180", join(RACINE, "statique", "apple-touch-icon.png"));
  await magick("-background", FORET, "-density", "150", join(SORTIE, "logo-clair.svg"), "-resize", "44x44", "-gravity", "center", "-extent", "48x48", join(RACINE, "statique", "favicon.png"));
}

async function preparer(): Promise<void> {
  await mkdir(SORTIE, { recursive: true });
  await logo();
  for (const recette of PHOTOS) await photo(recette);
  await partageEtIcones();
  process.stdout.write(`Images prêtes dans ${SORTIE}\n`);
}

preparer().catch((erreur: unknown) => {
  const message = erreur instanceof Error ? erreur.message : String(erreur);
  process.stderr.write(`Préparation des images impossible : ${message}\nVérifier que magick et potrace sont installés.\n`);
  process.exitCode = 1;
});
