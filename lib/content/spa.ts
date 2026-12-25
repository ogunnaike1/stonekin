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

/** What the builder shows before anybody has touched it. */
export const spaStart = ["spa-therapy", "body-massage"];

/** 105 becomes "1 hour 45 minutes". */
export function inHours(minutes: number) {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return [h && `${h} hour${h > 1 ? "s" : ""}`, m && `${m} minutes`].filter(Boolean).join(" ");
}

export const spaQuestions = [
  "What should I bring?",
  "How early should I arrive?",
  "Can I choose a man or a woman as my therapist?",
  "Can two of us come together?",
];
