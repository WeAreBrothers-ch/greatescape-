/* Les données que Google lit pour la fiche du bar : adresse, téléphone, horaires réels.
   Aucune note ni aucun avis (anti-slop TE-07). */

import { JOURS, type Jour, type Reglages } from "../../commun/types.ts";

const JOURS_SCHEMA: Readonly<Record<Jour, string>> = {
  lundi: "Monday", mardi: "Tuesday", mercredi: "Wednesday", jeudi: "Thursday",
  vendredi: "Friday", samedi: "Saturday", dimanche: "Sunday",
};

export function donneesStructurees(reglages: Reglages): string {
  const horaires = JOURS.flatMap((jour) => {
    const plage = reglages.horairesBar[jour];
    return plage === null ? [] : [{ "@type": "OpeningHoursSpecification", dayOfWeek: JOURS_SCHEMA[jour], opens: plage.ouverture, closes: plage.fermeture }];
  });
  const donnees = {
    "@context": "https://schema.org",
    "@type": "BarOrPub",
    name: reglages.nom,
    url: reglages.url,
    image: `${reglages.url}images/partage.jpg`,
    telephone: reglages.telephone.international,
    email: reglages.email,
    servesCuisine: ["Burgers", "Brunch"],
    acceptsReservations: "Uniquement par téléphone",
    address: {
      "@type": "PostalAddress",
      streetAddress: reglages.adresse.rue,
      postalCode: reglages.adresse.npa,
      addressLocality: reglages.adresse.ville,
      addressCountry: "CH",
    },
    openingHoursSpecification: horaires,
    sameAs: [reglages.instagram.lien, reglages.facebook.lien],
  };
  /* « </ » ne doit jamais fermer la balise script par accident. */
  return JSON.stringify(donnees).replace(/</gu, "\\u003c");
}
