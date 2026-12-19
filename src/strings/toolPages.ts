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
  id: Extract<PageId, "reverse-audio" | "guess-word" | "reverse-challenges" | "pitch-detector" | "pitch-shifter" | "vocal-range">;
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

export const PITCH_DETECTOR_PAGE: ToolPageCopy = {
  id: "pitch-detector",
  title: "Pitch Detector: Identify the Note, Frequency, and Cents | SingMatch",
  h1: "What pitch is this? Identify the note, Hertz, and cents",
  description:
    "Identify a sound's pitch as a note name, frequency in Hertz, and cents. This SingMatch pitch detector is not the voice tuner or the pitch match test.",
  lead: "This page is a pitch detector: it is for identifying the pitch of a sound as a note name, a frequency in Hertz, and an offset in cents. It is not the live singing practice on the home page, and it does not score a pitch match test.",
  sections: [
    {
      h2: "What this page is not",
      paragraphs: ["This page identifies a pitch from a file. It does not:"],
      steps: [
        "Run live singing practice with a reference keyboard, or score a listen-and-sing-back test. That is the voice tuner on the home page.",
        "Ask you to name a note without a reference. That is the perfect pitch test.",
        "Ask you to name the distance between two notes. That is interval ear training.",
        "Raise or lower an existing audio file. That is the pitch shifter.",
        "Play a sound backwards. That is Reverse Audio.",
        "Grade your singing, label a talent, or offer a medical or therapeutic result.",
      ],
    },
    {
      h2: "How to identify a pitch",
      paragraphs: ["Choose a local audio file, or try the 1-second A4 sample, then read the result. This page does not use a microphone."],
      steps: [
        "Choose a local audio file, or try the 1-second A4 sample (440 Hz), then wait until a reading is ready.",
        "Read the note name, the frequency in Hertz, and the cents offset.",
        "If you only needed to know what the pitch is, you are done. To practice singing, use the home page.",
      ],
    },
    {
      h2: "Note names and limits",
      paragraphs: [
        "On this English page, note names follow letter-plus-octave spelling such as A4 or C#4. Middle C is C4. This page does not use German spellings such as H or Cis. A fixed-do switch is not on this page.",
        "The reading is one pitch at a time. A steady single tone is more stable than a chord, a noisy room, or a rapidly moving line. A chord can still produce one confident note that is not either of the notes you played. That is a limit of this task, not a measured accuracy score.",
        "This page reads 16-bit PCM WAV directly. Other audio types are decoded by the browser and may fail. This page does not accept files larger than 20 MB or clips longer than 90 seconds.",
        "How file audio is handled is described in the Privacy Policy and the Terms. This page does not add a privacy guarantee.",
      ],
    },
  ],
  faqTitle: "Frequently asked questions",
  faq: [
    {
      q: "What is a pitch detector?",
      a: "A pitch detector identifies the pitch of a sound. The reading is a note name, a frequency in Hertz, and cents above or below the nearest note.",
    },
    {
      q: "Is this the SingMatch voice tuner?",
      a: "No. The voice tuner on the home page is for live singing practice and a pitch match test. This page identifies a pitch from a file. It does not score how well you sing a target note.",
    },
    {
      q: "Is this a perfect pitch test?",
      a: "No. The perfect pitch test asks you to hear a synthesized note and name it without a reference. This page reports a pitch reading. It does not test whether you can name notes by ear.",
    },
    {
      q: "Can I identify pitch from a file?",
      a: "Yes. Choose a local audio file on this page, or try the 1-second A4 sample. This is not the live practice or match test on the home page.",
    },
    {
      q: "Can I freeze the reading?",
      a: "Yes. Freeze holds the current note name, Hertz, and cents so you can read them. The analysis is of a file, so freeze holds the summary or a window you select.",
    },
    {
      q: "Why might the reading jump?",
      a: "A single steady tone is easier to identify than a chord, background noise, or a fast change in pitch. If the sound is not a clear single pitch, the reading may jump or land on one note from a mixture. That is a limit of this task, not a graded result.",
    },
    {
      q: "Does this page use a microphone?",
      a: "No. This page analyzes a file you choose. It does not open a microphone. See the Privacy Policy and the Terms for how the site describes audio. This page does not add a privacy guarantee.",
    },
  ],
  related: [
    ...RELATED_BASE,
    { href: "/vocal-range-test/", label: "Vocal Range Test" },
    { href: "/pitch-shifter/", label: "Pitch shifter" },
    { href: "/reverse-audio/", label: "Reverse Audio" },
  ],
  jsonLd: "app",
  browserRequirements: "Needs JavaScript and the Web Audio API to analyze a file. This page does not use a microphone.",
  tool: "pitch-detector",
};

