/* Construit le site dans `dist/` : lit et vérifie le contenu du bar (dossier `contenu/`),
   écrit les pages à l'instant de la construction (rien de périmé n'est écrit), le plan
   du site, et copie les fichiers statiques. SITE_URL remplace l'adresse de
   reglages.json : pour l'exemple publié sur GitHub Pages, dans un dossier. Le JavaScript du navigateur est compilé
   ensuite par `tsc -p tsconfig.navigateur.json`. */

import { cp, mkdir, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { instantLocal } from "../commun/temps.ts";
import { documentHtml } from "./gabarits/document.ts";
import { pagesDuSite, type PageAEcrire } from "./pages.ts";
import { retirerPhotosProvisoires } from "./photos-provisoires.ts";
import { chargerContenu } from "./sources.ts";

const RACINE = fileURLToPath(new URL("../../", import.meta.url));

export interface OptionsConstruction {
  readonly maintenant: Date;
  readonly dossierContenu: string;
  readonly sortie: string;
  /** Pour l'aperçu local seulement : garde les photos provisoires des fiches, avec leur mention. */
  readonly photosProvisoires?: boolean;
  /** SITE_URL ; sans elle, l'adresse de reglages.json. */
  readonly env?: NodeJS.ProcessEnv;
}

/** L'adresse du site, avec sa barre finale : SITE_URL si elle est donnée, sinon celle de reglages.json. */
function urlDuSite(env: NodeJS.ProcessEnv, parDefaut: string): string {
  const brut = env["SITE_URL"]?.trim() || parDefaut;
  return brut.endsWith("/") ? brut : `${brut}/`;
}

const OPTION_PROVISOIRES = "--photos-provisoires";

function planDuSite(url: string, pages: readonly PageAEcrire[]): string {
  const adresses = pages
    .filter(({ page }) => page.id !== "introuvable")
    .map(({ page }) => `  <url><loc>${url}${page.chemin}</loc></url>`);
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${adresses.join("\n")}\n</urlset>\n`;
}

export async function construire(options: OptionsConstruction): Promise<readonly string[]> {
  const lu = await chargerContenu(options.dossierContenu);
  const contenu = {
    ...lu,
    reglages: { ...lu.reglages, url: urlDuSite(options.env ?? {}, lu.reglages.url) },
    cartes: options.photosProvisoires === true ? lu.cartes : retirerPhotosProvisoires(lu.cartes),
  };
  const instant = instantLocal(options.maintenant);
  const pages = pagesDuSite(contenu, instant);
  await rm(options.sortie, { recursive: true, force: true });
  await mkdir(options.sortie, { recursive: true });
  await cp(join(RACINE, "statique"), options.sortie, { recursive: true });
  for (const { fichier, page } of pages) {
    const chemin = join(options.sortie, fichier);
    await mkdir(dirname(chemin), { recursive: true });
    await writeFile(chemin, documentHtml(page, contenu.reglages));
  }
  await writeFile(join(options.sortie, "sitemap.xml"), planDuSite(contenu.reglages.url, pages));
  await writeFile(join(options.sortie, "robots.txt"), `User-agent: *\nAllow: /\n\nSitemap: ${contenu.reglages.url}sitemap.xml\n`);
  return pages.map(({ fichier }) => fichier);
}

const lanceDirectement = process.argv[1] !== undefined && fileURLToPath(import.meta.url) === process.argv[1];

if (lanceDirectement) {
  construire({
    maintenant: new Date(),
    dossierContenu: join(RACINE, "contenu"),
    sortie: join(RACINE, "dist"),
    photosProvisoires: process.argv.includes(OPTION_PROVISOIRES),
    env: process.env,
  })
    .then((fichiers) => process.stdout.write(`Site construit dans dist/ : ${fichiers.join(", ")}\n`))
    .catch((erreur: unknown) => {
      process.stderr.write(`Construction impossible : ${erreur instanceof Error ? erreur.message : String(erreur)}\n`);
      process.exitCode = 1;
    });
}
