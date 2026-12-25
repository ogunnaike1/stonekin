# H. Asset inventory

Status: **Ready** is in this package. **Replace** means it works now, and a photograph of the real thing takes its place as soon as there is one. **Shoot** and **Supply** come from the clinic.

## 1. Pictures made for the design

All were rendered in Blender for this project (document E). Web copies: `reference/img/*.webp`. Full size: `assets/renders/`, with every stop of the walk in `assets/renders/stops/`. Not one shows a person, on purpose.

| File | Size | Used on | Alt text | Status |
|---|---|---|---|---|
| `hero_room` | 1920 by 1080 | About, gallery. Hero 1 is the first picture of the walk, `journey/still/hero` | A treatment room: a fluted couch with white linen and an emerald throw, in front of an arch of matched green stone lit from behind | Replace with the real room |
| `hero_lamp`, `hero_lamp_m` | Same | Hero 2, book section, results | Looking up at a round magnifying lamp from the pillow | Replace |
| `hero_spa`, `hero_spa_m` | 1920 by 1080, 1080 by 1620 | Spa page, 404. Hero 3 is the same camera as hero 1, after dark: `journey/still/room-night`, and `img/hero_night_m` on phones | The room after dark: the green stone arch glowing, candles on the floor | Replace |
| `hero_home`, `hero_home_m` | Same | Hero 4, shop menu, the set | Five skincare bottles with stone caps, stepping down on stone plinths | Render again with real packaging |
| `treat_facial` | 960 by 1200 | Treatments, booking, menus, gallery | A bowl of pale green clay mask with a brush, folded towels and eucalyptus | Replace |
| `treat_skin` | Same | Same | Glass ampoules on a brass tray over green stone | Replace |
| `treat_spa` | Same | Same | Eucalyptus leaves floating in a brass bowl beside a lit candle | Replace |
| `treat_massage` | Same | Same | Warm basalt stones on an emerald towel | Replace |
| `treat_laser` | Same | Same | A light-therapy handpiece resting on its stand | Replace with **the clinic's own machine** |
| `treat_lash` | Same | Same | A strip of lashes and fine brass tweezers | Replace |
| `treat_brow` | Same | Same | Brow tint, thread and fine brushes on stone | Replace |
| `treat_pedicure` | Same | Same | A foot bath with eucalyptus, pumice and a folded towel | Replace |
| `treat_full` | Same | Same | Five discs of green stone, stacked | Ready |
| `room_water` | 1920 by 1080 | Spa page, gallery | A brass bowl of water and stacked basalt stones on a drum of green stone | Ready |
| `room_towels`, `room_lamp`, `room_stone` | 960 by 1200, or square | Home, gallery, skin check | Rolled white towels; the lamp in front of green stone; two matched slabs joined down the middle | Replace the first two |
| `product_cleanser`, `_essence`, `_serum`, `_cream`, `_daycream` | 960 by 1200 | Shop, home, bag | "Serum, concentrated treatment", and so on | Render again with real packaging |
| `product_serum_open`, `product_core` | Same | Product gallery, the set | | Same |
| `plate_serum` | Same | Behind the live 3D view | Empty alt | Render with the serum |
| `slab_rough`, `slab_polished` | 1344 by 896 | Results slider | The same stone, sawn; the same stone, polished | Ready |
| `cap_1` to `cap_5` | 640 wide, see-through | Set builder, order done | Empty alt; the list beside it says the same | Ready |
| `cap1_band` to `cap5_band`, `cap1_chip` to `cap5_chip` | 1100 by 149, 176 by 132 | The hour, sessions, shop bar, menu | Empty alt | Ready; cut from the stone texture |
| `onyx_wall` | 1920 by 1080 | About, brand sheet | Two matched slabs of green stone | Ready |

**While these are on the site, say so.** The gallery page carries the sentence: they were made in Blender for the design, and photographs of the real rooms replace them one by one, in the same frames. A visitor must never think this is a room they can walk into.

## 2. The journey

