/* The spa page. Sample minutes, from the design: the page says they are samples until the clinic supplies its own. */
export type SpaPart = {
  slug: string;
  line: string;
  sampleMinutes: number;
  /** Which stone its length is cut from. */
  band: 2 | 3 | 4;
};

export const spaParts: SpaPart[] = [
  {
    slug: "spa-therapy",
    line: "A warm bowl, eucalyptus, steam and a long time to do very little.",
    sampleMinutes: 45,
    band: 4,
  },
  {
    slug: "body-massage",
    line: "Light pressure to deep. We ask first, and again halfway.",
    sampleMinutes: 60,
    band: 3,
  },
  {
    slug: "pedicure",
    line: "A soak, pumice, shape and polish, sitting back.",
    sampleMinutes: 40,
    band: 2,
  },
];

export const spaQuestions = [
  "What should I bring?",
  "How early should I arrive?",
  "Can I choose a man or a woman as my therapist?",
  "Can two of us come together?",
];
