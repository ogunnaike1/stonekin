# B. Website architecture

A clinic and spa first, a shop second. Every page, section, component and main feature is here. Open the matching file in `reference/` to see it.

## 1. Pages

| Route | Page | Reference file |
|---|---|---|
| `/` | Home | `index.html` |
| `/treatments` | The full menu, with `?find=&depth=` in the address | `treatments.html` |
| `/treatments/[slug]` | One treatment | `treatment.html` |
| `/spa` | The spa | `spa.html` |
| `/results` | Results, and the rules for showing them | `results.html` |
| `/book` | Booking, steps 1 to 5 in one route (`?t=&day=&time=`; `t` can repeat) | `book-treatment.html`, `book.html`, `book-details.html` |
| `/booking/[token]` | Booked, move or cancel | `booked.html` |
| `/about` | About, the people, house rules | `about.html` |
| `/gallery` | Gallery | `gallery.html` |
| `/shop` | Shop, set builder, how to layer (`?layer=3&kind=set&sort=new`) | `shop.html` |
| `/shop/[slug]` | Product | `product.html` |
| `/bag`, `/wishlist` | Bag, wishlist | `bag.html`, `wishlist.html` |
| `/checkout`, `/checkout/return` | Checkout; the return page checks the payment | `checkout.html`, `states.html` (pending, declined) |
| `/order/[token]` | Thank you, and order tracking after that | `confirmed.html` |
| `/contact` | Contact and questions | `contact.html` |
| `/policies/[slug]` | Bookings and deposits, delivery and returns, privacy, terms, cookies | `policies.html` |
| `not-found` | 404 | `404.html` |
| `/admin/*` | Staff only: diary, visits, treatments, orders, products, content | Section 6 |

Overlays (no page change): search, bag drawer, quick view, filter sheet, change-a-step drawer, back-in-stock drawer, gallery viewer, phone menu, two mega menus.

## 2. What every page shares

- **Skip link** to the main content.
- **Announcement bar** (40 px, 36 on phones). One message and one link from the CMS. No carousel, no close button. Hidden when empty.
- **Header** (88 px, 64 once stuck; 64 and 56 on phones). Clear over the hero, plate glass after 60 px of scroll. Wordmark, then Treatments, Spa, Results, About, Gallery, Shop, Contact, then search, bag with count, and Book appointment. The wordmark is Home. The thick line sits under the current page.
- **Treatments menu.** Nine kinds with a picture and a depth mark, "before you book" links, and "Not sure yet? Book a skin check".
- **Shop menu.** Five products in order, other lists, one picture. Smaller on purpose.
- **Tablet (761 to 1100 px).** The links fold into a menu button. Bag and Book stay.
- **Phone (760 px and below).** The header keeps the wordmark and search only. A dock at the bottom holds **Menu, Treatments, Book, WhatsApp**, within reach of a thumb. On shop pages it becomes Menu, Shop, Book, Bag. Menu opens a full screen of eight stone beds.
- **Footer.** Newsletter, the clinic, help, visit and socials, then the wordmark split by a fault.
- **Page change.** A stepped edge crosses the screen in 620 ms where the browser supports view transitions; nothing where it does not.

## 3. Page by page

### Home

**The home page is one walk through the clinic.** One camera moves from the first screen to the last, without a cut, and every section is a place where it stops. Down the page is further along the walk: in, along the treatments, to the couch, into the evening, past the people and the shelf, out of the door, and there is the booking. How it works is in document D, section 5; how it is rendered, in document E.