export const PITCH_SHIFTER_PAGE: ToolPageCopy = {
  id: "pitch-shifter",
  title: "Pitch Shifter: Raise or Lower Audio by Semitones | SingMatch",
  h1: "Raise or lower the pitch of an audio file",
  description:
    "Raise or lower the pitch of an existing audio file by semitones. This SingMatch pitch shifter is not reverse audio, and it does not score your singing.",
  lead: "This page is a pitch shifter: it is for changing how high or low an existing audio file sounds, in semitone steps. It is not reverse audio, it is not a sheet-music transpose tool, and it does not score your singing.",
  sections: [
    {
      h2: "What this page is not",
      paragraphs: ["This page changes the pitch of an audio file. It does not:"],
      steps: [
        "Play a sound backwards. That is Reverse Audio.",
        "Transpose sheet music, a PDF, lyrics, or a typed chord chart.",
        "Show the live note, frequency, or cents of your voice, or score a sing-back test. For that, use the voice tuner on the home page. To identify a pitch, use the pitch detector.",
        "Act as a real-time voice-change filter, an AI cover, or a stem splitter.",
        "Record a new take and then shift it. The starting point is an existing audio file.",
      ],
    },
    {
      h2: "How to shift pitch",
      paragraphs: [
        "Choose a local audio file, or try the 1-second A4 sample. The sample sets the control to +12. You still click Shift and prepare preview before Preview or Download WAV turn on.",
        "Pitch is shifted in semitones, and the length of the clip stays the same. This page does not use playbackRate as a stand-in for a pitch-only change. The control runs from −12 to +12.",
        "This page reads 16-bit PCM WAV directly. Other audio types are decoded by the browser and may fail. This page does not accept files larger than 20 MB or clips longer than 90 seconds. The shifted file is a 16-bit PCM WAV.",
        "Large shifts can sound distorted. Listen to the preview before you keep a copy, if preview is available.",
        "How file audio is handled is described in the Privacy Policy and the Terms. This page does not add a privacy guarantee.",
      ],
      steps: [
        "Choose a local audio file, or try the 1-second A4 sample (440 Hz), and wait until it is ready.",
        "Set how many semitones to raise or lower the pitch.",
        "Click Shift and prepare preview. When that finishes, use Preview or Download WAV.",
      ],
    },
  ],
  faqTitle: "Frequently asked questions",
  faq: [
    {
      q: "What is a pitch shifter?",
      a: "A pitch shifter raises or lowers the pitch of an existing recording, in semitone steps.",
    },
    {
      q: "Does this keep the same speed and duration?",
      a: "Yes. This page shifts pitch in semitones and keeps the original duration. It does not play the file faster or slower to change the pitch.",
    },
    {
      q: "Is this Reverse Audio?",
      a: "No. Reverse Audio plays a sound from the end toward the beginning. This page changes pitch. It does not reverse the order of the sound.",
    },
    {
      q: "Can I transpose a PDF or a chord chart here?",
      a: "No. This page is for audio files, not sheet music, PDFs, or typed charts.",
    },
    {
      q: "Is this a live voice filter or an AI cover tool?",
      a: "No. It is not a real-time voice-change filter, and it is not a tool for AI covers or stem splitting.",
    },
    {
      q: "Can I record on this page and then shift the recording?",
      a: "No. This page starts from an existing audio file. It does not use a microphone.",
    },
    {
      q: "What can I download?",
      a: "You can download the shifted audio as a 16-bit PCM WAV file.",
    },
    {
      q: "How is file audio handled?",
      a: "See the Privacy Policy and the Terms. This page does not add a privacy guarantee.",
    },
  ],
  related: [
    ...RELATED_BASE,
    { href: "/pitch-detector/", label: "Pitch detector" },
    { href: "/reverse-audio/", label: "Reverse Audio" },
  ],
  jsonLd: "app",
  browserRequirements: "Needs JavaScript and OfflineAudioContext to shift a file. This page does not use a microphone. Download is a 16-bit PCM WAV.",
  tool: "pitch-shifter",
};

