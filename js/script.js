// ==========================================================================
// Dra. Verônica Conde — script principal (vanilla JS)
// ==========================================================================

const WHATSAPP = "https://wa.me/5521998741548?text=Ol%C3%A1%2C%20gostaria%20de%20agendar%20uma%20avalia%C3%A7%C3%A3o.";

/* ---------- Intro splash (mobile only, 6s video) ---------- */
(function introSplash() {
  const splash = document.getElementById("introSplash");
  if (!splash) return;
  const isMobile = window.matchMedia("(max-width: 767px)").matches;
  if (!isMobile) { splash.remove(); return; }

  const video = document.getElementById("introVideo");
  const skipBtn = document.getElementById("introSkip");
  document.documentElement.classList.add("intro-lock");
  splash.classList.add("active");

  let done = false;
  function exit() {
    if (done) return;
    done = true;
    splash.classList.add("exit");
    document.documentElement.classList.remove("intro-lock");
    setTimeout(() => splash.remove(), 900);
  }

  video.addEventListener("ended", exit);
  video.addEventListener("error", exit); // missing/broken file: skip straight to the site
  skipBtn.addEventListener("click", exit);

  // Safety net: never trap the user for more than ~7s even if 'ended' doesn't fire
  setTimeout(exit, 7000);

  const playPromise = video.play();
  if (playPromise && playPromise.catch) {
    playPromise.catch(exit); // autoplay blocked by the browser: skip straight to the site
  }
})();

/* ---------- Cursor glow ---------- */
(function cursorGlow() {
  const el = document.getElementById("cursorGlow");
  if (!el || window.matchMedia("(max-width: 767px)").matches) return;
  window.addEventListener("mousemove", (e) => {
    el.style.transform = `translate(${e.clientX - 200}px, ${e.clientY - 200}px)`;
  });
})();

/* ---------- Header scroll state ---------- */
(function headerScroll() {
  const header = document.getElementById("siteHeader");
  const onScroll = () => header.classList.toggle("scrolled", window.scrollY > 40);
  window.addEventListener("scroll", onScroll);
  onScroll();
})();

/* ---------- Mobile menu ---------- */
(function mobileMenu() {
  const burger = document.getElementById("burgerBtn");
  const menu = document.getElementById("mobileMenu");
  burger.addEventListener("click", () => {
    const open = menu.classList.toggle("open");
    burger.classList.toggle("open", open);
    burger.setAttribute("aria-expanded", String(open));
  });
  menu.querySelectorAll("a").forEach((a) =>
    a.addEventListener("click", () => {
      menu.classList.remove("open");
      burger.classList.remove("open");
      burger.setAttribute("aria-expanded", "false");
    })
  );
})();

/* ---------- Marquee content ---------- */
(function marquee() {
  const items = ["Ortodontia", "Ortopedia Facial", "Alinhadores", "Cirurgia Ortognática", "Implantes", "Clareamento", "Lentes em Resina", "Odontopediatria", "Apneia do Sono"];
  const track = document.getElementById("marqueeTrack");
  const all = [...items, ...items, ...items, ...items];
  track.innerHTML = all
    .map((it) => `<span class="marquee-item">${it}<span class="dot"></span></span>`)
    .join("");
})();

/* ---------- Reveal on scroll ---------- */
(function revealOnScroll() {
  const els = document.querySelectorAll(".reveal");
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in-view");
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "-40px" }
  );
  els.forEach((el) => io.observe(el));
})();

/* ---------- Count-up for numeric differential stats (e.g. "10+") ---------- */
(function countUp() {
  const nums = document.querySelectorAll(".diff-stats .num:not(.small)");
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const match = el.textContent.match(/^(\d+)(.*)$/);
        io.unobserve(el);
        if (!match) return;
        const target = Number(match[1]);
        const suffix = match[2];
        const duration = 1200;
        const start = performance.now();
        function tick(now) {
          const progress = Math.min((now - start) / duration, 1);
          const eased = 1 - Math.pow(1 - progress, 3);
          el.textContent = Math.round(eased * target) + suffix;
          if (progress < 1) requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
      });
    },
    { threshold: 0.4 }
  );
  nums.forEach((el) => io.observe(el));
})();

