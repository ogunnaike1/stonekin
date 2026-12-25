# C. Visual design

How every page is laid out, and why. Pictures are in `mockups/`, named `page-width.jpg`. The working pages are in `reference/`. The editable boards are on the Design canvas (link in the main README).

## 1. The grid

| | Desktop, 1101 px and up | Tablet, 761 to 1100 | Phone, 760 and below |
|---|---|---|---|
| Columns | 12, gap 1.7% of width, 24 px at most | 12, or two halves | One; two for product grids |
| Side margin | 3.6% of width, 56 px at most. Past 1760 px, full-width sections use `--spacing-side` so their words still start under the wordmark | 3.6% | 20 px |
| Section padding | 11% of width, 168 px at most | About 92 px | 80 px |
| The step (stagger, fault) | 4.2% of width, 64 px at most | About 35 px | 24 px |
| Widest content | 1760 px | | |

**Reading order never depends on the stagger.** Stepped columns are margins, not re-ordering.

**Two rules decide most layouts.** Text hangs from the left margin; nothing is centred except the open review and the map. Pictures touch either the page edge or another picture; they do not float in padding.

## 2. Home

![Every stop of the walk, wide](../mockups/journey-storyboard.jpg)

[Every stop on a phone](../mockups/journey-phone.jpg). The same page without movement, in full length: [desktop](../mockups/index-1440.jpg), [tablet](../mockups/index-834.jpg), [phone](../mockups/index-390.jpg). The four first screens: `hero-1-day` to `hero-4-shelf`, at three widths.

**The picture is always there.** From the first screen to the street, the room fills the window and the words stand in it. Nothing covers more than half of it for long.

| Stop | Composition | Why |
|---|---|---|
| **Hero** | The wall on the left is bare on purpose: the headline hangs there in two lines, with one sentence and two buttons. The couch, the stone arch and the lamp hold the right. Along the foot, one pane of glass from margin to margin: the booking strip on the left, the four-part rail and three round controls on the right. The pane is there for the small words: over four different pictures, nothing else keeps them readable | The room is the argument. The first thing a visitor can do is look for a free time |
| **Treatments** | The counter runs edge to edge at mid-height, the garden behind it. Three trays in view. A pearl card hangs under each on a 1 px line, 22.5% of the width, with a 6 px top edge in the colour of its depth. The question stands on a tile at the top left and stays | You look at the thing, then at its card. The cards travel with the trays, so they read as labels in a real place |
| **How deep** | The core at the left, a fifth of the way in. Five rows run from the stones to the right edge: name, sentence, treatments. The question on one line above | The stone is the chart. Each row starts where its stone hangs |
| **Slow down, Then we look** | One pearl tile, 430 px: low left for the bowl, low right for the lamp | The picture speaks; the tile only names it |
| **The hour** | A wide tile along the foot, a third of the screen. The bar inside is cut at 10, 10, 25, 10 and 5 minutes. The pillow stays in view above | You can see what most of the hour is for, and where you will be |
| **Spa** | Pearl words on the dark wall, 40% of the width. Candle, water and glowing stone at the right | The page slows down here |
| **Results, reviews** | The slider in a brass edge, or one sheet of pearl, on the bare wall at the left. The arch glows at the right | Stone keeps it honest until real results exist |
| **Who looks after you** | The portrait fills a brass frame at the left, bent to hang exactly in it. Name, letter, credentials and four rules on the green wall | Trust comes from a person and what they do every time |
| **Instagram** | Six frames, three by two; a heading in the free quarter | Pictures hang on a wall. That is what they are for |
| **Shop** | Heading along the top, five bottles on the shelf, a label under each | A shelf, not a shop window |
| **Three words** | The name in lit brass above; three rows of words below it | One line for each word in the name |
| **Book, Visit** | The street at night. The glowing room seen through the open door at the right; one glass plate, then the facts, at the left | You are outside, looking back at a warm room. That is when people book |
| **Letters, footer** | Eucalyptus, then deep green. The mark at full width; the thick line is the email field. The split wordmark from margin to margin | The brand mark doing a job |

**The room is alive, a little.** Stand still at the first screen or the counter and the leaf shadows drift; at the spa the candle flickers and lights the stone; water trembles in its bowl. Wide screens only, with one small button under the core index to hold it still. It is quiet enough that most people will feel it before they see it.

**Light tells the time.** Morning at the first screen, bright noon at the window, late sun on the wall, evening at the lamp, night at the door. Ink on pearl by day, pearl on green after dark; the change happens once, at the lamp.

**The four slides are four compositions**, not one layout with four pictures. The room: words on the bare wall, couch at the right. The lamp: words beside a ring that fills the right half. The spa: the same room, same camera, after dark; words in pearl. The shelf: words on the wall, five bottles stepping down on plinths.

**Phone.** Its own upright road: closer, lower, one tray at a time. The thing sits in the upper half, the words in the lower half, clear of the dock. Treatment cards slide sideways with the trays, so it feels like a swipe row that the scroll moves. The booking strip stands under the first picture on a tile of its own. The hour becomes a short list of beds, still to scale. The shelf slides past above a list of the five products that stays where it is, so nobody has to chase a button. Where the thing fills the picture (spa, results, reviews, visit) the words get a solid ground of their own, deep green or pearl.

**Without movement** (reduced motion, data saver, slow links) every section shows the still picture of its stop with the same words in the same places. The nine treatments become a plain grid of cards with their own pictures. Design changes must be checked in both states.

## 3. Treatments and one treatment

![Menu](../mockups/treatments-1440.jpg)
![Detail](../mockups/treatment-1440.jpg)

