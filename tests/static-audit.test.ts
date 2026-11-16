/**
 * Static audit: the client code has no channel that could send audio anywhere.
 * (The runtime network check is in scripts/netcheck.mjs; see README.)
 */
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { TONES } from "../src/lib/config.ts";

const root = path.resolve(__dirname, "..", "src");
function walk(d: string): string[] {
  return fs.readdirSync(d).flatMap((n) => {
    const p = path.join(d, n);
    return fs.statSync(p).isDirectory() ? walk(p) : [p];
  });
}
const files = walk(root).filter((f) => /\.(ts|css)$/.test(f));
/** Source without comments (comments may mention the banned APIs to say they are not used). */
const code = (f: string) => fs.readFileSync(f, "utf8").replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:])\/\/.*$/gm, "$1");

describe("no upload / record / storage channels in src/", () => {
  it("no XHR, WebSocket, sendBeacon, EventSource, MediaRecorder, storage, cookies, image beacons", () => {
    const banned = /XMLHttpRequest|WebSocket|sendBeacon|EventSource|MediaRecorder|localStorage|sessionStorage|indexedDB|document\.cookie|new Image\(|RTCPeerConnection|navigator\.share/;
    for (const f of files) expect(banned.test(code(f)), f).toBe(false);
  });
  it("fetch() appears only in the K3 sample loader, which is disabled (sampleBaseUrl = null)", () => {
    const withFetch = files.filter((f) => /\bfetch\(/.test(code(f))).map((f) => path.relative(root, f));
    expect(withFetch).toEqual(["audio/tone.ts"]);
    expect(TONES.sampleBaseUrl).toBeNull();
  });
  it("getUserMedia strict constraints: echoCancellation/noiseSuppression/autoGainControl all false", () => {
    const mic = fs.readFileSync(path.join(root, "audio/mic.ts"), "utf8");
    expect(mic).toMatch(/echoCancellation: false, noiseSuppression: false, autoGainControl: false/);
  });
});