/* ---------- Specialties (data + render + modal) ---------- */
const SPECIALTIES = [
  { t: "Ortodontia", d: "Fixa metálica, estética e alinhadores ortodônticos.", i: "align",
    long: "É a especialidade que corrige o posicionamento dos dentes e a mordida, usando aparelhos fixos (metálicos ou estéticos) ou alinhadores transparentes. Traz benefícios funcionais — mastigação, fala, saúde da gengiva — e estéticos, com um sorriso mais harmônico." },
  { t: "Ortopedia Facial", d: "Correção do crescimento e desenvolvimento facial.", i: "sparkle",
    long: "Atua principalmente em crianças e adolescentes na fase de crescimento, guiando o desenvolvimento dos ossos da face e dos maxilares. Corrige assimetrias, mordidas cruzadas e problemas respiratórios, muitas vezes evitando tratamentos mais invasivos na vida adulta." },
  { t: "Cirurgia Ortognática", d: "Planejamento e preparo ortodôntico integrado.", i: "implant",
    long: "Procedimento cirúrgico indicado quando existe uma diferença importante entre os ossos maxilar e mandibular. Aqui na clínica é feito todo o planejamento e o preparo ortodôntico antes e depois da cirurgia, em conjunto com o cirurgião bucomaxilofacial." },
  { t: "Apneia do Sono", d: "Tratamento com abordagem ortodôntica.", i: "shield",
    long: "A apneia acontece quando as vias aéreas se fecham parcialmente durante o sono, gerando roncos e cansaço. Com aparelhos intraorais e ortodontia funcional, é possível melhorar o fluxo de ar, a qualidade do sono e a saúde geral." },
  { t: "Implantes & Sisos", d: "Reabilitação e cirurgia de terceiros molares.", i: "micro",
    long: "Implantes substituem dentes perdidos com pinos de titânio fixados no osso, devolvendo função e estética. As cirurgias de siso removem os terceiros molares quando causam dor, apinhamento ou risco de infecção, com técnica minimamente invasiva." },
  { t: "Estética Dental", d: "Clareamento e lentes em resina.", i: "leaf",
    long: "Clareamento devolve luminosidade ao sorriso de forma segura. As lentes em resina são finas camadas aplicadas sobre o dente para corrigir forma, cor e pequenos desalinhamentos — um procedimento minimamente invasivo, com alto impacto estético." },
  { t: "Odontopediatria", d: "Cuidado odontológico especializado para crianças.", i: "tooth",
    long: "Acompanhamento da saúde bucal desde a primeira infância, com uma abordagem lúdica e acolhedora que reduz o medo do dentista. Inclui prevenção, orientação aos pais e o acompanhamento do desenvolvimento dos dentes e da mordida." },
  { t: "Pacientes com Necessidades Especiais", d: "Atendimento humanizado e adaptado a cada paciente.", i: "care",
    long: "Atendimento odontológico pensado para pacientes com deficiência física, intelectual ou sensorial, com tempo, paciência e adaptações necessárias para que a consulta seja segura e confortável para cada pessoa." },
];

