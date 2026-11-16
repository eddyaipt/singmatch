/**
 * 剑主 placeholder drafts for UI states / chrome that have NO key in the approved copy JSON.
 * English only. Other locales render "[TODO xx] <English>" until 文胆 supplies copy.
 * Needs 文胆 review before any public use.
 */
export const EXTRA_EN = {
  skipToTool: "Skip to the tool",
  navAbout: "About",
  navPrivacy: "Privacy",
  footerTerms: "Terms",
  footerLicenses: "Third-party notices",
  footerLanguage: "Language",
  footerPreview: "Private preview — not published, not indexed.",
  footerLegalEnglish: "Legal pages are in English for now.",
  viewLabel: "View",
  promptHung:
    "Still waiting for a microphone decision. Look for the permission prompt near your browser's address bar.",
  promptCancel: "Cancel",
  statusStopped: "Stopped. Your last note and pitch line are kept.",
  errInsecure: "The microphone only works on a secure (https) page. Open this page over https or from localhost.",
  errDeviceLost: "The microphone stopped sending sound. Check the connection, then press Start listening again.",
  audioSuspended: "The browser paused sound for this page. Tap here to turn it back on.",
  allowMicSteps:
    "Click the icon at the left of the address bar (a lock or sliders icon), find Microphone and choose Allow. Then press Start listening again. On a phone, also check the browser's site settings and the system privacy settings for microphone access.",
  pitchLineLabel: "Pitch line for the last 10 seconds",
  keyboardLabel: "Piano keyboard, C2 to C7",
  recordingNow: "Recording your pitch… press Stop when you're done.",
  retryNoPitch: "Let's try that one again. Press Record and sing the note.",
  doneTarget: "Target",
  doneResult: "Result",
  bodyPending: "[Body copy pending — 文胆 has not written this section yet.]",
  faqTitle: "Questions",
  aboutTitle: "About SingMatch",
  aboutBody:
    "SingMatch is a singing pitch trainer that runs in your browser. Live practice shows the note you sing, its frequency and how many cents you are off, on a C2–C7 keyboard or a 10-second pitch line. The match test plays a target note and checks how close your sung note lands. Pitch detection uses the open-source pitchy library; reference notes are synthesized in your browser.",
  privacyTitle: "Privacy",
  privacyBody:
    "Your microphone is only turned on after you press Start listening or Record, and your browser asks for permission first. The sound is analysed in your browser to find its pitch. This preview sets no cookies and loads no analytics, advertising or tracking scripts.",
  privacyOperator: "Operator: {operator}",
  operatorPending: "[pending — decision D10]",
  termsTitle: "Terms of use",
  termsBody: "[Pending] Terms of use have not been written yet. This page is a placeholder in a private preview.",
  licensesTitle: "Third-party notices",
  licensesIntro:
    "SingMatch uses the following open-source software. Their copyright and permission notices are reproduced below as their licenses require.",
  licensesTones:
    "Reference and target notes are synthesized in the browser with the Web Audio API. No recorded instrument samples are used.",
} as const;

export type ExtraKey = keyof typeof EXTRA_EN;