| # | Section | Where the camera is | What it does | Data |
|---|---|---|---|---|
| 1 | Hero carousel and booking strip | The treatment room by day | Four pictures: the room, the lamp, the spa after dark, the shelf. Under them, treatment and day, straight to free times. The first picture starts to move with the first scroll | `site_content.hero`, categories |
| 2 | Treatments | The stone counter under the window | Nine trays, nine cards that hang under them: depth, time, price, Book. Each tray stands on stone the colour of the depth it works at | `service_categories` |
| 3 | How deep it goes | The core on its plinth | Five stones come apart. Beside each, the level it stands for and the treatments that work there | `service_categories.depth`; hidden until approved |
| 4 | Slow down first | The water bowl, beside the couch | One sentence about the room | |
| 5 | Where your hour goes | Over the pillow | Sixty minutes to scale | `services.steps` of one treatment |
| 6 | Then we look | Under the lamp, where day turns to evening | The skin check, and a button for it | |
| 7 | The spa | A candle and the water, after dark | One sentence of permission, three treatments, a way in | Categories marked `is_spa` |
| 8 | Results | The whole room after dark | Working slider. Shows stone until there are consented results | `gallery` kind `result` |
| 9 | Reviews | The same | Hidden until three are approved | `reviews` |
| 10 | Who looks after you | The green wall, a brass frame | The portrait hangs in the frame. Letter, training, registration, four house rules | `site_content.practitioner` |
| 11 | Instagram | Six small frames | The last six pictures hang in them | Uploaded picks or the API |
| 12 | The shop | The stone shelf | Five products, a label under each | Products |
| 13 | Three words, one name | Out of the door, at the name on the street wall | The story | `site_content.story` |
| 14 | Book | The clinic from the street at night | Treatment and day on one pane of glass | |
| 15 | Visit | The same | Address, hours, phone, WhatsApp, directions | `site_content.contact` |
| 16 | Letters | An ordinary section again | Newsletter drawn as the mark | `subscribers` |

**The portrait, the Instagram pictures and every word are web content, not part of the render.** The browser places them in the room. The clinic can change any of them in `/admin` without Blender.

**Nobody has to walk to book.** The header button, the strip on the first screen and the phone dock are always there, and the **core index** at the right edge jumps to any stop: one bed per section, with a marker for where you are.

**If the page has to be shorter**, drop them in this order: Three words, Reviews, Slow down first, How deep it goes. The camera passes a dropped stop without waiting; no picture has to be rendered again. Never drop the booking strip, the treatments or the practitioner.

### Treatments
Nine kinds down one page. Search by word, filter by depth, and a sticky list that follows the scroll. Each kind: picture, name, how deep it works, one line, then its treatments with minutes, price and a round add button. **Add one or several; a tray appears with the count and "See free times".** Kinds that need a skin check say so and add the check instead. Then patch tests, when not to come in, moving, deposits, age limits.

### One treatment
Picture and facts (time, price, who, depth). **The session**, drawn as beds as long as their minutes. Good for and not for, given equal weight. Afterwards: tonight, tomorrow, this week, call us if. Questions. Goes well with.

### Spa
The same room after dark. Three ways to slow down. **Make it an afternoon**: pick two or three, the bar lengthens, the total time adds up, then free times for the lot. When you come.

### Results
Rules first, pictures second. The slider with stone. Then pairs, each with treatment, number of sessions and both dates. "Nothing made by a computer is ever shown as a client."

### Booking
1 Treatment (one, several, or "Not sure yet"), 2 Day, 3 Time, 4 You, 5 Confirm and deposit. Days and times share a screen on wide displays and follow each other on phones. The summary is always in view. A visit is held for ten minutes. Several treatments run one after another with tidy-up time between, and one person does the whole visit where that is possible.

### Shop, product, bag, checkout
Five layers as a bar of stone, search, sort, price, kind, availability. Grid of three. Below it **Build your own five** and **How to layer**. Product: four pictures, live 3D on request, size, quantity, add, then the same facts in panels. Checkout is one page: contact, delivery, payment, with **"Collect at your appointment"** first when there is a visit coming.

### About, gallery, contact, policies
About: what the clinic believes in one sentence, the lead practitioner, the team, house rules. Gallery filters by clinic, spa, treatments, products. Contact puts WhatsApp first and asks people not to send health details in the form. Policies are five plain pages, bookings and deposits first.

## 4. What the reference site does, and where it went

