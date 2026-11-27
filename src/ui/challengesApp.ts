/** Category, difficulty, and numbered cards. No recording, score, or item audio. */
import { CHALLENGE_CARDS, DIFFICULTY_LABEL, type ChallengeDifficulty } from "../data/challengeCards.ts";
import { cardModel, categoryById, initialChallenge, reduceChallenge, type ChallengeState } from "../lib/tools/challenges.ts";
import { h } from "./dom.ts";

function button(label: string, onClick: () => void, disabled = false): HTMLButtonElement {
  const node = h("button", { type: "button", class: "btn", text: label });
  node.disabled = disabled;
  node.addEventListener("click", onClick);
  return node;
}

export function mountChallenges(root: HTMLElement): void {
  let state: ChallengeState = initialChallenge();
  const host = h("div", { class: "card challenge-card" });
  root.replaceChildren(host);

  function render(): void {
    host.replaceChildren();
    if (state.screen === "categories") {
      host.append(
        h("h2", { text: "Choose a category" }),
        h("p", { text: "Word prompts, pending editorial review. A category opens Easy, Medium, and Hard." }),
        h(
          "div",
          { class: "actions" },
          ...CHALLENGE_CARDS.categories.map((category) => button(category.label, () => go({ type: "pick-category", id: category.id }))),
        ),
      );
      return;
    }
    const category = categoryById(state.categoryId);
    if (!category) {
      state = initialChallenge();
      render();
      return;
    }
    if (state.screen === "difficulties") {
      host.append(
        h("h2", { text: category.label }),
        h("p", { text: "Choose a difficulty. This list does not start a recording or a score." }),
        h(
          "div",
          { class: "actions" },
          ...CHALLENGE_CARDS.difficulties.map((difficulty) =>
            button(DIFFICULTY_LABEL[difficulty], () => go({ type: "pick-difficulty", difficulty: difficulty as ChallengeDifficulty })),
          ),
        ),
        h("div", { class: "actions" }, button("All categories", () => go({ type: "all-categories" }))),
      );
      return;
    }
    const card = cardModel(state);
    if (!card) return;
    const bar = h("div", { class: "challenge-bar", role: "progressbar", "aria-valuemin": "1", "aria-valuemax": String(card.count), "aria-valuenow": String(card.index + 1), "aria-valuetext": card.progress });
    const fill = h("span");
    fill.style.width = `${((card.index + 1) / card.count) * 100}%`;
    bar.append(fill);
    host.append(
      h("p", { class: "challenge-kicker", text: `${card.category} · ${card.difficulty}` }),
      h("p", { class: "challenge-progress", text: card.progress }),
      bar,
      h("p", { class: "challenge-word", text: card.word }),
      h("p", { text: "These cards are prompts to read. This page does not play a sound for each card, record an answer, or keep a score." }),
      h(
        "div",
        { class: "actions" },
        button("Previous", () => go({ type: "prev" }), !card.previousEnabled),
        button("Next", () => go({ type: "next" }), !card.nextEnabled),
        button("Change difficulty", () => go({ type: "change-difficulty" })),
      ),
      h("p", { class: "challenge-links" }, h("a", { href: "/reverse-audio/", text: "Open Reverse Audio" }), document.createTextNode(" · "), h("a", { href: "/guess-the-word/", text: "Open Guess the Word" })),
      h("div", { class: "actions" }, button("All categories", () => go({ type: "all-categories" }))),
    );
  }

  function go(event: Parameters<typeof reduceChallenge>[1]): void {
    state = reduceChallenge(state, event);
    render();
  }

  render();
}
