"use client";

import { useRef, useState, useTransition } from "react";
import { sendMessage } from "@/app/(site)/contact/actions";
import { buttonClass } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { topics } from "@/lib/content";
import { checkMessage, type MessageField, type Mistakes } from "@/lib/message";

type Said = "off" | "failed" | "copied" | undefined;
const says: Record<NonNullable<Said>, string> = {
  off: "Messages are not switched on yet, so this was not sent. Your words are still here: copy them and keep them.",
  failed:
    "It did not go through. Your words are still here. Check your connection and send it again.",
  copied: "Copied. It has not been sent.",
};

export function MessageForm({ about }: { about?: string }) {
  const [mistakes, setMistakes] = useState<Mistakes>({});
  const [said, setSaid] = useState<Said>();
  const [busy, start] = useTransition();
  const form = useRef<HTMLFormElement>(null);
  const typed = () => Object.fromEntries(new FormData(form.current!)) as Record<string, string>;

  const show = (found: Mistakes) => {
    setMistakes(found);
    const first = [...form.current!.elements].find(
      (e) => "name" in e && found[(e as HTMLInputElement).name as MessageField],
    );
    (first as HTMLElement | undefined)?.focus();
  };
  const field = (name: MessageField) => ({ name, error: mistakes[name] });

  return (
    <form
      ref={form}
      className="ct__f g-white"
      noValidate
      aria-labelledby="send"
      onChange={(e) => {
        // a mistake goes away as soon as somebody starts to put it right
        const { name } = e.target as unknown as { name: MessageField };
        const contactable = name === "phone" || name === "email";
        setMistakes((m) => ({ ...m, [name]: undefined, ...(contactable && { phone: undefined }) }));
        setSaid(undefined);
      }}
      onSubmit={(e) => {
        e.preventDefault();
        if (busy) return;
        setSaid(undefined);
        const message = typed();
        const found = checkMessage(message);
        if (found) return show(found);
        setMistakes({});
        start(async () => {
          try {
            const answer = await sendMessage(message);
            if (answer.state === "mistakes") show(answer.mistakes);
            else setSaid(answer.state);
          } catch {
            setSaid("failed");
          }
        });
      }}
    >
      <h2 className="d-m" id="send">
        Send a message
      </h2>
      <div className="form-2">
        <Field id="cn" label="Your name" autoComplete="name" {...field("name")} />
        <Field
          id="cp"
          label="Phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          {...field("phone")}
        />
        <Field id="ce" full label="Email" type="email" autoComplete="email" {...field("email")} />
        <Field
          id="ct"
          full
          as="select"
          label="What is it about?"
          defaultValue={topics.find(([id]) => id === about)?.[0]}
          {...field("topic")}
        >
          {topics.map(([id, name]) => (
            <option key={id} value={id}>
              {name}
            </option>
          ))}
        </Field>
        <Field
          id="cm"
          full
          as="textarea"
          label="Message"
          hint="Please do not send photographs or health details here. We ask for those safely when you book."
          {...field("message")}
        />
      </div>
      <button className={buttonClass({ wide: true })} type="submit" aria-disabled={busy}>
        {busy ? "Sending" : "Send message"}
      </button>
      <div role="status">{said && <p>{says[said]}</p>}</div>
      {(said === "off" || said === "copied") && (
        <button
          type="button"
          className="small under"
          style={{ justifySelf: "start" }}
          onClick={() =>
            navigator.clipboard.writeText(typed().message ?? "").then(
              () => setSaid("copied"),
              () => form.current?.querySelector("textarea")?.select(),
            )
          }
        >
          Copy my message
        </button>
      )}
      <p className="small muted">We use your details to reply, and for nothing else.</p>
    </form>
  );
}