Checked on every page of skinessentialplus.com on 23 December 2026.

| Reference feature | Here | What changed |
|---|---|---|
| Four-slide hero with progress and pause | Shear carousel | Swipe and keyboard added; the picture slides in as five beds; a booking strip under it |
| Treatment cards on the home page | Nine trays on a stone counter, a card under each | You pass them as you would in the room |
| 105 services in one long page with search | Nine kinds, search, depth filter, sticky list | Shorter page, same reach |
| **Several treatments in one booking** | The tray, booking step 1, the spa afternoon | One visit, one deposit, one link; the database plans who does what |
| Bookings count in the header | The tray on the treatments page and the summary in booking | Nothing to lose if you leave: choices live in the address |
| Shop | Five products, a set builder, a layering guide | Beside the clinic, not in front of it |
| Four pillars | Four house rules | Things the clinic does, not slogans; each to be confirmed |
| Story with statistics | Three words, one name | Numbers wait for proof |
| Before and after | Slider on the home page, own page for results | No illustration posing as a client |
| Founder letter | Who looks after you | Adds training and registration |
| Testimonial carousel | Reviews | Tied to a visit or a paid order |
| Booking banner | Strip, book plate | Starts the booking instead of linking to it |
| Instagram grid, map, contact | Kept: six pictures hang in frames on the wall; map on the contact page | Map loads on tap |
| WhatsApp button floating | WhatsApp in the phone dock, bar, footer, contact and confirmations | Nothing covers the page |
| Category and availability filters | Layer, price, kind, skin type, availability | |
| Bag drawer with promo code | Drawer and page | Adds state and delivery price |
| Checkout pop-up | Full page | Collects a delivery address, which the pop-up does not |
| Gallery filters, FAQ, policies | Kept | |

Nothing on the reference site was left out.

## 5. Five journeys

- **Knows what they want:** home, strip, day and time, details, deposit, booked, message on WhatsApp.
- **Wants several things:** treatments, add three, tray, free times for all three together.
- **Not sure:** "First, we look" or "Not sure yet", skin check, one short visit, then a plan made in the room.
- **Wants an afternoon off:** spa, pick two or three, watch the time add up, book.
- **Coming in anyway:** shop, add, "Collect at your appointment", pay, it waits at the desk.

## 6. Staff side (`/admin`)

Sign-in with email code; role `staff` or `owner`. Same tokens and components, no decoration.

| Screen | Does |
|---|---|
| Today | Visits for the day in time order, who does what, products to hand over at each visit, payments that need a person |
| Diary | Week by practitioner; add, move, cancel, mark done or no-show; book treatments that need a skin check; close a day |
| Treatments | Edit, steps with minutes, good for, not for, prepare and aftercare, who does it, patch test, the one machine it needs, depth with approval |
| Orders | Filter by state, mark packed and sent, print a slip, refund |
| Products | Edit, sizes and stock, pictures, NAFDAC number, "checked" ticks for ingredients and skin types |
| Content | Announcement, hero, story, practitioner, hours, contact, FAQs, gallery with consent file, policies |
| Reviews | Approve or hide |

## 7. Search engines and sharing

- One `h1` per page, real links, server-rendered text.
- `generateMetadata` per page; title pattern "Advanced facials, STONELABSKIN".
- JSON-LD: `HealthAndBeautyBusiness` or `DaySpa` with hours and address (ask the clinic which describes it; use `MedicalClinic` only if it is registered as one), `Service` for treatments, `Product` with `Offer` (never `aggregateRating` until real reviews exist), `FAQPage`, `BreadcrumbList`.
- `sitemap.ts`, `robots.ts`; bag, checkout, order, booking and admin are `noindex`.
- Share pictures: the room for clinic pages, the treatment's own picture for treatments, from `opengraph-image.tsx`.
- Local search matters most here: the same name, address and phone as on the Google Business Profile, one page per treatment, and the area named in the visit section.
- Old addresses, if a site is being replaced: map each to a new one with permanent redirects.
