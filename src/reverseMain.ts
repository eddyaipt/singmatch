import { mountReverseAudio } from "./ui/reverseAudioApp.ts";

const root = document.getElementById("tool");
if (root) mountReverseAudio(root);