function specIconSVG(name) {
  const common = 'width="32" height="32" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" class="spec-icon"';
  switch (name) {
    case "sparkle": return `<svg ${common}><path d="M16 4v8M16 20v8M4 16h8M20 16h8M8 8l4 4M20 20l4 4M8 24l4-4M20 12l4-4"/></svg>`;
    case "implant": return `<svg ${common}><path d="M16 4v20M12 8h8M11 24l5 4 5-4M14 14h4M14 18h4"/></svg>`;
    case "align": return `<svg ${common}><rect x="4" y="10" width="24" height="12" rx="6"/><path d="M10 10v12M16 10v12M22 10v12"/></svg>`;
    case "micro": return `<svg ${common}><circle cx="16" cy="12" r="6"/><path d="M16 18v10M10 28h12"/></svg>`;
    case "leaf": return `<svg ${common}><path d="M6 26c0-12 8-20 20-20 0 12-8 20-20 20zM6 26l10-10"/></svg>`;
    case "tooth": return `<svg ${common}><path d="M16 6c-3.5 0-6.5 2.3-6.5 6 0 3.6 1.2 7 1.8 10.6.3 1.7 1 2.4 1.7 2.4.9 0 1.2-1.8 1.6-3.6.3-1.4.7-2.4 1.4-2.4s1.1 1 1.4 2.4c.4 1.8.7 3.6 1.6 3.6.7 0 1.4-.7 1.7-2.4.6-3.6 1.8-7 1.8-10.6 0-3.7-3-6-6.5-6z"/></svg>`;
    case "care": return `<svg ${common}><path d="M16 27S5 20.5 5 13a6 6 0 0 1 11-3 6 6 0 0 1 11 3c0 7.5-11 14-11 14z"/><path d="M16 12v7M12.5 15.5h7"/></svg>`;
    default: return `<svg ${common}><path d="M16 4l10 4v8c0 6-4 10-10 12-6-2-10-6-10-12V8l10-4z"/></svg>`;
  }
}

