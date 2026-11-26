/**
 * English copy for the reverse-audio suite.
 * Conceptual lines come from the draft pack where they match this page.
 * Capability lines match the code: local 16-bit PCM reverse, no upload, no song catalog.
 */
import type { PageId } from "../lib/i18n.ts";

export interface ToolFaq {
  q: string;
  a: string;
}

export interface ToolSection {
  h2: string;
  paragraphs: string[];
  steps?: string[];
}

export interface ToolPageCopy {
  id: Extract<PageId, "reverse-audio" | "guess-word" | "reverse-challenges" | "guess-song">;
  title: string;
  h1: string;
  description: string;
  lead: string;
  sections: ToolSection[];
  faqTitle: string;
  faq: ToolFaq[];
  related: { href: string; label: string }[];
  jsonLd: "app" | "page";
  browserRequirements: string;
  tool: string;
}

const RELATED_BASE = [
  { href: "/", label: "Voice tuner" },
  { href: "/perfect-pitch-test/", label: "Name notes by ear" },
  { href: "/interval-ear-training/", label: "Identify intervals" },
];

export const REVERSE_PAGE: ToolPageCopy = {
  id: "reverse-audio",
  title: "Reverse Audio: Hear a Sound Played Backwards | SingMatch",
  h1: "What does this sound like backwards?",
  description:
    "Reverse audio means playing a sound from the end toward the beginning. Use this SingMatch page to hear that backwards playback. It does not score your singing.",
  lead: "Reverse audio means playing a sound from the end toward the beginning. Add a sound by recording, or by choosing a file, then play it from the end toward the start. This page is not a voice tuner, and it does not score your singing.",
  sections: [
    {
      h2: "What reverse audio is",
      paragraphs: [
        "Reverse audio is a change in playback direction. The last moment of the sound is heard first, and the first moment is heard last. Pitches are still present, but their order is reversed, so a spoken phrase or a sung line is often hard to recognize.",
        "That definition is about reversed playback. On this page the whole clip is reversed, from the last sample to the first. A 16-bit PCM WAV keeps the same sample values in reverse order. The level is not boosted.",
      ],
    },
    {
      h2: "What this page is not",
      paragraphs: ["This page only deals with reversed playback. It does not:"],
      steps: [
        "Show the live note, frequency, or cents of your voice. That is the voice tuner on the home page.",
        "Ask you to name a note without a reference. That is the perfect pitch test.",
        "Ask you to name the distance between two notes. That is interval ear training.",
        "Grade your singing, label a talent, or offer a medical or therapeutic result.",
        "Restore, clean, or reconstruct a voice.",
      ],
    },
    {
      h2: "How to hear it backwards",
      paragraphs: ["Record a short take, or choose a local audio file. Then listen to both directions."],
      steps: [
        "Allow the microphone if the browser asks, or choose a 16-bit PCM WAV.",
        "Start recording, make a short sound, then stop. Or wait until the file is ready.",
        "Play the reversed version, and play the original when you want to compare.",
        "Save either direction as a 16-bit PCM WAV. Share appears only after a clip is ready, and only if the browser can share a file.",
      ],
    },
    {
      h2: "What you can add, hear, and keep",
      paragraphs: [
        "You can record a short take with the microphone, if you allow access, or choose a local audio file. Recordings ask the browser to turn echo cancellation, noise suppression, and automatic gain off. If the browser still applies one of those, the page says so. It does not silently switch them back on.",
        "This page reads and writes 16-bit PCM WAV without changing the level. The file picker can also offer other audio types. Those are decoded by the browser and may fail, and their samples may not match the file bit for bit.",
        "This page does not add a size or duration limit. A very long clip can still fail if the browser runs out of memory.",
        "You can play the reversed sound on this page, and you can play the clip in its original direction. Pause stops playback and leaves the clip in place. Clear removes it. Starting a new recording or choosing a new file replaces the clip.",
        "You can download the original clip and the reversed clip as 16-bit PCM WAV.",
        "The clip stays in memory in this tab. SingMatch does not upload it, and this page does not write it to local storage. Reloading, leaving, or Clear removes it. Save downloads a WAV on this device. Share, after a clip is ready, hands a WAV to the device share sheet when the browser supports that. If sharing is not available, use Save.",
      ],
    },
    {
      h2: "Suggested uses",
      paragraphs: [
        "These are ways people might use reversed playback. They are usage suggestions, not tested outcomes, and not a claim that the page will improve your ear, your singing, or a recording.",
        "Listen to a short spoken sentence or sung line with the order of the sound reversed. Compare the original playback with the reversed playback. Try it out of curiosity. Reversed playback is not a scored exercise.",
        "Do not use this page to judge how well someone sings, to treat a voice problem, or to recover a true or original-sounding voice from a clip.",
      ],
    },
    {
      h2: "If the microphone is blocked",
      paragraphs: [
        "This page cannot use the microphone until access is allowed in the browser settings. Allow it there, then record again. If you deny access, no recording is kept. If no microphone is found, or this browser cannot record, the page says that and does not pretend a take exists.",
      ],
    },
  ],
  faqTitle: "Frequently asked questions",
  faq: [
    {
      q: "What is reverse audio?",
      a: "Reverse audio is playback from the end of a sound toward the beginning. You hear the clip in reverse order.",
    },
    {
      q: "Is this the SingMatch voice tuner?",
      a: "No. The voice tuner listens to your voice and shows the note you are singing. This page is only for reversed playback.",
    },
    {
      q: "Does this tell me how well I sing?",
      a: "No. Hearing a sound backwards is not a singing score, a talent label, or a diagnosis.",
    },
    {
      q: "Will this restore my voice or fix a recording?",
      a: "No. Reversing the order of a sound does not repair, clean, or reconstruct a voice.",
    },
    {
      q: "Do I need perfect pitch, or do I need to sing?",
      a: "No. You only need a sound to reverse. Naming notes without a reference belongs on the perfect pitch test. Singing a target note belongs on the voice tuner.",
    },
    {
      q: "Can I record my voice?",
      a: "Yes. This page can record from the microphone, if you allow access. It still does not score your singing.",
    },
    {
      q: "Can I use a file I already have?",
      a: "Yes. You can choose a local audio file. 16-bit PCM WAV is the type this page reads directly. Other types are passed to the browser and may fail.",
    },
    {
      q: "What exactly is reversed?",
      a: "The page reverses the order of the whole clip, from the last sample to the first. It does not add auto-tune or other pitch correction, and it does not boost the level.",
    },
    {
      q: "Can I save the reversed audio?",
      a: "Yes. Download the original clip or the reversed clip from this page as 16-bit PCM WAV.",
    },
    {
      q: "Is my audio uploaded?",
      a: "No. The clip is not sent as audio to SingMatch. It stays in memory until you reload, leave, or clear it. Save writes a WAV through the browser download. Share, when a clip is ready and the browser supports it, hands that file to the device share sheet.",
    },
    {
      q: "Is my audio stored?",
      a: "It stays in memory until you leave, reload, or clear the clip. This page does not write the audio to local storage.",
    },
  ],
  related: [
    ...RELATED_BASE,
    { href: "/guess-the-word/", label: "Guess the Word" },
    { href: "/reverse-challenges/", label: "Reverse Challenges" },
  ],
  jsonLd: "app",
  browserRequirements:
    "Needs a modern browser with JavaScript. Recording uses the microphone if you allow it. Choosing a file reads it in this browser. This page does not upload audio.",
  tool: "reverse-audio",
};

