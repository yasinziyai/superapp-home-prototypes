// Shared helpers for the three home prototypes.
// Everything is driven by window.SECTION_DATA (same shape as SectionType in
// types/superApp/SectionTypes.ts) so the layouts prove they work with the
// existing backend contract.

(function () {
  const params = new URLSearchParams(location.search);
  // ?img=live  -> only use the images that come from the API
  // default     -> use the new generated icons/illustrations where we have them
  const USE_NEW_ASSETS = params.get("img") !== "live";
  const ASSET_ROOT = "../assets/"; // relative to prototypes/ and full/

  // Map existing items to the new generated artwork. In production this would
  // simply be new images uploaded in the panel; here we match by name/address.
  const NEW_ICON = [
    [/مارکت|\/market/, "market"],
    [/فود|food/, "food"],
    [/استخدام|estekhdam/, "estekhdam"],
    [/قرض|sandoogh/, "gharz"],
    [/پشتیبانی|customers/, "support"],
    [/باشگاه|club/, "club"],
    [/طلا|tala/, "tala"],
    [/خبر|news|dez/, "news"],
    [/حامی|hamicard/, "hamicard"],
    [/کیف|wallet/, "wallet"],
  ];

  function conceptOf(item) {
    const hay = `${item.name} ${item.action?.address || ""}`;
    const hit = NEW_ICON.find(([re]) => re.test(hay));
    return hit ? hit[1] : null;
  }

  function apiImage(item) {
    if (!item.image) return null;
    return /^(https?:|data:)/.test(item.image)
      ? item.image
      : window.IMAGE_URL + item.image;
  }

  // App icon (IconGrid items)
  function appIcon(item) {
    const c = conceptOf(item);
    if (USE_NEW_ASSETS && c) return `${ASSET_ROOT}icons/app/${c}.svg`;
    return apiImage(item) || `${ASSET_ROOT}icons/app/${c || "market"}.svg`;
  }

  // <img> with a fallback to the live API image if a generated asset is missing.
  function img(src, item, attrs = "") {
    const fb = apiImage(item) || "";
    return `<img src="${src}" ${attrs} onerror="this.onerror=null;this.src='${fb}'" alt="">`;
  }

  // Service artwork (ServiceGrid items). New design separates artwork from
  // text: transparent illustration + native label instead of baked-in text.
  function serviceArt(item) {
    const c = conceptOf(item);
    if (USE_NEW_ASSETS && c && ["estekhdam", "gharz", "support"].includes(c))
      return { src: `${ASSET_ROOT}illustrations/service-${c}.svg`, baked: false };
    return { src: apiImage(item), baked: true };
  }

  function glyph(name) {
    return `${ASSET_ROOT}icons/glyph/${name}.svg`;
  }

  const SERVICE_META = {
    estekhdam: { sub: "فرصت‌های شغلی", tint: "#8B3FD9", soft: "#F3E9FD" },
    gharz: { sub: "وام بدون سود اعضا", tint: "#C99A1E", soft: "#FCF4DD" },
    support: { sub: "همیشه در دسترس", tint: "#2D8FD0", soft: "#E4F3FC" },
  };
  const APP_META = {
    market: { sub: "سوپرمارکت آنلاین", tint: "#FF7A1A" },
    food: { sub: "سفارش غذا", tint: "#C8553D" },
    estekhdam: { sub: "فرصت شغلی", tint: "#9B4FE0" },
  };

  function meta(item) {
    const c = conceptOf(item);
    return { concept: c, ...(SERVICE_META[c] || APP_META[c] || {}) };
  }

  // ?demo=more -> stress the layout with more apps and a HeroBanner, all using
  // the same SectionItem shape. Shows how each design scales when the panel
  // adds items.
  function withDemo(d) {
    if (params.get("demo") !== "more") return d;
    const clone = JSON.parse(JSON.stringify(d));
    const grid = clone.sections.find((s) => s.type === "IconGrid");
    const carousel = clone.sections.find((s) => s.type === "Carousel");
    const extra = [
      ["طلاوان", "https://talaavan.com/", "tala"],
      ["مرکزخبر", "https://dez.news/", "news"],
      ["باشگاه", "/customerclub", "club"],
      ["حامی کارت", "/hamicard", "hamicard"],
      ["کیف پول", "/wallet", "wallet"],
    ];
    extra.forEach(([name, address], i) =>
      grid.items.push({
        id: 900 + i, name, position: 10 + i,
        action: { type: address.startsWith("http") ? "web" : "internal", address },
        ...(i === 2 ? { badge: { name: "جدید", bgColor: "#18B27A" } } : {}),
      }),
    );
    clone.sections.push({
      id: 990, type: "HeroBanner", title: null, position: 2.5,
      items: [{ ...carousel.items[4], id: 991 }],
    });
    return clone;
  }

  function sections() {
    const d = withDemo(window.SECTION_DATA);
    if (!d?.status) return [];
    return [...d.sections]
      .sort((a, b) => a.position - b.position)
      .map((s) => ({
        ...s,
        items: [...s.items].sort((a, b) => a.position - b.position),
      }));
  }

  // Fake action handler: shows where the tap would go.
  function bindActions(root) {
    root.addEventListener("click", (e) => {
      const el = e.target.closest("[data-action]");
      if (!el) return;
      const [type, address] = el.dataset.action.split("|");
      toast(type === "web" ? `WebView → ${address}` : `router.push("${address}")`);
    });
  }

  let toastTimer;
  function toast(text) {
    let t = document.getElementById("__toast");
    if (!t) {
      t = document.createElement("div");
      t.id = "__toast";
      document.body.appendChild(t);
    }
    t.textContent = text;
    t.className = "show";
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => (t.className = ""), 1600);
  }

  function action(item) {
    return `data-action="${item.action.type}|${item.action.address}"`;
  }

  // Simple peek-carousel controller (scroll-snap based, RTL aware).
  function carousel(track, dotsEl, { interval = 4000 } = {}) {
    const slides = [...track.children];
    if (!slides.length) return;
    let index = 0;
    const setDot = (i) => {
      if (!dotsEl) return;
      [...dotsEl.children].forEach((d, k) => d.classList.toggle("on", k === i));
    };
    const go = (i) => {
      index = (i + slides.length) % slides.length;
      slides[index].scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
      setDot(index);
    };
    track.addEventListener(
      "scroll",
      () => {
        const mid = track.getBoundingClientRect().left + track.clientWidth / 2;
        let best = 0, bestD = Infinity;
        slides.forEach((s, k) => {
          const r = s.getBoundingClientRect();
          const d = Math.abs(r.left + r.width / 2 - mid);
          if (d < bestD) (bestD = d), (best = k);
        });
        index = best;
        setDot(best);
        track.style.setProperty("--active", best);
        slides.forEach((s, k) => s.classList.toggle("active", k === best));
      },
      { passive: true },
    );
    slides[0].classList.add("active");
    setDot(0);
    if (!params.has("static")) setInterval(() => go(index + 1), interval);
  }

  function greeting() {
    const h = new Date().getHours();
    if (h < 12) return "صبح بخیر";
    if (h < 17) return "روز بخیر";
    return "عصر بخیر";
  }

  // Screenshot helpers (used by the capture script only).
  if (params.has("shot")) document.documentElement.classList.add("shot-root");
  window.addEventListener("DOMContentLoaded", () => {
    if (params.has("shot")) document.body.classList.add("shot");
  });
  window.addEventListener("load", () => {
    if (!params.has("measure")) return;
    const phone = document.querySelector(".phone");
    document.body.setAttribute("data-h", Math.ceil(phone.getBoundingClientRect().height));
  });

  window.Proto = {
    sections, appIcon, img, serviceArt, glyph, meta, apiImage,
    bindActions, action, carousel, greeting, USE_NEW_ASSETS,
  };
})();
