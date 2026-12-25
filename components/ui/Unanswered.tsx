import Link from "next/link";

/** The answer is the clinic's to give. Until then the page says so, and where to ask. */
export const Unanswered = () => (
  <p className="tc">
    The clinic is still writing this answer.{" "}
    <Link className="under" href="/contact">
      Ask us
    </Link>
    , and we will tell you.
  </p>
);

export const unanswered = (questions: readonly string[]) =>
  questions.map((q) => ({ q, a: <Unanswered /> }));