export const WORD_PAGE: ToolPageCopy = {
  id: "guess-word",
  title: "Guess the Word: Hear a Starter Word Backwards | SingMatch",
  h1: "Hear a starter word backwards",
  description:
    "On this device, pick a starter word, hear a synthesized backwards version, record a copy if you want, and reveal the spelling. Playing with friends on another device is not available.",
  lead: "This round stays on this device. New word picks from a starter list, plays a synthesized reading backwards, and can record your copy of that sound. Reveal shows the spelling. It does not score you, and it does not send the recording anywhere.",
  sections: [
    {
      h2: "On this device",
      paragraphs: [
        "Choose New word. The page draws a waveform of the backwards sound and does not show the spelling yet. Play it backwards, then record your copy if you want to imitate that sound. Play your copy, or play that copy flipped forward. Reveal the word when you want the spelling. You can reveal it without a recording.",
        "The backwards sound is a synthesized reading of the hidden word, reversed on this page. It is a starter voice for practice, not a recorded speaker. The starter list is in the page script, so inspecting the page can reveal it. The list is marked pending editorial review.",
      ],
      steps: ["Choose New word.", "Play it backwards.", "Record your copy if you want, then play that copy or the flipped copy.", "Reveal the word."],
    },
    {
      h2: "With friends",
      paragraphs: [
        "With friends is not available yet. This page cannot start a match on another device, create a challenge link, or upload a recording. Use On this device to practice with the starter list in this browser.",
      ],
    },
    {
      h2: "What stays on this device",
      paragraphs: [
        "The word audio and any recording stay in memory in this tab. SingMatch does not upload them. Reloading the page clears them. Recording uses the same microphone rules as Reverse Audio: echo cancellation, noise suppression, and automatic gain are requested off, and the page says so if the browser still applies them.",
      ],
    },
  ],
  faqTitle: "Questions about this round",
  faq: [
    {
      q: "Is the backwards voice a person?",
      a: "No. It is synthesized on this page from the spelling, then reversed. It is a starter voice, not a recorded speaker.",
    },
    {
      q: "Can I play with a friend on another device?",
      a: "Not on this page. With friends does not create a link and does not upload audio.",
    },
    {
      q: "Does a recording get a score?",
      a: "No. You can listen back to your copy. The page does not mark it right or wrong.",
    },
    {
      q: "Where is the word list from?",
      a: "It is an original SingMatch starter list, pending editorial review. It is not a copied catalog.",
    },
  ],
  related: [
    ...RELATED_BASE,
    { href: "/reverse-audio/", label: "Reverse Audio" },
    { href: "/reverse-challenges/", label: "Reverse Challenges" },
  ],
  jsonLd: "app",
  browserRequirements:
    "Needs a modern browser with JavaScript and audio playback. Recording a copy uses the microphone if you allow it. This page does not upload audio and does not contact another device.",
  tool: "guess-word",
};

