/**
 * Reverse-audio suite: fixture reverse, empty controls, empty file, menu, and honest gaps.
 * Existing listening pages and the 2026-11-22 date pin are checked here as well.
 */
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { decodeWavPcm16, encodeWavPcm16, floatToInt16, reverseClip } from "../src/audio/wav.ts";
import { classifyReverseMicError, processingReport } from "../src/audio/capture.ts";
import { mysteryClip, synthesizeWord } from "../src/audio/wordSynth.ts";
import { CHALLENGE_CARDS } from "../src/data/challengeCards.ts";
import { STARTER_WORD_LIST } from "../src/data/starterWords.ts";
import { readAudioFile } from "../src/lib/reverse/loadFile.ts";
import { initialReverse, reduceReverse, reverseControls, reverseErrorText } from "../src/lib/reverse/session.ts";
import { cardModel, initialChallenge, reduceChallenge } from "../src/lib/tools/challenges.ts";
import { currentToolIndex, menuTransition, OTHER_TOOL_LINKS } from "../src/lib/tools/menu.ts";
import { initialWord, pickNextIndex, wordControls } from "../src/lib/tools/words.ts";
import { renderPage } from "../src/lib/render.ts";
import { COPY } from "../src/strings/copy.ts";

const fixtureDir = path.resolve(__dirname, "fixtures/reverse-audio");
const manifest = JSON.parse(fs.readFileSync(path.join(fixtureDir, "manifest.json"), "utf8"));

function readFixture(name: string) {
  const bytes = fs.readFileSync(path.join(fixtureDir, name));
  const entry = manifest.files.find((file: { path: string }) => file.path === name);
  return { bytes, entry };
}

function menuItems(html: string): string {
  const start = html.indexOf('id="other-tools-list"');
  const end = html.indexOf("</ul>", start);
  return html.slice(start, end);
}

describe("per-channel reverse fixtures", () => {
  it("keeps the 1 second stereo impulses on a pure reverse and a WAV round trip", () => {
    const { bytes, entry } = readFixture("asymmetric-stereo-1s-44100.wav");
    expect(bytes.length).toBe(entry.bytes);
    const clip = decodeWavPcm16(bytes);
    expect(clip.sampleRate).toBe(44100);
    expect(clip.channels).toHaveLength(2);
    expect(clip.channels[0]).toHaveLength(44100);
    expect(clip.origin).toBe("wav-pcm");
    expect(clip.channels[0][100]).toBe(30000);
    expect(clip.channels[1][30000]).toBe(-28000);
    const reversed = reverseClip(clip);
    expect(reversed.sampleRate).toBe(44100);
    expect(reversed.channels).toHaveLength(2);
    expect(reversed.channels[0][43999]).toBe(30000);
    expect(reversed.channels[1][14099]).toBe(-28000);
    expect(reversed.channels[0][14099]).toBe(0);
    expect(reversed.channels[1][43999]).toBe(0);
    for (let i = 0; i < 44100; i++) {
      expect(reversed.channels[0][i]).toBe(clip.channels[0][44099 - i]);
      expect(reversed.channels[1][i]).toBe(clip.channels[1][44099 - i]);
    }
    const encoded = encodeWavPcm16(reversed);
    const again = decodeWavPcm16(encoded);
    expect(again.sampleRate).toBe(44100);
    expect(again.channels[0][43999]).toBe(30000);
    expect(again.channels[1][14099]).toBe(-28000);
    expect(again.channels[0]).toEqual(reversed.channels[0]);
    expect(again.channels[1]).toEqual(reversed.channels[1]);
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "singmatch-rev-"));
    const out = path.join(dir, "reversed.wav");
    fs.writeFileSync(out, encoded);
    const py = spawnSync("python3", [path.join(fixtureDir, "verify_reverse.py"), path.join(fixtureDir, "asymmetric-stereo-1s-44100.wav"), out], {
      encoding: "utf8",
    });
    expect(py.stdout).toContain("result: PASS");
    expect(py.status).toBe(0);
  });

  it("preserves the 48 kHz fixture markers with no gain", () => {
    const { bytes } = readFixture("asymmetric-stereo-0p25s-48000.wav");
    const clip = decodeWavPcm16(bytes);
    expect(clip.sampleRate).toBe(48000);
    expect(clip.channels[0]).toHaveLength(12000);
    const reversed = reverseClip(clip);
    expect(reversed.channels[0][11949]).toBe(25000);
    expect(reversed.channels[1][79]).toBe(-22000);
    const peak = (channel: Int16Array) => channel.reduce((max, sample) => Math.max(max, Math.abs(sample)), 0);
    expect(peak(reversed.channels[0])).toBe(peak(clip.channels[0]));
    expect(peak(reversed.channels[1])).toBe(peak(clip.channels[1]));
    expect(floatToInt16(0.25)).toBe(Math.round(0.25 * 32767));
  });
});

