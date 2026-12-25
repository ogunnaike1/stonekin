import Form from "next/form";
import { buttonClass } from "@/components/ui/Button";
import { ToSupply } from "@/components/ui/ToSupply";
import { treatments } from "@/lib/content";
import { cx } from "@/lib/css";

export const TreatmentOptions = ({ notSure }: { notSure: string }) => (
  <>
    <option value="skin-check">{notSure}</option>
    {treatments.map((t) => (
      <option key={t.slug} value={t.slug}>
        {t.name}
      </option>
    ))}
  </>
);

/** Two choices and one button, straight to free times. */
export function BookingStrip({ id, flat }: { id: string; flat?: boolean }) {
  return (
    <Form
      className={cx("strip", flat ? "strip--flat" : "plate")}
      action="/book"
      aria-label="Check free times"
    >
      <div className="field">
        <label htmlFor={`${id}-t`}>Treatment</label>
        <select id={`${id}-t`} name="t" defaultValue={treatments[0]!.slug}>
          <TreatmentOptions notSure="Not sure, a skin check" />
        </select>
      </div>
      <div className="field">
        <label htmlFor={`${id}-d`}>Day</label>
        <select id={`${id}-d`} name="day">
          <option value="first">First free day</option>
          <option value="this-week">This week</option>
          <option value="next-week">Next week</option>
          <option value="pick">Pick a date</option>
        </select>
      </div>
      <button className={buttonClass()} type="submit">
        See free times
      </button>
    </Form>
  );
}

/** How long and how much, on every card. Both wait for the clinic. */
export const TimeAndPrice = () => (
  <>
    <ToSupply what="00 min" />, from <ToSupply />
  </>
);
