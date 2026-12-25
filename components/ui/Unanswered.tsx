import Link from "next/link";

/** The answer is the clinic's to give. Until then the page says so, and where to ask. */
export const Unanswered = ({ ask = "/contact" }: { ask?: string }) => (
  <p className="tc">
    The clinic is still writing this answer.{" "}
    <Link className="under" href={ask}>
      Ask us
    </Link>
    , and we will tell you.
  </p>
);

export const unanswered = (questions: readonly string[], ask?: string) =>
  questions.map((q) => ({ q, a: <Unanswered ask={ask} /> }));