describe("reverse empty state and file errors", () => {
  it("disables play and save until a clip is ready, and hides share", () => {
    const idle = initialReverse();
    expect(reverseControls(idle)).toMatchObject({
      playOriginal: false,
      playReversed: false,
      saveOriginal: false,
      saveReversed: false,
      share: false,
    });
    const html = renderPage("en", "reverse-audio");
    for (const id of ["rev-play-original", "rev-play-reversed", "rev-save-original", "rev-save-reversed"]) {
      expect(html).toMatch(new RegExp(`id="${id}"[^>]*disabled`));
    }
    expect(html).not.toContain('id="rev-share"');
    expect(html).toContain("No clip is loaded yet. Record or choose a file to begin.");
    const ready = reduceReverse(reduceReverse(idle, { type: "import-start" }), { type: "clip-ready" });
    expect(reverseControls(ready).share).toBe(true);
    expect(reverseControls(ready).playReversed).toBe(true);
  });

  it("rejects an empty file selection without marking a clip ready", () => {
    let read = false;
    const result = readAudioFile({
      name: "empty.wav",
      size: 0,
      arrayBuffer: async () => {
        read = true;
        return new ArrayBuffer(0);
      },
    });
    return result.then((loaded) => {
      expect(read).toBe(false);
      expect(loaded).toEqual({ ok: false, error: "empty-file" });
      expect(reverseErrorText("empty-file")).toBe("Choose an audio file to continue.");
      const session = reduceReverse(initialReverse(), { type: "empty-file" });
      expect(session.hasClip).toBe(false);
      expect(session.phase).toBe("idle");
      expect(reverseControls(session).playOriginal).toBe(false);
    });
  });

  it("does not treat a denied microphone as a finished recording", () => {
    let session = reduceReverse(initialReverse(), { type: "record" });
    expect(session.phase).toBe("preparing");
    expect(session.hasClip).toBe(false);
    session = reduceReverse(session, { type: "mic-failed", error: "mic-denied" });
    expect(session.phase).toBe("idle");
    expect(session.hasClip).toBe(false);
    expect(reverseErrorText("mic-denied")).toBe("This page cannot use the microphone until access is allowed in the browser settings.");
    expect(classifyReverseMicError({ name: "NotAllowedError" })).toBe("denied");
    expect(classifyReverseMicError({ name: "NotFoundError" })).toBe("not-found");
    expect(classifyReverseMicError({ name: "OverconstrainedError" })).toBe("constrained");
    const track = { getSettings: () => ({ echoCancellation: false, noiseSuppression: false, autoGainControl: false }) } as MediaStreamTrack;
    expect(processingReport(track)).toBe("off");
  });
});

