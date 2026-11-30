import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { THIRD_PARTY } from "../src/lib/notices.ts";

const root = path.resolve(__dirname, "..");
const read = (p: string) => fs.readFileSync(path.join(root, p), "utf8");

describe("K4 license check against the installed npm tarballs", () => {
  it("pitchy pinned to 4.1.0, license MIT, notice text identical to node_modules/pitchy/LICENSE", () => {
    const pkg = JSON.parse(read("node_modules/pitchy/package.json"));
    expect(pkg.version).toBe("4.1.0");
    expect(pkg.license).toBe("MIT");
    expect(JSON.parse(read("package.json")).dependencies.pitchy).toBe("4.1.0");
    const lic = read("node_modules/pitchy/LICENSE").trim();
    expect(THIRD_PARTY[0].text.trim()).toBe(lic);
    expect(lic).toContain("Permission is hereby granted, free of charge");
  });
  it("fft.js 4.0.4 MIT notice matches its README license block", () => {
    const pkg = JSON.parse(read("node_modules/fft.js/package.json"));
    expect(pkg.version).toBe("4.0.4");
    expect(pkg.license).toBe("MIT");
    const readme = read("node_modules/fft.js/README.md").replace(/\r/g, "");
    expect(readme).toContain(THIRD_PARTY[1].text.trim());
  });
  it("no GPL/AGPL or excluded pitch libraries in the lockfile", () => {
    const lock = JSON.parse(read("package-lock.json"));
    const names = Object.keys(lock.packages);
    for (const bad of ["pitchfinder", "aubio", "essentia", "crepe", "ml5", "rubberband", "soundtouch"]) {
      expect(names.some((n) => n.toLowerCase().includes(bad))).toBe(false);
    }
    for (const n of names) {
      if (!n || !fs.existsSync(path.join(root, n, "package.json"))) continue;
      const lic = JSON.stringify(JSON.parse(read(path.join(n, "package.json"))).license ?? "");
      expect(/GPL/i.test(lic), `${n} ${lic}`).toBe(false);
    }
  });
  it("signalsmith-stretch is pinned to 1.3.2 MIT, with the upstream notice and no tarball LICENSE file", () => {
    const pkg = JSON.parse(read("node_modules/signalsmith-stretch/package.json"));
    expect(pkg.version).toBe("1.3.2");
    expect(pkg.license).toBe("MIT");
    expect(JSON.parse(read("package.json")).dependencies["signalsmith-stretch"]).toBe("1.3.2");
    expect(fs.existsSync(path.join(root, "node_modules/signalsmith-stretch/LICENSE"))).toBe(false);
    const notice = THIRD_PARTY.find((item) => item.name === "signalsmith-stretch");
    expect(notice?.version).toBe("1.3.2");
    expect(notice?.license).toBe("MIT");
    expect(notice?.text).toContain("Copyright (c) 2022 Geraint Luff / Signalsmith Audio Ltd.");
    expect(notice?.text).toContain("Permission is hereby granted, free of charge");
    expect(notice?.note).toContain("does not include a LICENSE file");
    expect(notice?.note).toContain("upstream issue #29");
  });
  it("runtime packages are pitchy, fft.js, and signalsmith-stretch", () => {
    const lock = JSON.parse(read("package-lock.json"));
    const prod = Object.entries(lock.packages as Record<string, { dev?: boolean }>).filter(([k, v]) => k && !v.dev).map(([k]) => k);
    expect(prod.sort()).toEqual(["node_modules/fft.js", "node_modules/pitchy", "node_modules/signalsmith-stretch"]);
  });
});
