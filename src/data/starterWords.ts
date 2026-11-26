/**
 * Original SingMatch starter words for the on-device reverse-word page.
 * Status: starter, pending editorial review.
 * This is not a copied catalog. Do not treat it as a finished word list.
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
