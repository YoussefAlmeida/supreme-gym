(async () => {
  "use strict";

  /* ==========================================================
     CONTEÚDO DO SITE — edite só aqui
     ----------------------------------------------------------
     img: caminho da foto (ex.: "img/musculacao.jpg") ou link.
     Para Instagram: url = link do post, img = capa do post.
     Datas de eventos: "AAAA-MM-DDTHH:MM" (horário da Bahia).
     ========================================================== */
  const SITE = {
    whatsapp: "5575992032826",
    instagram: "ssupremegym",

    // FOTOS PROVISÓRIAS (recortes do Instagram). Trocar pelas fotos do ensaio.
    servicos: [
      { titulo: "Funcional", sub: "Fôlego, mobilidade e queima calórica", img: "img/bike.jpg",
        desc: "Movimentos do dia a dia com peso do corpo e acessórios. Melhora o fôlego, a mobilidade e deixa a rotina mais leve.",
        tags: ["Condicionamento", "Mobilidade", "Em grupo"] },
      { titulo: "Ritbox", sub: "Alta intensidade com música", img: "img/coletivas.jpg",
        desc: "Treino ritmado de alta intensidade, com golpes e música lá em cima. Você queima muito e nem vê a aula passar.",
        tags: ["Alta intensidade", "Em grupo", "Queima calórica"] },
      { titulo: "Musculação", sub: "Força, definição e hipertrofia", img: "img/maquinas.jpg",
        desc: "Ganhe força, defina o corpo e ganhe disposição na maior estrutura do bairro, das 5h10 às 22h.",
        tags: ["Hipertrofia", "Emagrecimento", "Iniciantes"] },
      { titulo: "Boxe", sub: "Técnica, explosão e cabeça leve", img: "img/danca-luta.jpg",
        desc: "Aprenda a lutar, ganhe fôlego e descarregue o estresse do dia no saco de pancada.",
        tags: ["Luta", "Fôlego", "Desestressar"] },
      { titulo: "Conheça a Supreme", sub: "Musculação, lutas, dança e pilates", destaque: ["Tudo num", "só lugar"],
        desc: "Musculação, pilates, ritbox, funcional, boxe, fitdance e jump sem trocar de academia. Chame no WhatsApp e venha conhecer a estrutura.",
        tags: ["7 modalidades", "Conceição", "Atendimento pelo WhatsApp"] },
      { titulo: "Pilates", sub: "Postura, alongamento e força", img: "img/pilates.jpg",
        desc: "Fortaleça o corpo com controle, cuide da coluna e melhore a postura e a flexibilidade.",
        tags: ["Postura", "Flexibilidade", "Coluna"] },
      { titulo: "Fitdance", sub: "Coreografia que vira treino", img: "img/coletivas.jpg",
        desc: "Aula de dança que faz suar sem parecer treino. Muita gente vem pela dança e fica pelo treino.",
        tags: ["Dança", "Em grupo", "Diversão"] },
      { titulo: "Jump", sub: "Cardio no mini trampolim", img: "img/estrutura.jpg",
        desc: "Aula no mini trampolim, intensa e animada, com baixo impacto nas articulações.",
        tags: ["Cardio", "Baixo impacto", "Em grupo"] }
    ],

    // PREENCHER: nome, função, CREF e foto de cada professor (ex.: "img/prof-joao.jpg")
    equipe: [
      { nome: "Nome do Prof.", funcao: "Musculação", cref: "000000-G/BA", selo: "Força", img: "" },
      { nome: "Nome da Prof.", funcao: "Pilates", cref: "000000-G/BA", selo: "Postura", img: "" },
      { nome: "Nome do Prof.", funcao: "Ritbox & Funcional", cref: "000000-G/BA", selo: "Energia", img: "" },
      { nome: "Nome do Prof.", funcao: "Boxe", cref: "000000-G/BA", selo: "Garra", img: "" },
      { nome: "Nome da Prof.", funcao: "Fitdance & Jump", cref: "000000-G/BA", selo: "Ritmo", img: "" }
    ],

    // Depoimentos REAIS de alunos (com autorização). Enquanto a lista estiver vazia, a faixa não aparece.
    depoimentos: [],
    google: null,

    // PREENCHER: link de cada Reel + capa. Por enquanto apontam para o perfil.
    posts: [
      { url: "https://www.instagram.com/ssupremegym/", img: "img/estrutura.jpg", legenda: "A maior estrutura do bairro", reels: true },
      { url: "https://www.instagram.com/ssupremegym/", img: "img/coletivas.jpg", legenda: "Veio pela dança, ficou pelo treino", reels: true },
      { url: "https://www.instagram.com/ssupremegym/", img: "img/pilates.jpg", legenda: "Pilates", reels: true },
      { url: "https://www.instagram.com/ssupremegym/", img: "img/maquinas.jpg", legenda: "Musculação", reels: true },
      { url: "https://www.instagram.com/ssupremegym/", img: "", legenda: "", reels: true },
      { url: "https://www.instagram.com/ssupremegym/", img: "", legenda: "", reels: true }
    ],

    // PREENCHER: aulões e eventos da academia. Vazio = mensagem "Novos eventos em breve".
    eventos: []
  };
  /* ======================= fim do conteúdo ======================= */

  /* ---------- PAINEL FORYOU: conteúdo vem do Supabase ----------
     Preencha os 3 campos abaixo para o painel controlar o site.
     Se o banco não responder, o site usa o conteúdo do bloco SITE acima. */
  const PAINEL = {
    url: "",            // ex.: https://xxxx.supabase.co
    anonKey: "",        // chave "anon public"
    slug: "supreme"
  };
  let REMOTE_OK = false;
  async function loadRemote() {
    if (!PAINEL.url || !PAINEL.anonKey) return;
    const sel = "whatsapp,instagram,servicos(*),equipe(*),posts(*),eventos(*,inscritos_total)";
    const q = `${PAINEL.url}/rest/v1/academias?slug=eq.${encodeURIComponent(PAINEL.slug)}&select=${sel}`
      + "&servicos.ativo=eq.true&servicos.order=ordem.asc&equipe.ativo=eq.true&equipe.order=ordem.asc"
      + "&posts.ativo=eq.true&posts.order=ordem.asc&eventos.ativo=eq.true&eventos.order=inicio.asc";
    const ctrl = new AbortController(); const to = setTimeout(() => ctrl.abort(), 3500);
    try {
      const res = await fetch(q, { headers: { apikey: PAINEL.anonKey, Authorization: `Bearer ${PAINEL.anonKey}` }, signal: ctrl.signal });
      if (!res.ok) return;
      const [a] = await res.json(); if (!a) return;
      if (a.whatsapp) SITE.whatsapp = a.whatsapp;
      if (a.servicos?.length) SITE.servicos = a.servicos.map((x) => ({ titulo: x.titulo, sub: x.sub, desc: x.descricao, tags: x.tags || [], img: x.img,
        destaque: (x.destaque_linha1 || x.destaque_linha2) ? [x.destaque_linha1 || "", x.destaque_linha2 || ""] : null }));
      if (a.equipe?.length) SITE.equipe = a.equipe.map((x) => ({ nome: x.nome, funcao: x.funcao || "", cref: x.cref, selo: x.selo, img: x.img }));
      if (a.posts?.length) SITE.posts = a.posts.map((x) => ({ url: x.url, img: x.img, legenda: x.legenda || "", reels: x.reels }));
      if (Array.isArray(a.eventos)) SITE.eventos = a.eventos.map((x) => ({ id: x.id, date: x.inicio, title: x.titulo, tag: x.tag || "Evento", place: x.local || "", desc: x.descricao || "", img: x.img,
        modo: x.modo, link: x.link_externo, vagas: x.vagas, ate: x.inscricao_ate, inscritos: x.inscritos_total || 0 }));
      REMOTE_OK = true;
    } catch (_) { /* offline ou lento: segue com o conteúdo local */ }
    finally { clearTimeout(to); }
  }
  await loadRemote();

  const esc = (str) => String(str ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const imgUrl = (src, w = 900) => /^photo-/.test(src || "") ? `https://images.unsplash.com/${src}?auto=format&fit=crop&w=${w}&q=75` : esc(src);
  const ARROW_UP = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M7 17L17 7M8 7h9v9"/></svg>';
  const REEL = '<svg class="ig-ico" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="5"/><path d="M3 8h18M8 3l3 5M14 3l3 5M10 11.5v5l4.5-2.5z" fill="currentColor"/></svg>';

  // serviços
  document.getElementById("deck").innerHTML = SITE.servicos.map((s, i) => s.destaque ? `
      <figure class="svc accent" data-index="${i}">
        <figcaption class="svc-pill"><div><h3>${esc(s.titulo)}</h3><p>${esc(s.sub)}</p></div>
          <a href="#" class="svc-go" data-wa="experimental" target="_blank" rel="noopener" aria-label="${esc(s.titulo)}: falar no WhatsApp">${ARROW_UP}</a></figcaption>
        <div class="svc-big"><small>${esc(s.destaque[0])}</small>${esc(s.destaque[1])}</div>
      </figure>` : `
      <figure class="svc" data-index="${i}">
        <img src="${imgUrl(s.img)}" alt="${esc(s.titulo)} na Supreme Gym" loading="lazy" draggable="false">
        <figcaption class="svc-pill"><div><h3>${esc(s.titulo)}</h3><p>${esc(s.sub)}</p></div>
          <a href="#" class="svc-go" data-wa="servico" data-svc="${esc(s.titulo.toLowerCase())}" target="_blank" rel="noopener" aria-label="Quero ${esc(s.titulo)}: falar no WhatsApp">${ARROW_UP}</a></figcaption>
      </figure>`).join("");

  // equipe
  document.getElementById("teamRail").innerHTML = SITE.equipe.map((m) => `
      <article class="coach">
        <div class="coach-photo"><img src="${imgUrl(m.img, 700)}" alt="${esc(m.nome)}, ${esc(m.funcao)}" loading="lazy" draggable="false"></div>
        <div class="coach-info"><div><h3>${esc(m.nome)}</h3><p>${esc(m.funcao)}${m.cref ? `<br><span class="cref">CREF ${esc(m.cref)}</span>` : ""}</p></div>${m.selo ? `<span class="badge">${esc(m.selo)}</span>` : ""}</div>
      </article>`).join("");

  // instagram
  const igId = (u) => (String(u || "").match(/instagram\.com\/(?:reel|reels|p|tv)\/([A-Za-z0-9_-]{5,})/) || [])[1] || "";
  const PLAY = '<svg class="ig-play" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="31"/><path d="M26 21l18 11-18 11z"/></svg>';
  const allReels = SITE.posts.length > 0 && SITE.posts.every((p) => p.reels);
  const igGrid = document.getElementById("igGrid");
  igGrid.classList.toggle("reels", allReels);
  igGrid.innerHTML = SITE.posts.map((post, i) => {
    const id = igId(post.url);
    const cover = post.img ? `<img src="${imgUrl(post.img, 600)}" alt="" loading="lazy">`
      : `<span class="ig-ph ig-ph-${i % 3}" aria-hidden="true"><span class="ig-ph-logo"></span></span>`;
    const label = post.legenda ? `Assistir: ${post.legenda}` : `Assistir vídeo ${i + 1} da Supreme Gym`;
    return `<a class="ig-post${!allReels && i === 0 ? " tall" : ""}" href="${esc(post.url)}" ${id ? `data-reel="${esc(id)}"` : ""} target="_blank" rel="noopener" aria-label="${esc(label)}">
        ${cover}${post.reels ? REEL : ""}${PLAY}
        ${post.legenda ? `<span class="ig-cap">${esc(post.legenda)}</span>` : ""}
      </a>`;
  }).join("");
  // depoimentos
  const depo = document.getElementById("depoimentos");
  if (SITE.depoimentos.length) {
    depo.hidden = false;
    document.getElementById("depoRail").innerHTML = SITE.depoimentos.map((d) => `
      <figure class="depo-card">
        <blockquote>${esc(d.texto)}</blockquote>
        <figcaption>
          ${d.img ? `<img src="${imgUrl(d.img, 120)}" alt="" loading="lazy">` : `<span class="depo-ini" aria-hidden="true">${esc((d.nome || "?").trim()[0].toUpperCase())}</span>`}
          <span><b>${esc(d.nome)}</b>${d.detalhe ? `<small>${esc(d.detalhe)}</small>` : ""}</span>
        </figcaption>
      </figure>`).join("");
    const g = SITE.google;
    document.getElementById("depoNota").innerHTML = g && g.nota
      ? `<a class="g-nota" href="${esc(g.url || "#")}" target="_blank" rel="noopener"><span class="stars" aria-hidden="true">★★★★★</span> Nota <b>${String(g.nota).replace(".", ",")}</b> no Google${g.total ? `, com ${esc(g.total)} avaliações` : ""}</a>`
      : "O que os alunos dizem depois de começar.";
  }

  // logo da marca nas capas provisórias
  const brandLogo = document.querySelector(".foot-logo");
  if (brandLogo) document.documentElement.style.setProperty("--brand-logo", `url("${brandLogo.src}")`);

  /* ---------- Planos: carrossel no celular ---------- */
  const plansGrid = document.getElementById("plansGrid");
  const planTabs = [...document.querySelectorAll("[data-plan-i]")];
  const planCards = [...plansGrid.querySelectorAll(".plan")];
  const isPlanRail = () => window.matchMedia("(max-width:700px)").matches;
  const planLeft = (c) => c.offsetLeft - (plansGrid.clientWidth - c.offsetWidth) / 2;
  const markPlan = (i) => planTabs.forEach((t, k) => { t.classList.toggle("on", k === i); t.setAttribute("aria-selected", String(k === i)); });
  planTabs.forEach((t) => t.addEventListener("click", () => {
    const i = Number(t.dataset.planI); markPlan(i);
    plansGrid.scrollTo({ left: planLeft(planCards[i]), behavior: "smooth" });
  }));
  let pT;
  plansGrid.addEventListener("scroll", () => {
    if (!isPlanRail()) return;
    clearTimeout(pT);
    pT = setTimeout(() => {
      const mid = plansGrid.scrollLeft + plansGrid.clientWidth / 2;
      let best = 0, dist = Infinity;
      planCards.forEach((c, i) => { const d = Math.abs(c.offsetLeft + c.offsetWidth / 2 - mid); if (d < dist) { dist = d; best = i; } });
      markPlan(best);
    }, 60);
  }, { passive: true });
  const startOnBest = () => { if (isPlanRail()) { const i = planCards.length - 1; plansGrid.scrollLeft = planLeft(planCards[i]); markPlan(i); } };
  startOnBest();
  window.addEventListener("load", startOnBest);

  /* ---------- Mapa sob demanda (sem cookies do Google até a pessoa pedir) ---------- */
  const mapLoad = document.getElementById("mapLoad");
  if (mapLoad) mapLoad.addEventListener("click", () => {
    const box = document.getElementById("mapBox");
    box.innerHTML = `<iframe title="Mapa da Supreme Gym" src="${mapLoad.dataset.src}" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe>`;
  });

  /* ---------- Player de Reels ---------- */
  const reelBox = document.getElementById("reelBox");
  const reelFrame = document.getElementById("reelFrame");
  let reelLast = null;
  function openReel(id, url) {
    reelLast = document.activeElement;
    reelFrame.innerHTML = `<iframe src="https://www.instagram.com/reel/${encodeURIComponent(id)}/embed/" title="Vídeo da Supreme Gym no Instagram" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" loading="eager" scrolling="no"></iframe>`;
    document.getElementById("reelOpen").href = url;
    reelBox.classList.add("on"); reelBox.setAttribute("aria-hidden", "false");
    document.documentElement.classList.add("modal-open");
    if (window.__lenis) window.__lenis.stop();
    setTimeout(() => reelBox.querySelector(".reel-x").focus({ preventScroll: true }), 200);
  }
  function closeReel() {
    if (!reelBox.classList.contains("on")) return;
    reelBox.classList.remove("on"); reelBox.setAttribute("aria-hidden", "true");
    document.documentElement.classList.remove("modal-open");
    if (window.__lenis) window.__lenis.start();
    setTimeout(() => { reelFrame.innerHTML = ""; }, 220); // para o vídeo ao fechar
    if (reelLast) reelLast.focus({ preventScroll: true });
  }
  igGrid.addEventListener("click", (e) => {
    const a = e.target.closest("[data-reel]"); if (!a) return;
    e.preventDefault(); openReel(a.dataset.reel, a.href);
  });
  reelBox.addEventListener("click", (e) => { if (e.target.closest("[data-reel-close]")) closeReel(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeReel(); });

  /* ---------- WhatsApp links (mensagens pré-preenchidas) ---------- */
  const WA_NUMBER = SITE.whatsapp;
  const MSG = {
    experimental: "Olá, Supreme Gym! Vi o site e quero começar a treinar. Pode me passar os planos? 💪",
    plano: (p) => `Olá, Supreme Gym! Vi o site e quero saber os valores do plano ${p}.`,
    servico: (sv) => `Olá, Supreme Gym! Vi o site e tenho interesse em ${sv}. Quais os horários e valores?`
  };
  document.querySelectorAll("[data-wa]").forEach((el) => {
    const type = el.dataset.wa;
    const text = type === "plano" ? MSG.plano(el.dataset.plan || "")
               : type === "servico" ? MSG.servico(el.dataset.svc || "")
               : MSG.experimental;
    el.href = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(text)}`;
  });

  /* ---------- logo fallback ---------- */
  const logo = document.getElementById("logo");
  const logoImg = logo.querySelector("img");
  const fallback = () => logo.classList.add("fallback");
  if (logoImg.complete && logoImg.naturalWidth === 0) fallback();
  logoImg.addEventListener("error", fallback);

  /* ---------- broken image guard ---------- */
  const hideImg = (img) => { if (img !== logoImg) img.style.visibility = "hidden"; };
  document.querySelectorAll("img").forEach((img) => { if (img.complete && img.naturalWidth === 0) hideImg(img); });
  document.addEventListener("error", (e) => { if (e.target && e.target.tagName === "IMG") hideImg(e.target); }, true);

  document.getElementById("year").textContent = new Date().getFullYear();

  /* ---------- nav ---------- */
  const nav = document.getElementById("nav");
  const wa = document.getElementById("waFloat");
  const onScroll = () => {
    const y = window.scrollY;
    nav.classList.toggle("scrolled", y > 40);
    wa.classList.toggle("show", y > window.innerHeight * 0.6);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  if ("IntersectionObserver" in window) {
    const endIo = new IntersectionObserver((ents) => {
      wa.classList.toggle("near-end", ents.some((en) => en.isIntersecting));
    }, { threshold: 0.15 });
    document.querySelectorAll(".cta, footer").forEach((el) => endIo.observe(el));
  }

  const burger = document.getElementById("burger");
  const menu = document.getElementById("mobileMenu");
  const toggleMenu = (open) => {
    document.body.classList.toggle("menu-open", open);
    document.documentElement.classList.toggle("modal-open", open);
    if (window.__lenis) open ? window.__lenis.stop() : window.__lenis.start();
    burger.setAttribute("aria-expanded", String(open));
    menu.setAttribute("aria-hidden", String(!open));
  };
  burger.addEventListener("click", () => toggleMenu(!document.body.classList.contains("menu-open")));
  menu.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => toggleMenu(false)));


  /* ---------- DECK de serviços (leque giratório) ---------- */
  const DECK_INFO = SITE.servicos.map((x) => ({ t: x.titulo, d: x.desc, tags: x.tags || [] }));
  const deck = document.getElementById("deck");
  const svcs = Array.from(deck.querySelectorAll(".svc"));
  const caption = document.getElementById("deckCaption");
  const dotsWrap = document.getElementById("deckDots");
  const N = svcs.length;
  let active = Math.floor((SITE.servicos.length - 1) / 2), opened = false;

  svcs.forEach((_, i) => {
    const b = document.createElement("button");
    b.setAttribute("aria-label", "Ver " + DECK_INFO[i].t);
    b.addEventListener("click", () => go(i));
    dotsWrap.appendChild(b);
  });
  const dots = Array.from(dotsWrap.children);

  function renderCaption() {
    const info = DECK_INFO[active];
    const words = esc(info.t).split(" ");
    const last = words.pop();
    caption.innerHTML = `<h3>${words.join(" ")} <span>${last}</span></h3><p>${esc(info.d)}</p><ul>${info.tags.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>`;
    caption.classList.remove("swap"); void caption.offsetWidth; caption.classList.add("swap");
  }

  const isNative = () => window.innerWidth <= 700;
  function layout() {
    if (isNative()) {
      svcs.forEach((card, i) => {
        card.style.transform = ""; card.style.zIndex = ""; card.style.opacity = "";
        card.classList.toggle("is-active", i === active);
        card.classList.toggle("left", i < active);
        card.classList.toggle("right", i > active);
        card.setAttribute("aria-hidden", "false");
        card.querySelectorAll("a").forEach((a) => (a.tabIndex = 0));
      });
      dots.forEach((d, i) => d.classList.toggle("on", i === active));
      return;
    }
    svcs.forEach((c) => c.classList.remove("left", "right"));
    const mobile = window.innerWidth < 700;
    const w = svcs[0].offsetWidth;
    const spread = mobile ? w * 0.86 : w * 0.66;
    svcs.forEach((card, i) => {
      let off = i - active;
      if (off > N / 2) off -= N;
      if (off < -N / 2) off += N;
      const abs = Math.abs(off);
      const isActive = off === 0;
      if (!opened) {
        card.style.transform = `translate(-50%,-50%) translateY(40px) rotate(${off * 3}deg) scale(.86)`;
      } else {
        const x = off * spread;
        const y = abs * 26 + abs * abs * 10;
        const rot = off * (mobile ? 7 : 12);
        const sc = 1 - abs * 0.07;
        card.style.transform = `translate(-50%,-50%) translate(${x}px,${y}px) rotate(${rot}deg) scale(${sc})`;
      }
      card.style.zIndex = String(10 - abs);
      card.style.opacity = abs > 2 ? "0" : "1";
      card.classList.toggle("is-active", isActive);
      card.setAttribute("aria-hidden", String(!isActive));
      card.querySelectorAll("a").forEach((a) => (a.tabIndex = isActive ? 0 : -1));
    });
    dots.forEach((d, i) => d.classList.toggle("on", i === active));
  }

  function go(i, scrollIt = true) {
    const next = (i + N) % N;
    if (next === active && opened) return;
    active = next;
    layout(); renderCaption();
    if (isNative() && scrollIt) {
      const c = svcs[active];
      deck.scrollTo({ left: c.offsetLeft - (deck.clientWidth - c.offsetWidth) / 2, behavior: "smooth" });
    }
  }

  document.getElementById("deckPrev").addEventListener("click", () => go(active - 1));
  document.getElementById("deckNext").addEventListener("click", () => go(active + 1));
  svcs.forEach((card, i) => card.addEventListener("click", (e) => {
    if (i !== active) { e.preventDefault(); go(i); }
  }));
  // mobile: o card centralizado pelo dedo vira o ativo
  let sT;
  deck.addEventListener("scroll", () => {
    if (!isNative()) return;
    clearTimeout(sT);
    sT = setTimeout(() => {
      const mid = deck.scrollLeft + deck.clientWidth / 2;
      let best = 0, dist = Infinity;
      svcs.forEach((c, i) => { const d = Math.abs(c.offsetLeft + c.offsetWidth / 2 - mid); if (d < dist) { dist = d; best = i; } });
      if (best !== active) go(best, false);
    }, 60);
  }, { passive: true });
  if (isNative()) requestAnimationFrame(() => { const c = svcs[active]; deck.scrollLeft = c.offsetLeft - (deck.clientWidth - c.offsetWidth) / 2; });
  deck.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") { e.preventDefault(); go(active - 1); }
    if (e.key === "ArrowRight") { e.preventDefault(); go(active + 1); }
  });

  // swipe / arrastar
  let startX = null, dragging = false;
  deck.addEventListener("pointerdown", (e) => { if (isNative()) return; startX = e.clientX; dragging = false; });
  deck.addEventListener("pointermove", (e) => { if (startX !== null && Math.abs(e.clientX - startX) > 10) dragging = true; });
  const endDrag = (e) => {
    if (startX === null) return;
    const dx = e.clientX - startX;
    if (Math.abs(dx) > 45) go(active + (dx < 0 ? 1 : -1));
    startX = null;
  };
  deck.addEventListener("pointerup", endDrag);
  deck.addEventListener("pointercancel", () => (startX = null));
  deck.addEventListener("click", (e) => { if (dragging) { e.preventDefault(); e.stopPropagation(); dragging = false; } }, true);

  // abre o leque quando entra na tela
  layout(); renderCaption();
  const openDeck = () => { if (opened) return; opened = true; svcs.forEach((c, i) => (c.style.transitionDelay = Math.abs(i - active) * 0.08 + "s")); layout(); setTimeout(() => svcs.forEach((c) => (c.style.transitionDelay = "")), 1400); };
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((ents) => { if (ents.some((en) => en.isIntersecting)) { openDeck(); io.disconnect(); } }, { threshold: 0.35 });
    io.observe(deck);
  } else openDeck();
  let rT; window.addEventListener("resize", () => { clearTimeout(rT); rT = setTimeout(layout, 120); });


  /* ---------- carrosséis arrastáveis (equipe) ---------- */
  document.querySelectorAll(".rail").forEach((rail) => {
    let down = false, sx = 0, sl = 0, moved = false;
    rail.addEventListener("pointerdown", (e) => {
      if (e.pointerType !== "mouse") return; // no toque, o scroll nativo cuida
      down = true; moved = false; sx = e.clientX; sl = rail.scrollLeft;
    });
    window.addEventListener("pointermove", (e) => {
      if (!down) return;
      const dx = e.clientX - sx;
      if (Math.abs(dx) > 5) { moved = true; rail.classList.add("dragging"); }
      rail.scrollLeft = sl - dx;
    });
    window.addEventListener("pointerup", () => {
      if (!down) return; down = false;
      rail.classList.remove("dragging");
      if (moved) {
        const card = rail.firstElementChild;
        const step = card ? card.offsetWidth + 18 : 300;
        rail.scrollTo({ left: Math.round(rail.scrollLeft / step) * step, behavior: "smooth" });
      }
    });
    const bar = document.getElementById(rail.id === "teamRail" ? "teamProgress" : "");
    const upd = () => {
      if (!bar) return;
      const max = rail.scrollWidth - rail.clientWidth;
      const vis = rail.clientWidth / rail.scrollWidth;
      bar.style.width = (vis * 100) + "%";
      bar.style.transform = `translateX(${max > 0 ? (rail.scrollLeft / max) * ((1 / vis) - 1) * 100 : 0}%)`;
    };
    rail.addEventListener("scroll", upd, { passive: true });
    window.addEventListener("resize", upd); upd();
  });
  document.querySelectorAll("[data-rail]").forEach((btn) => btn.addEventListener("click", () => {
    const rail = document.getElementById(btn.dataset.rail);
    const card = rail.firstElementChild;
    rail.scrollBy({ left: (card.offsetWidth + 18) * Number(btn.dataset.dir), behavior: "smooth" });
  }));

  /* ---------- EVENTOS ----------
     Edite aqui: date = "AAAA-MM-DDTHH:MM" (horário da Bahia).
     Eventos que já passaram somem sozinhos; o mais próximo vira destaque com contador. */
  const EVENTS = SITE.eventos;
  const MESES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
  const DIAS = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];
  const toDate = (d) => new Date(/([zZ]|[+-]\d\d:?\d\d)$/.test(d) ? d : d + ":00-03:00");
  const waEvent = (t) => `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(`Olá, Supreme Gym! Vi no site o evento "${t}" e quero participar. Como faço?`)}`;
  const CAN_REGISTER = REMOTE_OK;
  const ARROW = '<svg class="arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  const upcoming = EVENTS.map((e) => ({ ...e, at: toDate(e.date) }))
    .filter((e) => e.at.getTime() > Date.now() - 3 * 3600e3)
    .sort((a, b) => a.at - b.at);
  const evFeature = document.getElementById("evFeature");
  const evList = document.getElementById("evList");
  const hhmm = (d) => d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit", timeZone: "America/Bahia" });
  const ddmm = (d) => ({ day: d.toLocaleDateString("pt-BR", { day: "2-digit", timeZone: "America/Bahia" }), mon: MESES[Number(d.toLocaleDateString("pt-BR", { month: "numeric", timeZone: "America/Bahia" })) - 1], wd: DIAS[new Date(d.toLocaleString("en-US", { timeZone: "America/Bahia" })).getDay()] });

  // estado de inscrição de cada evento
  const evState = (e) => {
    if (e.modo === "link" && /^https:\/\//.test(e.link || "")) return { kind: "link" };
    if (e.modo !== "inscricao" || !CAN_REGISTER || !e.id) return { kind: "wa" };
    const closed = e.at <= new Date() || (e.ate && toDate(e.ate) <= new Date());
    const left = e.vagas ? Math.max(0, e.vagas - (e.inscritos || 0)) : null;
    if (closed) return { kind: "closed" };
    if (left === 0) return { kind: "full" };
    return { kind: "open", left };
  };
  const ctaHtml = (e, big) => {
    const st = evState(e);
    if (st.kind === "link") return big ? `<a href="${esc(e.link)}" class="btn btn-primary" target="_blank" rel="noopener">Fazer minha inscrição ${ARROW}</a>`
      : `<a href="${esc(e.link)}" target="_blank" rel="noopener">Fazer inscrição</a>`;
    if (st.kind === "open") return big ? `<button type="button" class="btn btn-primary" data-inscrever="${esc(e.id)}">Garantir minha vaga ${ARROW}</button>`
      : `<button type="button" class="ticket-link" data-inscrever="${esc(e.id)}">Garantir vaga</button>`;
    if (st.kind === "full") return big ? `<span class="btn btn-ghost is-off">Vagas esgotadas</span>` : `<span class="ticket-off">Vagas esgotadas</span>`;
    if (st.kind === "closed") return big ? `<span class="btn btn-ghost is-off">Inscrições encerradas</span>` : `<span class="ticket-off">Inscrições encerradas</span>`;
    return big ? `<a href="${waEvent(e.title)}" class="btn btn-primary" target="_blank" rel="noopener">Quero participar ${ARROW}</a>`
      : `<a href="${waEvent(e.title)}" target="_blank" rel="noopener">Quero participar</a>`;
  };
  const vagasHtml = (e) => {
    const st = evState(e);
    if (st.kind !== "open" || st.left == null) return "";
    const pct = Math.min(100, Math.round(((e.vagas - st.left) / e.vagas) * 100));
    return `<div class="vagas" data-vagas="${esc(e.id)}"><div class="vagas-top"><span>${st.left <= 10 ? "🔥 " : ""}Restam <b>${st.left}</b> de ${e.vagas} vagas</span><span>${pct}% preenchido</span></div><div class="vagas-bar"><span style="width:${Math.max(pct, 4)}%"></span></div></div>`;
  };

  function renderEvents() {
    if (!upcoming.length) {
      evFeature.innerHTML = "";
      evList.innerHTML = `<p class="ev-empty">Novos eventos em breve. Siga <a href="https://www.instagram.com/${esc(SITE.instagram)}/" target="_blank" rel="noopener" style="color:var(--orange)">@${esc(SITE.instagram)}</a> pra não perder.</p>`;
      return;
    }
    const f = upcoming[0], fd = ddmm(f.at);
    evFeature.innerHTML = `
      <article class="ev-feature reveal">
        <div class="ev-feature-media">
          <img src="${imgUrl(f.img || "img/estrutura.jpg", 1200)}" alt="" loading="lazy">
          <span class="ev-live">Próximo evento</span>
        </div>
        <div class="ev-feature-body">
          <div class="ev-meta"><span>${esc(f.tag)}</span><span>${fd.wd}, ${fd.day} ${fd.mon}, às ${hhmm(f.at)}</span>${f.place ? `<span>${esc(f.place)}</span>` : ""}</div>
          <h3>${esc(f.title)}</h3>
          <p>${esc(f.desc)}</p>
          <div class="countdown" id="countdown" aria-label="Contagem regressiva">
            <div><b data-u="d">00</b><small>dias</small></div><div><b data-u="h">00</b><small>horas</small></div>
            <div><b data-u="m">00</b><small>min</small></div><div><b data-u="s">00</b><small>seg</small></div>
          </div>
          ${vagasHtml(f)}
          ${ctaHtml(f, true)}
        </div>
      </article>`;
    evList.innerHTML = upcoming.slice(1, 4).map((e) => {
      const d = ddmm(e.at);
      return `<article class="ticket reveal">
        <div class="ticket-date"><b>${d.day}</b><span>${d.mon}</span></div>
        <div class="ticket-body"><span class="tag">${esc(e.tag)}</span><h4>${esc(e.title)}</h4><p>${esc(e.desc)}</p>
          ${ctaHtml(e, false)}</div>
      </article>`;
    }).join("");
  }
  renderEvents();
  if (upcoming.length) {
    const f = upcoming[0];
    const pad = (n) => String(Math.max(0, n)).padStart(2, "0");
    const tick = () => {
      const cd = document.getElementById("countdown"); if (!cd) return;
      let t = Math.max(0, f.at - Date.now()) / 1000;
      const v = { d: Math.floor(t / 86400), h: Math.floor(t % 86400 / 3600), m: Math.floor(t % 3600 / 60), s: Math.floor(t % 60) };
      cd.querySelectorAll("b").forEach((b) => (b.textContent = pad(v[b.dataset.u])));
    };
    tick(); setInterval(tick, 1000);
  }

  /* ---------- INSCRIÇÃO EM EVENTO (modal) ---------- */
  const modal = document.getElementById("inscModal");
  const mBody = document.getElementById("inscBody");
  let CUR = null, openedAt = 0, lastFocus = null;
  const maskFone = (v) => {
    const d = v.replace(/\D/g, "").replace(/^55(?=\d{10,11}$)/, "").slice(0, 11);
    if (d.length <= 2) return d.length ? `(${d}` : "";
    if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
    if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
    return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
  };
  const gcal = (e) => {
    const f = (d) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
    const end = new Date(e.at.getTime() + 60 * 60 * 1000);
    return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(e.title + " · Supreme Gym")}&dates=${f(e.at)}/${f(end)}&details=${encodeURIComponent(e.desc || "")}&location=${encodeURIComponent("Supreme Gym, Rua Calamar, 1547 - Conceição, Feira de Santana - BA")}`;
  };
  function formHtml(e) {
    const d = ddmm(e.at), st = evState(e);
    return `
      <h3 id="inscTitle">${esc(e.title)}</h3>
      <p class="insc-when">${d.wd}, ${d.day} ${d.mon}, às ${hhmm(e.at)}${e.place ? `, em ${esc(e.place)}` : ""}.${st.left != null ? ` <b>${st.left} vaga${st.left === 1 ? "" : "s"} restante${st.left === 1 ? "" : "s"}.</b>` : ""}</p>
      <form id="inscForm" novalidate>
        <label class="f-lbl" for="iNome">Seu nome</label>
        <input class="f-in" id="iNome" name="nome" autocomplete="name" maxlength="80" required placeholder="Como podemos te chamar?">
        <label class="f-lbl" for="iFone">WhatsApp</label>
        <input class="f-in" id="iFone" name="fone" type="tel" inputmode="tel" autocomplete="tel-national" required placeholder="(75) 9 0000-0000">
        <fieldset class="f-pills"><legend class="f-lbl">Você já é aluno da Supreme?</legend>
          <label><input type="radio" name="aluno" value="nao" checked><span>Ainda não</span></label>
          <label><input type="radio" name="aluno" value="sim"><span>Já sou aluno</span></label>
        </fieldset>
        <div class="hp" aria-hidden="true"><label>Empresa<input name="empresa" tabindex="-1" autocomplete="off"></label></div>
        <label class="f-consent"><input type="checkbox" id="iOk" required><span>Autorizo a Supreme Gym a usar meu nome e WhatsApp para falar comigo sobre este evento. Veja a <a href="/politica-de-privacidade" target="_blank" rel="noopener" style="color:var(--orange)">Política de Privacidade</a>.</span></label>
        <p class="f-err" id="iErr" role="alert"></p>
        <button class="btn btn-primary f-submit" type="submit" id="iBtn">Confirmar inscrição ${ARROW}</button>
        <small class="f-note">É grátis e leva 10 segundos.</small>
      </form>`;
  }
  function openInsc(id) {
    CUR = upcoming.find((e) => e.id === id); if (!CUR) return;
    lastFocus = document.activeElement;
    mBody.innerHTML = formHtml(CUR);
    modal.classList.add("on"); modal.setAttribute("aria-hidden", "false");
    document.documentElement.classList.add("modal-open");
    if (window.__lenis) window.__lenis.stop();
    openedAt = Date.now();
    setTimeout(() => document.getElementById("iNome")?.focus({ preventScroll: true }), 350);
  }
  function closeInsc() {
    modal.classList.remove("on"); modal.setAttribute("aria-hidden", "true");
    document.documentElement.classList.remove("modal-open");
    if (window.__lenis) window.__lenis.start();
    if (lastFocus) lastFocus.focus({ preventScroll: true });
  }
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-inscrever]"); if (b) { e.preventDefault(); openInsc(b.dataset.inscrever); }
    if (e.target.closest("[data-insc-close]")) closeInsc();
  });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && modal.classList.contains("on")) closeInsc(); });
  mBody.addEventListener("input", (e) => { if (e.target.id === "iFone") e.target.value = maskFone(e.target.value); });

  mBody.addEventListener("submit", async (e) => {
    e.preventDefault();
    const fm = e.target, err = document.getElementById("iErr"), btn = document.getElementById("iBtn");
    const nome = fm.nome.value.trim().replace(/\s+/g, " ");
    const fone = fm.fone.value.replace(/\D/g, "");
    err.textContent = "";
    if (fm.empresa.value || Date.now() - openedAt < 1500) { err.textContent = "Não foi possível enviar. Tente de novo."; return; }
    if (nome.length < 2) { err.textContent = "Digite seu nome."; fm.nome.focus(); return; }
    if (!/^\d{10,11}$/.test(fone)) { err.textContent = "Digite um WhatsApp válido com DDD."; fm.fone.focus(); return; }
    if (!document.getElementById("iOk").checked) { err.textContent = "Marque a autorização para confirmar."; return; }
    btn.disabled = true; btn.innerHTML = '<span class="spin"></span> Enviando…';
    try {
      const res = await fetch(`${PAINEL.url}/rest/v1/rpc/inscrever`, {
        method: "POST",
        headers: { apikey: PAINEL.anonKey, Authorization: `Bearer ${PAINEL.anonKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({ p_evento: CUR.id, p_nome: nome, p_whatsapp: fone, p_aluno: fm.aluno.value === "sim", p_consentimento: true })
      });
      if (!res.ok) throw new Error("http");
      const r = await res.json();
      const MSGS = {
        duplicado: "Esse WhatsApp já está inscrito neste evento. Te esperamos lá! 💪",
        lotado: "Poxa, as vagas acabaram agora há pouco. Chame a academia no WhatsApp para entrar na lista de espera.",
        encerrado: "As inscrições para este evento já foram encerradas.",
        aguarde: "Muita gente se inscrevendo agora! Tente de novo em 1 minuto.",
        invalido: "Confira seu nome e WhatsApp e tente de novo.",
        indisponivel: "Este evento não está recebendo inscrições pelo site."
      };
      if (r.status === "ok") {
        CUR.inscritos = (CUR.inscritos || 0) + 1;
        showSuccess(nome.split(" ")[0]);
        renderEvents();
        document.querySelectorAll("#eventos .reveal").forEach((el) => { el.style.opacity = 1; el.style.transform = "none"; });
      } else {
        err.textContent = MSGS[r.status] || "Não foi possível concluir. Tente de novo.";
        if (r.status === "lotado") { CUR.inscritos = CUR.vagas; renderEvents(); document.querySelectorAll("#eventos .reveal").forEach((el) => { el.style.opacity = 1; el.style.transform = "none"; }); }
      }
    } catch (_) {
      err.textContent = "Sem conexão agora. Tente de novo ou chame a academia no WhatsApp.";
    } finally {
      if (document.getElementById("iBtn")) { btn.disabled = false; btn.innerHTML = `Confirmar inscrição ${ARROW}`; }
    }
  });
  function showSuccess(primeiro) {
    const e = CUR, d = ddmm(e.at);
    const wa = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(`Olá, Supreme Gym! Acabei de me inscrever no "${e.title}" pelo site. Meu nome é ${primeiro}. 💪`)}`;
    mBody.innerHTML = `
      <div class="ok-wrap">
        <div class="ok-badge"><svg viewBox="0 0 52 52"><circle cx="26" cy="26" r="24"/><path d="M15 27l7 7 15-16"/></svg></div>
        <h3 id="inscTitle">Vaga garantida, ${esc(primeiro)}!</h3>
        <p>Você está inscrito(a) no <b>${esc(e.title)}</b>, ${d.wd.toLowerCase()}, ${d.day} ${d.mon} às ${hhmm(e.at)}.</p>
        <div class="ok-acts">
          <a class="btn btn-primary" href="${gcal(e)}" target="_blank" rel="noopener">Salvar na minha agenda</a>
          <a class="btn btn-ghost" href="${wa}" target="_blank" rel="noopener">Avisar a academia no WhatsApp</a>
        </div>
        <small class="f-note">Dica: chame um(a) amigo(a) pra treinar com você 😉</small>
      </div>`;
  }

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce || typeof gsap === "undefined") {
    document.querySelectorAll(".reveal,.hero-sub,.hero-ctas,.hero-proof").forEach((e) => { e.style.opacity = 1; e.style.transform = "none"; });
    document.querySelectorAll(".hero h1 .line>span").forEach((e) => (e.style.transform = "none"));
    return;
  }

  gsap.registerPlugin(ScrollTrigger);

  /* ---------- smooth scroll ---------- */
  let lenis;
  if (typeof Lenis !== "undefined") {
    lenis = new Lenis({ duration: 1.15, smoothWheel: true });
    window.__lenis = lenis;
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    document.querySelectorAll('a[href^="#"]').forEach((a) => {
      const id = a.getAttribute("href");
      if (id.length < 2) return;
      a.addEventListener("click", (e) => {
        const target = document.querySelector(id);
        if (!target) return;
        e.preventDefault();
        lenis.scrollTo(target, { offset: 0 });
      });
    });
  }

  /* ---------- HERO: entrada cinematográfica ---------- */
  const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
  tl.to(".hero-media img", { scale: 1.04, duration: 2.6, ease: "power3.out" }, 0)
    .to(".hero-slash", { scaleY: 1, duration: 1.4, stagger: 0.12, ease: "expo.inOut" }, 0.1)
    .to(".hero h1 .line>span", { y: 0, duration: 1.4, stagger: 0.12 }, 0.6)
    .to(".hero-sub", { opacity: 1, y: 0, duration: 1 }, 1.2)
    .fromTo(".hero-ctas", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 1 }, 1.35)
    .fromTo(".hero-proof", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 1 }, 1.5)
    .from(".nav .wrap > *", { y: -20, opacity: 0, stagger: 0.08, duration: 1 }, 0.8);

  // parallax + leve zoom ao rolar
  gsap.to(".hero-media img", {
    yPercent: 14, scale: 1.12, ease: "none",
    scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true }
  });
  gsap.to(".hero-content", {
    yPercent: -12, opacity: 0.2, ease: "none",
    scrollTrigger: { trigger: ".hero", start: "40% top", end: "bottom top", scrub: true }
  });


  window.addEventListener("load", () => ScrollTrigger.refresh());
})();
