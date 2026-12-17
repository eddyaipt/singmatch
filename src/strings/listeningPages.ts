/** English copy for the two listening pages. Not translated and not stored in i18n-copy. */

export interface FaqItem {
  q: string;
  a: string;
}

export interface ListeningSection {
  h2: string;
  paragraphs: string[];
  steps?: string[];
}

export interface ListeningPageCopy {
  title: string;
  h1: string;
  description: string;
  lead: string;
  /** H2 printed above the FAQ block. Optional so existing constructors keep compiling. */
  faqHeading?: string;
  sections: ListeningSection[];
  /** Sections rendered after the FAQ block (strat-2026-12-13-b22a57e2: the closing section must follow the FAQ). */
  afterFaq?: ListeningSection[];
  faq: FaqItem[];
}

/**
 * strat-2026-12-13-b22a57e2: the page is built around eight ordered sections — what absolute
 * pitch is, how it differs from relative pitch, possible signs, how to use the embedded
 * listen-and-name test, how to read the result, adult training, FAQ, and the closing
 * interval-training next step (rendered after the FAQ via afterFaq). Paragraph text carries
 * {token} placeholders that render.ts expands to same-site links after escaping, mirroring
 * the {citeN} mechanism. Everything previously on the page is kept; only headings that the
 * eight sections supersede were retitled or merged.
 */
