/** Local browsing only: category, difficulty, and numbered cards. No score and no recording. */
import { CHALLENGE_CARDS, DIFFICULTY_LABEL, type ChallengeCategory, type ChallengeDifficulty } from "../../data/challengeCards.ts";

export type ChallengeScreen = "categories" | "difficulties" | "card";

export interface ChallengeState {
  screen: ChallengeScreen;
  categoryId: string | null;
  difficulty: ChallengeDifficulty | null;
  index: number;
}

export type ChallengeEvent =
  | { type: "pick-category"; id: string }
  | { type: "pick-difficulty"; difficulty: ChallengeDifficulty }
  | { type: "next" }
  | { type: "prev" }
  | { type: "change-difficulty" }
  | { type: "all-categories" };

export function initialChallenge(): ChallengeState {
  return { screen: "categories", categoryId: null, difficulty: null, index: 0 };
}

export function categoryById(id: string | null): ChallengeCategory | undefined {
  return CHALLENGE_CARDS.categories.find((category) => category.id === id);
}

function cardCount(state: ChallengeState): number {
  const category = categoryById(state.categoryId);
  if (!category || !state.difficulty) return 0;
  return category.levels[state.difficulty].length;
}

export function reduceChallenge(state: ChallengeState, event: ChallengeEvent): ChallengeState {
  switch (event.type) {
    case "pick-category":
      if (!categoryById(event.id)) return state;
      return { screen: "difficulties", categoryId: event.id, difficulty: null, index: 0 };
    case "pick-difficulty":
      if (state.screen === "categories" || !state.categoryId) return state;
      return { screen: "card", categoryId: state.categoryId, difficulty: event.difficulty, index: 0 };
    case "next": {
      if (state.screen !== "card") return state;
      const count = cardCount(state);
      return { ...state, index: Math.min(state.index + 1, Math.max(0, count - 1)) };
    }
    case "prev":
      if (state.screen !== "card") return state;
      return { ...state, index: Math.max(0, state.index - 1) };
    case "change-difficulty":
      if (!state.categoryId) return initialChallenge();
      return { screen: "difficulties", categoryId: state.categoryId, difficulty: null, index: 0 };
    case "all-categories":
      return initialChallenge();
    default:
      return state;
  }
}

export interface CardModel {
  category: string;
  difficulty: string;
  word: string;
  progress: string;
  index: number;
  count: number;
  controls: readonly ["Previous", "Next", "Change difficulty", "All categories"];
  previousEnabled: boolean;
  nextEnabled: boolean;
}

/** The card shows a word and browsing controls. It does not record, score, or play audio. */
export function cardModel(state: ChallengeState): CardModel | null {
  if (state.screen !== "card" || !state.difficulty) return null;
  const category = categoryById(state.categoryId);
  if (!category) return null;
  const words = category.levels[state.difficulty];
  const index = Math.min(Math.max(state.index, 0), words.length - 1);
  return {
    category: category.label,
    difficulty: DIFFICULTY_LABEL[state.difficulty],
    word: words[index],
    progress: `Card ${index + 1} of ${words.length}`,
    index,
    count: words.length,
    controls: ["Previous", "Next", "Change difficulty", "All categories"],
    previousEnabled: index > 0,
    nextEnabled: index < words.length - 1,
  };
}
