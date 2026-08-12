/* Dra. Verônica Conde — Bio Links: micro-interações */

const COORDS = { lat: -22.75933531001566, lng: -43.45557527252648 };
const MAP_URLS = {
  google: `https://www.google.com/maps/search/?api=1&query=${COORDS.lat},${COORDS.lng}`,
  waze: `https://waze.com/ul?ll=${COORDS.lat},${COORDS.lng}&navigate=yes`,
  apple: `https://maps.apple.com/?daddr=${COORDS.lat},${COORDS.lng}`,
};

const PIN_ICON = `<svg width="46" height="46" viewBox="0 0 24 24" fill="none"><path d="M12 22s7-7.5 7-13a7 7 0 1 0-14 0c0 5.5 7 13 7 13Z" fill="var(--lt-gold)"/><circle cx="12" cy="9" r="2.6" fill="var(--lt-bg-2)"/></svg>`;
const SITE_ICON = `<svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="var(--lt-gold)" stroke-width="1.4"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.7 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.7-3.8-9S9.5 5.6 12 3Z"/></svg>`;

/* ---------- Ripple ---------- */
(function ripple() {
  document.querySelectorAll(".lt-link, .lt-sheet-opt").forEach((link) => {
    link.addEventListener("pointerdown", (e) => {
      const rect = link.getBoundingClientRect();
      const dot = document.createElement("span");
      const size = Math.max(rect.width, rect.height) * 1.4;
      dot.style.cssText = `
        position:absolute; left:${e.clientX - rect.left - size / 2}px; top:${e.clientY - rect.top - size / 2}px;
        width:${size}px; height:${size}px; border-radius:50%; pointer-events:none;
        background: radial-gradient(circle, oklch(0.8 0.09 85 / 0.25), transparent 70%);
        transform: scale(0); opacity: 1; transition: transform 0.6s ease, opacity 0.6s ease;
      `;
      link.appendChild(dot);
      requestAnimationFrame(() => { dot.style.transform = "scale(1)"; dot.style.opacity = "0"; });
      setTimeout(() => dot.remove(), 650);
    });
  });
})();

/* ---------- Full-screen click transition ---------- */
function playTransition(iconHTML, label, onDone) {
  const overlay = document.getElementById("ltTransition");
  const iconEl = document.getElementById("ltTransitionIcon");
  const labelEl = document.getElementById("ltTransitionLabel");
  iconEl.innerHTML = iconHTML;
  labelEl.textContent = label;
  overlay.classList.remove("active");
  void overlay.offsetWidth; // restart animation if triggered twice quickly
  overlay.classList.add("active");
  setTimeout(() => {
    onDone();
    setTimeout(() => overlay.classList.remove("active"), 500);
  }, 650);
}

/* ---------- 'Como chegar' → app chooser sheet ---------- */
(function mapChooser() {
  const trigger = document.getElementById("btnComoChegar");
  const backdrop = document.getElementById("mapSheetBackdrop");
  const sheet = document.getElementById("mapSheet");
  const cancelBtn = document.getElementById("mapSheetCancel");
  if (!trigger) return;

  function openSheet() {
    backdrop.classList.add("active");
    sheet.classList.add("active");
  }
  function closeSheet() {
    backdrop.classList.remove("active");
    sheet.classList.remove("active");
  }

  trigger.addEventListener("click", openSheet);
  backdrop.addEventListener("click", closeSheet);
  cancelBtn.addEventListener("click", closeSheet);

  sheet.querySelectorAll(".lt-sheet-opt").forEach((opt) => {
    opt.addEventListener("click", () => {
      const app = opt.dataset.app;
      closeSheet();
      playTransition(PIN_ICON, "Abrindo mapas…", () => {
        window.open(MAP_URLS[app], "_blank", "noopener,noreferrer");
      });
    });
  });
})();

/* ---------- 'Nosso site' → transition before navigating ---------- */
(function siteLink() {
  const link = document.getElementById("btnSite");
  if (!link) return;
  link.addEventListener("click", (e) => {
    e.preventDefault();
    const href = link.getAttribute("href");
    playTransition(SITE_ICON, "Abrindo o site…", () => {
      window.location.href = href;
    });
  });
})();

