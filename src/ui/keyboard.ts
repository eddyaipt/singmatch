import { splitRows, singleRow } from "../lib/keyboard.ts";
import { EN_NAMES, isBlack, keyAriaLabel, noteLabel, type Notation, type NoteNames } from "../lib/notes.ts";
import { UI } from "../lib/config.ts";
import { h } from "./dom.ts";

export class KeyboardView {
  readonly el: HTMLDivElement;
  private keys = new Map<number, HTMLButtonElement>();
  private liveMidi: number | null = null;
  private liveHeld = false;
  private notation: Notation = "letter";
  private narrow = false;
  private mq: MediaQueryList;

  constructor(
    label: string,
    private onKey: (midi: number) => void,
    private names: NoteNames = EN_NAMES,
    private ariaTemplate = "{scientific}, {label}",
  ) {
    this.el = h("div", { class: "kb", role: "group", "aria-label": label });
    this.el.style.setProperty("--glow-ms", `${UI.keyGlowFadeMs}ms`);
    this.el.style.setProperty("--press-ms", `${UI.keyPressAnimMs}ms`);
    this.mq = window.matchMedia(`(max-width: ${UI.narrowKeyboardMaxPx}px)`);
    this.narrow = this.mq.matches;
    this.mq.addEventListener("change", () => {
      this.narrow = this.mq.matches;
      this.render();
    });
    this.render();
  }

  setNotation(n: Notation): void {
    this.notation = n;
    this.render();
  }

  private render(): void {
    this.el.replaceChildren();
    this.keys.clear();
    this.el.classList.toggle("kb-narrow", this.narrow);
    const rows = this.narrow ? splitRows() : singleRow();
    for (const row of rows) {
      const whites = row.keys.filter((m) => !isBlack(m));
      const rowEl = h("div", { class: "kb-row" });
      rowEl.style.setProperty("--whites", String(whites.length));
      for (const m of row.keys) {
        const black = isBlack(m);
        const btn = h(
          "button",
          {
            type: "button",
            class: `key ${black ? "key-black" : "key-white"}`,
            "aria-label": keyAriaLabel(m, this.notation, this.names, this.ariaTemplate),
            "data-midi": String(m),
          },
          h("span", { class: "key-label", text: noteLabel(m, this.notation, this.names), "aria-hidden": "true" }),
        );
        if (black) {
          const idx = whites.indexOf(m - 1);
          btn.style.left = `${((idx + 1) / whites.length) * 100}%`;
        }
        btn.addEventListener("pointerdown", (ev) => {
          ev.preventDefault();
          this.press(m);
        });
        btn.addEventListener("keydown", (ev) => {
          if (ev.key === "Enter" || ev.key === " ") {
            ev.preventDefault();
            this.press(m);
          }
        });
        this.keys.set(m, btn);
        rowEl.append(btn);
      }
      this.el.append(rowEl);
    }
    if (this.liveMidi != null) this.setLive(this.liveMidi, this.liveHeld);
  }

  private press(m: number): void {
    const k = this.keys.get(m);
    if (!k) return;
    this.onKey(m);
    k.classList.remove("glow");
    k.classList.add("pressed");
    window.setTimeout(() => {
      k.classList.remove("pressed");
      void k.offsetWidth; // restart the fade animation
      k.classList.add("glow");
      window.setTimeout(() => k.classList.remove("glow"), UI.keyGlowFadeMs);
    }, UI.keyPressAnimMs);
  }

  /** Detected-note highlight (never plays sound, PRD B10). */
  setLive(midi: number | null, held = false): void {
    if (this.liveMidi != null) this.keys.get(this.liveMidi)?.classList.remove("live", "held");
    this.liveMidi = midi;
    this.liveHeld = held;
    if (midi == null) return;
    const k = this.keys.get(midi);
    if (k) k.classList.add("live", ...(held ? ["held"] : []));
  }
}