export const VOCAL_RANGE_PAGE: ToolPageCopy = {
  id: "vocal-range",
  title: "Vocal Range Test: Find Your Lowest & Highest Note Online | SingMatch",
  h1: "What is your vocal range?",
  description:
    "Measure your lowest and highest singing notes live in the browser. See your octave span and compare it with Bass, Baritone, Tenor, Alto, Mezzo-Soprano, and Soprano reference ranges.",
  lead: "Sing your lowest comfortable note, then your highest comfortable note, right in your browser. This Vocal Range Test detects your steady pitch in real time, computes your octave and semitone span, and compares it with standard voice-type reference ranges.",
  sections: [
    {
      h2: "How to measure your vocal range",
      paragraphs: [
        "A reliable vocal range measurement checks notes you can hold steadily without straining. Warm up briefly, sit in a quiet room, and sing an open 'ah' or 'oo' vowel so the detector locks cleanly onto your fundamental pitch.",
      ],
      steps: [
        "Press Start Vocal Range Test and allow microphone access when your browser asks.",
        "Step 1 (Lowest note): Sing down a comfortable scale on 'ah' until the Lowest note readout stops dropping.",
        "Press Next: find highest note, then sing or glide upward comfortably until your Highest note is captured.",
        "Press Finish & see range to view your note span in octaves and semitones plus the closest choral reference ranges.",
      ],
    },
    {
      h2: "Standard voice type reference ranges",
      paragraphs: [
        "Choral and classical voice types describe typical comfortable singing ranges (tessitura) rather than hard biological limits. Many singers span across two adjacent categories depending on vocal weight, resonance, and register transitions.",
      ],
      steps: [
        "Bass: roughly E2 to E4 (about 2 octaves, lowest common male choral range).",
        "Baritone: roughly A2 to A4 (sits between Bass and Tenor, very common male speaking-to-singing range).",
        "Tenor: roughly C3 to C5 (higher male choral range).",
        "Alto / Contralto: roughly F3 to F5 (lower female choral range).",
        "Mezzo-Soprano: roughly A3 to A5 (middle female choral range between Alto and Soprano).",
        "Soprano: roughly C4 to C6 (highest standard female choral range).",
      ],
    },
    {
      h2: "How stability filtering prevents false readings",
      paragraphs: [
        "Single-frame pitch detectors can occasionally jump an octave on breath noise or room clicks. To keep your range accurate, this tool requires four consecutive high-clarity frames within one semitone before updating your lowest or highest note.",
        "Microphone audio is analyzed locally inside your browser tab using Web Audio and is never uploaded or stored.",
      ],
    },
    {
      h2: "What to practice next",
      paragraphs: [
        "Once you know your lowest and highest comfortable notes, use the SingMatch voice tuner and pitch match test on the home page to check how many cents sharp or flat you land on target notes inside your range. You can also inspect recorded takes in the Pitch Detector or practice interval recognition by ear.",
      ],
    },
  ],
  faqTitle: "Vocal range test questions",
  faq: [
    {
      q: "How does the online vocal range test work?",
      a: "It listens to your microphone inside the browser, tracks your steady vocal frequency in real time, records your lowest and highest stable notes across two steps, and converts the span into octaves and semitones.",
    },
    {
      q: "Is my voice recorded or uploaded?",
      a: "No. Pitch detection runs locally in your browser memory via Web Audio. Nothing is uploaded or saved.",
    },
    {
      q: "How many octaves is an average vocal range?",
      a: "Most untrained adult singers have a comfortable singing range of about 1.5 to 2 octaves, while trained singers often control 2.5 to 3+ octaves.",
    },
    {
      q: "Does vocal range alone decide my voice type?",
      a: "No. Choir and classical voice types depend on where your voice feels most comfortable and resonant (tessitura) as well as timbre, not just your extreme top and bottom notes.",
    },
    {
      q: "Should I include falsetto or vocal fry?",
      a: "For a consistent musical range check, start with notes you can sustain cleanly on a clear vowel without forcing throat tension. You can run a separate pass if you want to measure extended head voice or falsetto.",
    },
  ],
  related: [
    ...RELATED_BASE,
    { href: "/fine-pitch-test/", label: "Fine Pitch Test" },
    { href: "/pitch-detector/", label: "Pitch Detector" },
    { href: "/pitch-shifter/", label: "Pitch Shifter" },
  ],
  jsonLd: "app",
  browserRequirements: "Needs a modern browser with JavaScript and a microphone. Audio stays in this browser.",
  tool: "vocal-range",
};

const TOOL_PAGES: Record<ToolPageCopy["id"], ToolPageCopy> = {
  "reverse-audio": REVERSE_PAGE,
  "guess-word": WORD_PAGE,
  "reverse-challenges": CHALLENGE_PAGE,
  "pitch-detector": PITCH_DETECTOR_PAGE,
  "pitch-shifter": PITCH_SHIFTER_PAGE,
  "vocal-range": VOCAL_RANGE_PAGE,
};

export function toolPage(page: PageId): ToolPageCopy | null {
  if (
    page === "reverse-audio" ||
    page === "guess-word" ||
    page === "reverse-challenges" ||
    page === "pitch-detector" ||
    page === "pitch-shifter" ||
    page === "vocal-range"
  ) {
    return TOOL_PAGES[page];
  }
  return null;
}
