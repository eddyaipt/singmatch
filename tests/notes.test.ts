import { describe, expect, it } from "vitest";
import {
  centsBetween,
  formatCentsMeter,
  formatCentsSummary,
  formatHz,
  isBlack,
  keyAriaLabel,
  keyboardMidis,
  midiToFreq,
  namesFromCsv,
  nearestNote,
  noteLabel,
  scientificName,
} from "../src/lib/notes.ts";
import { COPY } from "../src/strings/copy.ts";

const names = (l: string) => namesFromCsv(COPY[l]["notes.letterNames"], COPY[l]["notes.fixedDoNames"], COPY[l]["notes.sharpSign"], COPY[l]["notes.letterSharpNames"]);

describe("note / frequency math (A4 = 440, PRD TC-6)", () => {
  it("A4 = 440 Hz, C4 ≈ 261.63 Hz, C2 ≈ 65.41, C7 ≈ 2093", () => {
    expect(midiToFreq(69)).toBe(440);
    expect(midiToFreq(60)).toBeCloseTo(261.626, 3);
    expect(midiToFreq(36)).toBeCloseTo(65.406, 3);
    expect(midiToFreq(96)).toBeCloseTo(2093.0, 1);
  });
  it("AC-P3-1: 261.6 Hz → C4 ≈ 0 cents; C4 +20 cents → +20", () => {
    const n = nearestNote(261.6);
    expect(scientificName(n.midi)).toBe("C4");
    expect(Math.abs(n.cents)).toBeLessThan(0.5);
    const up = nearestNote(midiToFreq(60) * Math.pow(2, 20 / 1200));
    expect(up.midi).toBe(60);
    expect(up.cents).toBeCloseTo(20, 6);
  });
  it("cents between octave = 1200", () => {
    expect(centsBetween(880, 440)).toBeCloseTo(1200, 9);
  });
});

describe("keyboard range C2–C7 (PRD P0)", () => {
  it("61 keys, 36 white, 25 black, no E#/B#", () => {
    const k = keyboardMidis();
    expect(k.length).toBe(61);
    expect(k.filter((m) => !isBlack(m)).length).toBe(36);
    expect(k.filter(isBlack).length).toBe(25);
    expect(scientificName(k[0])).toBe("C2");
    expect(scientificName(k[60])).toBe("C7");
  });
});

