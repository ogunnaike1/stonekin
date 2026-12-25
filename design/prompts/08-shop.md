Phase 8, the shop. Give me a plan first and wait. Do it in two sessions.

**Session one: shelf.** Open design/reference/shop.html, product.html, wishlist.html, board-quick-view.html, board-search.html and board-filter.html. Read document B, "Shop, product, bag, checkout", and document F, section 6.
- Layer, filters, sort and page live in the address. Grid: middle column drops by the step. Two columns on phones, round add button on each picture.
- Set builder and layering guide on the shop page.
- Skin type filter and ingredients panel appear only when their "checked" date is set. No stars anywhere until approved reviews exist.
- Sold out: picture faded, button becomes "Tell me when it's back" and works.
- Turn it around: read document E, "The live 3D view", and design/viewer/turn.js. Loaded on press with next/dynamic, no server rendering. Keep the clean plate, the camera that matches the still, the glass edge shader, and drawing only when something moves. Free all memory on leaving. If WebGL is missing, say so in the button and stay on the pictures.

**Session two: bag and checkout.** Open design/reference/bag.html, board-bag-drawer.html, checkout.html and confirmed.html. Read document G, sections 4 and 5.
- One Zustand store: variant ids and quantities, kept on the device. Names, prices and stock are read from the server when the bag opens. Say so if a price changed.
- Checkout on one page: contact, how it should reach you, payment. "Collect at your appointment" first when this device knows of a visit; it sends the visit's private link, never its number.
- Delivery by state with a landmark field. Nigerian phone numbers accepted in any common form.
- create_order(), then the payment path you already built for deposits.
- Order page by token, with tracking. Receipt by email.

Then run every line of "Shop" in document J, section 8.