(function specialties() {
  const grid = document.getElementById("specialtiesGrid");
  grid.innerHTML = SPECIALTIES.map(
    (s, i) => `
    <button class="spec-card reveal" data-index="${i}" style="transition-delay:${(i % 3) * 0.05}s">
      ${specIconSVG(s.i)}
      <div class="title">${s.t}</div>
      <p class="desc">${s.d}</p>
      <span class="more">Saiba mais
        <svg width="12" height="12" viewBox="0 0 14 14" fill="none"><path d="M2 7h10m0 0L8 3m4 4L8 11" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
      </span>
    </button>`
  ).join("");

  // (re)apply reveal observer to newly created nodes
  const io = new IntersectionObserver(
    (entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in-view"); io.unobserve(e.target); } }),
    { threshold: 0.12, rootMargin: "-40px" }
  );
  grid.querySelectorAll(".reveal").forEach((el) => io.observe(el));

  const modal = document.getElementById("specModal");
  const modalIcon = document.getElementById("modalIcon");
  const modalTitle = document.getElementById("modalTitle");
  const modalText = document.getElementById("modalText");
  const closeBtn = document.getElementById("modalClose");

  function openModal(s) {
    modalIcon.innerHTML = specIconSVG(s.i);
    modalTitle.textContent = s.t;
    modalText.textContent = s.long;
    modal.classList.add("open");
    requestAnimationFrame(() => requestAnimationFrame(() => modal.classList.add("show")));
    document.body.style.overflow = "hidden";
  }
  function closeModal() {
    modal.classList.remove("show");
    document.body.style.overflow = "";
    setTimeout(() => modal.classList.remove("open"), 350);
  }
  grid.addEventListener("click", (e) => {
    const btn = e.target.closest(".spec-card");
    if (!btn) return;
    openModal(SPECIALTIES[Number(btn.dataset.index)]);
  });
  closeBtn.addEventListener("click", closeModal);
  modal.addEventListener("click", (e) => { if (e.target === modal) closeModal(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeModal(); });
})();

/* ---------- Structure gallery + lightbox ---------- */
(function gallery() {
  const imgs = [
    { src: "images/veronica-clinic.jpg", tall: true },
    { src: "images/veronica-desk.jpg", tall: false },
    { src: "images/veronica-logo-wall.jpg", tall: true },
    { src: "images/veronica-chair.jpg", tall: false },
    { src: "images/veronica-office.jpg", tall: false },
    { src: "images/braces.jpg", tall: false },
  ];
  const grid = document.getElementById("galleryGrid");
  grid.innerHTML = imgs.map((im, i) => `
    <button class="gallery-item reveal ${im.tall ? "tall" : ""}" data-src="${im.src}" style="transition-delay:${i * 0.06}s">
      <img src="${im.src}" alt="" loading="lazy" />
    </button>`).join("");

  const io = new IntersectionObserver(
    (entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in-view"); io.unobserve(e.target); } }),
    { threshold: 0.12, rootMargin: "-40px" }
  );
  grid.querySelectorAll(".reveal").forEach((el) => io.observe(el));

  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightboxImg");
  grid.addEventListener("click", (e) => {
    const btn = e.target.closest(".gallery-item");
    if (!btn) return;
    lightboxImg.src = btn.dataset.src;
    lightbox.classList.add("open");
  });
  lightbox.addEventListener("click", () => lightbox.classList.remove("open"));
})();

/* ---------- Process timeline ---------- */
(function process() {
  const steps = [
    { n: "01", t: "Agendamento", d: "Contato direto pelo WhatsApp e horário agendado." },
    { n: "02", t: "Avaliação", d: "Diagnóstico completo com escuta atenta." },
    { n: "03", t: "Plano de tratamento", d: "Proposta clara, transparente e sob medida." },
    { n: "04", t: "Acompanhamento", d: "Etapas conduzidas com precisão e atenção." },
    { n: "05", t: "Resultado", d: "Sorriso entregue e manutenção contínua." },
  ];
  const wrap = document.getElementById("processSteps");
  wrap.innerHTML = steps.map((s, i) => `
    <div class="process-step ${i % 2 ? "odd" : "even"} reveal" style="transition-delay:${i * 0.08}s">
      <div class="process-dot"></div>
      <div class="process-content">
        <div class="n">${s.n}</div>
        <div class="t">${s.t}</div>
        <p class="d">${s.d}</p>
      </div>
    </div>`).join("");

  const io = new IntersectionObserver(
    (entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in-view"); io.unobserve(e.target); } }),
    { threshold: 0.12, rootMargin: "-40px" }
  );
  wrap.querySelectorAll(".reveal").forEach((el) => io.observe(el));
})();

/* ---------- FAQ ---------- */
(function faq() {
  const ADDRESS_FULL = "Av. Dr. Mário Guimarães, 428 — Sala 931 · Centro, Nova Iguaçu — RJ · 26255-230";
  const items = [
    { q: "Como funciona a primeira consulta?", a: "É um momento de escuta e diagnóstico completo: entendemos sua queixa e seus objetivos, avaliamos sua saúde bucal e explicamos, com calma, todas as opções de tratamento antes de qualquer decisão." },
    { q: "Quais tratamentos vocês realizam?", a: "Ortodontia fixa metálica e estética, alinhadores invisíveis, ortopedia facial, preparo ortodôntico para cirurgia ortognática, tratamento para apneia do sono, implantes, cirurgias de siso, clareamento dental, lentes em resina, odontopediatria e atendimento a pacientes especiais." },
    { q: "Quanto tempo dura um tratamento ortodôntico?", a: "Varia de caso a caso — em média de 18 a 30 meses — e depende da complexidade do caso e da técnica escolhida. Isso é detalhado ainda na consulta de avaliação, dentro do seu plano de tratamento." },
    { q: "Vocês atendem convênios?", a: "O atendimento é particular, com parcelamento e condições facilitadas para o seu orçamento. Fale com a gente pelo WhatsApp para simular valores e formas de pagamento." },
    { q: "Como agendar meu horário?", a: "O atendimento é 100% com hora marcada. Basta chamar no WhatsApp para confirmar a disponibilidade e reservar o horário que for melhor para você." },
    { q: "Qual o endereço da clínica?", a: `${ADDRESS_FULL}. Horários: segunda a sexta das 9h às 18h e sábado das 8h30 às 12h.` },
  ];
  const list = document.getElementById("faqList");
  list.innerHTML = items.map((f, i) => `
    <div class="faq-item reveal ${i === 0 ? "open" : ""}" data-index="${i}" style="transition-delay:${i * 0.06}s">
      <button class="faq-q">
        <span class="faq-num font-display">${String(i + 1).padStart(2, "0")}</span>
        <span class="txt font-display">${f.q}</span>
        <span class="faq-icon"><svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M7 2v10M2 7h10" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg></span>
      </button>
      <div class="faq-a"><p>${f.a}</p></div>
    </div>`).join("");

  const io = new IntersectionObserver(
    (entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in-view"); io.unobserve(e.target); } }),
    { threshold: 0.12, rootMargin: "-40px" }
  );
  list.querySelectorAll(".reveal").forEach((el) => io.observe(el));

  list.addEventListener("click", (e) => {
    const q = e.target.closest(".faq-q");
    if (!q) return;
    const item = q.closest(".faq-item");
    const wasOpen = item.classList.contains("open");
    list.querySelectorAll(".faq-item").forEach((it) => it.classList.remove("open"));
    if (!wasOpen) item.classList.add("open");
  });
})();

/* ---------- Testimonials carousel (data from data/reviews.json) ---------- */
(function testimonials() {
  const FALLBACK_REVIEWS = [
    { name: "Lucas Barreto", when: "4 meses atrás", avatar: "https://i.pravatar.cc/160?img=12",
      text: "Excelente profissional. Fiz meu processo ortodôntico com ela, não tenho do que reclamar. Além de ótima no âmbito técnico, é empática — o atendimento fica leve e descontraído." },
  ];

  const box = document.querySelector(".testi-box");
  const textEl = document.getElementById("testiText");
  const avatarEl = document.getElementById("testiAvatar");
  const nameEl = document.getElementById("testiName");
  const whenEl = document.getElementById("testiWhen");
  const dotsEl = document.getElementById("testiDots");

  let reviews = FALLBACK_REVIEWS;
  let i = 0;
  let timer = null;

  function render() {
    const r = reviews[i];
    box.classList.add("fading");
    setTimeout(() => {
      textEl.textContent = `“${r.text}”`;
      avatarEl.src = r.avatar;
      nameEl.textContent = r.name;
      whenEl.textContent = ` · ${r.when}`;
      dotsEl.querySelectorAll("button").forEach((b, k) => b.classList.toggle("active", k === i));
      box.classList.remove("fading");
    }, 220);
  }
  function next() { i = (i + 1) % reviews.length; render(); }
  function prev() { i = (i - 1 + reviews.length) % reviews.length; render(); }
  function restartAutoplay() {
    if (timer) clearInterval(timer);
    timer = setInterval(next, 6500);
  }

  function init() {
    dotsEl.innerHTML = reviews.map((_, k) => `<button data-index="${k}" aria-label="Depoimento ${k + 1}"></button>`).join("");
    render();
    restartAutoplay();
  }

  document.getElementById("testiNext").addEventListener("click", () => { next(); restartAutoplay(); });
  document.getElementById("testiPrev").addEventListener("click", () => { prev(); restartAutoplay(); });
  dotsEl.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    i = Number(b.dataset.index);
    render();
    restartAutoplay();
  });

  fetch("data/reviews.json")
    .then((res) => { if (!res.ok) throw new Error("bad response"); return res.json(); })
    .then((data) => { if (Array.isArray(data) && data.length) reviews = data; })
    .catch(() => { /* keeps FALLBACK_REVIEWS if the JSON can't be loaded */ })
    .finally(init);
})();

/* ---------- Footer year ---------- */
document.getElementById("footerYear").textContent =
  `© ${new Date().getFullYear()} Dra. Verônica Conde · Odontologia Especializada.`;

/* ---------- Basic content protection (deterrent only, not foolproof) ---------- */
(function contentProtection() {
  document.addEventListener("contextmenu", (e) => e.preventDefault());
  document.addEventListener("dragstart", (e) => { if (e.target.tagName === "IMG") e.preventDefault(); });
  document.addEventListener("keydown", (e) => {
    const key = e.key.toUpperCase();
    const blockCombo =
      key === "F12" ||
      (e.ctrlKey && e.shiftKey && ["I", "J", "C"].includes(key)) ||
      (e.ctrlKey && key === "U");
    if (blockCombo) e.preventDefault();
  });
})();
