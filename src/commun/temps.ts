/* L'heure de Lausanne, quel que soit le fuseau du visiteur ou du serveur de construction.
   Un instant s'écrit « 2026-12-12T16:00 » : ces chaînes se comparent dans l'ordre
   alphabétique, qui est aussi l'ordre du temps. */

import { JOURS, type Jour } from "./types.ts";

const FUSEAU = "Europe/Zurich";
const MOIS = [
  "janvier", "février", "mars", "avril", "mai", "juin",
  "juillet", "août", "septembre", "octobre", "novembre", "décembre",
] as const;

const FORMAT_LOCAL = new Intl.DateTimeFormat("en-CA", {
  timeZone: FUSEAU, year: "numeric", month: "2-digit", day: "2-digit",
  hour: "2-digit", minute: "2-digit", hourCycle: "h23",
});

/** L'instant donné, à l'heure de Lausanne. */
export function instantLocal(date: Date): string {
  const parties = FORMAT_LOCAL.formatToParts(date);
  const partie = (type: Intl.DateTimeFormatPartTypes): string => parties.find((p) => p.type === type)?.value ?? "00";
  return `${partie("year")}-${partie("month")}-${partie("day")}T${partie("hour")}:${partie("minute")}`;
}

function enNombres(instant: string): readonly [number, number, number, number, number] {
  const morceaux = /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}))?$/u.exec(instant);
  if (morceaux === null) throw new Error(`Instant illisible : « ${instant} » (attendu 2026-12-12 ou 2026-12-12T16:00)`);
  const [, an, mois, jour, heure, minute] = morceaux;
  return [Number(an), Number(mois), Number(jour), Number(heure ?? "0"), Number(minute ?? "0")];
}

/** Décale un instant local d'un nombre de minutes (le calendrier suffit : aucun changement d'heure ne tombe pendant un service). */
export function decaler(instant: string, minutes: number): string {
  const [an, mois, jour, heure, minute] = enNombres(instant);
  return new Date(Date.UTC(an, mois - 1, jour, heure, minute + minutes)).toISOString().slice(0, 16);
}

export function dateDe(instant: string): string {
  return instant.slice(0, 10);
}

export function heureDe(instant: string): string {
  return instant.slice(11, 16);
}

/** Le dernier instant d'un jour : une date « au 11 décembre » vaut jusqu'au soir. */
export function finDuJour(date: string): string {
  return `${dateDe(date)}T23:59`;
}

export function jourDe(date: string): Jour {
  const [an, mois, jour] = enNombres(dateDe(date));
  const dimancheZero = new Date(Date.UTC(an, mois - 1, jour)).getUTCDay();
  return JOURS[(dimancheZero + 6) % 7] ?? "lundi";
}

/** « samedi 12 décembre » */
/** Le jour du mois : « 1er », puis « 2 », « 3 »… */
function quantieme(jour: number): string {
  return jour === 1 ? "1er" : String(jour);
}

/** « 12 décembre », lié par une espace insécable : le jour ne se sépare jamais de son mois en
    fin de ligne. */
function jourEtMois(jour: number, mois: number): string {
  return `${quantieme(jour)}\u00a0${MOIS[mois - 1] ?? ""}`;
}

export function dateLongue(date: string): string {
  const [, mois, jour] = enNombres(dateDe(date));
  return `${jourDe(date)} ${jourEtMois(jour, mois)}`;
}

/** « du 7 au 11 décembre » ; le premier mois est omis s'il est le même que le second. */
export function periode(du: string, au: string): string {
  const [, moisDu, jourDu] = enNombres(du);
  const [, moisAu, jourAu] = enNombres(au);
  const debut = moisDu === moisAu ? quantieme(jourDu) : jourEtMois(jourDu, moisDu);
  return `du ${debut} au ${jourEtMois(jourAu, moisAu)}`;
}

/** Heure d'un match, comme le bar l'écrit : « 16h00 ». */
export function heureMatch(heure: string): string {
  return heure.replace(":", "h");
}

/** Heure d'ouverture : « 10h », « 22h30 », « 1h ». */
export function heureCourte(heure: string): string {
  const [h = "0", m = "00"] = heure.split(":");
  return `${Number(h)}h${m === "00" ? "" : m}`;
}
