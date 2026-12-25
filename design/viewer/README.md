# The live 3D view

`turn.js` is the source of "Turn it around" on the product page. The built copy is `reference/js/turn.js`.

```bash
npm install && npm run build
```

```js
const view = await open(host, { id: 'serum', model: 'models/serum.glb', plate: 'img/plate_serum.webp', calm: false });
view.lift(true);     // raise the cap
view.close();        // give the memory back
```

`host` is an empty box in 4:5. `plate` is the photograph of the set without the bottle; `CAM` in the file holds the camera of each still, so the change from picture to model cannot be seen. To add a product: render its `plate_` scene, export its model, add one line to `CAM`.

In the Next.js build this becomes `TurnView`, loaded on press with `next/dynamic`. It may stay a plain module inside a client component, or be ported to React Three Fiber. Keep the clean plate, the matching camera, and drawing a frame only when something moves.
