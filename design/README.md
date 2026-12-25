# STONELABSKIN design package

Everything Claude Code needs to build the site: the finished design as working pages, the rules behind it, the Blender source, and one prompt for each phase. A clinic and spa first, with a small shop beside it.

**The landing page is one camera journey**, from the first screen to the booking: into the treatment room, along the treatments, up to the lamp where day turns to evening, past the people and the shelf, out into the street. It runs in this package at draft quality. The scripts and the plan for the finest Cycles render on your MacBook are ready (document E, section 8).

**Look at it first**
- Working pages online: https://claude.ai/artifact/S35oeinoDuiowmqpcTboEB (add `screens.html` for the index of every screen)
- Boards you can edit: https://claude.ai/artifact/3wUG7MXiWvKjjn1FAFfryV
- Offline: `npx serve reference`, then open the address it prints. **Opened by double-click, the pages show but nothing moves in 3D**: browsers do not let a page read its own pictures from a folder

## Set up in VS Code

1. Make an empty folder for the project and open it in VS Code.
2. Unzip `stonelabskin-design.zip` inside it. You get one folder, `design`.
3. Move `design/CLAUDE.md` up to the project's root.
4. Start Claude Code and paste `design/prompts/00-setup.md`.
5. Check the result against the last line of that prompt, commit, start a new session, paste the next one.

```
stonelabskin/
  CLAUDE.md          rules Claude Code reads every time
  PROGRESS.md        Claude Code keeps this
  design/            this package
  app/ components/ lib/ ...   made in phase 0
```

Do not ask for the whole site in one go. There are thirteen phases, each ends with a check you can do yourself. The final render of the journey is a separate job with its own four prompts (`prompts/render/`); start it whenever the Mac has a free night. In phases 3, 5, 7 and 8 ask for the plan before the work. **The clinic can go live after phase 7**, with the shop hidden, if the products are not ready.

## What is in here

| Folder | What | Brief asked for |
|---|---|---|
| `docs/A-brand-identity.md` | Concept, mark, colour, type, glass, icons, pictures, voice | A |
| `docs/B-architecture.md` | Every page, menu, section, journey; the reference site feature by feature | B |
| `docs/C-visual-design.md` | How each page is laid out, with pictures | C |
| `docs/D-motion.md` | Every movement: trigger, time, easing, phone, reduced motion | D |
| `docs/E-blender-production.md` | The clinic, materials, light, the camera's road, **the final render step by step**, export | E |
| `docs/F-components.md` | Component list with states | F |
| `docs/G-technical.md` | Stack, database, booking, payments, security, budgets | G |
| `docs/H-asset-inventory.md` | Every picture, model, icon, font; what still has to be photographed | H |
| `docs/I-content-and-data.md` | Words, data shapes, what the clinic must supply | I |
| `docs/J-claude-code-brief.md` | The master brief, the order of work, tests | J |
| `docs/QA-audit.md` | The thirteen questions and the evidence | Phase 10 |
| `research/` | Links, pictures and notes from the research | Phase 1 |
| `prompts/` | Thirteen prompts, in order | |
| `reference/` | **The design as working pages.** 23 pages, 8 overlay boards | C |
| `mockups/` | Pictures of every page at 1440, 834 and 390 px | C |
| `tokens/` | `theme.css` for Tailwind 4, `tokens.json` for design tools | A |
| `supabase/` | The database, with tests you can run without an account | G |
| `blender/` | **In its own zip, `stonelabskin-blender.zip`**: every script, texture and cloth of the clinic. Its first command builds the place as two Blender files, day and night, to open and look round in. Unzip it here for the final render, or to change a picture. The site can be built without it | E |
| `viewer/` | Source of the live 3D view | D, E |
| `checks/` | The scripts the design was tested with. Point them at your built site with one word (`SITE=...`) | Phase 10 |
| `assets/` | Full-size pictures, web models, icons, original fonts with licences | H |

## What is real and what is a proposal

**Real:** the identity, the layouts, the motion, the 3D, the database rules, the research.

**Proposed, for the clinic to confirm:** how deep each treatment works, the four house rules, the sample timings, the nine treatment names (taken from the brief), the five products and their order, the words on the pages.

**Left open on purpose:** prices, minutes, ingredients, NAFDAC numbers, claims, reviews, results, the lead practitioner, the team, address, phone, opening hours. They show as a dashed line, `00 min` or `₦00,000`. In the build, `ToSupply` marks each one and production will not build while any remain.

**The pictures are illustrations** made in Blender: one clinic that does not exist yet. No photograph, stock image or generated person is used. Photographs of the real clinic replace them one by one, in the same frames; document H has the shot list.

## Ask the clinic for these first

They hold up the most work: the treatment list with minutes, prices and deposits; which treatments need a skin check or a patch test first; who does what and when; the lead practitioner's name, training and registration; address, phone and hours; the Paystack account. The full list is in document I.