describe("Other tools menu", () => {
  it("lists the tool menu, marks the current page, and closes on Escape", () => {
    expect(OTHER_TOOL_LINKS.map((item) => item.label)).toEqual([
      "Perfect Pitch Test",
      "Interval Ear Training",
      "Reverse Audio",
      "Guess the Word",
      "Reverse Challenges",
      "Pitch Detector",
      "Pitch Shifter",
      "Vocal Range Test",
    ]);
    expect(OTHER_TOOL_LINKS.map((item) => item.href)).toEqual([
      "/perfect-pitch-test/",
      "/interval-ear-training/",
      "/reverse-audio/",
      "/guess-the-word/",
      "/reverse-challenges/",
      "/pitch-detector/",
      "/pitch-shifter/",
      "/vocal-range-test/",
    ]);
    const home = menuItems(renderPage("en", "home"));
    expect(home).not.toContain('aria-current="page"');
    for (const item of OTHER_TOOL_LINKS) expect(home).toContain(`href="${item.href}"`);
    const reverse = menuItems(renderPage("en", "reverse-audio"));
    expect(reverse).toContain('href="/reverse-audio/" aria-current="page"');
    expect(reverse.match(/aria-current="page"/g)).toHaveLength(1);
    expect(currentToolIndex("reverse-challenges")).toBe(4);
    expect(currentToolIndex("pitch-detector")).toBe(5);
    expect(currentToolIndex("pitch-shifter")).toBe(6);
    expect(currentToolIndex("home")).toBeNull();
    const open = menuTransition({ open: false, count: 5, currentIndex: 2 }, { type: "toggle" });
    expect(open).toEqual({ open: true, focus: 2 });
    const escaped = menuTransition({ open: true, count: 5, currentIndex: 2 }, { type: "escape" });
    expect(escaped).toEqual({ open: false, focus: "button" });
    const outside = menuTransition({ open: true, count: 5, currentIndex: 2 }, { type: "outside" });
    expect(outside).toEqual({ open: false, focus: "none" });
    const down = menuTransition({ open: true, count: 5, currentIndex: 2 }, { type: "arrow", key: "ArrowDown", index: 4 });
    expect(down).toEqual({ open: true, focus: 0 });
    const up = menuTransition({ open: true, count: 5, currentIndex: 2 }, { type: "arrow", key: "ArrowUp", index: 0 });
    expect(up).toEqual({ open: true, focus: 4 });
    expect(menuTransition({ open: false, count: 5, currentIndex: null }, { type: "escape" }).focus).toBe("none");
  });
});

describe("local word round and challenge browsing", () => {
  it("uses an original starter list and a reversed synthesized mystery", () => {
    expect(STARTER_WORD_LIST.status).toBe("editorial-pending-review");
    expect(STARTER_WORD_LIST.words).toHaveLength(40);
    expect(STARTER_WORD_LIST.words[0]).toBe("maple");
    expect(STARTER_WORD_LIST.words[23]).toBe("teapot");
    expect(STARTER_WORD_LIST.words[24]).toBe("blanket");
    expect(STARTER_WORD_LIST.words[39]).toBe("island");
    const lower = STARTER_WORD_LIST.words.map((word) => word.toLowerCase());
    expect(lower).not.toContain("cat");
    expect(lower).not.toContain("dog");
    const forward = synthesizeWord("maple");
    const mystery = mysteryClip("maple");
    expect(mystery.sampleRate).toBe(forward.sampleRate);
    expect(mystery.channels[0][0]).toBe(forward.channels[0][forward.channels[0].length - 1]);
    expect(mysteryClip("maple").channels[0]).not.toEqual(mysteryClip("river").channels[0]);
    const html = renderPage("en", "guess-word");
    expect(html).not.toContain(">maple<");
    expect(html).not.toMatch(/with friends/i);
    expect(html).not.toContain("another device");
    expect(html).toContain("What word is this, played backwards?");
    expect(html).toContain("are not sent to SingMatch as audio");
    expect(html).not.toContain("src/data/");
    expect(wordControls(initialWord()).playBackwards).toBe(false);
    expect(wordControls(initialWord()).record).toBe(false);
    expect(wordControls(initialWord()).reveal).toBe(false);
    expect(wordControls({ phase: "mystery", wordIndex: 0, hasCopy: false, error: null }).playBackwards).toBe(true);
    expect(pickNextIndex(4, 0, () => 0)).toBe(1);
  });

  it("browses categories and difficulties without a score or a recording control", () => {
    expect(CHALLENGE_CARDS.status).toBe("editorial-pending-review");
    expect(CHALLENGE_CARDS.categories.map((category) => category.label)).toEqual([
      "Around the kitchen",
      "Weather report",
      "At the workbench",
      "Train trip",
      "Garden bed",
      "Music practice",
    ]);
    expect(CHALLENGE_CARDS.categories.map((category) => category.id)).toEqual([
      "kitchen-bench",
      "weather-report",
      "workshop-bench",
      "train-trip",
      "garden-bed",
      "music-practice",
    ]);
    const words = CHALLENGE_CARDS.categories.flatMap((category) => [...category.levels.easy, ...category.levels.medium, ...category.levels.hard]);
    expect(words).toHaveLength(108);
    expect(CHALLENGE_CARDS.categories[0].levels.hard[0]).toBe("tureen");
    expect(CHALLENGE_CARDS.categories[2].levels.hard[5]).toBe("dovetail");
    expect(CHALLENGE_CARDS.categories[3].levels.hard[5]).toBe("coupler");
    expect(CHALLENGE_CARDS.categories[4].levels.hard[5]).toBe("grafting");
    expect(CHALLENGE_CARDS.categories[5].levels.hard[5]).toBe("arpeggio");
    expect(words).not.toEqual(expect.arrayContaining(["mandoline", "marking", "wayfinding", "potting", "pickups"]));
    let state = reduceChallenge(initialChallenge(), { type: "pick-category", id: "kitchen-bench" });
    expect(state.screen).toBe("difficulties");
    state = reduceChallenge(state, { type: "pick-difficulty", difficulty: "easy" });
    expect(cardModel(state)?.progress).toBe("Card 1 of 6");
    expect(cardModel(state)?.word).toBe("spoon");
    expect(cardModel(state)?.controls).toEqual(["Previous", "Next", "Change difficulty", "All categories"]);
    state = reduceChallenge(state, { type: "next" });
    expect(cardModel(state)?.progress).toBe("Card 2 of 6");
    state = reduceChallenge(state, { type: "change-difficulty" });
    expect(state.screen).toBe("difficulties");
    expect(state.categoryId).toBe("kitchen-bench");
    expect(state.difficulty).toBeNull();
    const html = renderPage("en", "reverse-challenges");
    expect(html).toContain("What word prompt is on this card?");
    expect(html).toContain("does not record an answer on a card");
    expect(html).toContain("do not keep a score");
    expect(html).not.toContain("src/data/");
    expect(html).not.toContain("Your score");
    expect(html).not.toContain(">Cat<");
  });
});

