import { mountListening } from "./ui/listeningApp.ts";

const root = document.getElementById("tool");
const tool = root?.dataset.tool;
if (root && (tool === "notes" || tool === "intervals")) mountListening(root, tool);
