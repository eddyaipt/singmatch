/**
 * Editorial cards for Reverse Challenges. Pending review. Not a copied catalog.
 * The page reads only CHALLENGE_CARDS.categories. Category ids stay stable so a later list can replace labels and words here.
 * Cards are prompts to read. They are not a scored quiz and they have no item audio.
 */
export type ChallengeDifficulty = "easy" | "medium" | "hard";

export interface ChallengeCategory {
  id: string;
  label: string;
  levels: Record<ChallengeDifficulty, readonly string[]>;
}

export const CHALLENGE_CARDS = {
  status: "editorial-pending-review" as const,
  note: "Original SingMatch categories and words. Pending editorial review. Not a copied catalog.",
  difficulties: ["easy", "medium", "hard"] as const,
  categories: [
    {
      id: "kitchen-bench",
      label: "Around the kitchen",
      levels: {
        easy: ["spoon", "plate", "napkin", "cupboard", "saucer", "ladle"],
        medium: ["colander", "saucepan", "grater", "steamer", "trivet", "whisk"],
        hard: ["tureen", "ramekin", "zester", "terrine", "skimmer", "casserole"],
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
      label: "At the workbench",
      levels: {
        easy: ["hammer", "nail", "screw", "clamp", "mallet", "dowel"],
        medium: ["chisel", "pliers", "sander", "bevel", "tenon", "kerf"],
        hard: ["caliper", "spindle", "router", "countersink", "rabbet", "dovetail"],
      },
    },
    {
      id: "train-trip",
      label: "Train trip",
      levels: {
        easy: ["ticket", "map", "train", "seat", "clock", "bag"],
        medium: ["platform", "suitcase", "passport", "carriage", "timetable", "luggage"],
        hard: ["itinerary", "layover", "junction", "berth", "conductor", "coupler"],
      },
    },
    {
      id: "garden-bed",
      label: "Garden bed",
      levels: {
        easy: ["soil", "leaf", "seed", "hose", "bloom", "gravel"],
        medium: ["trellis", "compost", "seedling", "mulch", "pruning", "cloche"],
        hard: ["espalier", "cultivar", "tendril", "rhizome", "loam", "grafting"],
      },
    },
    {
      id: "music-practice",
      label: "Music practice",
      levels: {
        easy: ["drum", "note", "beat", "rest", "scale", "tempo"],
        medium: ["metronome", "chorus", "measure", "phrase", "legato", "octave"],
        hard: ["fermata", "timbre", "cadence", "tenuto", "dynamics", "arpeggio"],
      },
    },
  ] satisfies ChallengeCategory[],
} as const;

export const DIFFICULTY_LABEL: Record<ChallengeDifficulty, string> = {
  easy: "Easy",
  medium: "Medium",
  hard: "Hard",
};
