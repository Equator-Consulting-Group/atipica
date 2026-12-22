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
  if (video && video.dataset.ancho && matchMedia("(min-aspect-ratio: 1/1)").matches) {
    video.poster = video.dataset.posterAncho; video.src = video.dataset.ancho;
    if (!quieto) video.play().catch(() => {});
  }
  if (quieto && video) { video.removeAttribute("autoplay"); video.pause(); }

  // En la portada la cabecera va transparente sobre el video y se vuelve sólida al bajar
  const cabecera = document.querySelector(".cabecera");
  if (cabecera && document.body.classList.contains("p-inicio")) {
    const solida = () => cabecera.classList.toggle("cabecera--solida", scrollY > 30 || document.getElementById("menu")?.classList.contains("abierto"));
    solida(); addEventListener("scroll", solida, { passive: true });
    document.querySelector(".cabecera__menu")?.addEventListener("click", () => setTimeout(solida));
  }

  // Cada gema brilla una vez al entrar en pantalla; con el dedo o el mouse, otra vez.
  const brillar = (g) => { g.classList.remove("brilla"); void g.offsetWidth; g.classList.add("brilla"); };
  const gemas = document.querySelectorAll(".gema");
  for (const s of document.querySelectorAll(".titulo, .como__texto, .armar, .local__foto, .local__texto, .cabeza-pagina, .pasos__lista li, .galeria figure, .cierre")) s.classList.add("aparece");
  // Joyas: se descubren en cascada (el índice da el retraso dentro de cada fila)
  const cols = () => (innerWidth >= 1100 ? 4 : innerWidth >= 760 ? 3 : 2);
  for (const lista of document.querySelectorAll(".vitrina__lista, .tira__lista, .catalogo__lista")) {
    [...lista.children].forEach((li, i) => {
      const el = li.classList.contains("ficha") ? li : li.firstElementChild;
      el.classList.add("revela"); el.style.setProperty("--i", li.classList.contains("ficha") ? i % cols() : i);
    });
  }
  document.querySelectorAll(".pasos__lista li").forEach((li, i) => li.style.setProperty("--i", i));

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
    document.querySelectorAll(".aparece, .revela").forEach((s) => io.observe(s));
    for (const p of document.querySelectorAll(".pieza, .tira__pieza")) {
      const g = p.querySelector(".gema");
      p.addEventListener("pointerenter", () => brillar(g));
      p.addEventListener("touchstart", () => brillar(g), { passive: true });
    }
  } else {
    document.querySelectorAll(".aparece, .revela").forEach((s) => s.classList.add("visto"));
  }

  // ---------- Movimiento al bajar: portada, intro palabra por palabra, foto del local, cinta ----------
  const portada = document.querySelector(".portada");
  const textoPortada = document.querySelector(".portada__texto");
  const intro = document.querySelector(".intro p");
  const fotoLocal = document.querySelector(".local__foto img");
  const pista = document.querySelector(".cinta__pista");
  let palabras = [];
  if (intro && !quieto) {
    const ws = intro.textContent.trim().split(/\s+/);
    intro.setAttribute("aria-label", intro.textContent.trim());
    intro.replaceChildren();
    ws.forEach((w, i) => {
      const s = document.createElement("span"); s.className = "palabra"; s.textContent = w; s.setAttribute("aria-hidden", "true");
      intro.append(s); if (i < ws.length - 1) intro.append(" ");
      palabras.push(s);
    });
  }
  const animCinta = pista?.getAnimations?.()[0];
  let ultimoY = scrollY, velocidad = 0, pendiente = false;
  const cuadro = () => {
    pendiente = false;
    const y = scrollY, vh = innerHeight;
    if (portada && textoPortada && y < vh * 1.2) {
      textoPortada.style.transform = `translateY(${y * 0.28}px)`;
      textoPortada.style.opacity = String(Math.max(0, 1 - y / (vh * 0.7)));
    }
    if (palabras.length) {
      const r = intro.getBoundingClientRect();
      const t = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (r.height + vh * 0.35)));
      const n = palabras.length;
      palabras.forEach((s, i) => s.style.setProperty("--o", String(Math.min(1, Math.max(0.14, t * n * 1.15 - i + 0.14)))));
    }
    if (fotoLocal) {
      const r = fotoLocal.parentElement.getBoundingClientRect();
      if (r.bottom > 0 && r.top < vh) fotoLocal.style.setProperty("--py", `${((r.top + r.height / 2 - vh / 2) * -0.08).toFixed(1)}px`);
    }
  };
  const alBajar = () => {
    velocidad = Math.min(8, Math.abs(scrollY - ultimoY) / 6); ultimoY = scrollY;
    if (!pendiente) { pendiente = true; requestAnimationFrame(cuadro); }
  };
  if (!quieto) {
    addEventListener("scroll", alBajar, { passive: true }); addEventListener("resize", alBajar); cuadro();
    // La cinta corre más rápido mientras bajas y vuelve sola a su ritmo
    if (animCinta) (function frena() {
      velocidad *= 0.92; animCinta.playbackRate = 1 + velocidad; requestAnimationFrame(frena);
    })();
  }

  // ---------- Con mouse: inclinación y luz en las joyas, burbuja «Ver» y botones con imán ----------
  if (!quieto && matchMedia("(hover: hover) and (pointer: fine)").matches) {
    const ojo = document.createElement("div"); ojo.className = "ojo"; ojo.setAttribute("aria-hidden", "true"); ojo.textContent = "Ver";
    document.body.append(ojo);
    let mx = -100, my = -100, ox = -100, oy = -100;
    (function sigue() {
      ox += (mx - ox) * 0.2; oy += (my - oy) * 0.2;
      ojo.style.transform = `translate(${ox.toFixed(1)}px, ${oy.toFixed(1)}px)`;
      requestAnimationFrame(sigue);
    })();
    addEventListener("pointermove", (e) => { mx = e.clientX; my = e.clientY; }, { passive: true });
    for (const el of document.querySelectorAll(".pieza, .tira__pieza, .ficha__ver")) {
      const g = el.querySelector(".gema");
      el.addEventListener("pointerenter", () => ojo.classList.add("activo"));
      el.addEventListener("pointerleave", () => { ojo.classList.remove("activo"); g.style.setProperty("--rx", "0deg"); g.style.setProperty("--ry", "0deg"); });
      el.addEventListener("pointermove", (e) => {
        const r = g.getBoundingClientRect(); const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        g.style.setProperty("--ry", `${((px - 0.5) * 9).toFixed(2)}deg`); g.style.setProperty("--rx", `${((0.5 - py) * 9).toFixed(2)}deg`);
        g.style.setProperty("--mx", `${(px * 100).toFixed(1)}%`); g.style.setProperty("--my", `${(py * 100).toFixed(1)}%`);
      });
    }
    for (const b of document.querySelectorAll(".boton")) {
      b.addEventListener("pointermove", (e) => {
        const r = b.getBoundingClientRect();
        b.style.transform = `translate(${((e.clientX - r.left - r.width / 2) * 0.18).toFixed(1)}px, ${((e.clientY - r.top - r.height / 2) * 0.3).toFixed(1)}px)`;
      });
      b.addEventListener("pointerleave", () => { b.style.transform = ""; });
    }
  }

  // Armar el mensaje: lo que se elige se ve en la burbuja antes de enviarlo.
  const form = document.getElementById("armar");
  const burbuja = document.getElementById("burbuja");
  if (form && burbuja) {
    const mensaje = () => {
      const d = new FormData(form);
      const nota = String(d.get("nota") || "").trim().replace(/\s+/g, " ");
      return `Hola Atípica, busco ${d.get("que")} ${d.get("para")}.` + (nota ? ` ${nota.charAt(0).toUpperCase()}${nota.slice(1)}${/[.!?]$/.test(nota) ? "" : "."}` : "");
    };
    const pintar = () => {
      burbuja.textContent = mensaje();
      if (!quieto) { burbuja.classList.remove("cambia"); void burbuja.offsetWidth; burbuja.classList.add("cambia"); }
    };
    form.addEventListener("change", pintar);
    form.addEventListener("input", () => { burbuja.textContent = mensaje(); });
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const t = encodeURIComponent(mensaje());
      window.open(numero ? `https://wa.me/${numero}?text=${t}` : `https://wa.me/?text=${t}`, "_blank", "noopener");
    });
    pintar();
  }

  // Botón flotante: solo cuando el de la portada ya no se ve.
  const flotante = document.querySelector(".flotante");
  const principal = document.querySelector(".portada .boton");
  if (flotante && principal && "IntersectionObserver" in window) {
    new IntersectionObserver(([e]) => flotante.classList.toggle("visible", !e.isIntersecting)).observe(principal);
  } else if (flotante) flotante.classList.add("visible");

  // Menú del celular
  const boton = document.querySelector(".cabecera__menu");
  const menu = document.getElementById("menu");
  if (boton && menu) {
    const cerrar = () => { menu.classList.remove("abierto"); boton.setAttribute("aria-expanded", "false"); };
    boton.addEventListener("click", () => {
      const abrir = !menu.classList.contains("abierto");
      menu.classList.toggle("abierto", abrir);
      boton.setAttribute("aria-expanded", String(abrir));
    });
    menu.addEventListener("click", (e) => { if (e.target.closest("a")) cerrar(); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") cerrar(); });
  }

  // ---------- Mi lista: se guarda en este teléfono y se pide en un solo mensaje ----------
  const CLAVE = "atipica-lista";
  const leer = () => { try { return JSON.parse(localStorage.getItem(CLAVE)) || []; } catch { return []; } };
  let lista = leer();
  const waUrl = (t) => numero ? `https://wa.me/${numero}?text=${encodeURIComponent(t)}` : `https://wa.me/?text=${encodeURIComponent(t)}`;
  const textoLista = () => lista.length === 1
    ? `Hola Atípica, vi en su web: ${lista[0].nombre}. ¿Sigue disponible?`
    : `Hola Atípica, vi en su web estas piezas:\n${lista.map((p, i) => `${i + 1}. ${p.nombre}`).join("\n")}\n¿Siguen disponibles?`;
  const barra = document.getElementById("milista");
  const cuentaLista = document.getElementById("milista-n");
  const panel = document.getElementById("milista-panel");
  const items = document.getElementById("milista-items");

  const pintarLista = (salto) => {
    const hay = lista.length > 0;
    if (barra) barra.hidden = !hay;
    document.body.classList.toggle("con-lista", hay);
    if (cuentaLista) {
      cuentaLista.textContent = String(lista.length);
      if (salto && !quieto) { cuentaLista.classList.remove("salta"); void cuentaLista.offsetWidth; cuentaLista.classList.add("salta"); }
    }
    for (const a of document.querySelectorAll(".js-lista-wa")) { a.href = waUrl(textoLista()); a.target = "_blank"; a.rel = "noopener"; }
    for (const b of document.querySelectorAll(".js-guardar")) {
      const si = lista.some((p) => p.id === b.dataset.id);
      b.setAttribute("aria-pressed", String(si));
      const t = b.querySelector("span"); if (t) t.textContent = si ? "Guardada" : "Guardar";
    }
    if (items) {
      items.replaceChildren();
      if (!hay) {
        const li = document.createElement("li"); li.className = "panel__vacia"; li.textContent = "Todavía no guardas ninguna pieza."; items.append(li);
      }
      for (const p of lista) {
        const li = document.createElement("li");
        const g = document.createElement("span"); g.className = "gema";
        const img = document.createElement("img"); img.src = `assets/fotos/${p.id}.webp`; img.alt = ""; img.width = 56; img.height = 56;
        g.append(img);
        const n = document.createElement("span"); n.textContent = p.nombre;
        const q = document.createElement("button"); q.type = "button"; q.textContent = "Quitar";
        q.addEventListener("click", () => cambiar(p.id, p.nombre));
        li.append(g, n, q); items.append(li);
      }
    }
  };
  const cambiar = (id, nombre) => {
    const ya = lista.some((p) => p.id === id);
    lista = ya ? lista.filter((p) => p.id !== id) : [...lista, { id, nombre }];
    try { localStorage.setItem(CLAVE, JSON.stringify(lista)); } catch {}
    pintarLista(!ya);
  };
  document.addEventListener("click", (e) => {
    const b = e.target.closest(".js-guardar");
    if (b && b.dataset.id) cambiar(b.dataset.id, b.dataset.nombre);
  });
  window.addEventListener("storage", (e) => { if (e.key === CLAVE) { lista = leer(); pintarLista(); } });

  const abrirDialogo = (d) => { if (d && !d.open) { d.showModal(); document.documentElement.style.overflow = "hidden"; } };
  for (const d of document.querySelectorAll("dialog")) {
    d.addEventListener("close", () => { document.documentElement.style.overflow = ""; });
    d.addEventListener("click", (e) => { if (e.target === d || e.target.closest("[data-cerrar]")) d.close(); });
  }
  document.querySelector(".milista__abrir")?.addEventListener("click", () => abrirDialogo(panel));
  document.getElementById("milista-vaciar")?.addEventListener("click", () => {
    lista = []; try { localStorage.removeItem(CLAVE); } catch {}
    pintarLista(); panel?.close();
  });
  pintarLista();

  // ---------- Joyas: filtros por tipo, tono y búsqueda ----------
  const fichas = [...document.querySelectorAll(".ficha")];
  if (fichas.length) {
    const chipsCat = [...document.querySelectorAll(".filtros__fila a")];
    const chipsTono = [...document.querySelectorAll(".filtros__tonos button")];
    const buscar = document.getElementById("buscar");
    const cuenta = document.getElementById("cuenta");
    const vacio = document.getElementById("sin-resultados");
    const grupos = [...document.querySelectorAll(".catalogo__grupo")];
    const mas = document.querySelector(".filtros__mas"); if (mas) mas.hidden = false;
    const plano = (t) => t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
    const estado = { cat: "", tono: "", q: "" };

    const aplicar = (subir) => {
      const q = plano(estado.q.trim());
      let n = 0;
      for (const f of fichas) {
        const ok = (!estado.cat || f.dataset.cat === estado.cat) && (!estado.tono || f.dataset.tono === estado.tono) &&
          (!q || plano(f.dataset.nombre).includes(q));
        f.hidden = !ok; if (ok) n++;
      }
      for (const g of grupos) g.hidden = !g.querySelector(".ficha:not([hidden])");
      for (const c of chipsCat) c.classList.toggle("activo", c.dataset.cat === estado.cat);
      for (const c of chipsTono) c.setAttribute("aria-pressed", String(c.dataset.tono === estado.tono));
      cuenta.textContent = n === 1 ? "1 pieza" : `${n} piezas`;
      vacio.hidden = n > 0;
      if (subir) document.getElementById("filtros").scrollIntoView({ block: "start", behavior: quieto ? "auto" : "smooth" });
    };
    for (const c of chipsCat) c.addEventListener("click", (e) => {
      e.preventDefault(); estado.cat = c.dataset.cat;
      history.replaceState(null, "", estado.cat ? `#${estado.cat}` : location.pathname);
      aplicar(true);
    });
    for (const c of chipsTono) c.addEventListener("click", () => { estado.tono = estado.tono === c.dataset.tono ? "" : c.dataset.tono; aplicar(); });
    buscar?.addEventListener("input", () => { estado.q = buscar.value; aplicar(); });
    document.getElementById("limpiar")?.addEventListener("click", () => {
      estado.cat = ""; estado.tono = ""; estado.q = ""; if (buscar) buscar.value = "";
      history.replaceState(null, "", location.pathname); aplicar(true);
    });

    // Vista de cerca: foto grande, preguntar o guardar, y pasar a la siguiente
    const vista = document.getElementById("vista");
    const v = (id) => document.getElementById(id);
    const nombresCat = { collares: "Collares y dijes", aretes: "Aretes", anillos: "Anillos", pulseras: "Pulseras" };
    const nombresTono = { plateado: "Tono plateado", dorado: "Tono dorado", negro: "Tono negro" };
    let actual = 0;
    const visibles = () => fichas.filter((f) => !f.hidden);
    const mostrar = (f) => {
      const vis = visibles(); actual = Math.max(0, vis.indexOf(f));
      const { id, nombre, cat, tono } = f.dataset;
      v("vista-img").src = `assets/fotos/${id}.webp`; v("vista-img").alt = nombre;
      v("vista-nombre").textContent = nombre;
      v("vista-cat").textContent = `Nº ${f.dataset.num} · ${nombresCat[cat] || ""}`;
      v("vista-tono").textContent = nombresTono[tono] || "";
      v("vista-wa").href = waUrl(`Hola Atípica, vi en su web: ${nombre}. ¿Sigue disponible?`);
      v("vista-wa").target = "_blank";
      const g = v("vista-guardar"); g.dataset.id = id; g.dataset.nombre = nombre;
      v("vista-pos").textContent = `${actual + 1} de ${vis.length}`;
      pintarLista();
      const gema = vista.querySelector(".gema"); if (!quieto) brillar(gema);
    };
    const pasar = (d) => { const vis = visibles(); if (vis.length) mostrar(vis[(actual + d + vis.length) % vis.length]); };
    for (const f of fichas) f.querySelector(".ficha__ver").addEventListener("click", () => { mostrar(f); abrirDialogo(vista); });
    v("vista-antes").addEventListener("click", () => pasar(-1));
    v("vista-despues").addEventListener("click", () => pasar(1));
    vista.addEventListener("keydown", (e) => { if (e.key === "ArrowLeft") pasar(-1); if (e.key === "ArrowRight") pasar(1); });
    let x0 = null;
    vista.addEventListener("touchstart", (e) => { x0 = e.touches[0].clientX; }, { passive: true });
    vista.addEventListener("touchend", (e) => {
      if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0; x0 = null;
      if (Math.abs(dx) > 50) pasar(dx < 0 ? 1 : -1);
    });

    // Llegar con #aretes filtra; llegar con #p-pieza abre esa pieza
    const porHash = () => {
      const h = decodeURIComponent(location.hash.slice(1));
      if (nombresCat[h]) { estado.cat = h; aplicar(); }
      else if (h.startsWith("p-") && document.getElementById(h)) {
        const f = document.getElementById(h); f.scrollIntoView({ block: "center" }); mostrar(f); abrirDialogo(vista);
      }
    };
    porHash();
    window.addEventListener("hashchange", porHash);
  }
})();
