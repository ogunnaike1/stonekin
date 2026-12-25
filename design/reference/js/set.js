(() => {
  const { $, $$ } = SLS;
  /* build the set: each step you keep adds its stone */
  const names = { 1: "Cleanser", 2: "Essence", 3: "Serum", 4: "Cream", 5: "Day cream" },
    icon = { on: "M3.5 10.5l4.5 4.5 9-10", off: "M10 3v14M3 10h14" };
  const sum = () => {
    const off = $$(".lay.is-off").map((l) => names[l.dataset.layer]),
      n = 5 - off.length,
      s = $(".order__sum");
    if (!s) return;
    $("[data-n]", s).textContent = `${n} of 5 layers`;
    $(".muted", s).textContent = !off.length
      ? "That is a full core"
      : off.length === 1
        ? `${off[0]} is still missing`
        : `${off.length} layers left out`;
    const b = $(".btn", s);
    b.textContent = n ? `Add ${n} to bag` : "Choose a layer";
    b.dataset.addset = 1;
  };
  $$(".lay").forEach((l) =>
    $(".hole", l).addEventListener("click", (e) => {
      const off = l.classList.toggle("is-off"),
        b = e.currentTarget;
      b.classList.toggle("hole--fill", !off);
      b.setAttribute("aria-pressed", !off);
      $("path", b).setAttribute("d", off ? icon.off : icon.on);
      $(`[data-cap="${l.dataset.layer}"]`)?.classList.toggle("off", off);
      sum();
    }),
  );
})();
