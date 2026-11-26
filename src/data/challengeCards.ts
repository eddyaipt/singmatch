/**
 * Replaceable starter cards for Reverse Challenges.
 * Official copy will replace this file. The browser reads only CHALLENGE_CARDS.categories.
 * Status: starter, pending editorial review. Not a final list and not a copied catalog.
 * Cards are prompts to read. They are not a scored quiz and they have no item audio.
 */
export type ChallengeDifficulty = "easy" | "medium" | "hard";

export interface ChallengeCategory {
  id: string;
  label: string;
  levels: Record<ChallengeDifficulty, readonly string[]>;
}

export const CHALLENGE_CARDS = {
  status: "starter-pending-editorial-review" as const,
  note: "Original SingMatch categories and words. Pending editorial review. Not a copied catalog.",
  difficulties: ["easy", "medium", "hard"] as const,
  categories: [
    {
      id: "kitchen-bench",
      label: "Kitchen bench",
      levels: {
        easy: ["spoon", "plate", "napkin", "cupboard", "saucer", "ladle"],
        medium: ["colander", "saucepan", "grater", "steamer", "trivet", "whisk"],
        hard: ["mandoline", "ramekin", "zester", "terrine", "skimmer", "casserole"],
      },
    },
    {
      id: "weather-report",
      label: "Weather report",
      levels: {
        easy: ["rain", "wind", "cloud", "frost", "sunny", "mist"],
        medium: ["drizzle", "forecast", "overcast", "humidity", "breeze", "rainbow"],
        hard: ["isobar", "whiteout", "hailstone", "downdraft", "sundog", "altocumulus"],
      },
    },
    {
      id: "workshop-bench",
      label: "Workshop bench",
      levels: {
        easy: ["hammer", "nail", "screw", "clamp", "mallet", "dowel"],
        medium: ["chisel", "pliers", "sander", "bevel", "tenon", "kerf"],
        hard: ["caliper", "spindle", "router", "countersink", "rabbet", "marking"],
      },
    },
    {
      id: "train-trip",
      label: "Train trip",
      levels: {
        easy: ["ticket", "map", "train", "seat", "clock", "bag"],
        medium: ["platform", "suitcase", "passport", "carriage", "timetable", "luggage"],
        hard: ["itinerary", "layover", "junction", "berth", "conductor", "wayfinding"],
      },
    },
    {
      id: "garden-bed",
      label: "Garden bed",
      levels: {
        easy: ["soil", "leaf", "seed", "hose", "bloom", "gravel"],
        medium: ["trellis", "compost", "seedling", "mulch", "pruning", "cloche"],
        hard: ["espalier", "cultivar", "tendril", "rhizome", "loam", "potting"],
      },
    },
    {
      id: "music-practice",
      label: "Music practice",
      levels: {
        easy: ["drum", "note", "beat", "rest", "scale", "tempo"],
        medium: ["metronome", "chorus", "measure", "phrase", "legato", "octave"],
        hard: ["fermata", "timbre", "cadence", "tenuto", "dynamics", "pickups"],
      },
    },
  ] satisfies ChallengeCategory[],
} as const;

export const DIFFICULTY_LABEL: Record<ChallengeDifficulty, string> = {
  easy: "Easy",
  medium: "Medium",
  hard: "Hard",
};
