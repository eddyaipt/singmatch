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
  /**
   * Ordered article sections. paragraphs and steps are escaped at render time; html entries are
   * authored inline-HTML paragraphs (for in-site links) rendered verbatim; a section with
   * faqBlock renders copy.faq as its body instead of a trailing FAQ block.
   */
  sections: { h2: string; paragraphs: string[]; steps?: string[]; html?: string[]; faqBlock?: true }[];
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
      h2: "What is perfect pitch?",
      paragraphs: [],
      html: [
        `<p>Perfect pitch, also called absolute pitch, is the ability to name or produce a note with no reference note at all. Someone plays a sound — any instrument, any source — and you can say &quot;that's an F♯&quot; without hearing a comparison first. The same ability runs the other way: asked to sing a named note such as middle C, a person with perfect pitch lands on it directly.</p>`,
        `<p>It is rare, and it is not the same thing as being musical. Plenty of excellent musicians rely on relative pitch instead, and some people have perfect pitch without any formal training at all. It is not all-or-nothing either: some people name only the notes of an instrument they know well, and some are quick in one pitch range and slow in another.</p>`,
      ],
    },
    {
      h2: "The difference between perfect pitch and relative pitch",
      paragraphs: [],
      html: [
        `<p>Relative pitch is working a note out from something you can hear: a remembered key, another instrument, or the distance between two notes. Where perfect pitch names a note from nothing, relative pitch names it from a starting point — and it can be practiced directly. The <a href="/interval-ear-training/">interval ear training page</a> drills exactly that skill with feedback.</p>`,
        `<p>The two skills are independent, so a low score here does not mean you lack relative pitch; it only says you could not name twelve notes without a reference in one short session. Most trained musicians rely on relative pitch, and it serves them well in ensemble playing, transcribing, and sight-singing — none of which require naming a note in isolation.</p>`,
      ],
    },
    {
      h2: "Signs you might have perfect pitch",
      paragraphs: [],
      html: [
        `<p>You can name a note you hear out of context — a car horn, a closing door, a single piano key — without working it out, and you are usually right.</p>`,
        `<p>Songs always start in the same key in your head: a recording you recall comes back in its original pitch, and hearing it played in another key sounds wrong. A slightly detuned piano is hard to ignore. And when someone asks you to sing A, you land close to the pitch other people confirm.</p>`,
        `<p>None of these signs is proof, and their absence is not evidence against it either. The quick check is the naming test at the top of this page: play, answer, and score it on the spot.</p>`,
      ],
    },
    {
      h2: "How to use this test: listen and name the note",
      paragraphs: [
        "Each question plays one synthesized note. The note is one of the twelve pitch classes, placed in C4–B5. The octave is not part of the score. Answers stay hidden until you finish all twelve questions, and only your first choice counts.",
      ],
      steps: ["Check the volume with a noise burst, not a musical note.", "Play the note and choose its name.", "Review the answers and the setup when you finish."],
      html: [
        `<p>The test is the embedded tool at the top of this page: it plays each note, takes your answers, and scores the round on the spot — no account, no microphone. This perfect pitch test measures one thing: whether you can name a single synthesized note without hearing a reference first. Twelve questions, one note each, first answer only. It does not listen to your voice, and it does not measure how in tune your singing is. Measuring singing accuracy is the job of the <a href="/">Match test on the voice tuner home page</a>, which plays a random target note, records you singing it back once, and reports the result. Naming and singing are different skills, so a score on one page says nothing about the other.</p>`,
      ],
    },
    {
      h2: "How to read the result: how many correct answers count",
      paragraphs: [
        "The result is correct first answers out of all twelve questions, including skipped questions. A replay is limited to one per question. There is no timer. Stopping, hiding the page, or losing the audio session ends the round without a score.",
        "Twelve questions are one short session, not a talent label or a medical finding. This page does not play a reference note first. It also cannot tell whether you used a note you remember, another instrument, or a relative-pitch calculation. The names are in the page script, so inspecting the page can reveal them.",
        "There is no universal cutoff for how many correct answers \"count\" as perfect pitch. People who report it usually name nearly all twelve notes on the first try, and repeat that across sessions, instruments, and days. A middling score from one session tells you very little on its own; treat the number as a snapshot and run the test again on another day if you want a second data point. A score that stays low does not mean you cannot enjoy music or improve with practice.",
      ],
    },
    {
      h2: "Can adults still train perfect pitch?",
      paragraphs: [],
      html: [
        `<p>There is no reliable evidence that adults can acquire true perfect pitch through practice. Naming a note without a reference appears to depend heavily on early exposure, and formal &quot;perfect pitch training&quot; courses have not shown results that survive a plain naming test like this one.</p>`,
        `<p>What practice clearly builds is relative pitch and steadier singing, and both are measurable with the tools on this site: the <a href="/interval-ear-training/">interval ear training page</a> for hearing the distance between notes, and the Match test on the <a href="/">voice tuner home page</a> for singing a target in tune. Many adults also get faster at naming the notes they hear most often — the tuning note of their own instrument, for example — which is a real, trainable skill even though it is not perfect pitch.</p>`,
      ],
    },
    {
      h2: "FAQ",
      paragraphs: [],
      faqBlock: true,
    },
    {
      h2: "Practice after the test: interval ear training",
      paragraphs: [],
      html: [
        `<p>Perfect pitch is mostly naming; interval hearing is the skill you can actually drill. The <a href="/interval-ear-training/">interval ear training page</a> plays two synthesized notes and asks for the distance between them — start with a small set of a minor third, a perfect fourth, and a perfect fifth, and widen it as the answers get reliable.</p>`,
        `<p>For the singing half, the Match test on the <a href="/">voice tuner home page</a> plays a random target note, you sing it back once, and in tune means within 30 cents of the target; otherwise the result shows how many cents sharp or flat you were. The reading uses the median of the detected pitch, aligned across octaves, so singing an octave away is not counted as a miss. The <a href="/fine-pitch-test/">fine pitch test guide</a> walks through what those cents numbers mean and how to correct a note that sits sharp or flat.</p>`,
        `<p>On the home page the keyboard key for the note you are singing glows but stays silent — the glow shows what the microphone heard, and the piano never covers your voice. Next to it you see the note name, the frequency in Hz, and how many cents you are above or below it, which makes a sharp or flat drift easy to see while you correct it.</p>`,
        `<p>One session is a snapshot, not training. If you want to work on pitch over a month, a simple routine using the site's own tools:</p>`,
        `<ol class="steps"><li>Week 1: run a 3-round Match test each day and note which targets came back sharp or flat.</li><li>Week 2: add ten interval questions a day on the interval ear training page to build relative pitch.</li><li>Week 3: sing sustained vowels into the voice tuner on the home page and watch the cents readout drift.</li><li>Week 4: combine all three, then repeat the Match test with the same settings to compare.</li></ol>`,
        `<p>Treat this as measurement practice, not proven perfect pitch training: a month of use does not create perfect pitch, and a later score can move up or down. And if you would rather sing than listen, the voice tuner on the home page plays a target and listens with the microphone — this page never asks for one.</p>`,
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
