(() => {
  "use strict";
  function fitHeroWord() {
    const el = document.getElementById("hero-word");
    if (!el) return;
    el.style.fontSize = "40px";
    const w = el.getBoundingClientRect().width || el.scrollWidth;
    const avail = Math.max(document.documentElement.clientWidth, window.innerWidth || 0) * 0.95;
    if (w > 0) el.style.fontSize = (40 * avail / w) + "px";
  }
  fitHeroWord();
  window.addEventListener("resize", fitHeroWord);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitHeroWord);

  function animateLogo(root) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (root.classList.contains("is-anim")) return;
    root.classList.add("is-anim");
    const pixels = root.querySelectorAll(".logo-px");
    pixels.forEach(function (px) {
      const isNorth = px.classList.contains("logo-px-north");
      const ang = Math.random() * Math.PI * 2;
      const d = 6 + Math.random() * 10;
      const x = Math.cos(ang) * d;
      const y = isNorth ? -8 - Math.random() * 4 : Math.sin(ang) * d;
      px.style.transform = "translate(" + x + "px," + y + "px)";
    });
    setTimeout(function () {
      pixels.forEach(function (px) { px.style.transform = ""; });
      setTimeout(function () { root.classList.remove("is-anim"); }, 520);
    }, 420);
  }
  document.querySelectorAll(".logo-btn").forEach(function (btn) {
    btn.addEventListener("pointerenter", function () { animateLogo(btn); });
    btn.addEventListener("click", function (e) {
      animateLogo(btn);
    });
  });

  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const menuBtn = document.getElementById("menu-btn");
  const menuPanel = document.getElementById("menu-panel");
  function menu(open) {
    menuPanel.classList.toggle("hidden", !open);
    menuPanel.classList.toggle("flex", open);
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
  }
  menuBtn.addEventListener("click", () => menu(menuBtn.getAttribute("aria-expanded") !== "true"));
  document.addEventListener("click", e => {
    if (!menuBtn.contains(e.target)) menu(false);
  });
  document.addEventListener("keydown", e => {
    if (e.key === "Escape" && menuBtn.getAttribute("aria-expanded") === "true") {
      menu(false);
      menuBtn.focus();
    }
  });
  matchMedia("(min-width: 768px)").addEventListener("change", () => menu(false));

  (function heroSlideshow() {
    const hero = document.getElementById("inicio");
    const slides = Array.from(hero.querySelectorAll(".hero-slide"));
    const caption = document.getElementById("hero-slide-label");
    const toggle = document.getElementById("pn-pause");
    let active = 0, timer, busy = false, visible = true;
    let paused = reducedMotion.matches || !!navigator.connection?.saveData;
    function schedule() {
      clearTimeout(timer);
      const still = paused || document.hidden || !visible;
      hero.classList.toggle("is-still", still);
      toggle.setAttribute("aria-label", paused ? "Reproducir fotos" : "Pausar fotos");
      if (!still && !busy) timer = setTimeout(() => next(false), 5800);
    }
    async function next(manual) {
      if (busy) return;
      clearTimeout(timer);
      busy = true;
      for (let step = 1; step < slides.length; step++) {
        const dest = (active + step) % slides.length;
        const slide = slides[dest];
        const template = slide.querySelector("template");
        if (template) template.replaceWith(template.content.cloneNode(true));
        const img = slide.querySelector("img");
        try { await img.decode(); } catch { if (!img.naturalWidth) continue; }
        if (!manual && (paused || !visible || document.hidden)) break;
        slides[active].classList.remove("is-active");
        slides[active].setAttribute("aria-hidden","true");
        slide.classList.add("is-active");
        slide.removeAttribute("aria-hidden");
        caption.textContent = slide.dataset.label;
        active = dest;
        break;
      }
      busy = false;
      schedule();
    }
    hero.querySelector(".pn-player").hidden = false;
    toggle.addEventListener("click", () => { paused = !paused; schedule(); });
    document.getElementById("pn-next").addEventListener("click", () => next(true));
    document.addEventListener("visibilitychange", schedule);
    reducedMotion.addEventListener("change", () => { paused = reducedMotion.matches; schedule(); });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(([e]) => { visible = e.isIntersecting; schedule(); }).observe(hero);
    }
    const first = slides[0].querySelector("img");
    first.addEventListener("error", () => next(true), {once:true});
    if (first.complete && !first.naturalWidth) next(true);
    schedule();
  })();

  (function fotosDeRubros() {
    const photos = document.querySelectorAll(".rubros-stage figure");
    function show(figure) {
      const template = figure.querySelector("template");
      if (template) template.replaceWith(template.content);
    }
    if (!("IntersectionObserver" in window)) return photos.forEach(show);
    const near = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          show(entry.target);
          near.unobserve(entry.target);
        }
      });
    }, { rootMargin: "360px 280px" });
    photos.forEach(figure => near.observe(figure));
  })();
  (function rubrosMotion() {
    const stage = document.querySelector(".rubros-stage");
    if (!stage || !("IntersectionObserver" in window) || reducedMotion.matches) return;
    const io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        const r = entry.boundingClientRect;
        stage.classList.remove("is-in", "is-leave-up", "is-leave-down");
        if (entry.isIntersecting) {
          stage.classList.add("is-in");
        } else if (r.top < 0) {
          stage.classList.add("is-leave-up");
        } else {
          stage.classList.add("is-leave-down");
        }
      });
    }, { threshold: [0, 0.12, 0.35], rootMargin: "0px 0px 0px 0px" });
    io.observe(stage);

    var rowA = document.querySelector(".mq-a");
    var rowB = document.querySelector(".mq-b");
    var ticking = false;
    function onScroll() {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        if (!stage.classList.contains("is-in")) { ticking = false; return; }
        var rect = stage.getBoundingClientRect();
        var p = (window.innerHeight - rect.top) / (window.innerHeight + rect.height || 1);
        var x = (p - 0.5) * 90;
        if (rowA) rowA.style.setProperty("--par", x + "px");
        if (rowB) rowB.style.setProperty("--par", (-x * 1.25) + "px");
        ticking = false;
      });
    }
    window.addEventListener("scroll", onScroll, { passive: true });

    onScroll();
  })();

  if ("IntersectionObserver" in window && !reducedMotion.matches) {
    const reveal = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          reveal.unobserve(entry.target);
        }
      });
    }, { threshold: 0, rootMargin: "0px 0px 64px 0px" });
    document.querySelectorAll(".reveal").forEach(el => reveal.observe(el));
    document.documentElement.classList.add("js");
  }
})();
