"use server";

import { checkMessage, type Mistakes } from "@/lib/message";

export type Answer = { state: "mistakes"; mistakes: Mistakes } | { state: "off" };

/**
 * Checks the message again on the server. There is no inbox to send it to yet, so nothing is
 * sent, kept or logged, and the answer says so. Phase 9 sends it from here.
 */
export async function sendMessage(typed: unknown): Promise<Answer> {
  const mistakes = checkMessage(typed);
  return mistakes ? { state: "mistakes", mistakes } : { state: "off" };
}
