import { mountApp } from "./ui/app.ts";
import { trackedEvents } from "./lib/track.ts";

const root = document.getElementById("tool");
if (root) mountApp(root, root.dataset.locale || document.documentElement.lang || "en");

// Local debugging only: inspect the in-memory event list. src/lib/track.ts is the only
// code path that reports events (the platforms it finds loaded, and POST /api/_site/events).
(window as unknown as { __singmatchEvents: typeof trackedEvents }).__singmatchEvents = trackedEvents;
