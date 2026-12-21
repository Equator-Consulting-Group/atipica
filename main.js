// Atípica: enlaces de WhatsApp, brillo de las gemas y entradas suaves. Sin librerías.
(() => {
  const numero = (document.querySelector('meta[name="whatsapp"]')?.content || "").replace(/\D/g, "");
  for (const a of document.querySelectorAll(".js-wa")) {
    const texto = encodeURIComponent(a.dataset.msg || "Hola Atípica");
    a.href = numero ? `https://wa.me/${numero}?text=${texto}` : `https://wa.me/?text=${texto}`;
    a.target = "_blank";
    a.rel = "noopener";
  }

  const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const video = document.querySelector(".portada video");
  if (quieto && video) { video.removeAttribute("autoplay"); video.pause(); }

  // Cada gema brilla una vez al entrar en pantalla; con el dedo o el mouse, otra vez.
  const brillar = (g) => { g.classList.remove("brilla"); void g.offsetWidth; g.classList.add("brilla"); };
  const gemas = document.querySelectorAll(".gema");
  for (const s of document.querySelectorAll(".portada__texto, .vitrina h2, .vitrina__nota, .pieza, .como > *, .local__foto, .local__texto")) s.classList.add("aparece");

  if (!quieto && "IntersectionObserver" in window) {
    const io = new IntersectionObserver((entradas) => {
      for (const e of entradas) {
        if (!e.isIntersecting) continue;
        const t = e.target;
        if (t.classList.contains("gema")) setTimeout(() => brillar(t), 250);
        else t.classList.add("visto");
        io.unobserve(t);
      }
    }, { threshold: 0.35 });
    gemas.forEach((g) => io.observe(g));
    document.querySelectorAll(".aparece").forEach((s) => io.observe(s));
    for (const p of document.querySelectorAll(".pieza")) {
      const g = p.querySelector(".gema");
      p.addEventListener("pointerenter", () => brillar(g));
      p.addEventListener("touchstart", () => brillar(g), { passive: true });
    }
  } else {
    document.querySelectorAll(".aparece").forEach((s) => s.classList.add("visto"));
  }

  // Botón flotante: solo cuando el de la portada ya no se ve.
  const flotante = document.querySelector(".flotante");
  const principal = document.querySelector(".portada .boton");
  if (flotante && principal && "IntersectionObserver" in window) {
    new IntersectionObserver(([e]) => flotante.classList.toggle("visible", !e.isIntersecting)).observe(principal);
  } else if (flotante) flotante.classList.add("visible");
})();