describe("note labels per locale (copy notes.* keys; 总管 N1/N5)", () => {
  it("English letter + fixed do keep octave numbers", () => {
    expect(noteLabel(60, "letter", names("en"))).toBe("C4");
    expect(noteLabel(61, "letter", names("en"))).toBe("C#4");
    expect(noteLabel(60, "fixed-do", names("en"))).toBe("do4");
    expect(noteLabel(61, "fixed-do", names("en"))).toBe("do#4");
    expect(noteLabel(67, "fixed-do", names("en"))).toBe("sol4");
    expect(noteLabel(71, "fixed-do", names("en"))).toBe("ti4");
  });
  it("Japanese ドレミ, Spanish Do…Si", () => {
    expect(noteLabel(60, "fixed-do", names("ja"))).toBe("ド4");
    expect(noteLabel(65, "fixed-do", names("ja"))).toBe("ファ4");
    expect(noteLabel(71, "fixed-do", names("es"))).toBe("Si4");
    expect(noteLabel(70, "fixed-do", names("es"))).toBe("La#4");
  });
  it("German uses H for B; letter-mode black keys use the approved Cis system (A# → Ais)", () => {
    expect(noteLabel(71, "letter", names("de"))).toBe("H4");
    expect(noteLabel(70, "letter", names("de"))).toBe("Ais4");
    expect(noteLabel(61, "letter", names("de"))).toBe("Cis4");
    expect(noteLabel(67, "fixed-do", names("de"))).toBe("so4");
  });
  it("German letter names come from notes.letterSharpNames: Cis/Dis/Fis/Gis/Ais and H for B (v7, 阁主 approved)", () => {
    expect(COPY.de["notes.letterSharpNames"]).toBe("Cis,Dis,Fis,Gis,Ais");
    for (const l of ["en", "ja", "es"]) expect(COPY[l]["notes.letterSharpNames"]).toBe("C#,D#,F#,G#,A#");
    const row = [60, 61, 62, 63, 64, 65, 66, 67, 68, 69, 70, 71].map((m) => noteLabel(m, "letter", names("de")));
    expect(row).toEqual(["C4", "Cis4", "D4", "Dis4", "E4", "F4", "Fis4", "G4", "Gis4", "A4", "Ais4", "H4"]);
    expect(noteLabel(66, "letter", names("de"))).toBe("Fis4");
    expect(noteLabel(70, "fixed-do", names("de"))).toBe("la#4");
    expect(noteLabel(70, "letter", names("en"))).toBe("A#4");
    // Scientific-pitch aria-label stays English (A#4); visible German letter name is Ais4.
    expect(keyAriaLabel(70, "letter", names("de"), COPY.de["keyboard.keyAria"])).toBe("A#4, Ais4");
  });
  it("en/ja/es and German fixed-do still match the previous natural+# rule; German letter mode uses approved Cis names", () => {
    // Legacy rule (preview 2026-11-14_204327 notes.ts): de special case pc 10 → "B" when letters[6] === "H".
    const legacy = (midi: number, notation: "letter" | "fixed-do", l: string) => {
      const n = namesFromCsv(COPY[l]["notes.letterNames"], COPY[l]["notes.fixedDoNames"], COPY[l]["notes.sharpSign"]);
      const pc = ((midi % 12) + 12) % 12;
      const oct = Math.floor(midi / 12) - 1;
      const nat: Record<number, number> = { 0: 0, 2: 1, 4: 2, 5: 3, 7: 4, 9: 5, 11: 6 };
      const table = notation === "fixed-do" ? n.fixedDo : n.letters;
      if (notation === "letter" && pc === 10 && n.letters[6] === "H") return `B${oct}`;
      if (pc in nat) return `${table[nat[pc]]}${oct}`;
      return `${table[nat[pc - 1]]}${n.sharp}${oct}`;
    };
    for (const l of ["en", "ja", "es"])
      for (const notation of ["letter", "fixed-do"] as const)
        for (let m = 36; m <= 96; m++) expect(noteLabel(m, notation, names(l))).toBe(legacy(m, notation, l));
    for (let m = 36; m <= 96; m++) expect(noteLabel(m, "fixed-do", names("de"))).toBe(legacy(m, "fixed-do", "de"));
    const cis = ["Cis", "Dis", "Fis", "Gis", "Ais"] as const;
    const pcToSharp: Record<number, number> = { 1: 0, 3: 1, 6: 2, 8: 3, 10: 4 };
    for (let m = 36; m <= 96; m++) {
      const pc = ((m % 12) + 12) % 12;
      if (pc in pcToSharp) {
        const oct = Math.floor(m / 12) - 1;
        expect(noteLabel(m, "letter", names("de"))).toBe(`${cis[pcToSharp[pc]]}${oct}`);
      } else {
        expect(noteLabel(m, "letter", names("de"))).toBe(legacy(m, "letter", "de"));
      }
    }
  });
  it("aria-label always contains the scientific name (PRD B5)", () => {
    expect(keyAriaLabel(60, "letter", names("en"), COPY.en["keyboard.keyAria"])).toBe("C4");
    expect(keyAriaLabel(60, "fixed-do", names("en"), COPY.en["keyboard.keyAria"])).toBe("C4, do4");
    expect(keyAriaLabel(71, "letter", names("de"), COPY.de["keyboard.keyAria"])).toBe("B4, H4");
    expect(keyAriaLabel(60, "fixed-do", names("ja"), COPY.ja["keyboard.keyAria"])).toBe("C4、ド4");
  });
  it("default notation is scientific in every locale (letter tables start with C)", () => {
    for (const l of ["en", "ja", "de", "es"]) expect(noteLabel(60, "letter", names(l))).toBe("C4");
  });
});

describe("number formatting (PRD X4, copy FORMAT flag)", () => {
  it("meter 1 decimal signed, summary integer signed, Hz 1 decimal", () => {
    expect(formatCentsMeter(2.04, "en")).toBe("+2.0");
    expect(formatCentsMeter(-0.04, "en")).toBe("0.0");
    expect(formatCentsMeter(-12.36, "de")).toBe("-12,4");
    expect(formatCentsSummary(2.4, "en")).toBe("+2");
    expect(formatCentsSummary(-5, "es")).toBe("-5");
    expect(formatCentsSummary(0.2, "en")).toBe("0");
    expect(formatHz(262, "en")).toBe("262.0");
    expect(formatHz(1046.5, "es")).toBe("1046,5");
  });
});
