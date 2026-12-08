// Shared site behaviour: hours, menu tabs, reveal-on-scroll, coffee bag artwork.
(function () {


  const HOURS = { 0: [8, 15], 1: [7, 18], 2: [7, 18], 3: [7, 18], 4: [7, 18], 5: [7, 18], 6: [8, 17] };

  function nyNow() {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: "America/New_York", weekday: "short", hour: "numeric", minute: "numeric", hour12: false,
    }).formatToParts(new Date());
    const get = (t) => parts.find((p) => p.type === t).value;
    const day = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(get("weekday"));
    return { day, hour: (+get("hour") % 24) + +get("minute") / 60 };
  }
  const fmt = (h) => (h > 12 ? h - 12 + "pm" : h === 12 ? "12pm" : h + "am");

  const now = nyNow();
  const [open, close] = HOURS[now.day];
  const isOpen = now.hour >= open && now.hour < close;

  document.querySelectorAll(`[data-hours] li[data-day="${now.day}"]`).forEach((li) => li.classList.add("today"));
  document.querySelectorAll("[data-today-hours]").forEach((el) => (el.textContent = `${fmt(open)} – ${fmt(close)}`));
  document.querySelectorAll("[data-open-now]").forEach((el) => {
    el.classList.toggle("is-open", isOpen);
    if (isOpen) el.textContent = `Open now · until ${fmt(close)}`;
    else {
      const nextDay = now.hour < open ? now.day : (now.day + 1) % 7;
      const label = nextDay === now.day ? "today" : "tomorrow";
      el.textContent = `Closed · opens ${label} at ${fmt(HOURS[nextDay][0])}`;
    }
  });
  document.querySelectorAll("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));

  // Menu tabs
  const tabs = document.querySelectorAll(".tab[data-filter]");
  tabs.forEach((tab) =>
    tab.addEventListener("click", () => {
      tabs.forEach((t) => t.setAttribute("aria-selected", String(t === tab)));
      const f = tab.dataset.filter;
      document.querySelectorAll(".menu-block").forEach((b) => (b.hidden = f !== "all" && b.dataset.cat !== f));
    })
  );

  // Reveal on scroll
  const io = "IntersectionObserver" in window
    ? new IntersectionObserver((entries) => entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      }), { threshold: 0.12 })
    : null;
  document.querySelectorAll(".reveal").forEach((el) => (io ? io.observe(el) : el.classList.add("in")));

  // Coffee bag illustration
  window.bagSVG = function (color, label) {
    const id = "g" + Math.random().toString(36).slice(2, 8);
    return `<svg viewBox="0 0 160 210" role="img" aria-label="${label} coffee bag">
      <defs><linearGradient id="${id}" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".18"/><stop offset=".35" stop-color="#fff" stop-opacity=".08"/><stop offset="1" stop-color="#000" stop-opacity=".22"/></linearGradient></defs>
      <path d="M22 28 L138 28 L146 200 Q80 208 14 200 Z" fill="${color}" stroke="#2a2420" stroke-width="3" stroke-linejoin="round"/>
      <path d="M22 28 L138 28 L146 200 Q80 208 14 200 Z" fill="url(#${id})"/>
      <rect x="18" y="12" width="124" height="22" rx="3" fill="#f4ecdc" stroke="#2a2420" stroke-width="3"/>
      <path d="M30 23 h100" stroke="#2a2420" stroke-width="2" stroke-dasharray="4 4"/>
      <rect x="34" y="78" width="92" height="78" rx="6" fill="#f4ecdc" stroke="#2a2420" stroke-width="2.5"/>
      <image href="/assets/amelie-wordmark.png" x="42" y="88" width="76" height="23"/>
      <text x="80" y="132" text-anchor="middle" font-family="Figtree, sans-serif" font-weight="700" font-size="11" letter-spacing="1.5" fill="#2a2420">${label.toUpperCase()}</text>
      <text x="80" y="147" text-anchor="middle" font-family="Figtree, sans-serif" font-size="7.5" letter-spacing="1" fill="#2a2420" opacity=".7">ROASTED IN NYC</text>
      <circle cx="80" cy="56" r="4" fill="#2a2420" opacity=".55"/>
    </svg>`;
  };
  document.querySelectorAll("[data-bag]").forEach((el) => {
    const [c, l] = el.dataset.bag.split("|");
    el.innerHTML = window.bagSVG(c, l);
  });

  // Background video: respect reduced motion, and only play while visible
  document.querySelectorAll(".bg-video").forEach((v) => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { v.removeAttribute("autoplay"); v.pause(); return; }
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(([e]) => { e.isIntersecting ? v.play().catch(() => {}) : v.pause(); }).observe(v);
    }
  });
})();
