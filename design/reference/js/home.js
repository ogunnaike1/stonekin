(() => {
  const { $, $$, calm } = SLS;
  /* the hour is laid down once, bed by bed */
  const hb = $(".hourbar");
  if (hb && !calm.matches) {
    hb.classList.add("pre");
    new IntersectionObserver(
      ([e], o) => {
        if (e.isIntersecting) {
          hb.classList.remove("pre");
          o.disconnect();
        }
      },
      { rootMargin: "0px 0px -22% 0px" },
    ).observe(hb);
  }
})();
