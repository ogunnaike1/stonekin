# I. Content and data the clinic must supply

Nothing in the design states a price, a time, an ingredient, a claim, a result, a review, a credential or an address. Where one is needed there is a marked gap: a dashed underline, `₦00,000`, `00 min`, or a striped picture box with shot instructions. **Every gap must be filled or removed before launch.** The build check in document J refuses to publish a page that still has one.

## 1. What to ask for first

These block the build. Ask in week one.

| # | Item | Why it blocks |
|---|---|---|
| 1 | **Treatment list** with minutes, price and deposit | Treatments, booking |
| 2 | **Which treatments need a skin check or a patch test first**, and how many hours before | A visitor must not be able to book these directly. This is a safety matter |
| 3 | **Who does what, on which days and hours**, and any machine or room there is only one of | Free times |
| 4 | Business name as registered, address, phone, WhatsApp, email, hours | Footer, receipts, map, Paystack |
| 5 | Lead practitioner: name, training, registration body and number | The page people look at before they book |
| 6 | Paystack account, verified | Deposits |
| 7 | Rules for moving, cancelling, lateness and deposits | Booking, policies |
| 8 | Domain, and access to its DNS | Email that does not land in spam |

The shop can open later than the clinic. If it is ready at the same time, it also needs the final product list with prices, stock and **a NAFDAC number for every cosmetic**, and delivery prices by state.

## 2. The full list

### Clinic
- [ ] Logo, if one exists. The design uses the name set in Belleza and the five-line mark
- [ ] Story, 120 to 160 words: where it started, who started it, what it does differently
- [ ] One announcement for the top bar
- [ ] Social links; Google Business Profile
- [ ] Is it registered as a clinic, a spa or a beauty business? It decides which words the site may use

### Each treatment
- [ ] Name, one line, which of the nine kinds
- [ ] Minutes, and tidy-up minutes after it
- [ ] Price and deposit, or "price after a skin check"
- [ ] The session as steps with minutes. The page draws them to scale
- [ ] **How deep it works**, 1 to 5, approved by the lead practitioner (document A, section 1)
- [ ] Good for, and **not for**: written by the lead practitioner
- [ ] Skin check first: yes or no. Patch test: how many hours before
- [ ] How to prepare; what to do tonight, tomorrow and this week; when to call
- [ ] Who does it
- [ ] Machine name and model for laser and devices, and its certificate

### People
- [ ] Lead practitioner: letter of 90 to 130 words, training, registration, year of first practice, portrait
- [ ] Team: name, role, training, portrait
- [ ] Copies of the certificates, kept on file
- [ ] **The four house rules** on the home and about pages are proposals: we look first; a patch test when it matters; clean every time; a name you can check. The clinic confirms each one is true every day, or it comes off

### Each product

| Field | Format | Rule |
|---|---|---|
| Name | 1 to 3 words | |
| Layer | 1 to 5 | Which step it is |
| Type line | Up to 6 words | "Gel wash for face and neck" |
| Summary | Two sentences | What it is, what it feels like. No results promised |
| Sizes, prices | ml or g, ₦ | A "was" price only if it was really sold at that price |
| Stock | Number per size | |
| Benefits | 3 to 5 lines | Each with proof on file, or left out |
| Directions | 2 to 4 steps | Including after which treatments to wait |
| Ingredients | Full INCI list | Typed from the pack, checked by a second person, then ticked |
| Skin types | From a fixed list | Only if the maker confirms them |
| Warnings | As on the label | Shown above ingredients |
| NAFDAC number | As on the certificate | |
| Best before, or months after opening | | |
| Packaging | Sizes and label artwork | For the 3D models |

### Proof
- [ ] Reviews: only from a completed visit or a paid order. The system asks for them 3 days after a visit and 14 days after delivery
- [ ] Results: signed consent that can be withdrawn, both photographs, both dates, treatment, number of sessions
- [ ] Any number shown as a statistic: what was counted, by whom, between which dates

### Rules and policies
- [ ] Bookings: moving, cancelling, lateness, deposits, age limits, when a treatment can be refused
- [ ] Delivery areas, prices, days; what happens to a damaged parcel; returns and opened products
- [ ] Privacy, terms, cookies, reviewed by a lawyer
- [ ] Is the price shown with VAT?
- [ ] Answers to the questions listed on the contact, treatment and spa pages

## 3. Nigerian rules that shape the content

I am not a lawyer. These are the points to put to one.

- **Who may do what.** Laser, peels and injectables may need a registered professional and a licensed facility. Ask which body the clinic answers to, in which state, and print the registration number on the site.
- **Health notes** taken at booking are sensitive personal data under the Nigeria Data Protection Act 2023. The design asks for separate consent, keeps them apart, and deletes them on a date. Client photographs are the same kind of data: written consent, a private folder, and a way to withdraw.
- **Claims.** Words about curing or treating a condition turn a beauty service or a cosmetic into a medical claim. Describe what happens in the room instead.
- **Product registration.** NAFDAC controls cosmetics sold in Nigeria, and its regulations tie advertising to registration. So a product needs its number before it goes live. The database enforces this. ([NAFDAC draft advertisement regulations](https://www.nafdac.gov.ng/wp-content/uploads/Files/Resources/Regulations/DRAFT_REGULATIONS/Cosmetics-Advertisement-Regulations-2018.-edited.docx), [list of current regulations](https://nafdac.gov.ng/?p=1628))
- **Adverts may need approval too.** The same regulations ask for the agency's approval of an advertisement. Ask an adviser whether product pages and Instagram posts count.
- **Lightening ingredients.** The 2019 regulations prohibit more than 2% hydroquinone, or 1% combined with other lighteners. NAFDAC's own guidance also names mercury and corticosteroids in body creams. ([2019 regulations](https://www.policyvault.africa/wp-content/uploads/policy/NGA306.pdf), [NAFDAC questions](https://nafdac.gov.ng/?p=4734))
- **Prescription medicines** such as tretinoin should not be sold as cosmetics. Your reference site lists one; check it.

**Copy guard.** `lib/copy-guard.ts` checks treatment, product and gallery text when staff save. It warns on: cure, heal, treat (followed by a condition), guaranteed, permanent, clinically proven, dermatologist approved, 100%, instant, miracle, painless, no side effects, bleaching, whitening. It warns and explains; the owner decides.

## 4. How gaps look

| Gap | In the design | In the finished site |
|---|---|---|
| Text to supply | Dashed underline | Section hidden; warning in the build log |
| Price, minutes | `₦00,000`, `00 min`, dashed | Treatment or product cannot be published |
| Picture | Striped box with instructions | Section hidden |
| Depth levels | "Lead practitioner to approve this section" | Section and filter hidden until approved |
| Hour and session | "Sample timings" | Real steps, or hidden |
| House rules | "Proposed. The clinic confirms each one" | Only the confirmed ones |
| Reviews | Grey lines | Section hidden until three are approved |
| Results | Stone slider, labelled as stone; six empty frames | Stays as stone until a consented pair exists |
| Skin type filter | "Shown once the brand confirms" | Hidden |
| Map | Contour drawing | Real map loads on tap |

## 5. Words already written

Interface text in the reference pages is final unless the clinic objects: headlines, buttons, form labels, hints, errors, empty states, confirmation text. Keep it as written. It is short on purpose and each line says what happens next.