export const NOTE_PAGE: ListeningPageCopy = {
  title: "Perfect Pitch Test: Listen and Name the Note | SingMatch",
  h1: "Can You Name a Note Without a Reference?",
  description:
    "Listen to single synthesized notes and choose their names. Review first-answer results, the test settings, and the limits of a short listening check.",
  lead: "Perfect pitch, also called absolute pitch, means identifying or producing a pitch without a reference note. This check asks you to choose a note name. It does not ask you to sing, and it does not decide whether you have perfect pitch.",
  faqHeading: "Frequently asked questions",
  sections: [
    {
      h2: "What is absolute pitch",
      paragraphs: [
        "Absolute pitch — perfect pitch — is naming or producing a note with no reference sound at all. A perfect pitch test online can only check the naming half: you hear a note and say which note it is.",
      ],
    },
    {
      h2: "The difference between absolute pitch and relative pitch",
      paragraphs: [
        "Perfect pitch, also called absolute pitch, is naming or producing a note with no reference at all. Relative pitch is working a note out from something you can hear: a remembered key, another instrument, or the distance between two notes. Most trained musicians rely on relative pitch, and it can be practiced directly — the {intervalTraining} drills exactly that skill with feedback. A low score here does not mean you lack relative pitch; it only says you could not name twelve notes without a reference in one short session.",
        "Naming single notes without a reference is rare, and a low score on a short absolute pitch session is not a verdict. Relative pitch — working a note out from context — is trainable, and a low score here says nothing about it.",
      ],
    },
    {
      h2: "Signs you might have absolute pitch",
      paragraphs: [
        "People with absolute pitch often name a note the moment they hear it, notice when a familiar recording plays slightly sharp or flat, remember songs in their original key, or sing a requested note without hearing one first. These signs are everyday impressions, not proof, and a short online check cannot confirm them. What this page measures is narrower: whether you can name twelve single notes correctly on the first try — the embedded test below plays the notes, takes your answers, and scores them on the spot.",
      ],
    },
    {
      h2: "How to use this test: listen and name the note",
      paragraphs: [
        "Each question plays one synthesized note. The note is one of the twelve pitch classes, placed in C4–B5. The octave is not part of the score. Answers stay hidden until you finish all twelve questions, and only your first choice counts.",
        "This perfect pitch test plays twelve single synthesized notes and asks you to pick each name from twelve choices. The tool is the test on this page: your first choice on each question is the one that counts, and the answers stay hidden until you finish all twelve.",
      ],
      steps: ["Check the volume with a noise burst, not a musical note.", "Play the note and choose its name.", "Review the answers and the setup when you finish."],
    },
    {
      h2: "A verifiable example: name one note and see the score right away",
      paragraphs: [
        "No reference note is played first. The page sounds one note, you choose its name, and the review that appears as soon as you finish marks each first answer correct or not on the spot. If you hear a note and answer A with no hint, and that first answer shows as correct, that single naming — repeated across twelve questions and scored out of twelve — is the whole absolute pitch check.",
      ],
    },
    {
      h2: "Example: hearing 440 Hz, the answer is A",
      paragraphs: [
        "If the note played is 440 Hz, the correct choice is A — that is what A4 means in standard tuning. Nothing in the question hints at the name in advance, so choosing A as your first answer is the only thing the score counts.",
      ],
    },
    {
      h2: "Direct answer: what makes an online test valid",
      paragraphs: [
        "A valid pitch test fixes the rules before you start: one synthesized note per question, twelve pitch classes, no reference note first, and scoring on the first choice only. That is exactly how this page runs.",
      ],
    },
    {
      h2: "What this test actually measures",
      paragraphs: [
        "This perfect pitch test measures one thing: whether you can name a single synthesized note without hearing a reference first. Twelve questions, one note each, first answer only. It does not listen to your voice, and it does not measure how in tune your singing is. Measuring singing accuracy is the job of the {matchHome}, which plays a random target note, records you singing it back once, and reports the result. Naming and singing are different skills, so a score on one page says nothing about the other.",
      ],
    },
    {
      h2: "How to read the result: how many correct answers count",
      paragraphs: [
        "The result is correct first answers out of all twelve questions, including skipped questions. A replay is limited to one per question. There is no timer. Stopping, hiding the page, or losing the audio session ends the round without a score.",
        "The score is correct first answers out of twelve, skipped questions included. Replays and later corrections do not change the count, so the number reflects your first listening pass, not a polished one.",
      ],
    },
    {
      h2: "Why a short score is not a certificate",
      paragraphs: [
        "Twelve questions are one short session, not a talent label or a medical finding. This page does not play a reference note first. It also cannot tell whether you used a note you remember, another instrument, or a relative-pitch calculation. The names are in the page script, so inspecting the page can reveal them.",
      ],
    },
    {
      h2: "Where a quick test stops: not a certificate",
      paragraphs: [
        "One short absolute pitch test is a snapshot, not a credential. It cannot tell whether you recalled a remembered note or worked the name out relatively, and it says nothing permanent about your ability.",
      ],
    },
    {
      h2: "Can adults still train it",
      paragraphs: [
        "There is no reliable evidence that adults can acquire true absolute pitch through practice, and a low score on one short session says nothing about your potential. What practice clearly builds is relative pitch and steadier singing, which the {intervalTraining} and the Match test on the home page both measure. Judge progress over weeks of short sessions, not over a single twelve-question round.",
      ],
    },
    {
      h2: "Looking for a sing-back test?",
      paragraphs: [
        "Naming a note and singing a target are different tasks. The voice tuner on the home page plays a target and listens with the microphone. This page never asks for the microphone.",
      ],
    },
    {
      h2: "How the match test scores you: 30 cents",
      paragraphs: [
        "The Match test is the sing-back half of this site. Each round plays a random target note, you press Record and sing it once, and the take is judged against a fixed threshold: in tune means within 30 cents of the target, otherwise the result shows how many cents sharp or flat you were. The reading uses the median of the detected pitch, aligned across octaves, so singing an octave away is not counted as a miss. The {finePitchGuide} walks through what those cents numbers mean and how to correct a note that sits sharp or flat.",
      ],
    },
    {
      h2: "A four-week routine with the tool",
      paragraphs: [
        "One session is a snapshot, not training. If you want to work on pitch over a month, a simple routine using the site's own tools:",
        "Treat this as measurement practice, not proven perfect pitch training: a month of use does not create perfect pitch, and a later score can move up or down.",
      ],
      steps: [
        "Week 1: run a 3-round Match test each day and note which targets came back sharp or flat.",
        "Week 2: add ten interval questions a day on the interval ear training page to build relative pitch.",
        "Week 3: sing sustained vowels into the voice tuner on the home page and watch the cents readout drift.",
        "Week 4: combine all three, then repeat the Match test with the same settings to compare.",
      ],
    },
    {
      h2: "Why a note name can light up while you sing",
      paragraphs: [
        "On the home page the keyboard key for the note you are singing glows but stays silent — the glow shows what the microphone heard, and the piano never covers your voice. Next to it you see the note name, the frequency in Hz, and how many cents you are above or below it. That readout works like a note recognition test for your own voice in real time: it tells you where the sound landed, not whether you have perfect pitch, and it is the fastest way to see a sharp or flat drift while you correct it.",
      ],
    },
    {
      h2: "Next step: sing one note in tune",
      paragraphs: [
        "Naming and singing are different skills. Follow this pitch test with the Match test on the home page: it plays a target note, listens to you sing it back once, and reports how many cents sharp or flat you were.",
      ],
    },
  ],
  faq: [
    {
      q: "Is perfect pitch the same as absolute pitch?",
      a: "Yes. Both names refer to identifying or producing a pitch without a reference note. This check only covers the naming part.",
    },
    {
      q: "Does a high score prove I have perfect pitch?",
      a: "No. The result describes your first answers under this setup. It is not a certificate and it is not a medical finding.",
    },
    {
      q: "Do I need a microphone?",
      a: "No. This page plays notes and asks you to choose their names. Singing back a target belongs on the voice tuner.",
    },
    {
      q: "Why does a skipped question lower the percent?",
      a: "Skipped questions stay in the total. Eight correct answers, two wrong answers, and two skips are 8 out of 12, not 8 out of 10.",
    },
    {
      q: "Am I tone deaf if I keep scoring badly?",
      a: "Probably not. True amusia is rare. A low score on a short session can come from nerves, a noisy room, or a voice the detector could not read. Re-run the Match test on the home page on a different day before drawing any conclusion.",
    },
    {
      q: "Can perfect pitch training give me perfect pitch as an adult?",
      a: "There is no reliable evidence that adults can acquire true perfect pitch through practice. What practice clearly builds is relative pitch and steadier singing, which the Match test and the interval ear training page both measure.",
    },
    {
      q: "Which tool should I start with?",
      a: "If you want to know how in tune your singing is, start with the Match test on the home page. If you want to name notes by ear, stay on this page. If you want to practice hearing the distance between notes, use the fine pitch test guide and interval ear training.",
    },
  ],
  afterFaq: [
    {
      h2: "After the test: interval ear training",
      paragraphs: [
        "After this pitch test, take the listening check on the interval ear training page. It scores the distance between two notes with feedback, which is the listening skill most musicians actually use day to day.",
      ],
    },
  ],
};

