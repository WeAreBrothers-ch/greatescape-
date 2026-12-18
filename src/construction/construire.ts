/* Construit le site dans `dist/` : lit et vérifie le contenu du bar (dossier `contenu/`),
   écrit les pages à l'instant de la construction (rien de périmé n'est écrit), le plan
   du site, et copie les fichiers statiques. Deux variables changent l'adresse du site,
   pour l'exemple publié sur GitHub Pages : SITE_URL (à la place de l'adresse de
   reglages.json) et SITE_NOINDEX=1 (pages tenues hors des moteurs de recherche). Le JavaScript du navigateur est compilé
   ensuite par `tsc -p tsconfig.navigateur.json`. */

import { cp, mkdir, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { instantLocal } from "../commun/temps.ts";
import { documentHtml } from "./gabarits/document.ts";
import { pagesDuSite, type PageAEcrire } from "./pages.ts";
import { chargerContenu } from "./sources.ts";

const RACINE = fileURLToPath(new URL("../../", import.meta.url));

export interface OptionsConstruction {
  readonly maintenant: Date;
  readonly dossierContenu: string;
  readonly sortie: string;
  /** SITE_URL et SITE_NOINDEX ; sans elles, l'adresse de reglages.json. */
  readonly env?: NodeJS.ProcessEnv;
}

/** L'adresse du site, avec sa barre finale : SITE_URL si elle est donnée, sinon celle de reglages.json. */
function urlDuSite(env: NodeJS.ProcessEnv, parDefaut: string): string {
  const brut = env["SITE_URL"]?.trim() || parDefaut;
  return brut.endsWith("/") ? brut : `${brut}/`;
}

function planDuSite(url: string, pages: readonly PageAEcrire[]): string {
  const adresses = pages
    .filter(({ page }) => page.id !== "introuvable")
    .map(({ page }) => `  <url><loc>${url}${page.chemin}</loc></url>`);
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${adresses.join("\n")}\n</urlset>\n`;
}

export async function construire(options: OptionsConstruction): Promise<readonly string[]> {
  const env = options.env ?? {};
  const lu = await chargerContenu(options.dossierContenu);
  const contenu = { ...lu, reglages: { ...lu.reglages, url: urlDuSite(env, lu.reglages.url) } };
  const horsIndex = env["SITE_NOINDEX"]?.trim() === "1";
  const instant = instantLocal(options.maintenant);
  const pages = pagesDuSite(contenu, instant);
  await rm(options.sortie, { recursive: true, force: true });
  await mkdir(options.sortie, { recursive: true });
  await cp(join(RACINE, "statique"), options.sortie, { recursive: true });
  for (const { fichier, page } of pages) {
    const chemin = join(options.sortie, fichier);
    await mkdir(dirname(chemin), { recursive: true });
    await writeFile(chemin, documentHtml(page, contenu.reglages, horsIndex));
  }
  await writeFile(join(options.sortie, "sitemap.xml"), planDuSite(contenu.reglages.url, pages));
  const robots = horsIndex ? "User-agent: *\nDisallow: /\n" : `User-agent: *\nAllow: /\n\nSitemap: ${contenu.reglages.url}sitemap.xml\n`;
  await writeFile(join(options.sortie, "robots.txt"), robots);
  return pages.map(({ fichier }) => fichier);
}

const lanceDirectement = process.argv[1] !== undefined && fileURLToPath(import.meta.url) === process.argv[1];

if (lanceDirectement) {
  construire({ maintenant: new Date(), dossierContenu: join(RACINE, "contenu"), sortie: join(RACINE, "dist"), env: process.env })
    .then((fichiers) => process.stdout.write(`Site construit dans dist/ : ${fichiers.join(", ")}\n`))
    .catch((erreur: unknown) => {
      process.stderr.write(`Construction impossible : ${erreur instanceof Error ? erreur.message : String(erreur)}\n`);
      process.exitCode = 1;
    });
}
