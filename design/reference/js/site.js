/* Shared behaviour for the design reference. Plain script on purpose: read it for timing and logic, then rebuild as components. */
(() => {
  const $ = (s, r = document) => r.querySelector(s),
    $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  window.SLS = { $, $$, calm };

  /* header: transparent over the hero, a glass plate after 60 px */
  const head = $(".head");
  const stick = () => head && head.classList.toggle("is-stuck", scrollY > 60 + ($(".bar")?.offsetHeight || 0));
  addEventListener("scroll", stick, { passive: true });
  stick();

  /* mega menu: opens on hover after 90 ms or on click, closes on leave, Escape or focus leaving */
  let megaT, open;
  const closeMega = () => {
    $(".mega")?.remove();
    $$(".nav .open").forEach((a) => {
      a.classList.remove("open");
      a.setAttribute("aria-expanded", "false");
    });
    head?.classList.remove("has-mega");
    open = null;
  };
  const openMega = (a) => {
    const k = a.dataset.mega;
    if (open === k) return;
    closeMega();
    const t = $(`template[data-mega-tpl="${k}"]`);
    if (!t) return;
    $(".head__in").append(t.content.cloneNode(true));
    a.classList.add("open");
    a.setAttribute("aria-expanded", "true");
    head.classList.add("has-mega");
    open = k;
    const m = $(".mega");
    if (!calm.matches)
      m.animate([{ clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0% 0)" }], {
        duration: 420,
        easing: "cubic-bezier(.16,.84,.28,1)",
      });
  };
  $$(".nav [data-mega]").forEach((a) => {
    a.setAttribute("aria-expanded", "false");
    a.addEventListener("pointerenter", () => {
      clearTimeout(megaT);
      megaT = setTimeout(() => openMega(a), 90);
    });
    a.addEventListener("click", (e) => {
      if (matchMedia("(hover:none)").matches && open !== a.dataset.mega) {
        e.preventDefault();
        openMega(a);
      }
    });
    a.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        openMega(a);
        $(".mega a")?.focus();
      }
    });
  });
  $(".head__in")?.addEventListener("pointerleave", () => {
    clearTimeout(megaT);
    megaT = setTimeout(closeMega, 160);
  });
  $(".head__in")?.addEventListener("pointerenter", () => clearTimeout(megaT));
  $$(".nav a:not([data-mega])").forEach((a) =>
    a.addEventListener("pointerenter", () => {
      clearTimeout(megaT);
      megaT = setTimeout(closeMega, 120);
    }),
  );

  /* overlays: bag, search, menu, quick view. One at a time, focus trapped, Escape closes, focus returns. */
  let last;
  const shut = () => {
    const o = $(".overlay");
    if (!o) return;
    const p = o.lastElementChild,
      done = () => {
        o.remove();
        document.documentElement.style.overflow = "";
        last?.focus?.();
      };
    if (calm.matches || !p.dataset.from) return done();
    p.animate([{ transform: "none" }, { transform: p.dataset.from }], {
      duration: 260,
      easing: "cubic-bezier(.3,0,.2,1)",
      fill: "forwards",
    }).onfinish = done;
  };
  const show = (id, from) => {
    const t = $("#tpl-" + id);
    if (!t) return false;
    last = from || document.activeElement;
    $(".overlay")?.remove();
    const o = document.createElement("div");
    o.className = "overlay";
    o.append(t.content.cloneNode(true));
    document.body.append(o);
    document.documentElement.style.overflow = "hidden";
    const p = o.lastElementChild;
    if (!calm.matches) {
      if (p.matches(".beds"))
        $$(".beds>*", o).forEach((b, i) =>
          b.animate([{ transform: `translateX(${i % 2 ? 102 : -102}%)` }, { transform: "none" }], {
            duration: 520 + i * 40,
            delay: i * 28,
            easing: "cubic-bezier(.16,.84,.28,1)",
            fill: "backwards",
          }),
        );
      else if (p.dataset.from)
        p.animate([{ transform: p.dataset.from }, { transform: "none" }], {
          duration: 480,
          easing: "cubic-bezier(.16,.84,.28,1)",
        });
    }
    ($("[data-first]", o) || $("button,a,input", p))?.focus({ preventScroll: true });
    return true;
  };
  window.SLS.show = show;
  document.addEventListener("click", (e) => {
    const o = e.target.closest("[data-open]");
    if (o && show(o.dataset.open, o)) return e.preventDefault();
    if (e.target.closest("[data-close]") || e.target.matches(".veil")) {
      e.preventDefault();
      return shut();
    }
    const w = e.target.closest(".pc__wish,[data-wish]");
    if (w) {
      const on = w.getAttribute("aria-pressed") !== "true";
      w.setAttribute("aria-pressed", on);
      if (!calm.matches) w.animate([{ scale: 1 }, { scale: 1.22 }, { scale: 1 }], 320);
      return;
    }
    const q = e.target.closest("[data-quick]");
    if (q) return show("quick", q);
    const a = e.target.closest("[data-add],[data-addset]");
    if (a) {
      e.preventDefault();
      $$(".count b").forEach((b) => (b.textContent = +b.textContent + (+a.dataset.addset ? 4 : 1)));
      show("bag", a) || a.classList.add("added");
    }
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      shut();
      closeMega();
    }
    const o = $(".overlay");
    if (e.key === "Tab" && o) {
      const f = $$("a[href],button:not([disabled]),input,select,textarea", o).filter((x) => x.offsetParent);
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) {
        e.preventDefault();
        f.at(-1).focus();
      } else if (!e.shiftKey && document.activeElement === f.at(-1)) {
        e.preventDefault();
        f[0].focus();
      }
    }
  });
  document.addEventListener("click", (e) => {
    const b = e.target.closest(".qty button");
    if (!b) return;
    const s = b.parentElement.querySelector("output");
    s.textContent = Math.max(1, Math.min(9, +s.textContent + (b.dataset.d === "-" ? -1 : 1)));
  });
  $$("form[data-demo]").forEach((f) =>
    f.addEventListener("submit", (e) => {
      e.preventDefault();
      f.querySelector("button").textContent = "Check your inbox";
    }),
  );

  /* fault lines slip once, as they come into view */
  if (!calm.matches && "IntersectionObserver" in window) {
    const fo = new IntersectionObserver(
      (es) =>
        es.forEach((x) => {
          if (x.isIntersecting) {
            x.target.classList.remove("pre");
            fo.unobserve(x.target);
          }
        }),
      { rootMargin: "0px 0px -18% 0px" },
    );
    $$(".fault").forEach((f) => {
      if (f.getBoundingClientRect().top > innerHeight) {
        f.classList.add("pre");
        fo.observe(f);
      }
    });
  }

  /* the session core is laid down bed by bed, once */
  const ses = $(".sess__core");
  if (ses && !calm.matches) {
    ses.classList.add("pre");
    new IntersectionObserver(
      ([e], o) => {
        if (e.isIntersecting) {
          ses.classList.remove("pre");
          o.disconnect();
        }
      },
      { rootMargin: "0px 0px -25% 0px" },
    ).observe(ses);
  }

  /* core index: each bed is as tall as its section really is */
  const cx = $(".coreix");
  if (cx) {
    const links = $$("a", cx),
      mark = $("i", cx),
      secs = links.map((l) => $(l.hash));
    const size = () => links.forEach((l, i) => secs[i] && (l.style.flexGrow = secs[i].offsetHeight));
    size();
    addEventListener("resize", size);
    addEventListener("load", size);
    const mv = () => {
      const m = document.documentElement.scrollHeight - innerHeight;
      mark.style.top = `calc(${(m ? scrollY / m : 0) * 100}% - 1.5px)`;
    };
    addEventListener("scroll", mv, { passive: true });
    mv();
  }

  /* before and after */
  $$("[data-ba]").forEach((b) => {
    const r = $("input", b),
      set = (v) => {
        v = Math.max(0, Math.min(100, v));
        b.style.setProperty("--x", v + "%");
        r.value = v;
      };
    r.addEventListener("input", () => set(+r.value));
    const at = (e) => {
      const k = b.getBoundingClientRect();
      set(((e.clientX - k.left) / k.width) * 100);
    };
    b.addEventListener("pointerdown", (e) => {
      b.setPointerCapture(e.pointerId);
      at(e);
      b.addEventListener("pointermove", at);
    });
    const end = () => b.removeEventListener("pointermove", at);
    b.addEventListener("pointerup", end);
    b.addEventListener("pointercancel", end);
  });

  /* gallery viewer: click a picture, then arrows, keys or a swipe */
  const pics = $$("[data-lightbox]");
  let at = 0;
  const look = (k) => {
    at = (k + pics.length) % pics.length;
    const b = pics[at],
      im = $("[data-lookimg]");
    if (!im) return;
    im.src = `img/${b.dataset.lightbox}.webp`;
    im.alt = $("img", b).alt;
    $("[data-looktext]").textContent = `${$("img", b).alt}, ${at + 1} of ${pics.length}`;
  };
  pics.forEach((b, k) =>
    b.addEventListener("click", () => {
      show("look", b);
      look(k);
    }),
  );
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-look]");
    if (b) look(at + +b.dataset.look);
  });
  document.addEventListener("keydown", (e) => {
    if ($(".look")) {
      if (e.key === "ArrowRight") look(at + 1);
      if (e.key === "ArrowLeft") look(at - 1);
    }
  });

  /* round arrows lean towards the pointer, by 6 px at most. Mouse only. */
  if (!calm.matches && matchMedia("(hover:hover) and (pointer:fine)").matches)
    $$("[data-prev],[data-next],.revs .hole,[data-turn]").forEach((b) => {
      b.style.transition = "transform 420ms cubic-bezier(.16,.84,.28,1), background-color 280ms, color 280ms";
      b.addEventListener("pointermove", (e) => {
        const r = b.getBoundingClientRect();
        b.style.transform = `translate(${((e.clientX - r.left) / r.width - 0.5) * 12}px,${((e.clientY - r.top) / r.height - 0.5) * 12}px)`;
      });
      b.addEventListener("pointerleave", () => (b.style.transform = ""));
    });

  /* toggles that only need a pressed state */
  document.addEventListener("click", (e) => {
    const c = e.target.closest("[data-pick]");
    if (!c) return;
    $$(`[data-pick="${c.dataset.pick}"]`).forEach((x) => {
      x.setAttribute("aria-pressed", x === c);
      x.classList.toggle("on", x === c);
    });
  });
  document.addEventListener("change", (e) => {
    const c = e.target.closest(".choice");
    if (c) $$(".choice", c.parentElement).forEach((x) => x.classList.toggle("on", x === c));
  });
})();