export const INTERVAL_PAGE: ListeningPageCopy = {
  title: "Interval Ear Training: Hear the Distance Between Notes | SingMatch",
  h1: "Which Interval Do You Hear?",
  description:
    "Listen to two synthesized notes and name the interval. Practice with feedback, or take a ten-question check that waits until the end to show answers.",
  lead: "This page asks for the distance between two notes. It is not a perfect-pitch test and it does not listen to your voice. A session score is not evidence that your listening has improved over time.",
  faqHeading: "Interval questions",
  sections: [
    {
      h2: "Start with a small interval set",
      paragraphs: [
        "The small set is a minor third, a perfect fourth, and a perfect fifth, played upward. The wider set adds a major second, a major third, and an octave. Those names are the usual major, minor, or perfect names for that many equal-tempered semitones. A written spelling can use another name for the same keys. Changing the set changes the task.",
      ],
    },
    {
      h2: "Choose feedback or a listening check",
      paragraphs: [
        "Training tells you the interval after each answer and lets you pick again. A later correction does not replace the first answer. A check has ten questions, allows one replay, and shows the answers only at the end. Skip counts in the total. The two results use different names so they are not mixed.",
      ],
      steps: ["Listen to both notes.", "Choose the interval name.", "Read the training feedback, or review the check when you finish."],
    },
    {
      h2: "See what you confused, not a talent label",
      paragraphs: [
        "Both notes use the same sine sound, the same length, and the same loudness. The starting note stays inside C4–B4, and the higher note stays at or below B5. None of that measures a musical ability, and this page does not promise that practice will raise a later score.",
      ],
    },
    {
      h2: "Try a different listening task",
      paragraphs: ["Naming one note without a reference is a different task. The note-name check does that. The voice tuner is where you sing a target into the microphone."],
    },
  ],
  faq: [
    {
      q: "Is this a perfect pitch test?",
      a: "No. This task compares two notes. The perfect pitch test asks you to name one note without a reference.",
    },
    {
      q: "What is the difference between training and a check?",
      a: "Training shows the interval after each answer. A correction stays in the review and does not become a correct first answer. A check waits until the end and scores the first answer only.",
    },
    {
      q: "Does a better score prove I improved?",
      a: "No. A different set, a repeated question, or feedback during the round can change the result. One session does not show lasting improvement.",
    },
    {
      q: "Do I need to sing or connect a microphone?",
      a: "No. You listen to two synthesized notes and select a name. This page does not assess singing pitch.",
    },
  ],
};

export const NOTE_CHOICES: { id: string; label: string }[] = [
  { id: "0", label: "C" },
  { id: "1", label: "C♯ / D♭" },
  { id: "2", label: "D" },
  { id: "3", label: "D♯ / E♭" },
  { id: "4", label: "E" },
  { id: "5", label: "F" },
  { id: "6", label: "F♯ / G♭" },
  { id: "7", label: "G" },
  { id: "8", label: "G♯ / A♭" },
  { id: "9", label: "A" },
  { id: "10", label: "A♯ / B♭" },
  { id: "11", label: "B" },
];
