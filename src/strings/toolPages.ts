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
  id: Extract<PageId, "reverse-audio" | "guess-word" | "reverse-challenges">;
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
  title: "Guess the Word: What Word Is Played Backwards? | SingMatch",
  h1: "What word is this, played backwards?",
  description:
    "Guess the word means hearing a word played backwards, then trying to name it. Use this SingMatch page for that listening game on this device. It does not score you.",
  lead: "Guess the word means hearing a word played from the end toward the beginning, then trying to name it. This page is for that listening game on this device. It is not a voice tuner, and it does not score your answer.",
  sections: [
    {
      h2: "What guess the word is",
      paragraphs: [
        "Guess the word is a listening game. A hidden word is played backwards — from the last moment of the sound toward the first — and you try to tell what the word is. The idea is recognition, not a singing grade.",
        "That definition is about the game, not a claim about how clear the playback will be on a given device.",
      ],
    },
    {
      h2: "What this page is not",
      paragraphs: ["This page only deals with guessing a word from backwards playback on this device. It does not:"],
      steps: [
        "Show the live note, frequency, or cents of your voice. That is the voice tuner on the home page.",
        "Ask you to name a note without a reference. That is the perfect pitch test.",
        "Ask you to name the distance between two notes. That is interval ear training.",
        "Grade your singing, mark an answer right or wrong, label a talent, or offer a medical or therapeutic result.",
      ],
    },
    {
      h2: "How to use this page",
      paragraphs: [
        "You can start a round on this page and hear a hidden word played backwards. The backwards sound is a synthesized reading of the hidden word, then reversed on this page. It is not a recording of a person. How natural the voice sounds can vary by browser and device. This is not a claim about accuracy or audio quality.",
        "After a word is loaded, the page can show a waveform of the backwards sound without showing the spelling. You can reveal the spelling when you want to see it. You do not have to record anything first.",
        "You can record your own copy of the backwards sound with the microphone, if you allow access. Recording is optional. The page still does not score you. Echo cancellation, noise suppression, and automatic gain are requested off. If the browser still applies one of those, the page says so.",
      ],
      steps: [
        "Start a new word.",
        "Play it backwards.",
        "Try to name the word before you reveal the spelling.",
        "If you want to imitate the backwards sound, start recording, then stop.",
        "Play your copy, or play that copy flipped forward.",
        "Reveal the word when you want the spelling. After that, you can play the synthesized reading in its original direction.",
      ],
    },
    {
      h2: "Suggested uses",
      paragraphs: [
        "These are ways people might use a backwards word-guessing game. They are usage suggestions, not tested outcomes and not a claim that the page will improve your ear, your singing, or your vocabulary.",
        "Listen to a short word played backwards and try to name it. Wait until you want to see the spelling, then compare what you thought with what is shown. Try a few rounds on this device, on your own or with someone who can see the same screen.",
        "Do not use this page to judge how well someone sings, or to test a medical condition.",
      ],
    },
    {
      h2: "What stays in this browser",
      paragraphs: [
        "The word audio and any recording stay in this browser session and are not sent to SingMatch as audio. They stay in memory in this tab until you leave or reload. This page does not write them to local storage. If the browser refuses the microphone, allow it in the browser settings, then record again. No recording is kept when permission is denied.",
        "The list is still marked as pending editorial review. The list is included in the page script, so inspecting the page can reveal it. Treat this as a casual listening game, not a hidden-answer contest.",
      ],
    },
  ],
  faqTitle: "Questions about this round",
  faq: [
    {
      q: "What does “guess the word” mean here?",
      a: "It means hearing a word played from the end toward the beginning, then trying to tell what that word is.",
    },
    {
      q: "Is this the SingMatch voice tuner?",
      a: "No. The voice tuner listens to your voice and shows the note you are singing. This page is only for guessing a word from backwards playback.",
    },
    {
      q: "Does this tell me how well I sing, or whether my guess is right?",
      a: "No. This page does not score your singing, and it does not mark the word you name right or wrong.",
    },
    {
      q: "Do I need perfect pitch, and do I have to sing?",
      a: "No. You listen and try to name the word. Naming notes without a reference belongs on the perfect pitch test. Singing a target note belongs on the voice tuner.",
    },
    {
      q: "Is the backwards voice a person?",
      a: "No. It is synthesized on this page from the spelling, then reversed. It is not a recorded speaker.",
    },
    {
      q: "Can I record my own copy?",
      a: "Yes, if you allow the microphone. That recording stays part of this round on this device. It is not a score.",
    },
    {
      q: "Where is the word list from?",
      a: "The words come from an original SingMatch list for this page. It is not a copied catalog. The list is still marked as pending editorial review.",
    },
    {
      q: "Is my audio uploaded?",
      a: "No. The audio is not sent as audio to SingMatch.",
    },
    {
      q: "Is my audio stored?",
      a: "It stays in memory until you leave or reload the page.",
    },
  ],
  related: [
    ...RELATED_BASE,
    { href: "/reverse-audio/", label: "Reverse Audio" },
    { href: "/reverse-challenges/", label: "Reverse Challenges" },
  ],
  jsonLd: "app",
  browserRequirements:
    "Needs a modern browser with JavaScript and audio playback. Recording a copy uses the microphone if you allow it. This page does not upload audio.",
  tool: "guess-word",
};

