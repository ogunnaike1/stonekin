# A. Brand identity

See it drawn: `reference/styleguide.html`. Exact values: `tokens/theme.css` and `tokens/tokens.json`.

## 1. The idea

STONELABSKIN is a **skincare clinic and spa**, with a short shelf of products beside it. The name is three words: **stone, lab, skin**. Stone is laid down in beds. Skin is built in layers. A lab looks before it touches. So the whole identity rests on one sentence:

> Skin is built in layers, and every treatment works at one of them.

That gives the clinic something others do not have: a mark that carries information. Five lines, one of them thick. **The thick line says how deep a treatment goes.**

| Depth | Name | What works there | Stone |
|---|---|---|---|
| 1 | The surface | Lashes, brows, pedicure | Pearl `#E8ECE4` |
| 2 | Outer skin | Advanced facials | Jade `#D3E0D4` |
| 3 | Living skin | Skin treatments | Green onyx `#A5C5B2` |
| 4 | Deep skin | Laser and aesthetics | Deep green `#5E937B` |
| 5 | Muscle | Spa therapy, massage | Night green `#17503F` |
| All five | Full skincare | A plan over several visits | |

**This is a proposal with a gate.** Which treatment sits at which depth is a clinical statement, so the lead practitioner approves it first. The database keeps the date and the name (`depth_checked_at`, `depth_checked_by`), and the section stays hidden until every kind has been checked. If the answer is no, the mark still works as a plain step and place marker, and only that one section goes.

The shop uses the same five stones for the order products go on, from cleanser to day cream. It is the same mark doing a second, smaller job.

### How each quality in the brief is carried

| Quality | Carried by |
|---|---|
| Luxury | Space, daylight and real materials: green onyx, white plaster, linen, brass. One object at a time |
| Beauty | A single window with leaves outside it. The light is never even, so nothing looks flat |
| Skin confidence | "We look before we touch." No before-and-after pressure, no invented faces |
| Professional skincare | Time, price, patch test and "not for" shown before booking; training and registration on the page |
| Science and innovation | The lamp, the depth system, the hour drawn to scale |
| Elegance | Three quiet typefaces, one thick line |
| Sophistication | One pane of glass per view, no pop-ups, no badges shouting |
| Modern wellness | Clinic and spa are one place: the same room, by day and after dark |
| Trust | No star without a count, no result without consent, no price without a number behind it |

### What the brand refuses

Pink. Leaves drifting past. A closed-eyes model on beige. Floating rounded glass cards. **A computer-made person, ever.** A star rating with no reviews. "Clinically proven" with no trial. A discount badge that is always on.

## 2. Colour: emerald and pearl

The colours come out of the room. Pearl is the plaster, the greens are the stone, brass is the lamp. Rough proportions on any page: 60% pearl and white, 20% mist and eucalyptus, 18% emerald and deep, 2% brass.

| Role | Name | HEX | Use |
|---|---|---|---|
| Primary background | Pearl | `#F6F7F2` | Every page starts here |
| Raised surface | White | `#FFFFFF` | Forms, review sheets, the spa menu |
| Secondary background | Mist | `#DCE7DF` | Depth finder, the shop, order summary |
| Third background | Eucalyptus | `#A9C7B7` | Results, newsletter; button hover |
| Dark section, primary button | Emerald | `#0F3D33` | Treatments, practitioner, booking summary |
| Darkest | Deep | `#0E2A23` | Footer, veils |
| Text | Ink | `#0E2A23` | |
| Second text | Moss | `#4A6157` | Captions, hints, help |
| Text on dark | On dark | `#F6F7F2` | |
| Second text on dark | On dark 2 | `#B5CBBF` | |
| Metal | Brass | `#C39A4E` | Thin marks on emerald and deep. Never a fill, never small words on light |
| Brass as words | Brass ink | `#7E5A1C` | The rare brass word on pearl, white or mist |
| Glass edge | Edge | `#A9C7B7` | The 5 px cut edge of a glass plate |
| Success, warning, error | | `#1F6A4C` `#7A5200` `#9A2F22` | Always with words and an icon, never colour alone |

**Borders.** Quiet rule `rgba(14,42,35,.18)`. Firm rule and input border `rgba(14,42,35,.58)`. On dark `rgba(246,247,242,.24)`.

**Buttons**

| Button | Rest | Hover | Press | Focus | Disabled |
|---|---|---|---|---|---|
| Primary | Emerald fill, on-dark text | Eucalyptus rises from below, ink text | Scale .985 | 2 px outline, 4 px away | Mist fill, moss text |
| On dark | On-dark fill, ink text | Eucalyptus fill | Same | Outline in on-dark | Same |
| Quiet | 1 px outline | Emerald fill, on-dark text | Same | Same | Moss outline |
| Round | 48 px circle, 1 px outline | Emerald fill | Same | Same | 35% opacity |

