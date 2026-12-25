/* About. The practitioner and the team are unknown until the clinic supplies them: null, never a guess. */
export const practitioner: {
  name: string | null;
  portrait: string | null;
  letter: string | null;
  training: string | null;
  registration: string | null;
  practisingSince: string | null;
} = {
  name: null,
  portrait: null,
  letter: null,
  training: null,
  registration: null,
  practisingSince: null,
};

/** Four places on the wall. */
export const teamPlaces = 4;

/** Proposed. The clinic confirms each one before launch. */
export const houseRules = [
  {
    name: "We look first",
    line: "Every visit starts under the lamp. We ask, look, and write it down.",
  },
  {
    name: "A patch test when it matters",
    line: "For peels, tints and laser. You wait the full time before we go ahead.",
  },
  {
    name: "Clean every time",
    line: "Fresh linen, fresh tools, and you can ask to see how they are kept.",
  },
  { name: "A name you can check", line: "You know who is treating you, and what they trained in." },
];
