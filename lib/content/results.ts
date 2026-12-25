/* Results. A pair is shown only with written consent, the treatment, the number of sessions and both dates.
   There are none yet, so the page shows empty frames and says why. */
export type ResultPair = {
  id: string;
  kind: string;
  before: string;
  after: string;
  treatment: string;
  sessions: number;
  dateBefore: string;
  dateAfter: string;
};

export const resultPairs: ResultPair[] = [];

export const resultKinds = ["Facials", "Skin treatments", "Laser", "Lashes", "Brows"] as const;

/** Six frames on the wall, and what each one waits for. */
export const resultFrames: { kind: (typeof resultKinds)[number] }[] = [
  { kind: "Facials" },
  { kind: "Skin treatments" },
  { kind: "Laser" },
  { kind: "Lashes" },
  { kind: "Brows" },
  { kind: "Facials" },
];

export const resultRules = [
  "Written consent first, and it can be withdrawn at any time.",
  "Same room, same lamp, same distance. No filters.",
  "The treatment, the number of sessions and both dates go in the caption.",
  "Nothing made by a computer is ever shown as a client.",
  "Skin differs. A result here is one person’s, not a promise about yours.",
];
