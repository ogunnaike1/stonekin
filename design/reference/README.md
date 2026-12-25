# The design as working pages

Plain HTML, CSS and JavaScript, no framework. Read it for structure, sizes and timing; do not copy it into the app.

```bash
npx serve .        # then open the address it prints
```

Serve it, do not open the files straight from the folder: a browser will not let a page read its own pictures from a disk, so the home page would show stills instead of the walk.

- `screens.html` is an index of every page and overlay. It is not part of the website.
- `board-*.html` show menus, drawers and sheets already open.
- A dashed underline, `₦00,000` or a striped box marks something the clinic still has to supply.
- `src/` holds the small build script and page sources, if you prefer to change those: `node src/build.mjs`.

| File | What it does |
|---|---|
| `css/tokens.css` | Colours, type, spacing, easing |
| `css/base.css` | Type classes, layout helpers, page change |
| `css/components.css` | Buttons, header, cards, dock, footer |
| `css/journey.css` | Home |
| `css/pages.css` | Parts that home shares with other pages |
| `css/inner.css` | All other pages and overlays |
| `js/site.js` | Header, menus, overlays, fault lines, core index, sliders |
| `js/hero.js` | The shear carousel |
| `js/clinic.js` | Treatment search, depth filter, the tray, the spa afternoon, gallery |
| `js/journey.js` | The walk down the home page. Read this one first |
| `js/home.js` | Before and after, the hour, small things on the home page |
| `js/set.js` | Build your own five |
| `js/shop.js` | Gallery, buy bar, opening the 3D view |
| `js/book.js` | One treatment or several, calendar and times |
| `js/turn.js` | The 3D view, built from `viewer/turn.js` |
