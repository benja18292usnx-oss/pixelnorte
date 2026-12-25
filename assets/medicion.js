(() => {
  "use strict";
  const ga = "G-FGRLFYDFSH";
  const clarityId = "";
  const base = new URL(".", location.href).pathname;
  const prefKey = "pixelnorte:metricas:v1:" + (clarityId || "ga");
  const banner = document.querySelector("#aviso-medicion");
  const details = document.querySelector("#privacidad");
  const root = document.documentElement;
  const storage = {
    get() { try { return localStorage.getItem(prefKey); } catch { return null; } },
    set(value) { try { localStorage.setItem(prefKey, value); } catch {} }
  };
  let enabled = false;

  function load(src) {
    const script = document.createElement("script");
    script.async = true;
    script.src = src;
    document.head.append(script);
  }

  function start() {
    if (enabled) return;
    enabled = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag("consent", "default", {
      analytics_storage: "granted", ad_storage: "denied",
      ad_user_data: "denied", ad_personalization: "denied"
    });
    window.gtag("set", {
      cookie_domain: "none",
      cookie_path: base,
      cookie_prefix: "pn",
      cookie_expires: 15552000
    });
    window.gtag("js", new Date());
    window.gtag("config", ga, {
      allow_google_signals: false,
      allow_ad_personalization_signals: false
    });
    load("https://www.googletagmanager.com/gtag/js?id=" + ga);

    if (clarityId) {
      window.clarity = window.clarity || function () {
        (window.clarity.q = window.clarity.q || []).push(arguments);
      };
      window.clarity("consentv2", { ad_Storage: "denied", analytics_Storage: "granted" });
      load("https://www.clarity.ms/tag/" + clarityId);
    }
  }

  function stop() {
    enabled = false;
    window["ga-disable-" + ga] = true;
    window.gtag("consent", "update", { analytics_storage: "denied" });
    if (clarityId && window.clarity) {
      window.clarity("consentv2", { ad_Storage: "denied", analytics_Storage: "denied" });
    }
    for (const pair of document.cookie.split(";")) {
      const name = pair.trim().split("=")[0];
      if (/^pn_+ga(?:_|$)/.test(name)) {
        document.cookie = name + "=; Max-Age=0; Path=" + base + "; SameSite=Lax; Secure";
      }
    }
    location.reload();
  }

  function measureBanner() {
    root.style.setProperty("--aviso", banner.hidden ? "0px" : banner.offsetHeight + "px");
  }

  function choose(accept) {
    storage.set(accept ? "si" : "no");
    if (details.open) details.close();
    banner.hidden = true;
    measureBanner();
    if (accept) start();
    else if (enabled) stop();
  }

  document.querySelectorAll("[data-medicion]").forEach(el => {
    el.addEventListener("click", () => choose(el.dataset.medicion === "si"));
  });
  document.querySelectorAll("[data-privacidad]").forEach(el => {
    el.hidden = false;
    el.addEventListener("click", () => {
      details.querySelector("[data-estado]").textContent = enabled
        ? "La medición está activada." : "La medición está desactivada.";
      details.showModal();
    });
  });

  document.addEventListener("click", event => {
    if (!enabled || event.defaultPrevented) return;
    const link = event.target.closest("a[data-wa]");
    if (!link || link.hostname !== "wa.me") return;
    window.gtag("event", "whatsapp_click", {
      send_to: ga,
      ubicacion: link.dataset.wa,
      plan: link.dataset.plan || "general"
    });
  });
  window.addEventListener("storage", event => {
    if (event.key === prefKey) location.reload();
  });
  window.addEventListener("pageshow", event => {
    if (event.persisted && (storage.get() === "si") !== enabled) location.reload();
  });

  document.querySelectorAll("[data-clarity]").forEach(el => { el.hidden = !clarityId; });
  const initial = storage.get();
  if (initial === "si") start();
  else if (initial !== "no") {
    banner.hidden = false;
    measureBanner();
    if ("ResizeObserver" in window) new ResizeObserver(measureBanner).observe(banner);
    else window.addEventListener("resize", measureBanner);
  }
})();
