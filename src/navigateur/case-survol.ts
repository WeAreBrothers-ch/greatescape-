/* La case photo de la liste géante : au survol d'une rubrique, une photo du bar suit la souris.
   Exception MV-10 demandée par Eliott le 10.12.2026 (.anti-slop-exceptions). Souris seulement :
   rien au doigt, rien au clavier, rien en mouvement réduit. La case suit le pointeur sans
   ressort ni retard, et apparaît d'un coup (css/case-survol.css). */

/* Dès 48em : en dessous, chaque rubrique montre déjà sa photo sous son nom. */
const SOURIS = "(hover: hover) and (pointer: fine) and (min-width: 48em)";
const MOUVEMENT_REDUIT = "(prefers-reduced-motion: reduce)";

interface Case {
  readonly geant: HTMLElement;
  readonly boite: HTMLElement;
  /** Dernière position du pointeur, dans la fenêtre. */
  x: number;
  y: number;
  /** Rubrique montrée, ou undefined quand la case est cachée. */
  cle: string | undefined;
  image: number | undefined;
}

function sourisDisponible(): boolean {
  return window.matchMedia(SOURIS).matches && !window.matchMedia(MOUVEMENT_REDUIT).matches;
}

/** Demi-largeur de la case posée : sa largeur et sa hauteur, inclinées (sans l'échelle de son
    apparition, qui la rétrécit un instant). */
function demiLargeur(boite: HTMLElement): number {
  const degres = Number.parseFloat(window.getComputedStyle(boite).rotate);
  const angle = Number.isNaN(degres) ? 0 : (degres * Math.PI) / 180;
  return (boite.offsetWidth * Math.cos(angle) + boite.offsetHeight * Math.abs(Math.sin(angle))) / 2;
}

/** Centre la case sur le pointeur, sans la laisser dépasser la liste sur les côtés. */
function placer(etat: Case): void {
  const cadre = etat.geant.getBoundingClientRect();
  const demi = demiLargeur(etat.boite);
  const gauche = Math.min(Math.max(etat.x - cadre.left, demi), cadre.width - demi);
  etat.boite.style.translate = `${Math.round(gauche)}px ${Math.round(etat.y - cadre.top)}px`;
}

function montrer(etat: Case, cle: string | undefined): void {
  if (etat.cle === cle) return;
  etat.cle = cle;
  for (const vue of etat.boite.querySelectorAll<HTMLElement>(".geant__vue")) {
    vue.classList.toggle("geant__vue--active", vue.dataset["case"] === cle);
  }
  etat.boite.classList.toggle("geant__case--visible", cle !== undefined);
}

/** La rubrique sous le pointeur, ou undefined hors des lignes. */
function rubriqueSous(etat: Case): string | undefined {
  const sous = document.elementFromPoint(etat.x, etat.y);
  const lien = sous?.closest<HTMLElement>(".geant__lien");
  return lien !== null && lien !== undefined && etat.geant.contains(lien) ? lien.dataset["case"] : undefined;
}

/** Une mise à jour par image affichée, quel que soit le nombre d'évènements reçus. */
function actualiser(etat: Case): void {
  if (etat.image !== undefined) return;
  etat.image = window.requestAnimationFrame(() => {
    etat.image = undefined;
    const cle = rubriqueSous(etat);
    if (cle !== undefined) placer(etat);
    montrer(etat, cle);
  });
}

function suivre(etat: Case): void {
  etat.geant.addEventListener("pointermove", (evenement: PointerEvent) => {
    if (evenement.pointerType !== "mouse" || !sourisDisponible()) return;
    etat.x = evenement.clientX;
    etat.y = evenement.clientY;
    actualiser(etat);
  });
  etat.geant.addEventListener("pointerleave", () => montrer(etat, undefined));
  window.addEventListener("scroll", () => {
    if (etat.cle !== undefined) actualiser(etat);
  }, { passive: true });
}

export function initCaseSurvol(): void {
  const geant = document.querySelector<HTMLElement>(".geant");
  const boite = geant?.querySelector<HTMLElement>(".geant__case");
  if (geant === null || geant === undefined || boite === null || boite === undefined) return;
  suivre({ geant, boite, x: 0, y: 0, cle: undefined, image: undefined });
}
