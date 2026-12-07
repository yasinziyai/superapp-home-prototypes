// Shared bits for the round 3 prototypes (F, G, H): mock member, icons, the
// Hami card (landscape or vertical, flippable) and small interactions.
// Sections still come from the real /v1/section/v2 snapshot via Proto.

(function () {
  const P = window.Proto;
  const params = new URLSearchParams(location.search);
  const IMG = "../vendor/images/";

  const EXTRA = {
    plus: '<path d="M12 5v14M5 12h14"/>',
    key: '<circle cx="8" cy="15" r="4"/><path d="m11 12 8-8M16 7l2.5 2.5M14 9l2 2"/>',
    lock: '<rect x="5" y="10" width="14" height="10" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
    list: '<path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01"/>',
    star: '<path fill="currentColor" stroke="none" d="M12 2.8l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.6l-5.4 2.9 1.1-6.1-4.5-4.2 6.1-.8z"/>',
    starLine: '<path d="M12 2.8l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.6l-5.4 2.9 1.1-6.1-4.5-4.2 6.1-.8z"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 20c1.5-3.5 4.5-5 8-5s6.5 1.5 8 5"/>',
    eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
    eyeOff: '<path d="M4 4l16 16"/><path d="M10 6c.6-.1 1.3-.2 2-.2 6 0 9.5 6.4 9.5 6.4a17 17 0 0 1-3 3.6M6.5 7.5A16 16 0 0 0 2.5 12S6 18.5 12 18.5c1.6 0 3-.4 4.2-1"/>',
    percent: '<path d="M19 5 5 19"/><circle cx="7" cy="7" r="2.5"/><circle cx="17" cy="17" r="2.5"/>',
    transfer: '<path d="M4 8h14l-4-4M20 16H6l4 4"/>',
    rotate: '<rect x="8" y="3" width="8" height="13" rx="2"/><path d="M12 12.5h.01"/><path d="M5 13c-1.3.8-2 1.6-2 2.5 0 2.5 4 4.5 9 4.5s9-2 9-4.5c0-.9-.7-1.7-2-2.5"/><path d="m10 18 2 2-2 2"/>',
    check: '<path d="m5 12 5 5 9-10"/>',
    shop: '<path d="M4 9l1.5-5h13L20 9"/><path d="M4 9v10a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1V9"/><path d="M4 9a2.7 2.7 0 0 0 5.3 0 2.7 2.7 0 0 0 5.4 0 2.7 2.7 0 0 0 5.3 0"/>',
    copy: '<rect x="8" y="8" width="12" height="12" rx="3"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
    share: '<path d="M12 4v11M7 9l5-5 5 5"/><path d="M5 14v4a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-4"/>',
    arrowUp: '<path d="M12 19V5m-6 6 6-6 6 6"/>',
    grid: '<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5v.7M12 17h.01"/>',
    login: '<path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3"/><path d="M10 16l4-4-4-4M14 12H4"/>',
  };
  const G = (n, cls = "") =>
    `<svg class="g ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${(window.GLYPHS || {})[n] || EXTRA[n] || ""}</svg>`;

  const fa = (n) => Number(n).toLocaleString("fa-IR");
  const faDigits = (s) => String(s).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[d]);
  const today = new Intl.DateTimeFormat("fa-IR-u-ca-persian", { weekday: "long", day: "numeric", month: "long" }).format(new Date());

  const GUEST = params.has("guest");
  const USER = {
    first: "مریم",
    last: "احمدی",
    initial: "م",
    card: "6037997512345678",
    code: "MDR4821",
    since: "فروردین ۱۴۰۴",
    balance: 125000,
    points: 1250,
    stars: 35,
    shopWallets: [
      { label: "کافه تلا", balance: 40000, logo: IMG + "shops/cafe-tela.png", tint: "#E8DCCB" },
      { label: "شهربازی مادر", balance: 75000, logo: IMG + "shops/AmusementPark.png", tint: "#D9ECF7" },
    ],
  };

  const DISCOUNTS = [
    { pct: 20, shop: "کافه تلا", sub: "تا ۱۰۰ هزار تومان", logo: IMG + "shops/cafe-tela.png", days: 12 },
    { pct: 15, shop: "شهربازی مادر", sub: "برای خرید بلیت", logo: IMG + "shops/AmusementPark.png", days: 20 },
    { pct: 10, shop: "دریم هوم", sub: "لوازم خانگی", logo: IMG + "shops/dream-home.png", days: 30 },
    { pct: 25, shop: "استر", sub: "پوشاک و کیف", logo: IMG + "shops/Aster.png", days: 9 },
  ];

  const MISSIONS = [
    { key: "profile", title: "پروفایلت رو کامل کن", sub: "کد ملی و تاریخ تولد", reward: 25, icon: "user" },
    { key: "invite", title: "یه دوست دعوت کن", sub: "برای هر دوست", reward: 5, icon: "share" },
  ];

  const ART = {
    front: IMG + "hamicard/hamicard-front.webp",
    back: IMG + "hamicard/hamicard-back.webp",
    logo: IMG + "madarLogo.png",
    logo3d: IMG + "madarLogo3dImage.png",
  };

  const groups = (masked) =>
    masked ? ["••••", "••••", "••••", "••••"] : USER.card.match(/.{4}/g).map(faDigits);

  // Hami card. Opens on the info side like the app; tap flips.
  // vertical: the landscape brand art turned 90°, like a card held upright.
  function card({ vertical = false, masked = false, hint = false, guest = false, id = "hami" } = {}) {
    const g = groups(masked || guest);
    const info = vertical
      ? `<div class="hc-info">
           <b class="hc-name">${USER.first}<br>${USER.last}</b>
           <div class="hc-num">${g.map((x) => `<span>${x}</span>`).join("")}</div>
           <div class="hc-meta"><div><small>کد معرف</small><span>${USER.code}</span></div><div><small>عضویت از</small><span>${USER.since}</span></div></div>
         </div>`
      : `<div class="hc-info">
           <b class="hc-name">${USER.first} ${USER.last}</b>
           <div class="hc-num">${g.map((x) => `<span>${x}</span>`).join("")}</div>
           <span class="hc-code">کد معرف: ${USER.code}</span>
           <div class="hc-since"><small>عضویت از</small><span>${USER.since}</span></div>
         </div>`;
    return `
      <div class="hc ${vertical ? "hc-v" : "hc-h"}${guest ? " flipped" : ""}" data-flip="${id}" role="button" aria-label="چرخاندن حامی کارت">
        <div class="hc-flipper">
          <div class="hc-face hc-back"><img class="hc-art" src="${ART.back}" alt="">${info}</div>
          <div class="hc-face hc-front"><img class="hc-art" src="${ART.front}" alt="">${hint ? `<span class="hc-hint">${G("rotate")}</span>` : ""}</div>
        </div>
      </div>`;
  }

  const CARD_CSS = `
    .hc { position: relative; perspective: 1400px; cursor: pointer; -webkit-user-select: none; user-select: none; }
    .hc-h { width: 100%; aspect-ratio: 1200 / 757; }
    .hc-v { width: 268px; height: 425px; }
    .hc-flipper { position: absolute; inset: 0; transform-style: preserve-3d; transition: transform .52s cubic-bezier(.77,0,.175,1); }
    .hc.flipped .hc-flipper { transform: rotateY(180deg); }
    .hc-face { position: absolute; inset: 0; border-radius: 20px; overflow: hidden; backface-visibility: hidden; -webkit-backface-visibility: hidden; background: #030F46; }
    .hc-front { transform: rotateY(180deg); }
    .hc-h .hc-art { width: 100%; height: 100%; object-fit: cover; }
    .hc-v .hc-art { position: absolute; width: 425px; height: 268px; left: 50%; top: 50%; transform: translate(-50%, -50%) rotate(-90deg); max-width: none; }
    .hc-info { position: absolute; color: #00CFFF; display: flex; flex-direction: column; align-items: flex-end; text-align: right; }
    .hc-h .hc-info { inset: 33% 7% 6% 7%; }
    .hc-h .hc-name { font-weight: 700; font-size: 16px; }
    .hc-h .hc-num { align-self: stretch; display: flex; justify-content: space-between; direction: ltr; font-weight: 700; font-size: 19px; letter-spacing: 2px; margin: 10px 0 6px; font-variant-numeric: tabular-nums; }
    .hc-h .hc-code { font-size: 12px; font-weight: 500; }
    .hc-h .hc-since { position: absolute; bottom: 0; right: 0; display: flex; flex-direction: column; align-items: flex-end; font-size: 12px; font-weight: 500; }
    .hc-h .hc-since small { font-size: 10px; color: rgba(0,207,255,.7); font-weight: 400; }
    .hc-v .hc-info { top: 40px; bottom: 150px; right: 62px; left: 90px; align-items: flex-start; text-align: left; direction: rtl; }
    .hc-v .hc-name { font-weight: 700; font-size: 17px; line-height: 1.6; align-self: flex-end; text-align: right; }
    .hc-v .hc-num { display: flex; flex-direction: column; gap: 6px; margin-top: 30px; align-self: flex-end; direction: ltr; font-weight: 500; font-size: 23px; letter-spacing: 5px; font-variant-numeric: tabular-nums; }
    .hc-v .hc-meta { position: absolute; bottom: -112px; right: 0; display: flex; gap: 26px; font-size: 12px; font-weight: 500; }
    .hc-v .hc-meta div { display: flex; flex-direction: column; align-items: flex-end; gap: 4px; }
    .hc-v .hc-meta small { font-size: 10px; color: rgba(0,207,255,.65); font-weight: 400; }
    .hc-hint { position: absolute; left: 50%; bottom: 22px; transform: translateX(-50%); width: 46px; height: 46px; color: #030F46; opacity: .55; }
    .hc-hint .g { width: 46px; height: 46px; }
    @media (prefers-reduced-motion: reduce) { .hc-flipper { transition-duration: .01s; } }
  `;

  // ?shot: let the phone grow to its content so a full-page capture works
  const SHOT_CSS = `body.shot .phone { height: auto !important; min-height: 844px; } body.shot .phone > .scroll { height: auto !important; overflow: visible !important; }`;

  function injectCss(css) {
    const s = document.createElement("style");
    s.textContent = css;
    document.head.appendChild(s);
  }
  injectCss(CARD_CSS + SHOT_CSS);

  // tap = flip (the card's own data-flip); everything else is delegated by pages
  function bindFlips(root) {
    root.addEventListener("click", (e) => {
      const c = e.target.closest("[data-flip]");
      if (c && !c.closest("[data-stack-back]")) c.classList.toggle("flipped");
    });
  }

  // Segmented / tab switch. Panels are [data-panel=home|club].
  function bindTabs(root, onChange) {
    const set = (tab) => {
      root.querySelectorAll("[data-tab]").forEach((b) => {
        const on = b.dataset.tab === tab;
        b.classList.toggle("on", on);
        b.setAttribute("aria-selected", on);
      });
      root.querySelectorAll("[data-panel]").forEach((p) => (p.hidden = p.dataset.panel !== tab));
      root.dataset.tab = tab;
      onChange && onChange(tab);
    };
    root.addEventListener("click", (e) => {
      const b = e.target.closest("[data-tab]");
      if (b) set(b.dataset.tab);
    });
    set(params.get("tab") === "club" ? "club" : "home");
    return set;
  }

  // Taps that would navigate in the app just say where they go.
  function bindGo(root) {
    root.addEventListener("click", (e) => {
      const el = e.target.closest("[data-go]");
      if (el) toast(el.dataset.go);
    });
  }

  let tt;
  function toast(text) {
    let t = document.getElementById("__toast");
    if (!t) {
      t = document.createElement("div");
      t.id = "__toast";
      document.body.appendChild(t);
    }
    t.textContent = text;
    t.className = "show";
    clearTimeout(tt);
    tt = setTimeout(() => (t.className = ""), 1600);
  }

  // Banner slider. Scrolls the track only (scrollIntoView would also drag the
  // phone's vertical scroll back up to the banner on every autoplay tick).
  function slider(track, onIndex, interval = 4500) {
    const slides = [...track.children];
    if (!slides.length) return;
    let index = 0;
    let pausedUntil = 0;
    const go = (i) => {
      index = (i + slides.length) % slides.length;
      const s = slides[index];
      track.scrollTo({ left: s.offsetLeft + s.offsetWidth / 2 - track.clientWidth / 2, behavior: "smooth" });
    };
    track.addEventListener(
      "scroll",
      () => {
        const r = track.getBoundingClientRect();
        const mid = r.left + r.width / 2;
        let best = 0, bestD = Infinity;
        slides.forEach((s, k) => {
          const b = s.getBoundingClientRect();
          const d = Math.abs(b.left + b.width / 2 - mid);
          if (d < bestD) (bestD = d), (best = k);
        });
        if (best !== index || !track.dataset.ready) {
          index = best;
          track.dataset.ready = 1;
          slides.forEach((s, k) => s.classList.toggle("active", k === best));
          onIndex && onIndex(best, slides.length);
        }
      },
      { passive: true },
    );
    track.addEventListener("pointerdown", () => (pausedUntil = Date.now() + 6000));
    slides[0].classList.add("active");
    onIndex && onIndex(0, slides.length);
    if (!params.has("static") && !params.has("shot"))
      setInterval(() => {
        if (Date.now() < pausedUntil || document.hidden || !track.offsetParent) return;
        go(index + 1);
      }, interval);
  }

  // Section helpers on top of Proto
  const sections = P.sections();
  const byType = (type) => sections.find((s) => s.type === type);
  const apps = () => byType("IconGrid")?.items ?? [];
  const banners = () => byType("Carousel")?.items ?? [];
  const services = () => byType("ServiceGrid") ?? { title: "خدمات ویژه مادر", items: [] };

  window.R3 = {
    G, fa, faDigits, today, GUEST, USER, DISCOUNTS, MISSIONS, ART, card, injectCss,
    bindFlips, bindTabs, bindGo, toast, slider, apps, banners, services, P, params,
  };
})();
