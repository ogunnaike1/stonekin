# F. Component inventory

The names Claude Code should use. "Reference" is where the working markup and styles live. All are server components unless marked **client**.

## 1. Basics (`components/ui`)

| Component | Props and variants | States | Notes | Reference |
|---|---|---|---|---|
| `Button` | `variant: primary, light, line`; `size: m, s`; `wide`; `icon` | Rest, hover, press, focus, disabled, loading | Loading keeps its width and shows "Booking" or "Paying" in words | `.btn` |
| `RoundButton` | `icon`, `label` (required), `variant: line, fill, bare, light` | Same, plus pressed | 48 px, 44 at least | `.hole` |
| `BrokenLink` | `href` | Rest, hover, focus | The underline breaks | `.lnk` |
| `Chip` | `pressed`, `disabled` | | Depths, times, sizes, gallery filters | `.chip` |
| `Field` | `label`, `hint`, `error`, `optional` | Rest, focus, error, disabled | Label above, always visible; error below with an icon and `aria-describedby` | `.field` |
| `Select`, `Textarea`, `Tick`, `ChoiceCard`, `RangeSlider` (**client**) | | | Range has two handles, both reachable by keyboard | `.sel`, `.tick`, `.choice`, `.range` |
| `Quantity` (**client**) | `value`, `max` from stock | Ends disabled | Announces the new number | `.qty` |
| `Panel` | `title`, `open` | | Native `details` | `.acc` |
| `Icon` | `name` | | Inline SVG, `aria-hidden` | `assets/icons` |
| `ToSupply` | `what` | | Dashed underline. In production it renders nothing and logs a warning; the build fails if one is left in a live page | `.tbd` |

## 2. Brand (`components/brand`)

| Component | Props | Notes | Reference |
|---|---|---|---|
| `Mark` | `at: 0 to 5`, `reads: depth, layer`, `size` | Five lines; 0 is all of them. `role="img"` with "Works at: outer skin" or "Layer 3 of 5". Depth counts from the top, layers from the bottom | `.glyph` |
| `StoneBar` | `parts: {minutes, name, line}[]`, `upright` | Beds as long as their minutes. One component draws the hour, the session and the afternoon | `.hourbar`, `.sess__core`, `.aft__bar` |
| `StoneStack` (**client**) | `openAt`, `off[]` | Five see-through pictures that stack by percentage | `.stack5`, `.core` |
| `Wordmark` | `as` | Text in Belleza, not an image | `.word` |
| `SplitWordmark` | | Footer; sized to the container | `.split` |
| `Fault` (**client**) | `name`, `right`, `at` (%), `rise` | Slips once | `.fault` |
| `Plate` | `tone: light, dark` | Glass. A lint rule warns when a page has more than one in the same section | `.plate` |
| `CoreIndex` (**client**) | Sections, read from the page | Desktop only | `.coreix` |
| `Contour` | `seed` | Map before it loads | `.contour` |
| `LoadingBeds` | | Shown after 300 ms | `.skel` |

## 3. Layout (`components/layout`)

| Component | Notes | Reference |
|---|---|---|
| `AnnouncementBar` | From the CMS; nothing when empty | `.bar` |
| `Header` (**client**) | `tone` follows the hero slide; reads the bag count, never owns it; turns solid while a menu is open | `.head` |
| `MegaMenu` (**client**) | Treatments and Shop | `.mega` |
| `Dock` (**client**) | Phone. Clinic set (Menu, Treatments, Book, WhatsApp) or shop set (Menu, Shop, Book, Bag), chosen by route | `.dock` |
| `StrataMenu` (**client**) | Phone and tablet, eight beds | `.beds` |
| `Footer` | `newsletter` off on the home page | `.foot` |
| `Overlay` (**client**) | One host for drawer, sheet, search, dialog and viewer. Focus is trapped, Escape closes, focus returns, page behind does not scroll. One open at a time | `.veil`, `js/site.js` |

## 4. Home (`components/home`)

| Component | Notes | Reference |
|---|---|---|
| `HeroCarousel` (**client**) | Four slides, own upright pictures | `js/hero.js` |
| `BookingStrip` (**client**) | Treatment, day, go. Glass in the hero, solid under it on phones. Writes `?t=&day=` and opens `/book` at the right step | `.strip` |
| `Journey` (**client**) | Wraps every section up to Visit. Owns the canvas, the pictures and the camera; knows nothing about what the sections say. Renders nothing when motion is not wanted. Document D, section 5 | `js/journey.js` |
| `Stop` | One section: `road`, `hold`, `tone`, `still`, `alt`. Server component. Carries its still picture in the markup | `.stop` |
| `Pinned`, `Framed` | Words tied to a point in the room; a picture bent into a frame, with the light of the room laid over it (`mix-blend-mode: multiply`). Take the name of an anchor from `journey/d.json` | `[data-pin]`, `[data-quad]`, `.quad__light` |
| `HoldButton` | Stops everything that moves by itself, here and in the carousel. 44 px, under the core index, wide screens only. Its name changes: "Hold the pictures still", "Let the pictures move" | `.jour__hold` |
| `TreatmentCounter` | Nine cards under nine trays; a grid when still | `.stop--walk`, `.bay` |
| `DepthLevels` | Five rows beside five stones. Renders nothing until every kind is approved | `.stop--open`, `.level` |
| `Hour` | `StoneBar` with the steps of one treatment | `.stop--hour` |
| `SpaTeaser` | | `.stop--spa` |
| `BeforeAfter` (**client**) | Also on the results page | `.slab` |
| `Practitioner`, `HouseRules` | Also on the about page | `.founder`, `.rules` |
| `Reviews` (**client**), `ShelfLabels`, `Story`, `SocialFrames`, `BookPlate` (**client**), `Visit`, `Letters` (**client**) | | `index.html` |

