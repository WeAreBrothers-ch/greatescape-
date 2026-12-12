import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { dateLongue, decaler, heureCourte, instantLocal, jourDe, periode } from "../src/commun/temps.ts";

describe("l'heure de Lausanne", () => {
  it("convertit un instant UTC en heure de Lausanne, été comme hiver", () => {
    assert.equal(instantLocal(new Date("2026-12-12T15:00:00Z")), "2026-12-12T16:00");
    assert.equal(instantLocal(new Date("2026-07-01T22:30:00Z")), "2026-07-02T00:30");
  });

  it("décale un instant par-dessus minuit et la fin du mois", () => {
    assert.equal(decaler("2026-12-31T22:00", 150), "2027-01-01T00:30");
    assert.equal(decaler("2026-12-01", -24 * 60), "2026-11-30T00:00");
  });

  it("nomme le jour de la semaine", () => {
    assert.equal(jourDe("2026-12-12"), "samedi");
    assert.equal(jourDe("2026-12-14T21:00"), "lundi");
  });

  it("écrit les dates et les heures comme le bar", () => {
    assert.equal(dateLongue("2026-12-12"), "samedi 12\u00a0décembre");
    assert.equal(dateLongue("2027-01-01"), "vendredi 1er\u00a0janvier");
    assert.equal(periode("2026-12-07", "2026-12-11"), "du 7 au 11\u00a0décembre");
    assert.equal(periode("2026-12-28", "2027-01-01"), "du 28\u00a0décembre au 1er\u00a0janvier");
    assert.equal(heureCourte("10:00"), "10h");
    assert.equal(heureCourte("22:30"), "22h30");
    assert.equal(heureCourte("01:00"), "1h");
  });

  it("refuse un instant illisible", () => {
    assert.throws(() => decaler("12/12/2026", 10), /Instant illisible/u);
  });
});
