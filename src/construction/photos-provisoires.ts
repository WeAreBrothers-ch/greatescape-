/* Une photo provisoire ne montre pas le plat dont elle occupe la fiche : elle sert à juger la mise
   en page en attendant la vraie. Le site en ligne ne la montre jamais ; la fiche s'y passe de
   photo, jusqu'à ce que le bar fournisse la sienne. */

import type { Carte, Plat } from "../commun/types.ts";

function sansPhotoProvisoire(plat: Plat): Plat {
  if (plat.fiche?.photoProvisoire !== true) return plat;
  return { ...plat, fiche: {} };
}

export function retirerPhotosProvisoires(cartes: readonly Carte[]): readonly Carte[] {
  return cartes.map((carte) => ({
    ...carte,
    rubriques: carte.rubriques.map((rubrique) => ({ ...rubrique, plats: rubrique.plats.map(sansPhotoProvisoire) })),
  }));
}
