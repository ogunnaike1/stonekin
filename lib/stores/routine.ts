import { create } from "zustand";
import { products } from "@/lib/content/shop";

type Routine = {
  /** The steps that are in, by layer. What is sold out starts outside. */
  steps: number[];
  setStep: (layer: number, on: boolean) => void;
};

/** "Build your own five": shared by the rows, the stones and the change-a-step drawer. */
export const useRoutine = create<Routine>()((set) => ({
  steps: products.filter((p) => !p.soldOut).map((p) => p.layer),
  setStep: (layer, on) =>
    set(({ steps }) => ({
      steps: on ? [...new Set([...steps, layer])] : steps.filter((s) => s !== layer),
    })),
}));
