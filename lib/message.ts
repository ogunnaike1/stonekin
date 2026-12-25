import { z } from "zod";
import { topics } from "./content/contact";
import { nigerianPhone, PHONE_HELP } from "./phone";

/** A message to the clinic. The form and the server read it with the same rules. */
export const Message = z
  .object({
    name: z.string().trim().min(1, "Tell us your name.").max(120, "Use a shorter name."),
    phone: z
      .string()
      .trim()
      .refine((typed) => !typed || nigerianPhone(typed), PHONE_HELP),
    email: z
      .string()
      .trim()
      .refine(
        (typed) => !typed || z.email().safeParse(typed).success,
        "Type the whole address, such as ada@example.com.",
      ),
    topic: z.enum(topics.map(([id]) => id)),
    message: z
      .string()
      .trim()
      .min(1, "Write your message.")
      .max(2000, "Keep it under 2,000 characters."),
  })
  .refine((m) => m.phone || m.email, {
    path: ["phone"],
    message: "Give a phone number or an email address, so we can reply.",
    // said together with the other mistakes, not after them
    when: ({ value }) => typeof value === "object" && value !== null,
  });

export type MessageField = "name" | "phone" | "email" | "topic" | "message";
export type Mistakes = Partial<Record<MessageField, string>>;

export function checkMessage(typed: unknown): Mistakes | undefined {
  const read = Message.safeParse(typed);
  if (read.success) return undefined;
  const mistakes: Mistakes = {};
  for (const { path, message } of read.error.issues) mistakes[path[0] as MessageField] ??= message;
  return mistakes;
}
