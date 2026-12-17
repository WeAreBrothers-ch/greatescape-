/* La barre de navigation flotte sur la page. Verte, elle se perdrait sur un aplat vert : elle passe
   en papier tant qu'il y en a un sous elle (couleurs dans css/entete.css). */

const APLATS_VERTS = ".pied, .affiche:nth-child(even)";
/** Une fine ligne de l'écran, à hauteur du milieu de la barre. */
const SOUS_LA_BARRE = "-4% 0px -95% 0px";

export function initEntete(): void {
  const panneau = document.querySelector(".panneau");
  if (panneau === null) return;
  const dessous = new Set<Element>();
  const observateur = new IntersectionObserver((entrees) => {
    for (const { target, isIntersecting } of entrees) {
      if (isIntersecting) dessous.add(target);
      else dessous.delete(target);
    }
    panneau.classList.toggle("panneau--papier", dessous.size > 0);
  }, { rootMargin: SOUS_LA_BARRE });
  document.querySelectorAll(APLATS_VERTS).forEach((aplat) => observateur.observe(aplat));
}