export const CHALLENGE_PAGE: ToolPageCopy = {
  id: "reverse-challenges",
  title: "Reverse Challenges: Browse Word Prompts on This Device | SingMatch",
  h1: "What word prompt is on this card?",
  description:
    "Reverse challenges on this SingMatch page are word prompts you can browse by category and difficulty on this device. The cards are for reading. This page does not score an answer.",
  lead: "A reverse challenge card is a word prompt you can browse on this device. This page is for reading those prompts by category and difficulty. It does not score an answer.",
  sections: [
    {
      h2: "What a reverse challenge card is",
      paragraphs: [
        "A reverse challenge card is a short word prompt. You browse the cards and read the word. The idea of this page is local browsing, not a graded quiz.",
        "You can pick a category, pick Easy, Medium, or Hard, then move through numbered cards on this device. These cards are prompts to read. This page does not play a sound for each card. The cards do not keep a score and do not mark an answer right or wrong. This page does not open the microphone and does not record an answer on a card.",
        "If you want to reverse a sound you already have, open Reverse Audio. If you want a hidden word played backwards on this device, open Guess the Word.",
      ],
      steps: [
        "Choose a category.",
        "Choose Easy, Medium, or Hard.",
        "Read the word on the card.",
        "Use previous or next to move through the list. Change difficulty returns to the difficulty list. All categories returns to the category list.",
      ],
    },
    {
      h2: "What this page is not",
      paragraphs: ["This page only deals with browsing word prompts on this device. It does not:"],
      steps: [
        "Show the live note, frequency, or cents of your voice. That is the voice tuner on the home page.",
        "Ask you to name a note without a reference. That is the perfect pitch test.",
        "Ask you to name the distance between two notes. That is interval ear training.",
        "Grade your singing, keep a point total, or offer a medical or therapeutic result.",
      ],
    },
    {
      h2: "Suggested uses",
      paragraphs: [
        "These are ways people might use a list of word prompts. They are usage suggestions, not tested outcomes and not a claim that the page will improve your ear, your singing, or your vocabulary.",
        "Browse a category, pick a difficulty, then read the word on the card. Look through the cards with someone who can see the same screen.",
        "Do not use this page to judge how well someone sings, or to run a scored contest.",
      ],
    },
    {
      h2: "Where the cards come from",
      paragraphs: [
        "The categories and words are an original SingMatch set for this page. It is not a copied catalog. The set is still marked as pending editorial review.",
        "Browsing these cards does not send audio or answers to SingMatch. The place in the list stays in this tab until you reload.",
      ],
    },
  ],
  faqTitle: "Questions about the cards",
  faq: [
    {
      q: "What is a reverse challenge card?",
      a: "It is a word prompt you can browse on this device. This page is for reading those prompts by category and difficulty.",
    },
    {
      q: "Is this a scored quiz?",
      a: "No. This page does not keep a score, a point total, or a right-or-wrong grade. Previous, Next, and Change difficulty only move through the list.",
    },
    {
      q: "Do the cards play a sound?",
      a: "No. A card shows a word you can read. Item audio is not part of this browsing page.",
    },
    {
      q: "Can I record an answer here?",
      a: "No. Use Reverse Audio if you want to record or import a clip, or Guess the Word if you want to record a copy of a backwards word on this device.",
    },
    {
      q: "Do I need to sing, and do I need a microphone?",
      a: "Not for browsing and reading prompts. Singing a target note belongs on the voice tuner.",
    },
    {
      q: "Where do the cards come from?",
      a: "The categories and words are an original SingMatch set for this page. It is not a copied catalog. The set is still marked as pending editorial review.",
    },
    {
      q: "Is anything uploaded from this page?",
      a: "No. Browsing these cards does not send audio or answers to SingMatch.",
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

const TOOL_PAGES: Record<ToolPageCopy["id"], ToolPageCopy> = {
  "reverse-audio": REVERSE_PAGE,
  "guess-word": WORD_PAGE,
  "reverse-challenges": CHALLENGE_PAGE,
};

export function toolPage(page: PageId): ToolPageCopy | null {
  if (page === "reverse-audio" || page === "guess-word" || page === "reverse-challenges") return TOOL_PAGES[page];
  return null;
}