## 5. Treatments and booking (`components/book`)

| Component | Notes | Reference |
|---|---|---|
| `TreatmentMenu` (**client**) | Search, depth chips, sticky list that follows the scroll | `.mpage`, `js/clinic.js` |
| `TreatmentKind`, `TreatmentRow` | `needsCheck` replaces the add buttons with "We look first" and one button that adds the check | `.mcat`, `.mrow`, `.mcat__first` |
| `Tray` (**client**) | `role="status"`; takes the dock's place on phones; reads the same choices as the booking page | `.tray` |
| `Session` | `StoneBar`, upright: height is minutes times 7.4 px plus 56 | `.sess__core` |
| `GoodFor`, `Aftercare` | Good for and not for; tonight, tomorrow, this week, call us if | `.gn`, `.after` |
| `Afternoon` (**client**) | Spa page. Two or three treatments, one bar, one total | `.aft` |
| `BookingFlow` (**client**) | Holds the choices in the address, so Back works and a link can be shared | `.bk` |
| `StepRail` | Used by checkout too | `.steps` |
| `TreatmentPicker` (**client**) | Tick boxes, not radio buttons. "Not sure yet" clears the others | `.pickt` |
| `Calendar`, `TimeSlots`, `VisitorForm`, `VisitSummary` (**client**) | Calendar is a real grid: arrow keys move a day, Page Up and Down a month | `.cal`, `.slots`, `.bk__side` |
| `AddToCalendar` | `.ics` file and a Google link | `booked.html` |
| `ResultPair` | Only renders with consent, treatment, sessions and both dates | `.resg` |

## 6. Shop (`components/shop`)

| Component | Notes | Reference |
|---|---|---|
| `LayerBar` (**client**) | Writes `?layer=` | `.layerbar` |
| `Filters`, `FilterSheet` (**client**) | Same fields, two containers; state in the address | `.filters`, `.sheet` |
| `ProductCard` | `flag`, `saved`, `soldOut`; round add on touch | `.pc` |
| `EditorialTile` | Sits in the grid; wide version closes a short last row | `.tile` |
| `SetBuilder` (**client**) | `StoneStack` and five rows; "Add 4 to bag" | `.order`, `js/set.js` |
| `ProductGallery` (**client**) | Thumbs, swipe, opens the viewer | `.gal` |
| `TurnView` (**client**, `dynamic`, no SSR) | Live 3D, see document E | `js/turn.js` |
| `BuyBox` (**client**) | Size, quantity, add; tells `BuyBar` when it has gone off the top. Use one observer with a very large bottom margin, or a jump past the button is missed (see `js/shop.js`) | `.pdp__t` |
| `BuyBar` (**client**) | Phone. The treatment page uses it too, with "Book this" | `.buybar` |
| `Neighbours` | Before, here, after | `.nbr__in` |
| `BagDrawer`, `BagPage`, `BagLine`, `Summary` (**client**) | One store | `.drawer`, `.bagp` |
| `WishButton` (**client**) | Device first, account after sign-in | `.pc__wish` |
| `RecentlySeen` (**client**) | Last six, kept on the device | `.recent` |
| `SearchOverlay` (**client**) | Treatments first, then products, 200 ms after typing stops | `.find` |
| `QuickView`, `ChangeStep`, `BackInStock` (**client**) | | `.quickv`, `.drawer` |
| `CheckoutForm`, `ReceiveChoice`, `PaymentChoice`, `OrderSummary` (**client**) | `ReceiveChoice` shows "Collect at your appointment" when a visit is known on this device | `.co` |
| `OrderTrack` | Paid, packed, with the rider, delivered; or: paid, at the desk, collected | `.track` |

## 7. Shared states

`Empty`, `ErrorState`, `Toast`, `CookieChoice`, `NotFound`, `OfflineNote`. All in `states.html`. Each says what happened, whether money moved, and what to press.

## 8. State, and who owns it

| State | Owner | Kept where |
|---|---|---|
| Treatments chosen, day, time | The address (`nuqs`), read by the tray, the strip and the booking page | Address |
| The next visit (private link only) | `useVisit` | Device, so checkout can offer collection |
| Bag | One Zustand store, `useBag` | Device; prices are always read again from the server |
| Wishlist, recently seen | `useSaved` | Device, then the account |
| Overlay | `useOverlay` | Memory |
| Filters, sort, page | The address (`nuqs`) | Address |
| Forms | React Hook Form with a Zod schema shared with the server | Memory |

No component keeps its own copy of the bag, its count or the chosen treatments. That one rule removes a whole family of bugs where two parts of a page disagree.
