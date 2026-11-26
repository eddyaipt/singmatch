/**
 * Replaceable starter words for Guess the Word.
 * Official copy will replace this file. The page reads only STARTER_WORD_LIST.words.
 * Status: starter, pending editorial review. Not a final list and not a copied catalog.
 */
export const STARTER_WORD_LIST = {
  status: "starter-pending-editorial-review" as const,
  note: "Original SingMatch starter list. Pending editorial review. Not a copied catalog.",
  words: [
    "maple",
    "river",
    "candle",
    "pocket",
    "window",
    "silver",
    "garden",
    "yellow",
    "pencil",
    "bridge",
    "orange",
    "thunder",
    "basket",
    "mirror",
    "kettle",
    "meadow",
    "lantern",
    "pebble",
    "quilt",
    "harbor",
    "violin",
    "comet",
    "scarf",
    "teapot",
  ],
} as const;

export type StarterWord = (typeof STARTER_WORD_LIST.words)[number];
