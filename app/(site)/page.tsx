import {
  Book,
  Founder,
  Results,
  Reviews,
  Shelf,
  Social,
  SpaTeaser,
  Story,
  Visit,
} from "@/components/home/AfterDark";
import { Arrive, DepthLevels, Hour, Look, TreatmentCounter } from "@/components/home/ByDay";
import { Hero } from "@/components/home/Hero";
import { Journey } from "@/components/home/journey/Journey";
import { Letters } from "@/components/home/Letters";
import { CoreIndex, type Bed } from "@/components/layout/CoreIndex";

const BEDS: Bed[] = [
  { id: "top", name: "Top", colour: "--color-l5", size: 1 },
  { id: "treatments", name: "Treatments", colour: "--color-mist", size: 3.2 },
  { id: "depth", name: "How deep it goes", colour: "--core-3", size: 2 },
  { id: "arrive", name: "The room", colour: "--color-eucalyptus", size: 1 },
  { id: "hour", name: "Where your hour goes", colour: "--core-5", size: 1.2 },
  { id: "look", name: "The lamp", colour: "--core-6", size: 1.4 },
  { id: "spa", name: "The spa", colour: "--color-l2", size: 1.2 },
  { id: "results", name: "Results", colour: "--core-8", size: 1.1 },
  { id: "reviews", name: "Reviews", colour: "--core-9", size: 0.9 },
  { id: "founder", name: "Who looks after you", colour: "--core-10", size: 1.2 },
  { id: "social", name: "Instagram", colour: "--core-11", size: 0.9 },
  { id: "shelf", name: "The shop", colour: "--color-l1", size: 1.1 },
  { id: "story", name: "Our name", colour: "--core-13", size: 1.2 },
  { id: "book", name: "Book", colour: "--color-brass", size: 0.9 },
  { id: "visit", name: "Visit", colour: "--color-emerald", size: 0.8 },
  { id: "letters", name: "Letters", colour: "--color-eucalyptus", size: 0.6 },
];

/** One walk through the clinic. The camera is `Journey`; the sections say where on the road they are. */
export default function Home() {
  return (
    <>
      <CoreIndex beds={BEDS} />
      <main id="main">
        <Journey>
          <Hero />
          <TreatmentCounter />
          <DepthLevels />
          <Arrive />
          <Hour />
          <Look />
          <SpaTeaser />
          <Results />
          <Reviews />
          <Founder />
          <Social />
          <Shelf />
          <Story />
          <Book />
          <Visit />
        </Journey>
        <Letters />
      </main>
    </>
  );
}
