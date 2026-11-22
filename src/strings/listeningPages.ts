/** English copy for the two listening pages. Not translated and not stored in i18n-copy. */

export interface FaqItem {
  q: string;
  a: string;
}

export interface ListeningPageCopy {
  title: string;
  h1: string;
  description: string;
  lead: string;
  sections: { h2: string; paragraphs: string[]; steps?: string[] }[];
  faq: FaqItem[];
}

export const NOTE_PAGE: ListeningPageCopy = {
  title: "Perfect Pitch Test: Listen and Name the Note | SingMatch",
  h1: "Can You Name a Note Without a Reference?",
  description:
    "Listen to single synthesized notes and choose their names. Review first-answer results, the test settings, and the limits of a short listening check.",
  lead: "Perfect pitch, also called absolute pitch, means identifying or producing a pitch without a reference note. This check asks you to choose a note name. It does not ask you to sing, and it does not decide whether you have perfect pitch.",
  sections: [
    {
      h2: "Listen first, then choose a note name",
      paragraphs: [
        "Each question plays one synthesized note. The note is one of the twelve pitch classes, placed in C4–B5. The octave is not part of the score. Answers stay hidden until you finish all twelve questions, and only your first choice counts.",
      ],
      steps: ["Check the volume with a noise burst, not a musical note.", "Play the note and choose its name.", "Review the answers and the setup when you finish."],
    },
    {
      h2: "What this result includes",
      paragraphs: [
        "The result is correct first answers out of all twelve questions, including skipped questions. A replay is limited to one per question. There is no timer. Stopping, hiding the page, or losing the audio session ends the round without a score.",
      ],
    },
    {
      h2: "Why a short score is not a certificate",
      paragraphs: [
        "Twelve questions are one short session, not a talent label or a medical finding. This page does not play a reference note first. It also cannot tell whether you used a note you remember, another instrument, or a relative-pitch calculation. The names are in the page script, so inspecting the page can reveal them.",
      ],
    },
    {
      h2: "Looking for a sing-back test?",
      paragraphs: ["Naming a note and singing a target are different tasks. The voice tuner on the home page plays a target and listens with the microphone. This page never asks for the microphone."],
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
  ],
};

export const INTERVAL_PAGE: ListeningPageCopy = {
  title: "Interval Ear Training: Hear the Distance Between Notes | SingMatch",
  h1: "Which Interval Do You Hear?",
  description:
    "Listen to two synthesized notes and name the interval. Practice with feedback, or take a ten-question check that waits until the end to show answers.",
  lead: "This page asks for the distance between two notes. It is not a perfect-pitch test and it does not listen to your voice. A session score is not evidence that your listening has improved over time.",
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
