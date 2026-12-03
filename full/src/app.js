// Clickable super app prototype (home + club + menus + sub screens).
// Variant is set by the host page: window.VARIANT = "D" | "E".
//   D: Aurora theme, glass app dock
//   E: Aurora theme, bento app tiles
// Both share: user header + stats (from C), deck slider (from C),
// service cards (from A).

(function () {
  const V = window.VARIANT || "D";
  const P = window.Proto;
  const params = new URLSearchParams(location.search);
  const SHOT = params.has("shot");
  const A = "../assets/";
  const IMG = "../vendor/images/";
  const LOGO3D = IMG + "madarLogo3dImage.png";
  const ill = (n) => `${A}illustrations/${n}.svg`;
  const appIc = (n) => `${A}icons/app/${n}.svg`;

  // ---------- helpers ----------
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const fa = (n) => Number(n).toLocaleString("fa-IR");
  const faDigits = (s) => String(s).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[d]);
  const enDigits = (s) => String(s).replace(/[۰-۹]/g, (d) => "۰۱۲۳۴۵۶۷۸۹".indexOf(d)).replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d));
  const tmn = (n) => `${fa(n)} <em>تومان</em>`;
  const day = (offset) => new Date(Date.now() + offset * 864e5);
  const jdate = (d) => new Intl.DateTimeFormat("fa-IR-u-ca-persian", { day: "numeric", month: "long", year: "numeric" }).format(d);
  const jdayMonth = (d) => new Intl.DateTimeFormat("fa-IR-u-ca-persian", { day: "numeric", month: "long" }).format(d);
  const jmonth = (d) => new Intl.DateTimeFormat("fa-IR-u-ca-persian", { month: "long" }).format(d);
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  function words(n) {
    n = Math.floor(n);
    if (!n) return "صفر";
    const ones = ["", "یک", "دو", "سه", "چهار", "پنج", "شش", "هفت", "هشت", "نه"];
    const teens = ["ده", "یازده", "دوازده", "سیزده", "چهارده", "پانزده", "شانزده", "هفده", "هجده", "نوزده"];
    const tens = ["", "", "بیست", "سی", "چهل", "پنجاه", "شصت", "هفتاد", "هشتاد", "نود"];
    const hund = ["", "صد", "دویست", "سیصد", "چهارصد", "پانصد", "ششصد", "هفتصد", "هشتصد", "نهصد"];
    const three = (x) => {
      const p = [];
      const h = Math.floor(x / 100), r = x % 100;
      if (h) p.push(hund[h]);
      if (r >= 10 && r < 20) p.push(teens[r - 10]);
      else {
        const t = Math.floor(r / 10), o = r % 10;
        if (t) p.push(tens[t]);
        if (o) p.push(ones[o]);
      }
      return p.join(" و ");
    };
    const units = ["", "هزار", "میلیون", "میلیارد"];
    const parts = [];
    let i = 0;
    while (n > 0) {
      const c = n % 1000;
      if (c) parts.unshift(three(c) + (units[i] ? " " + units[i] : ""));
      n = Math.floor(n / 1000);
      i++;
    }
    return parts.join(" و ");
  }

  // ---------- icons ----------
  const EXTRA = {
    back: '<path d="M5 12h14m-6-6 6 6-6 6"/>',
    close: '<path d="M6 6l12 12M18 6 6 18"/>',
    copy: '<rect x="8" y="8" width="12" height="12" rx="3"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
    star: '<path fill="currentColor" stroke="none" d="M12 2.8l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.6l-5.4 2.9 1.1-6.1-4.5-4.2 6.1-.8z"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 20c1.5-3.5 4.5-5 8-5s6.5 1.5 8 5"/>',
    phone: '<path d="M5 4h3l2 5-2.5 1.5a11 11 0 0 0 6 6L15 14l5 2v3a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
    doc: '<path d="M7 3h7l5 5v11a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>',
    logout: '<path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3"/><path d="M10 8l-4 4 4 4M6 12h10"/>',
    lock: '<rect x="5" y="10" width="14" height="10" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
    share: '<path d="M12 4v11M7 9l5-5 5 5"/><path d="M5 14v4a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-4"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    check: '<path d="m5 12 5 5 9-10"/>',
    up: '<path d="M12 19V5m-6 6 6-6 6 6"/>',
    down: '<path d="M12 5v14m-6-6 6 6 6-6"/>',
    pin: '<path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    insta: '<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17 7h.01"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',
    download: '<path d="M12 4v11m-5-5 5 5 5-5M5 20h14"/>',
    chat: '<path d="M5 18l-1 3 4-2h9a3 3 0 0 0 3-3V7a3 3 0 0 0-3-3H7a3 3 0 0 0-3 3v9"/><path d="M8 10h8M8 13h5"/>',
    calendar: '<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M9 3v4M15 3v4"/>',
    transfer: '<path d="M4 8h14l-4-4M20 16H6l4 4"/>',
    wheel: '<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5v17M3.5 12h17M6 6l12 12M18 6 6 18"/>',
    shop: '<path d="M4 9l1.5-5h13L20 9"/><path d="M4 9v10a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1V9"/><path d="M4 9a2.7 2.7 0 0 0 5.3 0 2.7 2.7 0 0 0 5.4 0 2.7 2.7 0 0 0 5.3 0"/>',
    mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
    list: '<path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01"/>',
    percent: '<path d="M19 5 5 19"/><circle cx="7" cy="7" r="2.5"/><circle cx="17" cy="17" r="2.5"/>',
    grid: '<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/>',
    android: '<path d="M7 10v7a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1v-7z"/><path d="M7 10a5 5 0 0 1 10 0M9.5 7.5h.01M14.5 7.5h.01M8.5 4.5l1.2 1.6M15.5 4.5l-1.2 1.6M4.5 11v4M19.5 11v4"/>',
  };
  const G = (n, cls = "") =>
    `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${(window.GLYPHS || {})[n] || EXTRA[n] || ""}</svg>`;

  // ---------- state ----------
  const KEY = "madar-proto-v2";
  const DEFAULT = () => ({
    loggedIn: true,
    user: {
      first: "مریم", last: "احمدی", mobile: "09161234567",
      nationalCode: "", birthday: null, gender: "خانم", married: "مجرد",
      address: "دزفول، خیابان شریعتی، کوچه ۱۲", code: "MDR4821",
      card: "6037997512345678", created: day(-240).toISOString(), profile2: false, children: "",
    },
    balance: 125000,
    points: 1250,
    stars: { profile: 0, invite: 15, deposit: 20 },
    starTx: [
      { reason: "deposit", stars: 10, d: -1 },
      { reason: "invite", stars: 5, d: -3 },
      { reason: "deposit", stars: 10, d: -8 },
      { reason: "invite", stars: 5, d: -12 },
      { reason: "invite", stars: 5, d: -20 },
    ],
    tx: [
      { amount: 20000, type: "inc", status: "pending", d: 0 },
      { amount: 50000, type: "inc", status: "confirm", d: -1 },
      { amount: 32000, type: "dec", status: "confirm", d: -2 },
      { amount: 100000, type: "inc", status: "failed", d: -5 },
      { amount: 18500, type: "dec", status: "confirm", d: -6 },
    ],
    shopWallets: [
      { label: "کافه تلا", balance: 40000 },
      { label: "شهربازی مادر", balance: 75000 },
    ],
    bnpl: {
      approved: true, credit: 5000000,
      debts: [
        { n: 2, amount: 450000, d: 6, priority: true, month: 0 },
        { n: 3, amount: 450000, d: 36, month: 1 },
        { n: 4, amount: 450000, d: 66, month: 2 },
      ],
      payments: [
        { shop: "کافه تلا", kind: "خرید حضوری", amount: 450000, d: -24 },
        { shop: "مادرمارکت", kind: "خرید آنلاین", amount: 380000, d: -54 },
      ],
    },
    wheelDay: null,
    pin: "1234",
    unread: 2,
    invited: 3,
  });
  let S = load();
  function load() {
    if (params.has("fresh") || SHOT) return applyParams(DEFAULT());
    try {
      const s = JSON.parse(localStorage.getItem(KEY));
      if (s && s.user) return applyParams(s);
    } catch (e) {}
    return applyParams(DEFAULT());
  }
  function applyParams(s) {
    if (params.has("guest")) s.loggedIn = false;
    if (params.has("newuser")) { s.loggedIn = false; s.user.first = ""; s.user.last = ""; }
    return s;
  }
  function commit() {
    if (!SHOT) localStorage.setItem(KEY, JSON.stringify(S));
    refreshAll();
  }
  const starsTotal = () => S.stars.profile + S.stars.invite + S.stars.deposit + (S.stars.bonus || 0);
  const fullName = () => `${S.user.first} ${S.user.last}`.trim();
  const profileComplete = () => !!(S.user.nationalCode && S.user.birthday);
  const UI = { tab: params.get("tab") === "club" ? "club" : "home" };

  const REASONS = {
    invite: ["دعوت دوستان", "invite", "#8C3FD0", "#F3E9FD"],
    deposit: ["رسوب مالی", "wallet", "#2D8FD0", "#E4F3FC"],
    complete_profile: ["تکمیل پروفایل", "user", "#16A36B", "#E3F7EE"],
    complete_profile_level_2: ["تکمیل فاز دوم اطلاعات", "doc", "#16A36B", "#E3F7EE"],
    wheel: ["گردونه شانس", "wheel", "#E07B12", "#FFF1DE"],
    transfer: ["انتقال ستاره", "transfer", "#DC2626", "#FDECEC"],
    sign_up: ["ثبت نام", "user", "#16A36B", "#E3F7EE"],
  };

  const DISCOUNTS = [
    { pct: 20, title: "کافه تلا", sub: "تا ۱۰۰ هزار تومان", ic: "food", c: "linear-gradient(135deg,#E07158,#B4432E)", d: 12 },
    { pct: 15, title: "شهربازی مادر", sub: "برای خرید بلیت", ic: "sparkle", c: "linear-gradient(135deg,#47A9E8,#1D5FA3)", d: 20 },
    { pct: 30, title: "مادرمارکت", sub: "خرید بالای ۵۰۰ هزار", ic: "market", c: "linear-gradient(135deg,#FF9A3D,#F2600C)", d: 5 },
    { pct: 10, title: "دریم هوم", sub: "لوازم خانگی", ic: "home", c: "linear-gradient(135deg,#3CCB9B,#16936B)", d: 30 },
    { pct: 25, title: "استر", sub: "پوشاک و کیف", ic: "shop", c: "linear-gradient(135deg,#B66BF2,#7A2DC4)", d: 9 },
    { pct: 12, title: "هتل مادر", sub: "رزرو اقامت", ic: "calendar", c: "linear-gradient(135deg,#F0C64E,#C9921A)", d: 40 },
  ];

  const NOTIFS = [
    { t: "۵ ستاره گرفتی!", p: "دوستت با کد معرف شما عضو باشگاه شد.", ic: "star", tint: "#C99A1E", soft: "#FCF4DD", d: 0 },
    { t: "شارژ حامی کارت", p: "۵۰٬۰۰۰ تومان به موجودی شما اضافه شد.", ic: "wallet", tint: "#2D8FD0", soft: "#E4F3FC", d: -1 },
    { t: "تخفیف ویژه مادرمارکت", p: "تا ۳۰٪ تخفیف روی کالاهای اساسی، فقط تا آخر هفته.", ic: "percent", tint: "#E0651A", soft: "#FFEFE2", d: -3 },
    { t: "قسط دوم سرویس اعتباری", p: "سررسید قسط دوم شما ۶ روز دیگر است.", ic: "calendar", tint: "#00A890", soft: "#E2F7F1", d: -4 },
  ];

  // Section items by id (from the real API snapshot)
  const SECTIONS = P.sections();
  const ITEMS = {};
  SECTIONS.forEach((s) => s.items.forEach((it) => (ITEMS[it.id] = it)));
  const item = (it) => `data-item="${it.id}"`;

  // ---------- router ----------
  const stage = () => $("#stage");
  const stack = [];
  const SCREENS = {};

  function frame(def, entry) {
    if (def.custom) return def.html;
    return `
      <div class="statusbar"><span>9:41</span><span class="sig"><b></b><i></i></span></div>
      ${def.bar === false ? "" : `<div class="appbar">
        <button class="icon-btn back" data-back>${G("back")}</button>
        <h1>${def.title || ""}${def.sub ? `<span class="sub">${def.sub}</span>` : ""}</h1>
        ${def.end || ""}
      </div>`}
      <div class="scroll">${def.html}<div class="pad-b"></div></div>
      ${def.footer ? `<div class="footer-cta">${def.footer}</div>` : ""}`;
  }

  function render(entry, keepScroll) {
    const sc = keepScroll && $(".scroll", entry.el);
    const top = sc ? sc.scrollTop : 0;
    entry.cleanup?.();
    const def = SCREENS[entry.name](entry.p, entry);
    entry.el.innerHTML = frame(def, entry);
    const sc2 = $(".scroll", entry.el);
    if (sc2 && top) sc2.scrollTop = top;
    entry.cleanup = def.mount?.(entry.el, entry);
  }

  function push(name, p = {}, opt = {}) {
    if (!SCREENS[name]) return toast("این صفحه در پروتوتایپ نیست");
    const entry = { name, p, local: {}, el: document.createElement("section") };
    entry.el.className = "screen";
    const prev = stack[stack.length - 1];
    if (opt.replace && prev) {
      stack.pop();
      prev.cleanup?.();
      prev.el.remove();
    }
    stack.push(entry);
    render(entry);
    const anim = !SHOT && !opt.instant && stack.length > 1 && !opt.replace;
    if (anim) entry.el.classList.add("enter");
    stage().appendChild(entry.el);
    markTop();
    if (anim) {
      entry.el.getBoundingClientRect();
      entry.el.classList.remove("enter");
      const under = stack[stack.length - 2];
      under?.el.classList.add("behind");
    } else {
      stack.slice(0, -1).forEach((e) => e.el.classList.add("behind"));
    }
  }

  function pop(n = 1) {
    for (let i = 0; i < n && stack.length > 1; i++) {
      const top = stack.pop();
      top.cleanup?.();
      top.el.classList.add("leave");
      setTimeout(() => top.el.remove(), SHOT ? 0 : 360);
    }
    stack[stack.length - 1].el.classList.remove("behind");
    markTop();
    render(stack[stack.length - 1], true);
  }
  const popToRoot = () => pop(stack.length - 1);

  function markTop() {
    stack.forEach((e, i) => e.el.classList.toggle("top", i === stack.length - 1));
  }
  function refreshAll() {
    stack.forEach((e) => render(e, true));
  }

  // require login for club screens
  function go(name, p) {
    const needs = ["profile", "editProfile", "profile2", "changePin", "invite", "points", "stars", "discounts", "charge", "transactions", "bnpl", "wheel", "notifications"];
    if (needs.includes(name) && !S.loggedIn) return push("login", { next: name });
    push(name, p);
  }

  // ---------- overlays ----------
  function overlay() { return $("#overlay"); }
  let closeTimer;
  function showOverlay(o) {
    clearTimeout(closeTimer);
    o.getBoundingClientRect();
    o.classList.add("open");
  }
  function openSheet(title, body, opt = {}) {
    const o = overlay();
    o.innerHTML = `<div class="backdrop" data-close></div>
      <div class="sheet"><div class="grab"></div>
      ${title ? `<div class="sh"><h3>${title}</h3><button class="icon-btn" data-close>${G("close")}</button></div>` : ""}
      <div class="sb">${body}</div></div>`;
    showOverlay(o);
    opt.mount?.(o);
  }
  function openDialog({ img, emoji, title, text, actions = [{ label: "باشه", cls: "primary" }], body = "" }) {
    const o = overlay();
    o.innerHTML = `<div class="backdrop" data-close></div>
      <div class="dialog">
        ${img ? `<img src="${img}" style="width:110px;height:110px;margin:-6px auto 0">` : ""}
        ${emoji ? `<div class="em">${emoji}</div>` : ""}
        <h3>${title}</h3>${text ? `<p>${text}</p>` : ""}${body}
        <div class="acts">${actions.map((a, i) => `<button class="btn ${a.cls || "line"}" data-dlg="${i}">${a.label}</button>`).join("")}</div>
      </div>`;
    o._actions = actions;
    showOverlay(o);
  }
  function closeOverlay() {
    const o = overlay();
    o.classList.remove("open");
    clearTimeout(closeTimer);
    closeTimer = setTimeout(() => { if (!o.classList.contains("open")) o.innerHTML = ""; }, 320);
  }

  let toastTimer;
  function toast(text, kind = "ok") {
    const t = $("#toast");
    t.className = `toast ${kind}`;
    t.innerHTML = `${G(kind === "err" ? "info" : "check")}<span>${text}</span>`;
    requestAnimationFrame(() => t.classList.add("show"));
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("show"), 2200);
  }

  // ---------- sections (home) ----------
  const GRAD = {
    market: "linear-gradient(150deg,#FF9A3D,#F2600C)",
    food: "linear-gradient(150deg,#E07158,#B4432E)",
    estekhdam: "linear-gradient(150deg,#B66BF2,#7A2DC4)",
    tala: "linear-gradient(150deg,#F0C64E,#C9921A)",
    news: "linear-gradient(150deg,#FF7B8E,#D93A55)",
    club: "linear-gradient(150deg,#A752E6,#5B1592)",
    hamicard: "linear-gradient(150deg,#3CCB9B,#16936B)",
    wallet: "linear-gradient(150deg,#7E84FF,#4B4FD8)",
  };
  const TINT = { market: "#F2600C", food: "#B4432E", estekhdam: "#7A2DC4", tala: "#C9921A", news: "#D93A55", club: "#5B1592", hamicard: "#16936B", wallet: "#4B4FD8" };
  const badge = (it) => (it.badge ? `<span class="badge" style="background:${it.badge.bgColor}">${esc(it.badge.name)}</span>` : "");

  const R = {
    IconGrid(s) {
      if (V === "E") return bento(s);
      const max = 8;
      const items = s.items.length > max ? s.items.slice(0, max - 1) : s.items;
      const more = s.items.length > max;
      const cols = Math.min(4, items.length + (more ? 1 : 0));
      return `<nav class="dock" style="grid-template-columns:repeat(${cols},1fr)">
        ${items.map((it) => {
          const m = P.meta(it);
          return `<button class="app" ${item(it)} style="--tint:${m.tint ? m.tint + "88" : "rgba(0,0,0,.25)"}">
            ${badge(it)}<div class="ic">${P.img(P.appIcon(it), it)}</div><span>${esc(it.name)}</span></button>`;
        }).join("")}
        ${more ? `<button class="app more" data-go="allServices"><div class="ic"><i><b></b><b></b><b></b><b></b></i></div><span>همه</span></button>` : ""}
      </nav>`;
    },
    Carousel(s) {
      return `<section class="deck">
        <div class="carousel-track">${s.items.map((it) => `<div class="slide" ${item(it)}><img src="${P.apiImage(it)}" alt=""></div>`).join("")}</div>
        <div class="dots">${s.items.map(() => "<i></i>").join("")}</div>
      </section>`;
    },
    HeroBanner(s) {
      const it = s.items[0];
      return it ? `<div class="hero-banner" ${item(it)}><img src="${P.apiImage(it)}" alt=""></div>` : "";
    },
    ServiceGrid(s) {
      return `<div class="sec-h"><h2>${esc(s.title || "خدمات")}</h2><a data-go="allServices">همه ${G("chevron-left")}</a></div>
      <section class="services">${s.items.map((it) => {
        const art = P.serviceArt(it);
        const m = P.meta(it);
        if (art.baked) return `<div class="svc baked" ${item(it)}><img src="${art.src}" alt=""></div>`;
        return `<div class="svc" ${item(it)} style="--soft:${m.soft};--tint:${m.tint}">
          <div class="art">${P.img(art.src, it)}</div><b>${esc(it.name)}</b><small>${m.sub || ""}</small>
          <span class="go">${G("chevron-left")}</span></div>`;
      }).join("")}</section>`;
    },
  };

  function bento(s) {
    const [first, ...rest] = s.items;
    if (!first) return "";
    const side = rest.slice(0, 2);
    const tail = rest.slice(2);
    const c = (it) => P.meta(it).concept;
    const bg = (it) => GRAD[c(it)] || GRAD.club;
    const tint = (it) => (TINT[c(it)] || "#5B1592") + "99";
    const single = side.length === 0;
    let html = `<section class="bento" ${single ? 'style="grid-auto-rows:120px"' : ""}>
      <button class="tile ${single ? "row-tile" : "big"}" ${item(first)} style="--bg-g:${bg(first)};--tint:${tint(first)};${single ? "grid-column:span 2" : ""}">
        <span class="arrow">${G("arrow-left")}</span>
        ${single ? "" : P.img(P.appIcon(first), first, 'class="wm"')}
        <div class="ic">${P.img(P.appIcon(first), first)}</div>
        <div><b>${esc(first.name)}</b><small>${P.meta(first).sub || ""}</small></div>
        ${badge(first)}
      </button>
      ${side.map((it, i) => `<button class="tile" ${item(it)} style="--bg-g:${bg(it)};--tint:${tint(it)};${side.length === 1 ? "grid-row:span 2" : ""}">
        <div class="ic">${P.img(P.appIcon(it), it)}</div><div><b>${esc(it.name)}</b></div>${badge(it)}</button>`).join("")}
    </section>`;
    if (tail.length) {
      html += `<section class="mini">${tail.map((it) => `<button class="m" ${item(it)}>${badge(it)}${P.img(P.appIcon(it), it)}<span>${esc(it.name)}</span></button>`).join("")}</section>`;
    }
    return html;
  }

  function carousel(track, dotsEl) {
    const slides = [...track.children];
    if (!slides.length) return () => {};
    let index = 0;
    const setActive = (i) => {
      index = i;
      slides.forEach((s, k) => s.classList.toggle("active", k === i));
      dotsEl && [...dotsEl.children].forEach((d, k) => d.classList.toggle("on", k === i));
    };
    const onScroll = () => {
      const mid = track.getBoundingClientRect().left + track.clientWidth / 2;
      let best = 0, bestD = Infinity;
      slides.forEach((s, k) => {
        const r = s.getBoundingClientRect();
        const d = Math.abs(r.left + r.width / 2 - mid);
        if (d < bestD) (bestD = d), (best = k);
      });
      if (best !== index) setActive(best);
    };
    track.addEventListener("scroll", onScroll, { passive: true });
    setActive(0);
    if (SHOT) return () => {};
    const timer = setInterval(() => {
      const next = (index + 1) % slides.length;
      const s = slides[next];
      track.scrollTo({ left: s.offsetLeft - (track.clientWidth - s.clientWidth) / 2, behavior: "smooth" });
    }, 4000);
    return () => clearInterval(timer);
  }

  function openItem(id) {
    const it = ITEMS[id];
    if (!it) return;
    const { type, address } = it.action;
    if (type === "web") return push("webview", { name: it.name.trim(), url: address, id });
    if (type === "download" && it.action.downloadLink) return push("webview", { name: it.name.trim(), url: it.action.downloadLink, id });
    if (address.startsWith("/market")) return push("webview", { name: "مادرمارکت", url: "/market", id, native: true });
    if (address === "/customers") return push("feedback");
    if (address.includes("customerclub")) return setTab("club");
    toast(`router.push("${address}")`);
  }

  function setTab(tab) {
    if (UI.tab === tab) return;
    UI.tab = tab;
    const main = stack[0];
    main.local.tabChanged = true;
    render(main);
    $(".scroll", main.el).scrollTop = 0;
  }

  // ---------- MAIN ----------
  SCREENS.main = (p, entry) => {
    const li = S.loggedIn;
    const u = S.user;
    const club = UI.tab === "club";
    const hello = `${P.greeting()}${li ? " 👋" : ""}`;
    const header = `
      <header class="hero ${club ? "club-tab" : ""} ${club && !li ? "guest" : ""}">
        <div class="statusbar light"><span>9:41</span><span class="sig"><b></b><i></i></span></div>
        <div class="who-row">
          ${li
            ? `<button class="who" data-go="profile"><span class="avatar"><span>${esc((u.first || "م")[0])}</span></span>
                <div><small>${hello}</small><b>${esc(fullName())} ${G("chevron-left")}</b></div></button>`
            : `<div class="who"><span class="avatar"><img src="${LOGO3D}" alt=""></span>
                <div><small>${hello}</small><b>به مادر خوش اومدی</b></div></div>`}
          <div class="actions">
            ${li
              ? `<button class="glass-btn" data-go="notifications" aria-label="اعلان‌ها">${G("bell")}${S.unread ? '<span class="ping"></span>' : ""}</button>`
              : `<button class="login-pill" data-go="login">${G("user")}ورود</button>`}
            <button class="glass-btn" data-act="menu" aria-label="منو">${G("menu")}</button>
          </div>
        </div>
        ${li
          ? `<div class="stats">
              <button class="stat" data-go="points"><img src="${appIc("club")}" alt=""><div><small>امتیاز باشگاه</small><b>${fa(S.points)}</b></div></button>
              <button class="stat" data-go="charge"><img src="${appIc("hamicard")}" alt=""><div><small>موجودی حامی کارت</small><b>${fa(S.balance)} <em>تومان</em></b></div></button>
            </div>`
          : `<button class="guest-cta" data-go="login"><img src="${ill("club-badge")}" alt="">
              <div style="text-align:right"><b>عضو باشگاه مشتریان شو</b><small>امتیاز، ستاره و تخفیف‌های ویژه</small></div>
              <span class="btn sm" style="background:#fff;color:#6E1FB0">عضویت</span></button>`}
        <div class="switch" data-tab="${UI.tab}"><span class="thumb"></span>
          <button data-act="tab" data-v="home" class="${club ? "" : "on"}">${G("home")} مادر</button>
          <button data-act="tab" data-v="club" class="${club ? "on" : ""}">${G("club")} باشگاه مشتریان</button>
        </div>
      </header>`;
    const anim = entry.local.tabChanged ? "tab-body" : "";
    entry.local.tabChanged = false;
    const body = club ? (li ? clubBody() : clubGuest()) : homeBody();
    return {
      custom: true,
      html: `<div class="scroll v-${V === "E" ? "bento" : "dock"}">${header}<div class="${anim}">${body}</div><div class="pad-b"></div></div>`,
      mount(el) {
        const cleanups = $$(".deck", el).map((d) => carousel($(".carousel-track", d), $(".dots", d)));
        return () => cleanups.forEach((c) => c());
      },
    };
  };

  function homeBody() {
    const li = S.loggedIn;
    const promo = !li
      ? ""
      : false ? `<button class="promo ${V === "E" ? "dark" : ""}" data-go="login"><img src="${ill("club-badge")}" alt="">
          <div><b>به باشگاه مشتریان بپیوندید</b><small>امتیاز بگیرید، جایزه ببرید</small></div>
          <span class="btn sm ${V === "E" ? "" : "dark"}" ${V === "E" ? 'style="background:#fff;color:#1C1226"' : ""}>عضویت</span></button>`
      : `<button class="promo ${V === "E" ? "dark" : ""}" data-go="invite"><img src="${ill("invite")}" alt="">
          <div><b>دوستانت رو دعوت کن</b><small>با دعوت هر دوست ۵ ستاره بگیر</small></div>
          <span class="btn sm ${V === "E" ? "" : "dark"}" ${V === "E" ? 'style="background:#fff;color:#1C1226"' : ""}>دعوت</span></button>`;
    return SECTIONS.map((s) => (R[s.type] ? R[s.type](s) : "")).join("") + promo +
      `<div class="enamad"><img src="https://trustseal.enamad.ir/logo.aspx?id=521883&Code=ZuAwbEpNRfe7n91oE8A2rJJNCS4ZSen9" alt="" onerror="this.style.visibility='hidden'"></div>`;
  }

  function hamiCard() {
    const groups = S.user.card.match(/.{4}/g).map(faDigits);
    return `<div class="hcard" data-go="transactions">
      <div class="top"><span class="brand"><img src="${LOGO3D}" alt="">حامی کارت</span><small>کد معرف: ${esc(S.user.code)}</small></div>
      <div class="chip-ic"></div>
      <div class="num">${groups.map((g) => `<span>${g}</span>`).join("")}</div>
      <div class="bottom"><div><small>دارنده کارت</small><b>${esc(fullName())}</b></div><div style="text-align:left"><small>عضویت از</small><b>${jdate(new Date(S.user.created)).split(" ").slice(1).join(" ")}</b></div></div>
    </div>`;
  }

  function clubBody() {
    const missions = [];
    if (!profileComplete()) missions.push({ go: "editProfile", img: "mission-profile", t: "پروفایلت رو کامل کن", s: "کد ملی و تاریخ تولد", r: 25, soft: "#E3F7EE" });
    else if (!S.user.profile2) missions.push({ go: "profile2", img: "mission-profile", t: "فاز دوم اطلاعات", s: "تحصیلات، شغل و علاقه‌مندی", r: 25, soft: "#E3F7EE" });
    missions.push({ go: "invite", img: "invite", t: "دعوت از دوستان", s: "برای هر دوست", r: 5, soft: "#F3E9FD" });
    missions.push({ go: "wheel", img: "wheel", t: "گردونه شانس", s: "روزی یک‌بار، با ۵۰ ستاره", r: null, soft: "#FFF1DE" });
    const walletRows = S.shopWallets.filter((w) => w.balance > 0);
    return `
      ${hamiCard()}
      <div class="balance">
        <div class="t"><small>موجودی حامی کارت</small><b>${tmn(S.balance)}</b></div>
        <button class="btn primary sm" data-go="charge">${G("plus")}افزایش موجودی</button>
      </div>
      <div class="quick">
        <button data-go="transactions" style="--soft:#E4F3FC;--tint:#2D8FD0"><i>${G("list")}</i>تراکنش‌ها</button>
        <button data-go="changePin" style="--soft:#F3E9FD;--tint:#8C3FD0"><i>${G("lock")}</i>رمز کارت</button>
        <button data-go="invite" style="--soft:#FFEFE2;--tint:#E0651A"><i>${G("gift")}</i>دعوت</button>
        <button data-go="wheel" style="--soft:#FCF4DD;--tint:#C99A1E"><i>${G("wheel")}</i>گردونه</button>
      </div>
      ${S.bnpl.approved ? `<button class="bnpl-banner" data-go="bnpl"><i>${G("calendar")}</i><div><b>اعتبار شما: ${fa(S.bnpl.credit)} تومان</b><small>خرید اقساطی در ۴ قسط بدون کارمزد</small></div><span class="link">جزییات ${G("chevron-left")}</span></button>` : ""}
      ${walletRows.length ? `<div class="sec-h"><h2>موجودی اختصاصی</h2></div>
        <div class="card list">${walletRows.map((w) => `<div class="row"><span class="ri">${G("shop")}</span><div class="t"><b>${esc(w.label)}</b><small>فقط در همین مجموعه قابل استفاده است</small></div><span class="end">${fa(w.balance)} تومان</span></div>`).join("")}</div>` : ""}
      <div class="sec-h"><h2>امتیاز و ستاره</h2></div>
      <div class="duo">
        <button class="st points" data-go="points"><span class="go">${G("chevron-left")}</span><small>امتیازهای من</small><b>${fa(S.points)}</b></button>
        <button class="st stars" data-go="stars"><span class="go">${G("chevron-left")}</span><small>ستاره‌های من</small><b>${fa(starsTotal())} ${G("star")}</b></button>
      </div>
      <div class="sec-h"><h2>ماموریت‌ها</h2></div>
      <div class="missions">${missions.map((m) => `<button class="mission" data-go="${m.go}" style="--soft:${m.soft}">
        <img src="${ill(m.img)}" alt=""><div><b>${m.t}</b><small>${m.s}</small>
        ${m.r ? `<span class="reward">${G("star")}+${fa(m.r)} ستاره</span>` : `<span class="reward" style="color:#E07B12;background:#FFF1DE">${S.wheelDay === new Date().toDateString() ? "فردا دوباره" : "امروز فعاله"}</span>`}</div></button>`).join("")}</div>
      <div class="sec-h"><h2>تخفیفات ویژه</h2><a data-go="discounts">مشاهده همه ${G("chevron-left")}</a></div>
      <div class="discounts">${DISCOUNTS.slice(0, 4).map(discCard).join("")}</div>`;
  }

  function discCard(d) {
    return `<button class="disc" data-act="disc" data-v="${d.title}">
      <span class="pct">٪${fa(d.pct)}</span>
      <span class="logo" style="--c:${d.c}">${G(d.ic)}</span>
      <div><b>${d.title}</b><br><small>${d.sub}</small></div>
      <small>${G("clock").replace("<svg", '<svg style="width:12px;height:12px;display:inline;vertical-align:-2px"')} ${fa(d.d)} روز مانده</small>
    </button>`;
  }

  function clubGuest() {
    const perks = [
      ["star", "ستاره و امتیاز", "با هر خرید و دعوت دوستان"],
      ["hamicard", "حامی کارت", "کیف پول و کارت باشگاه مادر"],
      ["percent", "تخفیفات ویژه", "در همه مجموعه‌های مادر"],
      ["wheel", "گردونه شانس", "هر روز یک شانس برنده شدن"],
    ];
    return `<div class="hcard" style="filter:saturate(.9)" data-go="login">
        <div class="top"><span class="brand"><img src="${LOGO3D}" alt="">حامی کارت</span><small>مخصوص اعضا</small></div>
        <div class="chip-ic"></div>
        <div class="num"><span>••••</span><span>••••</span><span>••••</span><span>••••</span></div>
        <div class="bottom"><div><small>دارنده کارت</small><b>نام شما اینجا</b></div></div>
      </div>
      <div class="sec-h"><h2>مزایای عضویت</h2></div>
      <div class="card list">${perks.map(([ic, t, s]) => `<div class="row"><span class="ri">${G(ic)}</span><div class="t"><b>${t}</b><small>${s}</small></div></div>`).join("")}</div>
      <div style="padding:18px 16px 0"><button class="btn primary block" data-go="login">ورود / عضویت در باشگاه</button></div>`;
  }

  // ---------- MENU ----------
  function openMenu() {
    const li = S.loggedIn;
    const rows = li
      ? [
          ["user", "اطلاعات کاربری", "profile"],
          ["bell", "اعلان‌ها", "notifications"],
          ["gift", "دعوت دوستان", "invite"],
          ["chat", "ارسال نظر و پیشنهاد", "feedback"],
          ["phone", "تماس با ما", "contact"],
          ["info", "درباره ما", "about"],
          ["doc", "قوانین و مقررات", "terms"],
        ]
      : [
          ["user", "ورود / ثبت‌نام", "login"],
          ["phone", "تماس با ما", "contact"],
          ["info", "درباره ما", "about"],
          ["doc", "قوانین و مقررات", "terms"],
          ["android", "دانلود اپلیکیشن اندروید", "@apk"],
        ];
    const head = li
      ? `<button class="card" data-menu="profile" style="margin:0 16px 10px;display:flex;align-items:center;gap:12px;padding:14px;width:calc(100% - 32px);text-align:right;background:linear-gradient(135deg,#8A2BD0,#4B1188);color:#fff">
          <span class="avatar" style="width:48px;height:48px"><span>${esc(S.user.first[0] || "م")}</span></span>
          <div style="flex:1"><b style="font:800 15px Yekan;display:block">${esc(fullName())}</b><small style="font:400 12px Yekan;opacity:.8;direction:ltr;display:block;text-align:right">${faDigits(S.user.mobile)}</small></div>
          <span style="font:700 12px Yekan;display:flex;gap:4px;align-items:center;background:rgba(255,255,255,.16);padding:6px 10px;border-radius:999px">${G("star").replace("<svg", '<svg style="width:14px;height:14px;color:#FFD166"')} ${fa(starsTotal())}</span>
        </button>`
      : "";
    openSheet(
      "منو",
      `${head}<div class="list">${rows.map(([ic, t, to]) => `<button class="row" data-menu="${to}"><span class="ri">${G(ic)}</span><div class="t"><b>${t}</b></div><span class="chev">${G("chevron-left")}</span></button>`).join("")}
       ${li ? `<button class="row danger" data-menu="@logout"><span class="ri">${G("logout")}</span><div class="t"><b>خروج از حساب</b></div></button>` : ""}</div>`,
    );
  }

  function logout() {
    openDialog({
      emoji: "👋",
      title: "خروج از حساب",
      text: "مطمئنی می‌خوای از حساب کاربری خارج بشی؟",
      actions: [
        { label: "انصراف", cls: "line" },
        { label: "خروج", cls: "danger", run() { S.loggedIn = false; popToRoot(); commit(); toast("از حساب کاربری خارج شدید", "ok"); } },
      ],
    });
  }

  // ---------- SUB SCREENS ----------
  SCREENS.webview = (p) => ({
    custom: true,
    html: `<div class="statusbar"><span>9:41</span><span class="sig"><b></b><i></i></span></div>
      <div class="wv-bar">
        <button class="icon-btn" data-back>${G("close")}</button>
        <img src="${P.appIcon(ITEMS[p.id] || {})}" alt="" onerror="this.style.display='none'">
        <div style="flex:1;min-width:0"><b>${esc(p.name)}</b><small>${esc(p.native ? "صفحه Native مارکت" : p.url.replace(/^https?:\/\//, ""))}</small></div>
        <button class="icon-btn">${G("menu")}</button>
      </div>
      <div class="scroll" style="padding:16px;background:#fff">
        <div class="wv-body">
          <div class="sk" style="height:150px"></div>
          <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-top:16px">${"<div class='sk' style='aspect-ratio:1'></div>".repeat(8)}</div>
          <div class="sk" style="height:18px;width:40%;margin-top:22px"></div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px">${"<div class='sk' style='height:180px'></div>".repeat(4)}</div>
        </div>
      </div>`,
    mount(el) {
      const t = setTimeout(() => {
        const b = $(".wv-body", el);
        if (!b) return;
        b.innerHTML = `<div class="empty" style="padding-top:80px">
          <img src="${P.appIcon(ITEMS[p.id] || {})}" style="width:88px;height:88px;margin:0 auto 14px;border-radius:26px" alt="">
          <b style="font:800 16px Yekan;color:var(--ink);display:block">${esc(p.name)}</b>
          <p style="margin-top:6px;line-height:1.9">${p.native ? "در اپ واقعی اینجا صفحه Native مادرمارکت باز می‌شود." : "در اپ واقعی این سرویس داخل WebView با پارامتر <code>fromApp=true</code> باز می‌شود."}</p>
          ${p.native ? "" : `<button class="btn ghost" style="margin-top:16px" data-act="open-ext" data-v="${esc(p.url)}">باز کردن در مرورگر</button>`}
        </div>`;
      }, SHOT ? 0 : 1100);
      return () => clearTimeout(t);
    },
  });

  SCREENS.notifications = () => {
    const unread = S.unread;
    if (unread) setTimeout(() => { S.unread = 0; localStorage.setItem(KEY, JSON.stringify(S)); }, 0);
    return {
      title: "اعلان‌ها",
      html: `<div class="card">${NOTIFS.map((n, i) => `<div class="notif ${i < unread ? "unread" : ""}" style="--soft:${n.soft};--tint:${n.tint}">
          <i>${G(n.ic)}</i><div><b>${n.t}</b><p>${n.p}</p><time>${n.d === 0 ? "امروز" : jdayMonth(day(n.d))}</time></div></div>`).join("")}</div>`,
    };
  };

  // ---- login ----
  SCREENS.login = (p, entry) => {
    const L = entry.local;
    L.step ||= "phone";
    if (L.step === "phone") {
      return {
        title: "",
        html: `<div class="center-hero"><img src="${ill("login")}" alt=""><h2>ورود به مادر</h2><p>شماره موبایلت رو وارد کن تا کد تایید برات ارسال بشه.</p></div>
          <div class="form" style="margin-top:18px">
            <div class="field"><label>شماره موبایل</label><input class="input ltr" id="phone" inputmode="numeric" maxlength="11" placeholder="09xx xxx xxxx" value="${esc(L.phone || "")}">
            <span class="hint">شماره موبایل باید به نام خودتان باشد.</span></div>
            <p style="font:400 12px/1.9 Yekan;color:var(--muted)">ورود شما به معنای پذیرش <a class="link" data-go="terms" style="text-decoration:underline">شرایط و قوانین مادر</a> است.</p>
          </div>`,
        footer: `<button class="btn primary block" data-act="login-phone">ادامه</button>`,
        mount(el) { setTimeout(() => $("#phone", el)?.focus(), 380); },
      };
    }
    return {
      title: "",
      html: `<div class="center-hero"><img src="${ill("login")}" alt=""><h2>کد تایید</h2>
          <p>کد ارسال‌شده به شماره <b style="direction:ltr;display:inline-block">${faDigits(L.phone)}</b> را وارد کنید<br><a class="link" data-act="login-edit">اصلاح شماره موبایل</a></p></div>
        <div class="form" style="margin-top:18px">
          <div class="otp">${[0, 1, 2, 3, 4].map((i) => `<input inputmode="numeric" maxlength="1" data-i="${i}">`).join("")}</div>
          <p id="resend" style="text-align:center;font:500 12px Yekan;color:var(--danger)"></p>
        </div>`,
      footer: `<button class="btn primary block" data-act="login-otp">تایید</button>`,
      mount(el) {
        const boxes = $$(".otp input", el);
        boxes.forEach((b, i) => {
          b.addEventListener("input", () => { b.value = enDigits(b.value).replace(/\D/g, ""); if (b.value && boxes[i + 1]) boxes[i + 1].focus(); if (boxes.every((x) => x.value)) act("login-otp"); });
          b.addEventListener("keydown", (e) => { if (e.key === "Backspace" && !b.value && boxes[i - 1]) boxes[i - 1].focus(); });
        });
        setTimeout(() => boxes[0]?.focus(), 380);
        let left = 120;
        const r = $("#resend", el);
        const tick = () => {
          if (left <= 0) { r.innerHTML = `<a class="link" data-act="login-resend">ارسال مجدد کد</a>`; return; }
          r.textContent = `ارسال مجدد کد تا ${faDigits(String(Math.floor(left / 60)).padStart(2, "0"))}:${faDigits(String(left % 60).padStart(2, "0"))}`;
          left--;
        };
        tick();
        const t = setInterval(tick, 1000);
        return () => clearInterval(t);
      },
    };
  };

  // ---- register (submituser + GetCard) ----
  SCREENS.register = (p, entry) => {
    const L = entry.local;
    L.step ||= "info";
    L.delivery ||= "home";
    if (L.step === "card") {
      return {
        title: "صدور حامی کارت", sub: "مرحله ۲ از ۲",
        html: `<div style="padding:0 16px">${hamiCardPreview()}</div>
          <div class="form" style="margin-top:18px">
            <div class="seg"><button data-act="delivery" data-v="home" class="${L.delivery === "home" ? "on" : ""}">تحویل درب منزل</button><button data-act="delivery" data-v="inperson" class="${L.delivery === "inperson" ? "on" : ""}">تحویل حضوری</button></div>
            ${L.delivery === "home"
              ? `<div class="field"><label>آدرس</label><textarea class="input" placeholder="کارت شما به این موقعیت ارسال خواهد شد">${esc(S.user.address)}</textarea></div>`
              : `<div class="card p" style="margin:0;display:flex;gap:12px"><span class="ri" style="width:40px;height:40px;border-radius:13px;background:var(--accent-soft);color:var(--accent);display:grid;place-items:center;flex:none">${G("pin")}</span>
                <p style="font:400 13px/1.9 Yekan;color:var(--ink-2)">با ارائه آدرس ما به آدرس زیر، حامی کارت خود را تحویل بگیرید.<br><b>خوزستان، دزفول، خیابان مجد آبادان، تقاطع آفرینش شمالی، مرکز تعطیلات سرزمینی و اقامتی مادر، طبقه همکف</b></p></div>`}
          </div>`,
        footer: `<button class="btn primary block" data-act="issue-card">صدور کارت</button><button class="btn block" style="margin-top:6px;color:var(--muted)" data-act="skip-card">بعداً</button>`,
      };
    }
    return {
      title: "ثبت نام", sub: "مرحله ۱ از ۲",
      html: `<div class="form">
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
            <div class="field"><label>نام</label><input class="input" id="f-first" value="${esc(S.user.first)}"></div>
            <div class="field"><label>نام خانوادگی</label><input class="input" id="f-last" value="${esc(S.user.last)}"></div>
          </div>
          ${profileFields(L)}
          <div class="field"><label>کد معرف (اختیاری)</label><input class="input ltr" placeholder="MDR..."></div>
        </div>`,
      footer: `<button class="btn primary block" data-act="register-info">ثبت نام</button>`,
    };
  };

  function hamiCardPreview() {
    return hamiCard().replace('class="hcard"', 'class="hcard" style="margin:0"').replace('data-go="transactions"', "");
  }

  function profileFields(L) {
    const b = S.user.birthday || {};
    const years = Array.from({ length: 70 }, (_, i) => 1395 - i);
    const months = ["فروردین", "اردیبهشت", "خرداد", "تیر", "مرداد", "شهریور", "مهر", "آبان", "آذر", "دی", "بهمن", "اسفند"];
    L.gender ||= S.user.gender;
    L.married ||= S.user.married;
    return `
      <div class="field"><label>کد ملی</label><input class="input ltr" id="f-nc" inputmode="numeric" maxlength="10" value="${esc(S.user.nationalCode)}" placeholder="۱۰ رقم"></div>
      <div class="field"><label>تاریخ تولد</label><div class="row3">
        <select class="input" id="f-d"><option value="">روز</option>${Array.from({ length: 31 }, (_, i) => `<option ${b.d == i + 1 ? "selected" : ""} value="${i + 1}">${fa(i + 1)}</option>`).join("")}</select>
        <select class="input" id="f-m"><option value="">ماه</option>${months.map((m, i) => `<option ${b.m == i + 1 ? "selected" : ""} value="${i + 1}">${m}</option>`).join("")}</select>
        <select class="input" id="f-y"><option value="">سال</option>${years.map((y) => `<option ${b.y == y ? "selected" : ""} value="${y}">${faDigits(y)}</option>`).join("")}</select>
      </div></div>
      <div class="field"><label>جنسیت</label><div class="seg">${["آقا", "خانم"].map((g) => `<button data-act="pick" data-k="gender" data-v="${g}" class="${L.gender === g ? "on" : ""}">${g}</button>`).join("")}</div></div>
      <div class="field"><label>وضعیت تاهل</label><div class="seg">${["مجرد", "متاهل"].map((g) => `<button data-act="pick" data-k="married" data-v="${g}" class="${L.married === g ? "on" : ""}">${g}</button>`).join("")}</div></div>
      ${L.married === "متاهل" ? `<div class="field"><label>تعداد فرزندان</label><input class="input" id="f-children" inputmode="numeric" placeholder="تعداد فرزندان (اختیاری)" value="${esc(S.user.children)}"></div>` : ""}
      <div class="field"><label>آدرس</label><textarea class="input" id="f-addr">${esc(S.user.address)}</textarea></div>`;
  }

  function readProfileFields(el, L) {
    const nc = enDigits($("#f-nc", el).value.trim());
    const d = $("#f-d", el).value, m = $("#f-m", el).value, y = $("#f-y", el).value;
    return {
      nationalCode: nc,
      birthday: d && m && y ? { d: +d, m: +m, y: +y } : null,
      gender: L.gender, married: L.married,
      address: $("#f-addr", el).value.trim(),
      children: $("#f-children", el)?.value || "",
    };
  }

  // ---- profile (userinfopage) ----
  SCREENS.profile = () => {
    const u = S.user;
    const b = u.birthday;
    const months = ["فروردین", "اردیبهشت", "خرداد", "تیر", "مرداد", "شهریور", "مهر", "آبان", "آذر", "دی", "بهمن", "اسفند"];
    return {
      title: "اطلاعات کاربری",
      html: `
        <div class="card p" style="display:flex;align-items:center;gap:14px">
          <span class="avatar" style="width:60px;height:60px"><span style="font-size:24px">${esc(u.first[0] || "م")}</span></span>
          <div style="flex:1"><b style="font:800 17px Yekan;display:block">${esc(fullName())}</b><small style="font:400 12px Yekan;color:var(--muted)">عضو باشگاه از ${jdate(new Date(u.created))}</small></div>
        </div>
        ${!profileComplete() ? `<button class="mission" data-go="editProfile" style="--soft:#E3F7EE;width:calc(100% - 32px);margin:12px 16px 0"><img src="${ill("mission-profile")}" alt=""><div><b>دریافت ۲۵ ستاره با تکمیل پروفایل</b><small>کد ملی و تاریخ تولدت رو وارد کن</small></div></button>` : ""}
        ${profileComplete() && !u.profile2 ? `<button class="mission" data-go="profile2" style="--soft:#E3F7EE;width:calc(100% - 32px);margin:12px 16px 0"><img src="${ill("mission-profile")}" alt=""><div><b>دریافت ۲۵ ستاره با تکمیل فاز دوم اطلاعات</b><small>تحصیلات، شغل و رنگ مورد علاقه</small></div></button>` : ""}
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:12px 16px 0">
          <button class="btn line" data-go="changePin">${G("lock")}تغییر رمز کارت</button>
          <button class="btn line" data-go="editProfile">${G("edit")}ویرایش اطلاعات</button>
        </div>
        <div class="gap"></div>
        <div class="card">
          <div class="kv"><span>نام و نام خانوادگی</span><b>${esc(fullName())}</b></div>
          <div class="kv"><span>شماره موبایل</span><b style="direction:ltr">${faDigits(u.mobile)}</b></div>
          <div class="kv"><span>کد ملی</span><b>${u.nationalCode ? faDigits(u.nationalCode) : '<span class="pill warn">تکمیل نشده</span>'}</b></div>
          <div class="kv"><span>تاریخ تولد</span><b>${b ? `${fa(b.d)} ${months[b.m - 1]} ${faDigits(b.y)}` : '<span class="pill warn">تکمیل نشده</span>'}</b></div>
          <div class="kv"><span>جنسیت</span><b>${u.gender}</b></div>
          <div class="kv"><span>وضعیت تاهل</span><b>${u.married}</b></div>
          <div class="kv"><span>شماره کارت</span><b style="direction:ltr">${faDigits(u.card.match(/.{4}/g).join(" "))}</b></div>
          <div class="kv"><span>تاریخ فعال‌سازی</span><b>${jdate(new Date(u.created))}</b></div>
        </div>`,
    };
  };

  SCREENS.editProfile = (p, entry) => ({
    title: "ویرایش اطلاعات",
    html: `<div class="form">
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
          <div class="field"><label>نام</label><input class="input" id="f-first" value="${esc(S.user.first)}"></div>
          <div class="field"><label>نام خانوادگی</label><input class="input" id="f-last" value="${esc(S.user.last)}"></div>
        </div>
        <div class="field"><label>شماره موبایل</label><div style="position:relative"><input class="input ltr" value="${faDigits(S.user.mobile)}" disabled style="background:#F6F3FA">
          <a class="link" style="position:absolute;right:14px;top:16px" data-act="change-mobile">تغییر</a></div></div>
        ${profileFields(entry.local)}
      </div>`,
    footer: `<button class="btn primary block" data-act="save-profile">بروزرسانی اطلاعات</button>`,
  });

  SCREENS.profile2 = (p, entry) => {
    const L = entry.local;
    const colors = [["قرمز", "#E83A3A"], ["بنفش", "#8827BE"], ["زرد", "#F2E923"], ["سبز", "#7BE041"], ["آبی", "#125CDB"], ["نارنجی", "#F9A826"], ["طلایی", "#F2CA52"], ["سفید", "#FFFFFF"], ["سیاه", "#000000"], ["خاکستری", "#A4A4A4"], ["قهوه ای", "#9B4A46"], ["صورتی", "#FAC7C3"]];
    const sel = (id, label, opts) => `<div class="field"><label>${label}</label><select class="input" id="${id}"><option value="">انتخاب کنید</option>${opts.map((o) => `<option>${o}</option>`).join("")}</select></div>`;
    return {
      title: "فاز دوم تکمیل اطلاعات", sub: "+۲۵ ستاره بعد از ثبت",
      html: `<div class="form">
        ${sel("f-edu", "سطح تحصیلات", ["زیر دیپلم", "دیپلم", "کاردانی", "کارشناسی", "کارشناسی ارشد", "دکتری", "فوق دکتری", "حوزوی"])}
        ${sel("f-cat", "دسته‌بندی رشته", ["ریاضی فیزیک", "علوم تجربی", "هنر و زبان", "علوم انسانی"])}
        ${sel("f-job", "وضعیت شغلی", ["بیکار", "خانه دار", "محصل", "دانشجو", "کارمند، کارگر", "مدیر", "کار در منزل", "کارفرما، صاحب کسب و کار", "بازنشسته، مستمری بگیر"])}
        <div class="field"><label>شغل</label><input class="input" placeholder="مثلاً طراح گرافیک"></div>
        <div class="field"><label>رنگ مورد علاقه</label><div class="swatches">${colors.map(([n, c]) => `<button title="${n}" data-act="color" data-v="${n}" class="${L.color === n ? "on" : ""}" style="background:${c}"></button>`).join("")}</div>
        ${L.color ? `<span class="hint">انتخاب شما: ${L.color}</span>` : ""}</div>
      </div>`,
      footer: `<button class="btn primary block" data-act="save-profile2">ثبت اطلاعات</button>`,
    };
  };

  SCREENS.changePin = (p, entry) => {
    const L = entry.local;
    L.step ||= "current";
    const body = {
      current: `<div class="field"><label>رمز کارت فعلی</label><input class="input ltr" id="pin-cur" type="password" inputmode="numeric" maxlength="4" placeholder="••••"><span class="hint">رمز پیش‌فرض دمو: ۱۲۳۴</span></div>
        <a class="link" data-act="pin-forgot">فراموشی رمز کارت</a>`,
      new: `<div class="field"><label>رمز کارت جدید</label><input class="input ltr" id="pin-new" type="password" inputmode="numeric" maxlength="4"></div>
        <div class="field"><label>تکرار رمز کارت جدید</label><input class="input ltr" id="pin-rep" type="password" inputmode="numeric" maxlength="4"></div>`,
      forgot: `<p style="font:400 13px/1.9 Yekan;color:var(--muted)">کد تایید به شماره <b style="direction:ltr;display:inline-block">${faDigits(S.user.mobile)}</b> ارسال شد.</p>
        <div class="field"><label>کد تایید</label><input class="input ltr" id="pin-otp" inputmode="numeric" maxlength="4"></div>
        <div class="field"><label>رمز کارت جدید</label><input class="input ltr" id="pin-new" type="password" inputmode="numeric" maxlength="4"></div>
        <div class="field"><label>تکرار رمز کارت جدید</label><input class="input ltr" id="pin-rep" type="password" inputmode="numeric" maxlength="4"></div>`,
    }[L.step];
    return {
      title: "تغییر رمز کارت",
      html: `<div style="padding:0 16px 18px">${hamiCardPreview()}</div><div class="form">${body}</div>`,
      footer: `<button class="btn primary block" data-act="pin-${L.step}">${L.step === "current" ? "تایید" : "ذخیره رمز جدید"}</button>`,
    };
  };

  SCREENS.invite = () => ({
    title: "دعوت دوستان",
    html: `<div class="center-hero"><img src="${ill("invite")}" alt=""><h2>با دعوت دوستان، ستاره دریافت کنید :)</h2>
        <p>با دعوت هر دوست، ۵ ستاره دریافت کنید و از امکانات ویژه‌ ما بهره‌مند شوید.</p></div>
      <div class="code-box" data-act="copy-code"><div><small style="font:500 11px Yekan;color:var(--muted);display:block">کد معرف شما</small><b>${esc(S.user.code)}</b></div><span>${G("copy")}کپی</span></div>
      <div class="tri" style="margin-top:0">
        <div><svg viewBox="0 0 24 24" style="color:var(--accent)" fill="none" stroke="currentColor" stroke-width="1.8">${EXTRA.user}</svg><b>${fa(S.invited)}</b><small>دوست دعوت‌شده</small></div>
        <div>${G("star")}<b>${fa(S.stars.invite)}</b><small>ستاره دریافتی</small></div>
        <div>${G("gift")}<b>${fa(5)}</b><small>ستاره برای هر دعوت</small></div>
      </div>`,
    footer: `<button class="btn primary block" data-act="share-invite">${G("share")}دعوت دوستان</button>`,
  });

  SCREENS.points = () => ({
    title: "امتیازهای من",
    html: `<div class="big-stat" style="background:linear-gradient(150deg,#F7B733,#E07B12)"><img src="${ill("gift")}" alt=""><small>مجموع امتیازهای من</small><b>${fa(S.points)}</b></div>
      <div class="gap"></div>
      <details class="acc" open><summary>چگونه میتوانم امتیاز بگیرم؟ ${G("chevron-left")}</summary><div class="body"><h4>خرید از فروشگاه</h4>با خرید از فروشگاه‌های تابعه خانواده مادر، به ازای هر یکصد هزار تومان خرید به شما یک امتیاز تعلق میگیرد.</div></details>
      <details class="acc"><summary>کجا میتوانم امتیاز را خرج کنم؟ ${G("chevron-left")}</summary><div class="body"><h4>جشنواره ها و قرعه کشی ها</h4>با امتیازات تراکنش شما میتوانید در جشنواره ها و قرعه کشی های مادر شرکت کنید. هرچه امتیازات بالاتر، شانس بالاتر در قرعه کشی.</div></details>`,
  });

  SCREENS.stars = () => {
    const total = starsTotal();
    return {
      title: "ستاره‌های من",
      html: `<div class="big-stat" style="background:linear-gradient(150deg,#A752E6,#5B1592)"><img src="${ill("star")}" alt=""><small>مجموع ستاره‌های من</small><b>${fa(total)}</b></div>
        <div class="tri">
          <div>${G("star")}<b>${fa(S.stars.profile)} / ${fa(25)}</b><small>تکمیل پروفایل</small></div>
          <div>${G("star")}<b>${fa(S.stars.invite)}</b><small>دعوت دوستان</small></div>
          <div>${G("star")}<b>${fa(S.stars.deposit)}</b><small>رسوب مالی</small></div>
        </div>
        <div class="gap"></div>
        <details class="acc"><summary>انتقال ستاره ${G("chevron-left")}</summary><div class="body">
          <div class="form" style="padding:0">
            <div class="field"><label>شماره موبایل</label><input class="input ltr" id="tr-phone" inputmode="numeric" maxlength="11" placeholder="09xx xxx xxxx"></div>
            <div class="field"><label>تعداد ستاره</label><input class="input ltr" id="tr-count" inputmode="numeric" placeholder="مثلاً ۱۰"></div>
            <button class="btn primary block" data-act="transfer-stars">${G("transfer")}انتقال ستاره</button>
          </div></div></details>
        <div class="sec-h"><h2>گزارشات اخیر</h2></div>
        <div class="card list">${S.starTx.map((t) => {
          const [label, ic, tint, soft] = REASONS[t.reason] || [t.reason, "star", "#8C3FD0", "#F3E9FD"];
          const neg = t.stars < 0;
          return `<div class="row"><span class="ri" style="background:${soft};color:${tint}">${G(ic === "invite" ? "gift" : ic)}</span>
            <div class="t"><b>${label}</b><small>${jdate(day(t.d))}</small></div>
            <span class="end" style="color:${neg ? "var(--danger)" : "var(--gold)"};display:flex;gap:3px;align-items:center">${neg ? "−" : "+"}${fa(Math.abs(t.stars))} ${G("star").replace("<svg", '<svg style="width:14px;height:14px"')}</span></div>`;
        }).join("")}</div>`,
    };
  };

  SCREENS.discounts = () => ({
    title: "تخفیفات ویژه",
    html: `<div class="discounts">${DISCOUNTS.map(discCard).join("")}</div>`,
  });

  SCREENS.charge = (p, entry) => {
    const L = entry.local;
    const amt = L.amount || 0;
    return {
      title: "افزایش موجودی",
      html: `<div class="card p" style="display:flex;align-items:center;gap:12px;background:linear-gradient(135deg,#8A2BD0,#4B1188);color:#fff">
          <img src="${ill("wallet-charge")}" style="width:64px;height:64px" alt="">
          <div><small style="font:400 12px Yekan;opacity:.8">موجودی حساب</small><b style="font:900 22px Yekan;display:block">${fa(S.balance)} <span style="font:500 12px Yekan;opacity:.8">تومان</span></b></div>
        </div>
        <div class="form" style="margin-top:18px">
          <div class="field"><label>مبلغ مدنظر خود را وارد کنید</label>
            <div style="position:relative"><input class="input" id="amount" inputmode="numeric" placeholder="مبلغ خود را به تومان وارد کنید" value="${amt ? fa(amt) : ""}" style="font-size:18px;font-weight:800;padding-left:60px">
            <span style="position:absolute;left:14px;top:15px;font:500 13px Yekan;color:var(--muted)">تومان</span></div>
            <span class="hint" id="amount-words">${amt ? words(amt) + " تومان" : "&nbsp;"}</span></div>
          <div class="chips">${[20000, 50000, 100000, 200000].map((v) => `<button class="chip ${amt === v ? "on" : ""}" data-act="preset" data-v="${v}">${fa(v)} تومان</button>`).join("")}</div>
          <p style="font:400 11px Yekan;color:var(--muted)">حداقل مبلغ شارژ ۱٬۱۲۰ تومان می‌باشد.</p>
        </div>`,
      footer: `<button class="btn primary block" data-act="pay-charge">رفتن به درگاه</button>`,
      mount(el) {
        const inp = $("#amount", el);
        inp.addEventListener("input", () => {
          const v = +enDigits(inp.value).replace(/\D/g, "") || 0;
          L.amount = v;
          inp.value = v ? fa(v) : "";
          $("#amount-words", el).innerHTML = v ? words(v) + " تومان" : "&nbsp;";
          $$(".chip", el).forEach((c) => c.classList.toggle("on", +c.dataset.v === v));
        });
      },
    };
  };

  SCREENS.transactions = () => {
    const st = { confirm: ["موفق", "ok"], pending: ["در انتظار", "warn"], failed: ["ناموفق", "bad"] };
    return {
      title: "تراکنش‌ها",
      html: `<div class="balance" style="margin-top:0"><div class="t"><small>موجودی حامی کارت</small><b>${tmn(S.balance)}</b></div><button class="btn primary sm" data-go="charge">${G("plus")}شارژ</button></div>
        <div class="sec-h"><h2>تراکنش ها</h2></div>
        ${S.tx.length ? `<div class="card list">${S.tx.map((t) => `<div class="row" style="${t.status === "failed" ? "opacity:.55" : ""}">
          <span class="ri" style="background:${t.type === "inc" ? "#E3F7EE" : "#FDECEC"};color:${t.type === "inc" ? "var(--success)" : "var(--danger)"}">${G(t.type === "inc" ? "down" : "up")}</span>
          <div class="t"><b>${t.type === "inc" ? "افزایش موجودی" : "خرید با حامی کارت"}</b><small>${jdate(day(t.d))}</small></div>
          <div style="text-align:left"><span class="end" style="display:block">${t.type === "inc" ? "+" : "−"}${fa(t.amount)} تومان</span><span class="pill ${st[t.status][1]}">${st[t.status][0]}</span></div></div>`).join("")}</div>`
        : `<div class="empty"><img src="${ill("empty")}" style="width:140px;margin:0 auto" alt="">هنوز تراکنشی ثبت نشده است</div>`}`,
    };
  };

  SCREENS.bnpl = (p, entry) => {
    const L = entry.local;
    L.tab ||= "debts";
    const thisMonth = S.bnpl.debts.filter((d) => d.month === 0);
    const future = S.bnpl.debts.filter((d) => d.month > 0);
    const due = thisMonth.reduce((a, d) => a + d.amount, 0);
    return {
      title: "سرویس اعتباری", sub: "باشگاه مشتریان",
      html: `<div class="card p" style="background:linear-gradient(135deg,#00B89C,#00796B);color:#fff;display:flex;gap:12px;align-items:center">
          <img src="${ill("credit")}" style="width:72px;height:72px" alt="">
          <div><small style="font:400 12px Yekan;opacity:.85">اعتبار شما</small><b style="font:900 22px Yekan;display:block">${fa(S.bnpl.credit)} <span style="font:500 12px Yekan">تومان</span></b><small style="font:400 11px Yekan;opacity:.85">پرداخت در ۴ قسط بدون کارمزد</small></div>
        </div>
        <div class="card p" style="margin-top:12px">
          <b style="font:800 13px Yekan">مادر پرداخت اقساطی</b>
          <div class="timeline">${[["۱", "قسط اول", "هنگام خرید"], ["۲", "قسط دوم", "ماه دوم"], ["۳", "قسط سوم", "ماه سوم"], ["۴", "قسط چهارم", "ماه چهارم"]].map(([n, t, s]) => `<div><i>${n}</i><b>${t}</b><small>${s}</small></div>`).join("")}</div>
        </div>
        <div class="gap"></div>
        <div class="tabs-line"><button data-act="bnpl-tab" data-v="debts" class="${L.tab === "debts" ? "on" : ""}">بدهی‌ها</button><button data-act="bnpl-tab" data-v="payments" class="${L.tab === "payments" ? "on" : ""}">پرداخت‌ها</button><button data-act="bnpl-tab" data-v="shops" class="${L.tab === "shops" ? "on" : ""}">فروشگاه‌ها</button></div>
        ${L.tab === "debts" ? `
          ${thisMonth.length ? `<div class="sec-h" style="margin-top:8px"><h2>اقساط ${jmonth(day(0))} ماه</h2><span style="font:600 12px Yekan;color:var(--muted)">مجموع: ${fa(due)} تومان</span></div>
          <div class="card list">${thisMonth.map(debtRow).join("")}</div>` : `<div class="empty"><img src="${ill("success")}" style="width:120px;margin:0 auto" alt="">بدهی‌ای برای این ماه وجود ندارد</div>`}
          <div class="sec-h"><h2>ماه‌های آینده</h2></div>
          <div class="card list">${future.map(debtRow).join("")}</div>`
        : L.tab === "payments" ? `<div class="card list" style="margin-top:8px">${S.bnpl.payments.map((pm) => `<div class="row"><span class="ri" style="background:#E2F7F1;color:#00A890">${G(pm.kind.includes("آنلاین") ? "market" : "shop")}</span>
            <div class="t"><b>${pm.shop}</b><small>${pm.kind} · ${jdate(day(pm.d))}</small></div><div style="text-align:left"><span class="end" style="display:block">${fa(pm.amount)} تومان</span><span class="pill ok">پرداخت شده</span></div></div>`).join("")}</div>`
        : `<div class="card list" style="margin-top:8px">${[["کافه تلا", "food", "حضوری"], ["شهربازی مادر", "sparkle", "حضوری"], ["استر", "shop", "حضوری"], ["مادرمارکت", "market", "آنلاین"]].map(([n, ic, k]) => `<div class="row"><span class="ri">${G(ic)}</span><div class="t"><b>${n}</b><small>خرید ${k}</small></div><span class="chev">${G("chevron-left")}</span></div>`).join("")}</div>`}`,
      footer: L.tab === "debts" && due ? `<button class="btn primary block" style="background:linear-gradient(135deg,#00B89C,#00796B);box-shadow:0 10px 22px -10px rgba(0,121,107,.7)" data-act="pay-debt">پرداخت ${fa(due)} تومان</button>` : "",
    };
  };
  const debtRow = (d) => `<div class="row"><span class="ri" style="background:#E2F7F1;color:#00A890">${G("calendar")}</span>
    <div class="t"><b>قسط ${["", "اول", "دوم", "سوم", "چهارم"][d.n]} ${d.priority ? '<span class="pill warn">در اولویت پرداخت</span>' : ""}</b><small>سررسید: پایان روز ${jdate(day(d.d))}</small></div><span class="end">${fa(d.amount)} تومان</span></div>`;

  // ---- wheel ----
  const PRIZES = [
    ["۵۰ ستاره", "#8C3FD0"], ["پوچ", "#F3E9FD"], ["۱۰٪ مارکت", "#FF8A2A"], ["ارسال رایگان", "#FCE4B6"],
    ["پوچ", "#B66BF2"], ["۲۰ امتیاز", "#FFF1DE"], ["کارت هدیه", "#E0A91F"], ["۱۰۰ ستاره", "#EADBFA"],
  ];
  function wheelSvg() {
    const n = PRIZES.length, r = 150, cx = 155, cy = 155;
    const seg = 360 / n;
    const pt = (a, rr) => [cx + rr * Math.sin((a * Math.PI) / 180), cy - rr * Math.cos((a * Math.PI) / 180)];
    let s = `<svg class="wheel" viewBox="0 0 310 310"><circle cx="${cx}" cy="${cy}" r="${r + 5}" fill="#4B1188"/>`;
    PRIZES.forEach(([label, color], i) => {
      const a0 = i * seg, a1 = (i + 1) * seg;
      const [x0, y0] = pt(a0, r), [x1, y1] = pt(a1, r);
      const dark = ["#8C3FD0", "#FF8A2A", "#B66BF2", "#E0A91F"].includes(color);
      s += `<path d="M${cx} ${cy}L${x0} ${y0}A${r} ${r} 0 0 1 ${x1} ${y1}Z" fill="${color}" stroke="#fff" stroke-width="2"/>`;
      const mid = a0 + seg / 2;
      const [tx, ty] = pt(mid, r * 0.64);
      s += `<text x="${tx}" y="${ty}" transform="rotate(${mid - 90} ${tx} ${ty})" text-anchor="middle" dominant-baseline="middle" font-family="Yekan" font-weight="800" font-size="13" fill="${dark ? "#fff" : "#4B1188"}">${label}</text>`;
    });
    for (let i = 0; i < n; i++) { const [x, y] = pt(i * seg, r + 1); s += `<circle cx="${x}" cy="${y}" r="4" fill="#FFD166"/>`; }
    return s + "</svg>";
  }
  SCREENS.wheel = (p, entry) => {
    const spunToday = S.wheelDay === new Date().toDateString();
    return {
      title: "گردونه شانس", sub: "گردونه را بچرخانید و جایزه برنده شوید!",
      end: `<button class="icon-btn" data-act="prizes">${G("list")}</button>`,
      html: `<div style="display:flex;justify-content:center;margin-top:4px"><span class="pill info" style="height:30px;font-size:12px;padding:0 12px">${G("star").replace("<svg", '<svg style="width:14px;height:14px;color:var(--gold)"')} ستاره‌های شما: ${fa(starsTotal())}</span></div>
        <div class="wheel-wrap">
          <svg class="pin" viewBox="0 0 34 44"><path d="M17 44 3 16A15 15 0 1 1 31 16z" fill="#FF7A1A"/><circle cx="17" cy="15" r="6" fill="#fff"/></svg>
          ${wheelSvg()}
          <div class="hub"><img src="${LOGO3D}" alt=""></div>
        </div>
        <p style="text-align:center;font:400 12px/1.9 Yekan;color:var(--muted);margin:16px 24px 0">${spunToday ? "امروز گردونه رو چرخوندی. فردا دوباره شانست رو امتحان کن!" : "هر بار چرخاندن ۵۰ ستاره از شما کم می‌کند. روزی یک بار."}</p>`,
      footer: `<button class="btn primary block" data-act="spin" ${spunToday ? "disabled" : ""}>${spunToday ? "فردا دوباره بیا" : "با ۵۰ ستاره گردونه را بچرخانید"}</button>`,
      mount(el) {
        const w = $("svg.wheel", el);
        if (entry.local.rot) { w.style.transition = "none"; w.style.transform = `rotate(${entry.local.rot}deg)`; }
      },
    };
  };

  // ---- static pages ----
  SCREENS.contact = () => ({
    title: "تماس با ما",
    html: `<div class="card list">
        <div class="row"><span class="ri">${G("clock")}</span><div class="t"><b>ساعات کاری</b><small>شنبه تا پنجشنبه ۹ صبح تا ۱۱ شب · جمعه‌ها تعطیل</small></div></div>
        <a class="row" href="tel:+986142544355"><span class="ri">${G("phone")}</span><div class="t"><b>تلفن</b><small style="direction:ltr;display:block;text-align:right">۰۶۱ - ۴۲۵۴۴۳۵۵</small></div><span class="chev">${G("chevron-left")}</span></a>
        <div class="row"><span class="ri">${G("pin")}</span><div class="t"><b>آدرس</b><small>استان خوزستان، شهرستان دزفول، بلوار پیام آوران، طبقه ۳، واحد ۱</small></div></div>
        <div class="row"><span class="ri">${G("insta")}</span><div class="t"><b>اینستاگرام</b><small style="direction:ltr;display:block;text-align:right">@madar-hyper</small></div><span class="chev">${G("chevron-left")}</span></div>
      </div>
      <div class="card" style="margin-top:12px;height:160px;overflow:hidden;background:linear-gradient(135deg,#EDE6F5,#F7F3FB);display:grid;place-items:center;color:var(--accent)">
        <div style="text-align:center">${G("pin").replace("<svg", '<svg style="width:34px;height:34px;margin:0 auto"')}<b style="font:700 13px Yekan">مسیریابی روی نقشه</b></div></div>`,
    footer: `<button class="btn primary block" data-go="feedback">${G("chat")}ارسال نظر و پیشنهاد</button>`,
  });

  SCREENS.about = () => ({
    title: "درباره ما",
    html: `<div class="center-hero"><img src="${LOGO3D}" style="width:110px;height:110px" alt=""><h2>بامادر</h2><p>فروشگاه آنلاین خرید اقلام روزمره</p></div>
      <div class="gap"></div>
      <div class="card p"><b style="font:800 14px Yekan">معرفی بامادر</b><p style="font:400 13px/2 Yekan;color:var(--ink-2);margin-top:6px">مادر مجموعه‌ای از خدمات روزمره است؛ از سوپرمارکت آنلاین و سفارش غذا تا باشگاه مشتریان و خدمات مالی، همه در یک اپلیکیشن.</p></div>
      <div class="sec-h"><h2>ارزش‌های ما</h2></div>
      <div class="duo" style="grid-template-columns:1fr 1fr;gap:10px">${[["کیفیت", "check", "انتخاب بهترین کالاها"], ["سرعت", "clock", "ارسال سریع به سراسر شهر"], ["اعتماد", "lock", "دارای نماد اعتماد الکترونیک"], ["نوآوری", "sparkle", "تجربه‌ای تازه از خرید"]].map(([t, ic, s]) => `<div class="card p" style="margin:0"><span class="ri" style="width:38px;height:38px;border-radius:12px;background:var(--accent-soft);color:var(--accent);display:grid;place-items:center">${G(ic)}</span><b style="font:800 14px Yekan;display:block;margin-top:10px">${t}</b><small style="font:400 12px Yekan;color:var(--muted)">${s}</small></div>`).join("")}</div>
      <div class="enamad"><img src="https://trustseal.enamad.ir/logo.aspx?id=521883&Code=ZuAwbEpNRfe7n91oE8A2rJJNCS4ZSen9" alt="" onerror="this.style.visibility='hidden'"></div>`,
  });

  SCREENS.terms = () => ({
    title: "قوانین و مقررات",
    html: (window.TERMS || []).map((s, i) => `<details class="acc" ${i === 0 ? "open" : ""}><summary>${fa(i + 1)}. ${s.title} ${G("chevron-left")}</summary><div class="body"><ul>${s.items.map((x) => `<li>${x}</li>`).join("")}</ul></div></details>`).join("") +
      `<p style="text-align:center;font:400 11px Yekan;color:var(--muted);margin-top:16px">آخرین به‌روزرسانی: مرداد ۱۴۰۵</p>`,
  });

  SCREENS.feedback = (p, entry) => {
    const L = entry.local;
    L.mode ||= "text";
    return {
      title: "صدای مشتری", sub: "نظر شما برای ما مهمه",
      html: `<div class="center-hero" style="padding-top:0"><img src="${ill("service-support")}" style="width:130px;height:130px" alt=""><p>کاربر عزیز، هر انتقاد، پیشنهاد یا تجربه‌ای دارید با ما در میان بگذارید.</p></div>
        <div class="form" style="margin-top:14px">
          <div class="seg"><button data-act="fb-mode" data-v="text" class="${L.mode === "text" ? "on" : ""}">پیام متنی</button><button data-act="fb-mode" data-v="voice" class="${L.mode === "voice" ? "on" : ""}">پیام صوتی</button></div>
          ${L.mode === "text"
            ? `<textarea class="input" id="fb-text" placeholder="... متن خود را بنویسید"></textarea>`
            : `<div class="card p" style="margin:0;text-align:center"><button class="btn primary" style="width:76px;height:76px;border-radius:50%;margin:6px auto" data-act="rec">${G("mic").replace("<svg", '<svg style="width:30px;height:30px"')}</button><p style="font:500 12px Yekan;color:var(--muted)">برای ضبط پیام نگه دارید</p></div>`}
          <label class="check"><input type="checkbox"> ارسال ناشناس</label>
        </div>`,
      footer: `<button class="btn primary block" data-act="send-fb">ارسال</button>`,
    };
  };

  SCREENS.allServices = () => {
    const grid = SECTIONS.filter((s) => s.type === "IconGrid").flatMap((s) => s.items);
    const svc = SECTIONS.filter((s) => s.type === "ServiceGrid").flatMap((s) => s.items);
    return {
      title: "همه خدمات",
      html: `<div class="sec-h" style="margin-top:6px"><h2>اپ‌ها</h2></div>
        <div class="card" style="display:grid;grid-template-columns:repeat(4,1fr);row-gap:18px;padding:18px 6px">${grid.map((it) => `<button class="app" ${item(it)}>${badge(it)}<div class="ic">${P.img(P.appIcon(it), it)}</div><span>${esc(it.name)}</span></button>`).join("")}</div>
        <div class="sec-h"><h2>خدمات ویژه</h2></div>
        <div class="card list">${svc.map((it) => { const m = P.meta(it); const art = P.serviceArt(it); return `<button class="row" ${item(it)}><span class="ri" style="background:${m.soft || "var(--accent-soft)"}"><img src="${art.src}" style="object-fit:contain" alt=""></span><div class="t"><b>${esc(it.name)}</b><small>${m.sub || ""}</small></div><span class="chev">${G("chevron-left")}</span></button>`; }).join("")}</div>`,
    };
  };

  // ---------- actions ----------
  const top = () => stack[stack.length - 1];
  const topEl = () => top().el;

  function act(name, el) {
    const e = top();
    const L = e.local;
    const v = el?.dataset.v;
    switch (name) {
      case "menu": return openMenu();
      case "tab": return setTab(v);
      case "disc": return openDialog({ img: ill("gift"), title: `تخفیف ${v}`, text: "کد تخفیف به حامی کارت شما متصل شد و هنگام خرید حضوری یا آنلاین اعمال می‌شود.", actions: [{ label: "متوجه شدم", cls: "primary" }] });
      case "open-ext": return window.open(v, "_blank");

      case "login-phone": {
        const ph = enDigits($("#phone", topEl()).value).replace(/\D/g, "");
        if (!/^09\d{9}$/.test(ph)) return toast("شماره موبایل معتبر نیست", "err");
        L.phone = ph; L.step = "otp"; render(e);
        return toast("کد تایید (دمو): ۱۲۳۴۵");
      }
      case "login-edit": L.step = "phone"; return render(e);
      case "login-resend": render(e); return toast("کد جدید ارسال شد");
      case "login-otp": {
        const code = $$(".otp input", topEl()).map((i) => i.value).join("");
        if (code.length < 5) return toast("کد تایید را کامل وارد کنید", "err");
        S.loggedIn = true;
        S.user.mobile = L.phone;
        const next = e.p.next;
        if (!S.user.first) { commit(); return push("register", { next }, { replace: true }); }
        commit();
        pop();
        toast("ورود با موفقیت انجام شد");
        if (next) setTimeout(() => push(next), SHOT ? 0 : 380);
        return;
      }
      case "pick": L[el.dataset.k] = v; {
        // keep typed values while re-rendering
        const keep = {};
        $$("input[id],textarea[id],select[id]", topEl()).forEach((i) => (keep[i.id] = i.value));
        render(e, true);
        Object.entries(keep).forEach(([id, val]) => { const i = $("#" + id, topEl()); if (i) i.value = val; });
      }
        return;
      case "register-info": {
        const root = topEl();
        const first = $("#f-first", root).value.trim(), last = $("#f-last", root).value.trim();
        if (!first || !last) return toast("نام و نام خانوادگی را وارد کنید", "err");
        const f = readProfileFields(root, L);
        if (f.nationalCode && f.nationalCode.length !== 10) return toast("کد ملی باید ۱۰ رقم باشد", "err");
        Object.assign(S.user, { first, last }, f);
        if (profileComplete()) awardProfile();
        L.step = "card";
        localStorage.setItem(KEY, JSON.stringify(S));
        return render(e);
      }
      case "delivery": L.delivery = v; return render(e, true);
      case "issue-card":
      case "skip-card": {
        const next = e.p.next;
        UI.tab = "club";
        commit();
        popToRoot();
        if (name === "issue-card") openDialog({ img: ill("success"), title: "سفارش کارت ثبت شد", text: L.delivery === "home" ? "حامی کارت شما تا ۵ روز کاری به آدرستان ارسال می‌شود." : "حامی کارت را از باجه مرکز تعطیلات مادر تحویل بگیرید.", actions: [{ label: "ورود به باشگاه", cls: "primary" }] });
        if (next && next !== "register") setTimeout(() => push(next), 400);
        return;
      }
      case "save-profile": {
        const root = topEl();
        const first = $("#f-first", root).value.trim(), last = $("#f-last", root).value.trim();
        const f = readProfileFields(root, L);
        if (f.nationalCode && f.nationalCode.length !== 10) return toast("کد ملی باید ۱۰ رقم باشد", "err");
        const was = profileComplete();
        Object.assign(S.user, { first: first || S.user.first, last: last || S.user.last }, f);
        const got = !was && profileComplete() && awardProfile();
        pop();
        commit();
        return got
          ? openDialog({ img: ill("star"), title: "۲۵ ستاره گرفتی! 🎉", text: "پروفایلت کامل شد و ۲۵ ستاره به حسابت اضافه شد.", actions: [{ label: "عالیه", cls: "primary" }] })
          : toast("اطلاعات با موفقیت بروزرسانی شد");
      }
      case "change-mobile": return openSheet("تغییر شماره موبایل", `<div class="form" style="padding-bottom:6px"><div class="field"><label>شماره موبایل جدید</label><input class="input ltr" inputmode="numeric" maxlength="11" placeholder="09xx xxx xxxx"></div><button class="btn primary block" data-act="mobile-otp">ارسال کد تایید</button></div>`);
      case "mobile-otp": closeOverlay(); return toast("کد تایید ارسال شد (دمو)");
      case "color": L.color = v; return render(e, true);
      case "save-profile2": {
        if (!L.color) return toast("رنگ مورد علاقه را انتخاب کنید", "err");
        S.user.profile2 = true;
        S.stars.bonus = (S.stars.bonus || 0) + 25;
        S.starTx.unshift({ reason: "complete_profile_level_2", stars: 25, d: 0 });
        pop(); commit();
        return openDialog({ img: ill("star"), title: "۲۵ ستاره گرفتی! 🎉", text: "فاز دوم اطلاعاتت ثبت شد.", actions: [{ label: "عالیه", cls: "primary" }] });
      }
      case "pin-forgot": L.step = "forgot"; render(e); return toast("کد تایید ارسال شد (دمو)");
      case "pin-current": {
        const cur = enDigits($("#pin-cur", topEl()).value);
        if (cur !== S.pin) return toast("رمز کارت فعلی اشتباه است", "err");
        L.step = "new"; return render(e);
      }
      case "copy-code":
        navigator.clipboard?.writeText(S.user.code).catch(() => {});
        return toast("کد کپی شد");
      case "share-invite": {
        const text = `کد معرف باشگاه مشتریان مادر: ${S.user.code}\nhttps://bamadar.com/club/login?code=${S.user.code}`;
        if (navigator.share) return navigator.share({ text }).catch(() => {});
        navigator.clipboard?.writeText(text).catch(() => {});
        return toast("متن دعوت کپی شد");
      }
      case "transfer-stars": {
        const root = topEl();
        const ph = enDigits($("#tr-phone", root).value).replace(/\D/g, "");
        const n = +enDigits($("#tr-count", root).value).replace(/\D/g, "");
        if (!/^09\d{9}$/.test(ph)) return toast("کاربری با این شماره موبایل یافت نشد.", "err");
        if (!n || n > starsTotal()) return toast("تعداد ستاره‌های شما برای انتقال کافی نیست.", "err");
        return openDialog({
          emoji: "⭐", title: "انتقال ستاره", text: `آیا مایل به انتقال ${fa(n)} ستاره به شماره ${faDigits(ph)} هستید؟`,
          actions: [{ label: "خیر" }, { label: "بله، انتقال بده", cls: "primary", run() { spendStars(n, "transfer"); commit(); toast(`${fa(n)} ستاره منتقل شد`); } }],
        });
      }
      case "preset": L.amount = +v; return render(e, true);
      case "pay-charge": {
        const a = L.amount || 0;
        if (!a) return toast("مبلغ را وارد کنید", "err");
        if (a < 1120) return toast("حداقل مبلغ شارژ ۱٬۱۲۰ تومان می باشد", "err");
        return openDialog({
          emoji: "🏦", title: "درگاه پرداخت (دمو)", text: `پرداخت ${fa(a)} تومان برای شارژ حامی کارت`,
          actions: [
            { label: "ناموفق", cls: "line", run() { S.tx.unshift({ amount: a, type: "inc", status: "failed", d: 0 }); commit(); toast("پرداخت ناموفق بود", "err"); } },
            { label: "پرداخت موفق", cls: "primary", run() { S.balance += a; S.tx.unshift({ amount: a, type: "inc", status: "confirm", d: 0 }); L.amount = 0; pop(); commit(); toast(`${fa(a)} تومان به موجودی اضافه شد`); } },
          ],
        });
      }
      case "bnpl-tab": L.tab = v; return render(e, true);
      case "pay-debt": {
        const due = S.bnpl.debts.filter((d) => d.month === 0).reduce((a, d) => a + d.amount, 0);
        return openSheet("انتخاب روش پرداخت", `<div class="form" style="padding-bottom:4px">
          <div class="kv" style="padding:0 0 6px"><span>مبلغ پرداختی</span><b>${fa(due)} تومان</b></div>
          <label class="card p check" style="margin:0"><input type="radio" name="pm" checked> پرداخت اینترنتی</label>
          <label class="card p check" style="margin:0"><input type="radio" name="pm" ${S.balance >= due ? "" : "disabled"}> پرداخت با حامی کارت مادر <small style="color:var(--muted);margin-right:auto">موجودی: ${fa(S.balance)}</small></label>
          <div style="display:flex;gap:8px"><button class="btn line" style="flex:1" data-close>انصراف</button><button class="btn primary" style="flex:2" data-act="debt-paid">پرداخت</button></div></div>`);
      }
      case "debt-paid": {
        const paid = S.bnpl.debts.filter((d) => d.month === 0);
        S.bnpl.payments.unshift(...paid.map((d) => ({ shop: `قسط ${["", "اول", "دوم", "سوم", "چهارم"][d.n]}`, kind: "پرداخت اعتباری", amount: d.amount, d: 0 })));
        S.bnpl.debts = S.bnpl.debts.filter((d) => d.month !== 0);
        closeOverlay(); commit();
        return toast("قسط با موفقیت پرداخت شد");
      }
      case "prizes": return openSheet("لیست جوایز", `<div class="list">${[...new Set(PRIZES.map((p) => p[0]))].map((n) => `<div class="row"><span class="ri">${G(n === "پوچ" ? "close" : "gift")}</span><div class="t"><b>${n}</b></div></div>`).join("")}</div>`);
      case "spin": {
        if (S.wheelDay === new Date().toDateString()) return toast("شما فقط یک بار در روز می‌توانید گردونه را بچرخانید", "err");
        if (starsTotal() < 50) return openDialog({ img: ill("star"), title: "ستاره کافی نداری", text: `برای چرخاندن گردونه ۵۰ ستاره لازمه. الان ${fa(starsTotal())} ستاره داری. با تکمیل پروفایل یا دعوت دوستان ستاره بگیر!`, actions: [{ label: "بعداً" }, { label: "تکمیل پروفایل", cls: "primary", run() { push(profileComplete() ? "invite" : "editProfile"); } }] });
        const btn = $(".footer-cta .btn", topEl());
        btn.disabled = true; btn.textContent = "در حال چرخش...";
        const i = Math.floor(Math.random() * PRIZES.length);
        const seg = 360 / PRIZES.length;
        const rot = 360 * 6 - (i * seg + seg / 2) + (Math.random() * 16 - 8);
        L.rot = rot;
        const w = $("svg.wheel", topEl());
        w.style.transform = `rotate(${rot}deg)`;
        spendStars(50, "wheel");
        S.wheelDay = new Date().toDateString();
        const prize = PRIZES[i][0];
        if (prize.includes("ستاره")) { const n = prize.startsWith("۱۰۰") ? 100 : 50; S.stars.bonus = (S.stars.bonus || 0) + n; S.starTx.unshift({ reason: "wheel", stars: n, d: 0 }); }
        if (prize.includes("امتیاز")) S.points += 20;
        setTimeout(() => {
          localStorage.setItem(KEY, JSON.stringify(S));
          openDialog(prize === "پوچ"
            ? { emoji: "😅", title: "این دفعه پوچ شد!", text: "فردا دوباره شانست رو امتحان کن.", actions: [{ label: "باشه", cls: "primary", run: refreshAll }] }
            : { img: ill("success"), title: "🎉 تبریک! شما برنده شدید!", text: `<b style="font:900 20px Yekan;color:var(--accent)">${prize}</b><br>فردا می‌توانید جایزتان را تحویل بگیرید`, actions: [{ label: "عالیه", cls: "primary", run: refreshAll }] });
        }, SHOT ? 0 : 4700);
        return;
      }
      case "fb-mode": L.mode = v; return render(e, true);
      case "rec": return toast("ضبط صدا به‌زودی فعال می‌شود");
      case "send-fb": pop(); return toast("پیام شما ارسال شد. ممنون از همراهی‌تون 💜");
    }
  }

  // pin save handlers (new + forgot) share validation
  function savePin() {
    const root = topEl();
    const a = enDigits($("#pin-new", root).value), b = enDigits($("#pin-rep", root).value);
    if (top().local.step === "forgot" && enDigits($("#pin-otp", root).value).length < 4) return toast("کد تایید را وارد کنید", "err");
    if (!/^\d{4}$/.test(a)) return toast("رمز کارت باید ۴ رقم باشد", "err");
    if (a !== b) return toast("تکرار رمز با رمز جدید یکسان نیست", "err");
    S.pin = a; pop(); commit();
    toast("رمز کارت با موفقیت تغییر کرد");
  }

  function awardProfile() {
    if (S.stars.profile >= 25) return false;
    S.stars.profile = 25;
    S.starTx.unshift({ reason: "complete_profile", stars: 25, d: 0 });
    return true;
  }
  function spendStars(n, reason) {
    // take from deposit/invite buckets first, profile last
    let left = n;
    for (const k of ["bonus", "deposit", "invite", "profile"]) {
      const take = Math.min(S.stars[k] || 0, left);
      S.stars[k] -= take; left -= take;
    }
    S.starTx.unshift({ reason, stars: -n, d: 0 });
  }

  // ---------- events ----------
  function onClick(ev) {
    const t = ev.target;
    const close = t.closest("[data-close]");
    if (close) return closeOverlay();
    const dlg = t.closest("[data-dlg]");
    if (dlg) {
      const a = overlay()._actions?.[+dlg.dataset.dlg];
      closeOverlay();
      a?.run?.();
      return;
    }
    const menu = t.closest("[data-menu]");
    if (menu) {
      const to = menu.dataset.menu;
      closeOverlay();
      if (to === "@logout") return setTimeout(logout, 200);
      if (to === "@apk") return toast("دانلود نسخه اندروید (دمو)");
      return setTimeout(() => go(to), 160);
    }
    if (t.closest("[data-back]")) return pop();
    const g = t.closest("[data-go]");
    if (g) { ev.preventDefault(); return go(g.dataset.go); }
    const a = t.closest("[data-act]");
    if (a) {
      const n = a.dataset.act;
      if (n === "pin-new" || (n === "pin-forgot" && a.closest(".footer-cta"))) return savePin();
      return act(n, a);
    }
    const it = t.closest("[data-item]");
    if (it) return openItem(+it.dataset.item);
  }

  // ---------- boot ----------
  function boot() {
    const phone = $("#phone-root");
    if (params.has("tall")) phone.classList.add("tall");
    phone.addEventListener("click", onClick);
    push("main", {}, { instant: true });
    const start = params.get("screen");
    if (start && start !== "main") push(start, {}, { instant: true });
    const ov = params.get("overlay");
    if (ov === "menu") openMenu();
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") { if (overlay().classList.contains("open")) closeOverlay(); else if (stack.length > 1) pop(); } });
    $$("[data-legend]").forEach((b) => b.addEventListener("click", () => {
      const k = b.dataset.legend;
      localStorage.removeItem(KEY);
      const q = new URLSearchParams();
      if (k === "guest") q.set("guest", "1");
      if (k === "new") q.set("newuser", "1");
      q.set("fresh", "1");
      location.search = q.toString();
    }));
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
