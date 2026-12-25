(() => {
  const { $, $$, calm } = SLS;
  /* treatments: find by word or by depth */
  const find = $("[data-tfind]");
  if (find) {
    let lev = 0;
    const run = () => {
      const w = find.value.trim().toLowerCase();
      let any = 0;
      $$(".mcat").forEach((s) => {
        const text = s.textContent.toLowerCase(),
          on = (!lev || +s.dataset.d === lev || s.dataset.d === "0") && (!w || text.includes(w));
        s.hidden = !on;
        $(`.mnav a[href="#${s.id}"]`).hidden = !on;
        any += on;
      });
      $(".mnone").hidden = !!any;
    };
    find.addEventListener("input", run);
    $$("[data-level]").forEach((b) =>
      b.addEventListener("click", () => {
        lev = +b.dataset.level;
        run();
      }),
    );
  }
  /* add one treatment or several. The tray says how many and goes on to one visit */
  const tray = $(".tray"),
    picked = new Set();
  $$("[data-addt]").forEach((b) =>
    b.addEventListener("click", () => {
      const n = b.dataset.addt,
        on = !picked.has(n);
      on ? picked.add(n) : picked.delete(n);
      b.setAttribute("aria-pressed", on);
      b.classList.toggle("hole--fill", on);
      $("path", b).setAttribute("d", on ? "M3.5 10.5l4.5 4.5 9-10" : "M10 3v14M3 10h14");
      b.setAttribute("aria-label", `${on ? "Remove" : "Add"} ${n}${on ? " from" : ", to"} your booking`);
      const k = picked.size;
      const was = tray.hidden;
      tray.hidden = !k;
      document.body.classList.toggle("tray-on", !!k);
      $("[data-trayn]").textContent = `${k} treatment${k === 1 ? "" : "s"}`;
      $("[data-traylist]").textContent = [...picked].slice(-2).join(" and ") + (k > 2 ? `, and ${k - 2} more` : "");
      if (was && k && !calm.matches)
        tray.animate([{ transform: "translateY(140%)" }, { transform: "none" }], {
          duration: 420,
          easing: "cubic-bezier(.16,.84,.28,1)",
        });
    }),
  );
  /* the sticky list shows where you are */
  const cats = $$(".mcat");
  if (cats.length) {
    const io = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (e.isIntersecting)
            $$(".mnav a:not(.btn)").forEach((a) =>
              a.getAttribute("href") === "#" + e.target.id
                ? a.setAttribute("aria-current", "true")
                : a.removeAttribute("aria-current"),
            );
        }),
      { rootMargin: "-30% 0px -60% 0px" },
    );
    cats.forEach((c) => io.observe(c));
  }
  /* an afternoon at the spa: each treatment lays its own length into the bar */
  const bar = $(".aft__bar");
  if (bar) {
    const draw = (first) => {
      let sum = 0;
      const on = $$(".aft__b[aria-pressed=true]");
      bar.replaceChildren(
        ...on.map((b) => {
          sum += +b.dataset.min;
          const i = document.createElement("i");
          i.style.cssText = `flex:${b.dataset.min} 1 0;background-image:url(img/cap${b.dataset.band}_band.webp)`;
          if (!first && !calm.matches)
            i.animate([{ transform: "scaleX(.2)" }, { transform: "none" }], {
              duration: 520,
              easing: "cubic-bezier(.16,.84,.28,1)",
            });
          return i;
        }),
      );
      const h = Math.floor(sum / 60),
        m = sum % 60;
      $("[data-aft]").textContent = sum
        ? [h && `${h} hour${h > 1 ? "s" : ""}`, m && `${m} minutes`].filter(Boolean).join(" ")
        : "Pick something";
    };
    $$(".aft__b").forEach((b) =>
      b.addEventListener("click", () => {
        const on = b.getAttribute("aria-pressed") !== "true";
        b.setAttribute("aria-pressed", on);
        const o = $(".hole", b);
        o.classList.toggle("hole--light", on);
        $("path", o).setAttribute("d", on ? "M3.5 10.5l4.5 4.5 9-10" : "M10 3v14M3 10h14");
        draw();
      }),
    );
    draw(true);
  }
  /* gallery: show one kind */
  $$("[data-gkind]").forEach((b) =>
    b.addEventListener("click", () => {
      const k = b.dataset.gkind;
      $(".masonry").classList.toggle("is-few", !!k);
      $$(".masonry figure").forEach((f) => (f.hidden = !!k && f.dataset.kind !== k));
    }),
  );
})();
