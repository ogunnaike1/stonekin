Phase 1, the design system. Read design/docs/A-brand-identity.md in full and design/docs/F-components.md, sections 1 and 2. Open design/reference/styleguide.html and design/reference/css/components.css.

Build every component in those two sections, on a private page at /kit.

Take care with:
- Button: the eucalyptus fill rises from below on hover. Loading keeps its width and uses words.
- BrokenLink: two line segments, the second 4 px lower; the break moves on hover.
- Mark: five lines, one thick. It reads as depth (from the top) or as layer (from the bottom); 0 shows all five thick. It has an accessible name: "Works at: outer skin".
- StoneBar: beds as long as their minutes, lying down or standing up. The words wrap; the lengths never change to fit them.
- StoneStack: five see-through pictures stacked by percentage; opens at a level, or drops one stone.
- Fault: two halves, a join, a break at any percentage, rise or fall; slips once when it comes into view.
- Plate: clear face, rim, 5 px green edge. Square.
- Field: label above, hint, error with icon, joined with aria-describedby.
- ToSupply: dashed underline in development; in production it renders nothing and logs.

Show every variant and state on /kit, on light and on dark. Compare with the styleguide at three widths. Run axe. List any difference you could not close.