export const CHALLENGE_PAGE: ToolPageCopy = {
  id: "reverse-challenges",
  title: "Reverse Challenges: Browse Word Cards on This Device | SingMatch",
  h1: "Browse reverse challenge cards",
  description:
    "Browse original word cards by category and by Easy, Medium, or Hard. Move between numbered cards. This page does not record, score, or play item audio.",
  lead: "Pick a category, pick Easy, Medium, or Hard, then move through the numbered cards. Change difficulty returns to the difficulty list. The cards are prompts to read. They do not record an answer or keep a score.",
  sections: [
    {
      h2: "What you can do here",
      paragraphs: [
        "Each category has three difficulties. A card shows one word, the place in the list, and buttons for the previous card, the next card, and a change of difficulty. All categories returns to the category list.",
        "This page does not play audio for a card, does not open the microphone, and does not score a guess. If you want to reverse a sound you already have, open Reverse Audio. If you want a hidden starter word on this device, open Guess the Word.",
        "The categories and words are an original SingMatch starter set, pending editorial review.",
      ],
    },
    {
      h2: "What this page does not do",
      paragraphs: ["There is no answer box, no point total, and no recording control on a card. Nothing on this page is uploaded."],
    },
  ],
  faqTitle: "Questions about the cards",
  faq: [
    {
      q: "Do the cards play a sound?",
      a: "No. A card shows a word you can read. Item audio was not part of this browsing page.",
    },
    {
      q: "Is there a score?",
      a: "No. Previous, Next, and Change difficulty only move through the list.",
    },
    {
      q: "Can I record an answer here?",
      a: "No. Use Reverse Audio if you want to record or import a clip, or Guess the Word to record a copy on this device.",
    },
  ],
  related: [
    ...RELATED_BASE,
    { href: "/reverse-audio/", label: "Reverse Audio" },
    { href: "/guess-the-word/", label: "Guess the Word" },
  ],
  jsonLd: "page",
  browserRequirements: "Needs JavaScript to move between cards. This page does not use a microphone and does not play item audio.",
  tool: "reverse-challenges",
};

export const SONG_PAGE: ToolPageCopy = {
  id: "guess-song",
  title: "Guess the Song Is Not Available Yet | SingMatch",
  h1: "Guess the Song is not available yet",
  description: "This SingMatch page is waiting on a licensed song catalog. It does not include songs, audio clips, or a daily puzzle.",
  lead: "This mode is not available yet. It is waiting on a licensed catalog. There is no song list here, no audio to play, and no daily challenge.",
  sections: [
    {
      h2: "What is missing",
      paragraphs: [
        "A backwards song quiz needs licensed recordings. This page does not ship a catalog, a clip, or a guess box that pretends to check an answer. It also does not promise a daily puzzle or a particular number of songs.",
        "You can still reverse a sound you record or import, hear a starter word backwards on this device, or browse the local word cards.",
      ],
    },
  ],
  faqTitle: "Questions about this page",
  faq: [
    {
      q: "Is there a song to guess?",
      a: "No. This page does not have a song catalog or audio clips.",
    },
    {
      q: "Is there a daily challenge?",
      a: "No. This page does not offer a daily challenge.",
    },
    {
      q: "What can I use instead?",
      a: "Reverse Audio plays a clip you record or import. Guess the Word uses a starter list on this device. Reverse Challenges browses word cards without scoring them.",
    },
  ],
  related: [
    ...RELATED_BASE,
    { href: "/reverse-audio/", label: "Reverse Audio" },
    { href: "/guess-the-word/", label: "Guess the Word" },
    { href: "/reverse-challenges/", label: "Reverse Challenges" },
  ],
  jsonLd: "page",
  browserRequirements: "This page does not include a song catalog, audio clips, or a daily puzzle.",
  tool: "guess-song",
};

const TOOL_PAGES: Record<ToolPageCopy["id"], ToolPageCopy> = {
  "reverse-audio": REVERSE_PAGE,
  "guess-word": WORD_PAGE,
  "reverse-challenges": CHALLENGE_PAGE,
  "guess-song": SONG_PAGE,
};

export function toolPage(page: PageId): ToolPageCopy | null {
  if (page === "reverse-audio" || page === "guess-word" || page === "reverse-challenges" || page === "guess-song") return TOOL_PAGES[page];
  return null;
}
