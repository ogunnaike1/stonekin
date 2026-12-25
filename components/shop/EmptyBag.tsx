import { BrokenLink, ButtonLink } from "@/components/ui/Button";
import { Pic } from "@/components/ui/Pic";

export const EmptyBag = ({ as: Heading = "h3" }: { as?: "h2" | "h3" }) => (
  <div className="ebag">
    <Pic name="room_water" alt="A brass bowl of still water" />
    <div>
      <Heading className="d-m">Nothing in here yet</Heading>
      <p>The shelf is short, so it will not take long. Or let us look at your skin first.</p>
      <div className="row">
        <ButtonLink href="/shop" size="s">
          See the shop
        </ButtonLink>
        <BrokenLink href="/book?t=skin-check">Book a skin check</BrokenLink>
      </div>
    </div>
  </div>
);