| File | What | Status |
|---|---|---|
| `reference/journey/d/`, `d.json` | The wide road: 100 pictures, each with its depth; the list says where the camera stood, and where the trays, stones, frames and bottles are | **Draft quality.** Ready to build with. Render again on the MacBook as in document E, section 8, before launch |
| `reference/journey/m/`, `m.json` | The upright road, for phones: 109 pictures | Same |
| `reference/journey/still/` | The still of every stop, wide and upright (`_m`) | Same. Made from the same pictures by `stops.py` |
| `reference/journey/light/` | Seven small pictures of light, 96 by 120 px, half a kilobyte each. Laid over the portrait and the Instagram pictures so that they hang in the room | Ready. Made by `lightmaps.py`; make them again after the final render |
| `NNNb.webp` beside some pictures | The second state of a stop that lives: leaves moved, flames lower | Same as the pictures |
| `stonelabskin-scroll-computer.mp4`, `stonelabskin-scroll-phone.mp4` | The whole walk as a film, 79 and 84 seconds, 1600 by 900 and 780 by 1688. **Not in this package: sent beside it** | To show the clinic. Make new ones with `checks/film_page.py` once the final pictures are in |

**Once the real clinic exists**, the honest version of this is a photograph at every stop, in the same light, in the still state. The camera move itself needs the place in 3D: it can be rebuilt from a floor plan and photographs in the same scripts.

## 3. Models

| File | What | Status |
|---|---|---|
| `assets/models/serum.glb`, `cleanser`, `essence`, `cream`, `daycream` | Web models, about 100 KB each | Ready; replace with real packaging |
| `blender/` | Every script, texture and cloth mesh | Ready |

## 4. Icons and marks

`assets/icons/`: search, heart, bag, x, plus, minus, prev, next, down, pause, menu, list, cal, clock, pin, phone, chat, mail, sliders, truck, card, check, turn, bank, hash. The mark: `mark-1` to `mark-5` and `mark-full`. All drawn for this project.

Still to add from the owners' brand pages: Paystack, Flutterwave, Visa, Mastercard, Verve, WhatsApp, Instagram, TikTok, Facebook.

## 5. Fonts

| File | Family | Weight | Size | Licence |
|---|---|---|---|---|
| `belleza-400.woff2` | Belleza | 400 | 11 KB | OFL |
| `brygada1918-var.woff2` | Brygada 1918 | 400 to 600 | 34 KB | OFL |
| `brygada1918-italic-var.woff2` | Brygada 1918 italic | 400 to 600 | 36 KB | OFL |
| `commissioner-var.woff2` | Commissioner | 300 to 700 | 46 KB | OFL |

Commissioner and Brygada cover Latin, ₦, and the dotted and accented letters of Yoruba and Igbo. No chosen font has the hooked Hausa letters (Ɓ, Ɗ, Ƙ); those fall back to the phone's own font, which is readable but not matched. Originals and licence texts are in `assets/fonts/`. Load the italic only on pages that use it.

## 6. Photographs the clinic must supply

**These matter more than anything in section 1.** A clinic is chosen because of its people. The design has a marked place for each picture, with the crop already set.

**For all of them:** daylight from one side, no flash, no filter, no retouching of skin. A recent phone on a tripod is enough. Book one morning.

| # | Shot | Frame | Notes |
|---|---|---|---|
| 1 | Lead practitioner | 4:5, half length | Plain pale wall, window at the left. Looking at the camera or at work |
| 2 | Each team member | 4:5 | Same place, same light, same distance as the lead |
| 3 | The main room | 16:9 with the left third empty, and 2:3 upright with the top third empty | Same view as `hero_room`, so it drops straight in |
| 4 | The same room after dark | Same tripod position | Lamps and candles only. Then the carousel goes from day to evening for real |
| 5 | The lamp from the pillow | 16:9 and 2:3 | Lie down and photograph what a client sees |
| 6 | Each treatment, on its tray | 4:5 | The tools just before they are used |
| 7 | Hands at work | 4:5, one for each treatment | Gloved or washed hands, the client's face out of frame. **Signed release for everyone who can be recognised** |
| 8 | Street entrance | 4:5 | So people can find it |
| 9 | Each product | 4:5, on pale green | Or send packaging and artwork, and render it |
| 10 | Results | 4:5, in pairs | Written consent that can be withdrawn; same room, lamp, distance and angle; both dates; the treatment; number of sessions |
| 11 | Six for Instagram | Mixed | Replaced by the feed if the API is connected |

## 7. If something has to be generated instead

Prefer Blender: it is the same room every time. For a still life that is not worth modelling, an image tool can be used with this frame of words, and **never for people, results, the team or the real premises**:

> Photograph of [object] on a slab of banded green onyx, one tall window at the left with leaves outside, soft dappled light, deep shadow at the right, white plaster behind, 85 mm lens, f/4, large empty area at [side], natural imperfections, no text, no people.

Mark every generated picture in the CMS with `kind: material`, so it can never appear as a result.
