(() => {
  const { $, $$ } = SLS;
  const dd = $$(".bk__sum dd");
  document.addEventListener("click", (e) => {
    const d = e.target.closest("[data-pick=day]"),
      s = e.target.closest("[data-pick=slot]");
    if (d && dd[1]) {
      const t = d.getAttribute("aria-label");
      dd[1].textContent = t;
      const h = $(".slots h2");
      if (h) h.textContent = t;
    }
    if (s && dd[2]) dd[2].textContent = s.textContent + ", Lagos time";
  });
  /* one treatment or several for the same visit. "Not sure yet" stands alone */
  const items = $$(".pickt__i"),
    next = $(".bk__nav .btn");
  items.forEach((l) =>
    l.addEventListener("change", () => {
      const alone = l.classList.contains("pickt__i--w"),
        on = $("input", l).checked;
      if (on)
        items.forEach((x) => {
          if (x !== l && (alone || x.classList.contains("pickt__i--w"))) $("input", x).checked = false;
        });
      items.forEach((x) => x.classList.toggle("on", $("input", x).checked));
      const got = items.filter((x) => $("input", x).checked);
      dd[0].textContent =
        got
          .map((x) =>
            x.classList.contains("pickt__i--w")
              ? "Skin check"
              : x.hasAttribute("data-check")
                ? `Skin check for ${$(".d-s", x).textContent.toLowerCase()}`
                : $(".d-s", x).textContent,
          )
          .join(", ") || "Not chosen yet";
      dd[0].classList.toggle("none", !got.length);
      $(".pickt__n").hidden = !got.some((x) => x.hasAttribute("data-check"));
      next.toggleAttribute("data-off", !got.length);
      next.setAttribute("aria-disabled", !got.length);
      if (got.length) $(".bk__pic").src = $("img", got.at(-1)).src;
    }),
  );
  next?.addEventListener("click", (e) => {
    if (next.hasAttribute("data-off")) {
      e.preventDefault();
      next.textContent = "Pick a treatment first";
      setTimeout(() => (next.textContent = "Next: pick a day"), 2200);
    }
  });
})();