**Contrast, measured** (WCAG AA needs 4.5 for text)

| Text on ground | Ratio | |
|---|---|---|
| Ink on pearl, white, mist, eucalyptus | 14.2, 15.3, 12.0, 8.4 | Pass |
| Moss on pearl, white, mist | 6.2, 6.7, 5.3 | Pass |
| **Moss on eucalyptus** | **3.7** | **Fails. Use ink there** |
| Brass ink on pearl, white, mist | 5.8, 6.2, 4.9 | Pass |
| On dark on emerald, deep | 11.2, 14.2 | Pass |
| On dark 2 on emerald, deep | 7.1, 8.9 | Pass |
| Brass on emerald, deep | 4.6, 5.9 | Pass |
| Error on pearl, white, mist | 7.0, 7.5, 5.9 | Pass |

**Gradients.** One exists: the cut edge of glass, 5 px tall. Depth everywhere else comes from light in the pictures.

**Why this green is not the usual one.** Skincare with bottle green and gold lettering is common. Here the page is white first, the green is a real stone with cream and white running through it, and brass stays on things made of brass.

## 3. Glass

Real plate glass is clear on its face and green on its cut edge. So is ours.

- Face `rgba(246,247,242,.76)`, blur 18 px, saturation 1.15. On dark `rgba(14,42,35,.56)`.
- Rim: 1 px inset white at 62%.
- Edge: the 5 px green line, always on the side facing the reader (bottom for plates, left for the bag drawer).
- Square corners.
- **One pane per view.** On the first screen it is the bar along the foot, with the booking strip and the picture rail on it. Further down it is the stuck header, the booking plate, the treatment tray or the phone dock, never two that overlap.
- Never behind long text, a form with more than three fields, or the bag. Those are solid.

## 4. Type

Three families, one for each word in the name. All are open source (OFL), so there is no licence to buy, and all are self-hosted as subsets: 91 KB for the three files every page needs, 127 KB with the italic.

| Word | Family | Job | Why |
|---|---|---|---|
| Stone | **Belleza** 400 | Headlines, treatment names, big numerals | A flared sans. The strokes widen at the ends the way a chisel leaves them, so it looks cut, not drawn. Rare on beauty sites, which mostly use thin serifs |
| Skin | **Brygada 1918** 400 to 600 | Introductions, letters, prices | A warm Polish text serif with ink traps and sturdy figures. It has ₦ and tabular numbers, so a price column lines up |
| Lab | **Commissioner** 300 to 700 | Body, buttons, forms, labels | A humanist sans with slightly flared stems, so it sits next to Belleza without a clash. Has ₦ and the dotted letters in names such as Ṣadé and Ọlá |

They work together because all three have a little flare or bracket in the stroke, and each is clearly different in structure: cut, written, engineered.

**Tested and set aside.** I checked 66 open-source families for the naira sign. Only 21 have it, and most recent favourites (Hanken Grotesk, Host Grotesk, Instrument Sans, Mona Sans, Schibsted Grotesk) do not, so every price would fall back to another font. Manrope is already on the reference site. Satoshi and General Sans are free but have become a default look for new sites. PP Neue Montreal, Neue Haas Grotesk and Suisse Int'l are fine faces that need paid licences, and all three are neutral, which is the opposite of what this name asks for.

**One caution.** Belleza has no ₦ and no ẹ, ọ, ṣ. Set prices in Brygada, and set client or staff names in Commissioner or Brygada, never in Belleza. The font stack falls back safely if this is missed. None of the three has the hooked Hausa letters (Ɓ, Ɗ, Ƙ); a phone's own font fills in for those.

### Hierarchy

Sizes are px at 1440, 834 and 390 wide. Tokens in brackets.

| Element | Family | 1440 | 834 | 390 | Line | Tracking |
|---|---|---|---|---|---|---|
| Hero headline (`d-xl`) | Belleza | 125 to 135, 148 at most | 78 | 61 | .90 | -.028em |
| Section heading (`d-l`) | Belleza | 82, 88 at most | 48 | 42 | .95 | -.022em |
| Sub-heading, drawer title (`d-m`) | Belleza | 48 | 32 | 32 | 1.02 | -.014em |
| Treatment and product name (`d-s`) | Belleza | 27 | 24 | 24, 20 in a product row | 1.12 | -.006em |
| Introduction (`e-l`) | Brygada | 30, 25 in the hero | 24, 20 in the hero | 24, 19 in the hero | 1.34 | -.006em |
| Lead (`e-m`) | Brygada | 21 | 21 | 21 | 1.5 | 0 |
| Price | Brygada 500, `tnum` | 20, 32 on the product page | 20 | 17 to 20 | 1.2 | 0 |
| Body | Commissioner | 17 | 17 | 17 | 1.6 | 0 |
| Navigation, buttons, labels (`ui`) | Commissioner 500 | 15 | 15 | 15 | 1.4 | 0 |
| Small, help text | Commissioner | 14 | 14 | 14 | 1.5 | 0 |
| Caption, picture note | Commissioner | 13 | 13 | 13 | 1.45 | 0 |
| Editorial number, statistic | Belleza | 130 | 75 | 56 | .80 | -.03em |

