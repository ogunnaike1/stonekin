(() => {
  const { $, $$, calm } = SLS;
  /* phones: once the main button has gone up past the top, the buy bar slides in and the dock steps aside */
  const main = $("[data-mainbuy]");
  if (main && $(".buybar"))
    new IntersectionObserver(([e]) => document.body.classList.toggle("buy-on", !e.isIntersecting), {
      rootMargin: "0px 0px 1000000px 0px",
    }).observe(main); /* the huge bottom margin counts everything below as visible, so a jump past the button is noticed too */
  $$("[data-gal]").forEach((b, k) =>
    b.addEventListener("click", () => {
      $$("[data-gal]").forEach((x) => x.classList.toggle("on", x === b));
      const m = $("[data-galmain]");
      m.src = `img/${b.dataset.gal}.webp`;
      $(".gal__n").textContent = `${k + 1} of 4`;
      if (!calm.matches)
        m.animate([{ clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0 0)" }], {
          duration: 520,
          easing: "cubic-bezier(.16,.84,.28,1)",
        });
    }),
  );

  /* the live 3D view: fetched on the first press, thrown away on leaving */
  const tb = $("[data-turn]"),
    box = $(".gal__main");
  let api,
    busy = false;
  const ui = (on) => {
    box.classList.toggle("is-3d", on);
    $(".turn__ui")?.remove();
    if (!on) return;
    const d = document.createElement("div");
    d.className = "turn__ui";
    d.innerHTML =
      '<button class="btn btn--s" type="button" data-lid aria-pressed="false">Lift the cap</button><button class="btn btn--s btn--line" type="button" data-pics>Back to pictures</button>';
    box.append(d);
  };
  const leave = () => {
    api?.close();
    api = null;
    $(".turn")?.remove();
    ui(false);
    tb?.focus();
  };
  tb?.addEventListener("click", async () => {
    if (api || busy) return;
    busy = true;
    const label = tb.lastChild.textContent;
    tb.lastChild.textContent = "Loading 3D";
    tb.setAttribute("aria-busy", "true");
    const host = document.createElement("div");
    host.className = "turn";
    box.append(host);
    try {
      const m = await import(new URL("js/turn.js", document.baseURI).href);
      api = await m.open(host, { calm: calm.matches });
      ui(true);
      $(".turn__cv").focus({ preventScroll: true });
      if (!calm.matches) host.animate([{ opacity: 0 }, { opacity: 1 }], 320);
      window.TURN = api;
    } catch (err) {
      host.remove();
      tb.lastChild.textContent = "3D will not load here";
      setTimeout(() => {
        tb.lastChild.textContent = label;
      }, 3200);
      console.warn("3D view", err);
      busy = false;
      tb.removeAttribute("aria-busy");
      return;
    }
    tb.lastChild.textContent = label;
    tb.removeAttribute("aria-busy");
    busy = false;
  });
  box?.addEventListener("click", (e) => {
    if (e.target.closest("[data-pics]")) return leave();
    const l = e.target.closest("[data-lid]");
    if (l && api) {
      const up = l.getAttribute("aria-pressed") !== "true";
      l.setAttribute("aria-pressed", up);
      l.textContent = up ? "Close the bottle" : "Lift the cap";
      api.lift(up);
    }
  });
})();