Phones: [menu](../mockups/treatments-390.jpg), [detail](../mockups/treatment-390.jpg)

- **Menu:** title left, one sentence right. Then search, and six chips for depth, each with its mark. Below, a sticky list at the left with the thick line on the kind in view.
- **Each kind:** 4:5 picture, name, depth in words, one line, then rows with time, price and a round button. Laser shows a mist panel instead: "We look first."
- **The tray:** one pane of glass at the foot, centred, with the count, the names and "See free times". On phones it takes the place of the dock.
- **Detail:** screen split in half, emerald and picture. Then the session: beds as tall as their minutes, with the time and what happens beside each. Then good for and not for, given equal weight. Then tonight, tomorrow, this week, call us if.

## 4. Spa

![Spa](../mockups/spa-1440.jpg)

[Phone](../mockups/spa-390.jpg)

- Opens on the evening room at full height. Three short lines: "Nobody needs you for an hour".
- Three treatments as full-width rows; the picture changes side each time and the rows overlap by the step.
- **Make it an afternoon:** emerald. Three buttons; each chosen one lays its own length of stone into a bar, and the hours add up in words.

## 5. Results

![Results](../mockups/results-1440.jpg)

[Phone](../mockups/results-390.jpg)

- "We show what happened, or we show nothing." The stone slider, wider than on the home page.
- Six empty frames show exactly what a pair needs: treatment, sessions, both dates.
- The rules are a section of the page, not small print.

## 6. Booking

![Day and time](../mockups/book-1440.jpg)

[Treatment](../mockups/book-treatment-1440.jpg), [details](../mockups/book-details-1440.jpg), [booked](../mockups/booked-1440.jpg); phones: [treatment](../mockups/book-treatment-390.jpg), [day and time](../mockups/book-390.jpg), [details](../mockups/book-details-390.jpg), [booked](../mockups/booked-390.jpg)

- Work on the left, 64%; summary on the right in emerald with the treatment's picture. It never moves.
- "Not sure yet" is the first choice and runs the full width. The nine kinds follow, three across. Several can be chosen.
- Days are circles because they can be pressed. Closed days have no circle. Full days are struck through and say so to a screen reader.
- Times in three groups. Taken ones stay visible and struck through, so the day looks honest.
- One question per screen, in the words a person would use: What would you like? When suits you? Who is coming?
- **Phone:** summary is a slim bar at the top; Next stays at the foot.

## 7. About, gallery, contact, policies, 404

![About](../mockups/about-1440.jpg)
![Gallery](../mockups/gallery-1440.jpg)
![Contact](../mockups/contact-1440.jpg)

[Policies](../mockups/policies-1440.jpg), [404](../mockups/404-1440.jpg); phones: [about](../mockups/about-390.jpg), [gallery](../mockups/gallery-390.jpg), [contact](../mockups/contact-390.jpg)

- **About:** the title sits in a block of pearl cut out of the joined slabs. "We look before we touch."
- **Gallery:** 12-column mosaic with no two rows alike; choosing a kind falls back to an even grid of three.
- **Contact:** facts and map left, form right on white.

## 8. Shop, product, bag, checkout

![Shop](../mockups/shop-1440.jpg)
![Product](../mockups/product-1440.jpg)
![Checkout](../mockups/checkout-1440.jpg)

[Bag](../mockups/bag-1440.jpg), [drawer](../mockups/board-bag-drawer-1440.jpg), [quick view](../mockups/board-quick-view-1440.jpg), [thank you](../mockups/confirmed-1440.jpg), [the 3D view](../mockups/product-3d.jpg); phones: [shop](../mockups/shop-390.jpg), [filter](../mockups/board-filter-390.jpg), [product](../mockups/product-390.jpg), [bag](../mockups/bag-390.jpg), [checkout](../mockups/checkout-390.jpg)

- **Layer bar:** All, then five bands of stone. The chosen one stands 98 px, the others 64.
- **Body:** filters in a 27% column that stays in view; grid of three, middle column lower by the step. One wide tile in the grid sends people who are unsure to a skin check.
- **Build your own five:** the stack of stones at the left, five rows at the right from step 5 down to 1, so they read like the stack. Large numerals because these really are steps.
- **Product:** gallery 57%, details 43%. Details in the order people decide: what it is, price, size, quantity and button, then collect, delivery, payment, NAFDAC.
- **Drawer:** 520 px, solid, green edge on its left side.
- **Checkout:** header stripped to the name and "Back to bag". Form left, 57%; mist summary right, to the edge. Fields are 54 px tall with labels above. "Collect at your appointment" is the first way to receive an order.
- **Phone:** two columns of products, a round add button on each picture, a buy bar once the main button has scrolled away, a checkout summary that shrinks to the total.

## 9. Menus and states

![Treatments menu](../mockups/board-mega-treatments-1440.jpg)
![Shop menu](../mockups/board-mega-shop-1440.jpg)
![States](../mockups/states-1440.jpg)

[Search](../mockups/board-search-1440.jpg), [change a step](../mockups/board-change-1440.jpg), [phone menu](../mockups/board-mobile-menu-390.jpg), [phone search](../mockups/board-search-390.jpg)

The phone menu is eight beds of the stone, from pearl to night green, each a full-width link. It is the brand's core laid on its side as a screen, and Book is the last and darkest.

## 10. Where the ideas came from

Research links and pictures are in `research/research.md`. In short: a booking bar on the first screen from Remedy Place, one colour owned completely and a ceiling worth looking at from Formula Fig, selling minutes from Glowbar, a camera as the story from Organimo, one strong still life from Dulcie, material taken from the name from Salt & Stone. Every one was changed until it belonged to this name.
