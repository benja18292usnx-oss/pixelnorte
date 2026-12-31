(() => {
  "use strict";
  const root = document.documentElement;
  const period = () => {
    try {
      const parts = new Intl.DateTimeFormat("en-US", {
        timeZone: "America/Argentina/Buenos_Aires",
        year: "numeric", month: "2-digit", day: "2-digit"
      }).formatToParts(new Date());
      const get = key => parts.find(part => part.type === key)?.value || "";
      const day = get("year") + "-" + get("month") + "-" + get("day");
      return day >= "2026-12-31" && day < "2027-01-03";
    } catch { return false; }
  };
  function update() {
    const active = period();
    root.dataset.pnPromo = active ? "active" : "inactive";
    const fmt = n => "$" + n.toLocaleString("es-AR");
    const prices = {normal:active?29999:59999, "3d":active?39999:79999};
    document.querySelectorAll('[data-wa="precios_normal"],[data-wa="precios_3d"]').forEach(link => {
      const plan = link.dataset.plan;
      const title = plan === "3d" ? "Web con Diseño 3D" : "Web Normal";
      const message = "Hola PixelNorte, me interesa el plan " + title + " (" + fmt(prices[plan]) + ")" + (active ? " de la promoción de fin de año." : ".");
      link.href = "https://wa.me/5492233001019?text=" + encodeURIComponent(message);
    });
    const desc = document.querySelector('meta[name="description"]');
    const og = document.querySelector('meta[property="og:description"]');
    if (desc) desc.content = "Diseño de páginas web desde " + fmt(prices.normal) + (active ? ". Oferta de fin de año válida hasta el 2 de enero de 2027." : ".") + " Adaptadas al celular y con WhatsApp.";
    if (og) og.content = "Webs para negocios desde " + fmt(prices.normal) + (active ? ". Oferta hasta el 2/1/2027." : ".") + " Pedí una muestra gratis.";
    const structured = document.getElementById("pn-structured-data");
    if (structured) {
      try {
        const schema = JSON.parse(structured.textContent);
        schema.hasOfferCatalog.itemListElement[0].price = prices.normal;
        schema.hasOfferCatalog.itemListElement[1].price = prices["3d"];
        structured.textContent = JSON.stringify(schema);
      } catch {}
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", update, {once:true});
  else update();
  setInterval(update,60000);
  window.addEventListener("pageshow",update);
  document.addEventListener("visibilitychange", () => {if(!document.hidden)update();});
})();
