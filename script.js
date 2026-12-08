/* =========================================================
   CÓMO LLEGAR: pegá acá el link exacto de Google Maps
   (por ejemplo "https://maps.app.goo.gl/xxxxxxxx").
   ========================================================= */
const MAPS_URL = "https://maps.app.goo.gl/EjS9i51JepeXoikR8";

(function () {
  const mapa = document.getElementById("btn-mapa");
  if (MAPS_URL) {
    mapa.href = MAPS_URL;
  } else {
    mapa.addEventListener("click", (e) => e.preventDefault());
  }

  const card = document.getElementById("tarjeta");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Valores pseudo-aleatorios estables (cada recorte entra distinto)
  let seed = 7;
  const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  const between = (a, b) => a + (b - a) * rnd();

  const pieces = [...card.querySelectorAll(".pc, .tx")];

  pieces.forEach((el) => {
    const from = el.dataset.from || (rnd() < 0.5 ? "l" : "r");
    let fx = 0, fy = 0;
    if (from === "l") { fx = between(-45, -30); fy = between(-8, 10); }
    if (from === "r") { fx = between(30, 45); fy = between(-8, 10); }
    if (from === "t") { fx = between(-12, 12); fy = between(-28, -18); }
    if (from === "b") { fx = between(-10, 10); fy = between(18, 28); }
    if (el.classList.contains("big")) { fx = (rnd() < 0.5 ? -1 : 1) * between(22, 34); fy = between(-4, 6); }
    const s = el.style;
    s.setProperty("--fx", fx.toFixed(1) + "cqw");
    s.setProperty("--fy", fy.toFixed(1) + "cqw");
    s.setProperty("--fr", between(-14, 14).toFixed(1) + "deg");
    s.setProperty("--dur", between(1.05, 1.3).toFixed(2) + "s");
    s.setProperty("--jd", between(1.8, 2.6).toFixed(2) + "s");
  });

  // Escalonado: los recortes de una misma palabra entran uno detrás del otro
  card.querySelectorAll(".word").forEach((w) => {
    [...w.querySelectorAll(".pc")]
      .sort((a, b) => parseFloat(a.style.getPropertyValue("--x")) - parseFloat(b.style.getPropertyValue("--x")))
      .forEach((el, i) => el.style.setProperty("--d", (i * 0.12).toFixed(2) + "s"));
  });
  card.querySelectorAll(".num").forEach((el, i) => el.style.setProperty("--d", (0.15 + i * 0.18) + "s"));
  card.querySelectorAll(".side").forEach((el) => el.style.setProperty("--d", between(0.05, 0.35).toFixed(2) + "s"));

  // Destellos: estrellas en los espacios libres (centro x, centro y, tamaño en px del PSD)
  const SPARKS = [
    [110, 90, 70], [560, 70, 55], [1080, 110, 80], [1050, 420, 60],
    [90, 1110, 70], [1100, 1220, 65], [270, 1680, 60], [950, 1680, 75],
    [1170, 1930, 55], [70, 1960, 60], [270, 2850, 65], [960, 2850, 60],
    [360, 3360, 70], [720, 3390, 55], [80, 3570, 60], [1040, 3790, 70],
    [1140, 4090, 55], [80, 4220, 55], [80, 4800, 60],
    [250, 5480, 65], [700, 5470, 75], [1080, 5470, 60],
  ];
  const sparks = SPARKS.map(([x, y, sz]) => {
    const sp = document.createElement("div");
    sp.className = "sp";
    sp.setAttribute("aria-hidden", "true");
    sp.style.cssText = `--x:${x};--y:${y};--s:${sz};--td:${between(3.8, 5.6).toFixed(2)}s;--tdl:${between(0, 4).toFixed(2)}s;--tr:${(rnd() < 0.5 ? -1 : 1) * between(60, 110) | 0}deg`;
    sp.innerHTML = '<img src="img/estrella.webp" width="240" height="230" alt="" loading="lazy" decoding="async">';
    card.prepend(sp);
    return sp;
  });

  if (reduce || !("IntersectionObserver" in window)) {
    pieces.forEach((el) => el.classList.add("on"));
    return;
  }

  // Aparece al bajar
  const reveal = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) {
        en.target.classList.add("on", "run");
        reveal.unobserve(en.target);
        idle.observe(en.target);
      }
    });
  }, { rootMargin: "0px 0px -10% 0px", threshold: 0.12 });

  // Pausa el flotado cuando sale de pantalla (ahorra batería)
  const idle = new IntersectionObserver((entries) => {
    entries.forEach((en) => en.target.classList.toggle("run", en.isIntersecting));
  }, { rootMargin: "15% 0px" });

  pieces.forEach((el) => reveal.observe(el));
  sparks.forEach((el) => idle.observe(el));
})();
