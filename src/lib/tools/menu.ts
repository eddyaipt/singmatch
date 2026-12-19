/** Other tools menu: labels, current item, and keyboard transitions. DOM binding is separate. */

export interface ToolLink {
  page: string;
  href: string;
  label: string;
}

export const OTHER_TOOL_LINKS: readonly ToolLink[] = [
  { page: "perfect-pitch", href: "/perfect-pitch-test/", label: "Perfect Pitch Test" },
  { page: "intervals", href: "/interval-ear-training/", label: "Interval Ear Training" },
  { page: "reverse-audio", href: "/reverse-audio/", label: "Reverse Audio" },
  { page: "guess-word", href: "/guess-the-word/", label: "Guess the Word" },
  { page: "reverse-challenges", href: "/reverse-challenges/", label: "Reverse Challenges" },
  { page: "pitch-detector", href: "/pitch-detector/", label: "Pitch Detector" },
  { page: "pitch-shifter", href: "/pitch-shifter/", label: "Pitch Shifter" },
  { page: "vocal-range", href: "/vocal-range-test/", label: "Vocal Range Test" },
];

export function currentToolIndex(page: string): number | null {
  const index = OTHER_TOOL_LINKS.findIndex((item) => item.page === page);
  return index >= 0 ? index : null;
}

export interface MenuState {
  open: boolean;
  count: number;
  currentIndex: number | null;
}

export type MenuAction =
  | { type: "toggle" }
  | { type: "escape" }
  | { type: "outside" }
  | { type: "arrow"; key: "ArrowDown" | "ArrowUp"; index: number }
  | { type: "home" }
  | { type: "end" }
  | { type: "open-from-button"; key: "ArrowDown" | "ArrowUp" };

export interface MenuTransition {
  open: boolean;
  focus: "button" | number | "none";
}

function currentOrFirst(state: MenuState): number {
  if (state.currentIndex != null && state.currentIndex >= 0 && state.currentIndex < state.count) return state.currentIndex;
  return 0;
}

/** Open, close, and move focus. `outside` closes without moving focus. Escape returns focus to the button. */
export function menuTransition(state: MenuState, action: MenuAction): MenuTransition {
  const count = state.count;
  if (action.type === "toggle") {
    if (state.open) return { open: false, focus: "none" };
    return { open: true, focus: count ? currentOrFirst(state) : "none" };
  }
  if (action.type === "escape") return state.open ? { open: false, focus: "button" } : { open: false, focus: "none" };
  if (action.type === "outside") return { open: false, focus: "none" };
  if (action.type === "open-from-button") {
    if (!count) return { open: true, focus: "none" };
    const index = action.key === "ArrowUp" ? count - 1 : currentOrFirst(state);
    return { open: true, focus: index };
  }
  if (!state.open || !count) return { open: state.open, focus: "none" };
  if (action.type === "home") return { open: true, focus: 0 };
  if (action.type === "end") return { open: true, focus: count - 1 };
  if (action.index < 0) return { open: true, focus: action.key === "ArrowUp" ? count - 1 : 0 };
  const delta = action.key === "ArrowDown" ? 1 : -1;
  return { open: true, focus: (action.index + delta + count) % count };
}

function esc(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

/** Static menu. The list is hidden until the menu script opens it. A noscript list stays available without JavaScript. */
export function otherToolsMenuHtml(page: string): string {
  const current = currentToolIndex(page);
  const items = OTHER_TOOL_LINKS.map((item, index) => {
    const here = index === current ? ' aria-current="page"' : "";
    return `<li><a href="${esc(item.href)}"${here}>${esc(item.label)}</a></li>`;
  }).join("");
  const fallback = OTHER_TOOL_LINKS.map((item) => `<li><a href="${esc(item.href)}">${esc(item.label)}</a></li>`).join("");
  return `<nav class="other-tools" data-other-tools aria-label="Other tools">
      <button type="button" class="other-tools-btn" data-other-tools-button aria-expanded="false" aria-controls="other-tools-list" aria-haspopup="true">Other tools</button>
      <ul id="other-tools-list" class="other-tools-menu" data-other-tools-list hidden>${items}</ul>
      <noscript><ul class="other-tools-fallback">${fallback}</ul></noscript>
    </nav>`;
}