Rules: sentence case everywhere. No tracked capitals, no small label floating above a heading, no single word set in italic or another colour. Headlines break by hand after a natural pause. Text columns stop at 62 characters.

**Statistics.** The clinic has supplied none, so the design uses none. When there are real ones, set the figure as an editorial number in Belleza with one plain sentence under it that says what was counted and when.

## 5. Numbering and graphic language

**The mark.** Five lines. The thick one is where you are. It is used the same way everywhere:

| Where | The thick line means |
|---|---|
| Treatment, treatment menu, filter | How deep it works |
| Hero rail | Which picture is showing; it fills as time passes |
| Navigation | Which page you are on |
| Booking and checkout | Which step you are on |
| Product card, bottle label | Which layer this product is |
| Newsletter | The thick line is the field you type in |
| Loading | Beds fill from the bottom up |

**Minutes are drawn to scale.** Wherever a visit is shown, a bed of stone is as long as its minutes: the hour on the home page, the session on a treatment page, the afternoon in the spa. It answers "what am I paying for?" without a word.

**Numbers appear only when something has an order**: a step or a layer. Sections are not numbered 01, 02, 03, because sections are not steps. Section identity comes from the fault line instead.

**The fault line.** Each section opens with a thin rule that breaks and steps, like a bed of rock that has slipped. The section's name sits on the left level; a fact or a link sits on the other. The break is at a different place each time (22% to 66% across), so no two sections begin alike. Links repeat the idea: the underline breaks and drops 4 px.

**Shape.** Stone is square: pictures, plates, inputs and sheets have no radius. **If it is round, you can press it**: buttons are pills, controls are circles.

**Other parts of the kit:** contour lines (the map before it loads), bands of stone (always the rendered stone, not flat colour), dashed underline (something the clinic still has to supply; remove before launch).

## 6. Pictures

**One room, made for this clinic.** Every picture was modelled and rendered in Blender for this project: the same treatment room by day, after dark, from the door, from the pillow, and close up on its trays. No stock, no found images. Document E explains how to change them.

**Light.** One tall window on the left with leaves outside, so the light arrives in patches. After dark: the stone arch lit from behind, and candles. **Materials.** White trowelled plaster, a matched pair of green onyx slabs, pale terrazzo, white linen, an emerald wool throw, brass, basalt, eucalyptus. **Lens.** Eye height and 35 to 50 mm for the room, 85 to 100 mm for the trays. One subject, 40% or more of the frame empty.

| Do | Do not |
|---|---|
| Show the room, the tools and the materials of a treatment | A computer-made face, hand or body, however good it looks |
| Photograph real people, with a signed release, once there are any | A model with closed eyes and a towel turban |
| Let one side of the picture go dark | Even, shadowless light |
| Creases in linen, water on brass, a brush that has been used | Everything new and perfectly straight |
| Say plainly when a picture is an illustration | Use an illustration as a client, a result or a team member |

**Photographs still to take** (document H has the shot list): lead practitioner, team, the real rooms, hands at work, results with consent.

## 7. Icons

20 px grid, 1.4 px line, round ends, no fill, drawn as one weight at every size. 25 icons in `assets/icons/`, plus the mark in its six states. Payment options use generic card, bank and hash icons until the providers' own brand kits are added.

## 8. Voice

Plain, short, second person, active. Say what happens next. The spa may be drier and warmer than the clinic: "Nobody needs you for an hour" belongs there, not beside a laser.

| Say | Not |
|---|---|
| Give your skin an hour | Unlock your glow |
| First, we look | Personalised consultations tailored to you |
| Someone booked 13:00 first | Slot unavailable |
| You have not been charged | Oops! Something went wrong |
| See free times | Begin your journey |

Words the content tool should stop on: cure, heal, treat (followed by a condition), guaranteed, permanent, clinically proven, dermatologist approved, anti-ageing miracle, bleaching, whitening, 100%, painless, no side effects. Document I explains the Nigerian rules behind this.

## 9. Principles

1. **Look first.** The page shows, then suggests, then sells. In that order.
2. **One loud thing per view.** Then everything near it goes quiet.
3. **Material before effect.** Stone, linen and light do the work; effects do not.
4. **Round means press.**
5. **Say what is true, and show the gap when it is not known yet.**
6. **A phone is not a small laptop.** It gets its own layout, its own navigation, its own pictures and its own road through the clinic.
7. **Motion explains a change or it goes.**