describe("scope of this round", () => {
  it("does not ship a song page, a song menu item, or a remote friends mode", () => {
    const pages = ["home", "perfect-pitch", "intervals", "reverse-audio", "guess-word", "reverse-challenges"] as const;
    for (const page of pages) {
      const html = renderPage("en", page);
      expect(html).not.toContain("/guess-the-song/");
      expect(html).not.toMatch(/with friends/i);
      expect(html).not.toContain("Guess the Song");
    }
    expect(COPY.en["page.h1"].length).toBeGreaterThan(0);
  });

  it("keeps the home tuner and the two listening quizzes on their own pages", () => {
    const home = renderPage("en", "home");
    expect(home).toContain('src="/src/main.ts"');
    expect(home).toContain("Listening tools in English");
    expect(home).toContain('href="/perfect-pitch-test/">Name notes by ear</a>');
    expect(home).toContain(">Other tools</button>");
    const notes = renderPage("en", "perfect-pitch");
    const intervals = renderPage("en", "intervals");
    expect(notes).toContain('data-tool="notes"');
    expect(intervals).toContain('data-tool="intervals"');
    expect(notes).toContain('src="/src/listeningMain.ts"');
    expect(intervals).toContain('src="/src/listeningMain.ts"');
    expect(notes).toContain('datetime="2026-11-22"');
    expect(intervals).toContain('datetime="2026-11-22"');
    expect(notes).not.toContain("getUserMedia");
    expect(intervals).not.toContain("getUserMedia");
    for (const html of [home, notes, intervals, renderPage("en", "reverse-audio"), renderPage("en", "guess-word"), renderPage("en", "reverse-challenges")]) {
      expect(html).not.toMatch(/30 second|10 MB|3018|SingBack|reversesinging/i);
      expect(html).not.toContain("[formats");
      expect(html).not.toContain("[limit");
    }
  });
});
