/* La typographie française romande posée automatiquement (TYPO-30 à TYPO-36) :
   le bar tape ses textes comme il veut, le site les corrige à l'affichage.
   À appliquer sur du texte brut, avant l'échappement HTML, jamais sur une adresse web. */

const FINE = " ";
const INSECABLE = " ";

export function typographier(texte: string): string {
  return texte
    .replace(/(\p{L})'(\p{L})/gu, (_, avant: string, apres: string) => `${avant}’${apres}`)
    .replace(/"([^"]*)"/gu, (_, cite: string) => `«${cite}»`)
    .replace(/«[\s  ]*/gu, `«${FINE}`)
    .replace(/[\s  ]*»/gu, `${FINE}»`)
    .replace(/[   ]*([;!?])(?=\s|$|[»)])/gu, (_, signe: string) => `${FINE}${signe}`)
    .replace(/(\S)[   ]*:(?=\s|$)/gu, (_, avant: string) => `${avant}${FINE}:`)
    .replace(/(\d)\.-(?=$|[\s,;.)/])/gu, "$1.–")
    .replace(/(\d) (g|kg|cl|dl|ml|mois|pièces)(?=$|[\s,;.)])/gu, `$1${INSECABLE}$2`)
    .replace(/(\d{1,2}h(?:\d{2})?) à (?=\d{1,2}h)/gu, `$1${INSECABLE}à${INSECABLE}`);
}

/** « samedi 12 décembre » → « Samedi 12 décembre », en tête de ligne. */
export function majusculeInitiale(texte: string): string {
  return texte.charAt(0).toLocaleUpperCase("fr-CH") + texte.slice(1);
}
