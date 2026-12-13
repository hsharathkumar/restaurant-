/**
 * NOCTURNE BAR & RESTAURANT — Interactive Motion & Concierge Engine
 * Pure vanilla JS (ES2020+), zero dependencies, 60fps GPU-composited motion.
 */
(function () {
  "use strict";

  const DATA = window.DATA;
  if (!DATA) return;

  const prefersReducedMotion =
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

  function formatINR(amount) {
    const num = Number(amount) || 0;
    return `${DATA.brand?.currency || "₹"}${num.toLocaleString("en-IN")}`;
  }

  function escapeHTML(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function loadProgressiveImage(imgEl, thumbSrc, fullSrc) {
    if (!imgEl) return;
    const currentSrc = imgEl.getAttribute("src") || "";
    if (fullSrc && (currentSrc === fullSrc || imgEl.dataset.loadedFull === fullSrc)) {
      imgEl.dataset.loadedFull = fullSrc;
      return;
    }
    if (thumbSrc && currentSrc !== thumbSrc) {
      imgEl.src = thumbSrc;
    } else if (!currentSrc && fullSrc) {
      imgEl.src = fullSrc;
    }
    if (!fullSrc) return;

    const hi = new Image();
    hi.src = fullSrc;
    const applyHi = () => {
      if (hi.complete && hi.naturalWidth > 0) {
        imgEl.src = fullSrc;
        imgEl.dataset.loadedFull = fullSrc;
      }
    };
    if (typeof hi.decode === "function") {
      hi.decode().then(applyHi).catch(() => {
        if (hi.complete && hi.naturalWidth > 0) applyHi();
      });
    } else {
      hi.onload = applyHi;
    }
  }

  /* ==========================================================================
     1. PERFORMANCE, LAYOUT CACHE & VISIBILITY GUARDRAILS
     ========================================================================== */
  const layoutCache = {
    vw: window.innerWidth,
    vh: window.innerHeight,
    isMobile: window.innerWidth <= 768,
    sections: new Map(),
    drinks: { top: 0, height: 0, maxX: 0, hold: 0 },
    book: { top: 0, height: 0, totalTurns: 5 }
  };

  const visibility = {
    hero: true,
    drinks: false,
    jelly: false,
    menuBook: false,
    stations: false,
    dining: false,
    booking: false
  };

  const layoutCallbacks = [];
  function onLayoutRecalc(fn) {
    layoutCallbacks.push(fn);
  }

  function measureDocTop(el) {
    let top = 0;
    let node = el;
    while (node) {
      top += node.offsetTop || 0;
      node = node.offsetParent;
    }
    return top;
  }

  function recalculateLayout() {
    layoutCache.vw = window.innerWidth;
    layoutCache.vh = window.innerHeight;
    layoutCache.isMobile = layoutCache.vw <= 768;

    for (let i = 0; i < layoutCallbacks.length; i++) {
      layoutCallbacks[i]();
    }

    const ids = [
      "hero-table",
      "build-table",
      "kitchen",
      "dining",
      "drinks",
      "drinks-pin-wrap",
      "offers",
      "menu-book",
      "book-pin-wrap",
      "stations",
      "nights",
      "booking"
    ];
    for (const id of ids) {
      const el = document.getElementById(id);
      if (el) {
        layoutCache.sections.set(id, {
          top: measureDocTop(el),
          height: el.offsetHeight
        });
      }
    }
  }

  function initVisibilityObservers() {
    if (!("IntersectionObserver" in window)) {
      Object.keys(visibility).forEach((k) => {
        visibility[k] = true;
      });
      return;
    }

    const map = [
      { id: "hero-table", key: "hero", margin: "120px 0px" },
      { id: "dining", key: "dining", margin: "120px 0px" },
      { id: "drinks", key: "drinks", margin: "300px 0px" },
      { id: "jelly-ribbon-svg", key: "jelly", margin: "180px 0px" },
      { id: "menu-book", key: "menuBook", margin: "300px 0px" },
      { id: "stations", key: "stations", margin: "150px 0px" },
      { id: "booking", key: "booking", margin: "150px 0px" }
    ];

    map.forEach(({ id, key, margin }) => {
      const el = document.getElementById(id);
      if (!el) return;
      const io = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            visibility[key] = entry.isIntersecting;
          }
          document.dispatchEvent(
            new CustomEvent("nocturne:visibility", { detail: { key, visible: visibility[key] } })
          );
        },
        { rootMargin: margin, threshold: 0 }
      );
      io.observe(el);
    });
  }

  function initLazyVideos() {
    const videos = $$(".lazy-video");
    if (!videos.length || !("IntersectionObserver" in window)) return;

    const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    const isMobileOrSaveData = () =>
      window.innerWidth <= 768 || Boolean(conn && conn.saveData);

    const loadObserver = new IntersectionObserver(
      (entries, obs) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const video = entry.target;
          const srcMobile =
            video.dataset.srcMobile ||
            (video.id === "kitchen-video" ? DATA.kitchenShowcase?.mobileVideo : "") ||
            "";
          const srcDesktop =
            video.dataset.srcDesktop ||
            (video.id === "kitchen-video" ? DATA.kitchenShowcase?.desktopVideo : "") ||
            "";
          const chosen = (isMobileOrSaveData() ? srcMobile : srcDesktop) || "";
          if (chosen && typeof chosen === "string" && chosen.trim() !== "") {
            video.src = chosen.trim();
            video.load();
            video.dataset.videoReady = "1";
          }
          obs.unobserve(video);
        }
      },
      { rootMargin: "600px 0px", threshold: 0 }
    );

    const playObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const video = entry.target;
          if (!video.dataset.videoReady || !video.currentSrc && !video.src) continue;
          if (entry.intersectionRatio >= 0.15) {
            video.play().catch(() => {});
          } else {
            video.pause();
          }
        }
      },
      { threshold: [0, 0.15, 0.5] }
    );

    videos.forEach((v) => {
      loadObserver.observe(v);
      playObserver.observe(v);
    });
  }

  /* ==========================================================================
     2. NAVIGATION & HEADER
     ========================================================================== */
  function initNavigation() {
    const header = $("#site-header");
    const toggle = $("#nav-toggle");
    const drawer = $("#mobile-drawer");
    const closeBtn = $("#mobile-drawer-close");
    const mobileLinks = $$(".mobile-nav-link");

    let lastScrolled = false;
    const updateHeaderScroll = () => {
      if (!header) return;
      const isScrolled = window.scrollY > 24;
      if (isScrolled !== lastScrolled) {
        lastScrolled = isScrolled;
        header.classList.toggle("is-scrolled", isScrolled);
      }
    };
    window.addEventListener("scroll", updateHeaderScroll, { passive: true });
    updateHeaderScroll();

    if (!toggle || !drawer) return;

    const setDrawerOpen = (open) => {
      drawer.classList.toggle("is-open", open);
      drawer.setAttribute("aria-hidden", open ? "false" : "true");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      if (open) {
        drawer.removeAttribute("hidden");
        document.body.style.overflow = "hidden";
      } else {
        drawer.setAttribute("hidden", "");
        document.body.style.overflow = "";
      }
    };

    toggle.addEventListener("click", () => {
      const isOpen = drawer.classList.contains("is-open");
      setDrawerOpen(!isOpen);
      if (!isOpen && closeBtn) closeBtn.focus();
    });

    if (closeBtn) {
      closeBtn.addEventListener("click", () => {
        setDrawerOpen(false);
        toggle.focus();
      });
    }

    mobileLinks.forEach((link) => {
      link.addEventListener("click", () => {
        setDrawerOpen(false);
      });
    });

    drawer.addEventListener("click", (e) => {
      if (e.target === drawer) {
        setDrawerOpen(false);
        toggle.focus();
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && drawer.classList.contains("is-open")) {
        setDrawerOpen(false);
        toggle.focus();
      }
    });
  }

  /* ==========================================================================
     SHARED TABLE PRE-ORDER STATE (Section 2, Section 3, Section 10)
     ========================================================================== */
  const order = Object.create(null);
  const catalogById = new Map();

  if (Array.isArray(DATA.menuItems)) {
    DATA.menuItems.forEach((item) => {
      catalogById.set(item.id, {
        id: item.id,
        name: item.name,
        price: item.price,
        veg: item.veg,
        image: item.image,
        thumb: item.thumb,
        isCombo: false
      });
    });
  }

  if (Array.isArray(DATA.kitchenShowcase?.combos)) {
    DATA.kitchenShowcase.combos.forEach((combo) => {
      catalogById.set(combo.id, {
        id: combo.id,
        name: combo.title,
        price: combo.price,
        veg: false,
        image: combo.image,
        thumb: combo.thumb,
        isCombo: true
      });
    });
  }

  const orderListeners = [];
  function onOrderChange(fn) {
    orderListeners.push(fn);
  }

  function getOrderSummary() {
    const entries = [];
    let totalCount = 0;
    let totalPrice = 0;
    for (const [id, qty] of Object.entries(order)) {
      if (!qty || qty <= 0) continue;
      const item = catalogById.get(id);
      if (!item) continue;
      entries.push({ item, qty, subtotal: item.price * qty });
      totalCount += qty;
      totalPrice += item.price * qty;
    }
    return { entries, totalCount, totalPrice };
  }

  function notifyOrderChange(changedId, delta) {
    const summary = getOrderSummary();
    for (let i = 0; i < orderListeners.length; i++) {
      orderListeners[i](summary, changedId, delta);
    }
  }

  function adjustOrderItem(id, delta) {
    if (!catalogById.has(id)) return;
    const prev = order[id] || 0;
    const next = Math.max(0, prev + delta);
    if (next === 0) {
      delete order[id];
    } else {
      order[id] = next;
    }
    if (next !== prev) {
      notifyOrderChange(id, next - prev);
    }
  }

  /* ==========================================================================
     3. SECTION 1 — #hero-table (Rotating Dinner Table + Embers + Status)
     ========================================================================== */
  function parseHHMM(str) {
    if (!str) return null;
    const [h, m] = str.split(":").map(Number);
    return h * 60 + m;
  }

  function formatTime12(hhmm) {
    if (!hhmm) return "";
    const [hRaw, mRaw] = hhmm.split(":").map(Number);
    const period = hRaw >= 12 ? "PM" : "AM";
    const h12 = hRaw % 12 === 0 ? 12 : hRaw % 12;
    const mm = String(mRaw).padStart(2, "0");
    return `${h12}:${mm} ${period}`;
  }

  function computeLiveStatus() {
    const schedule = DATA.openingHours?.schedule;
    if (!schedule) return { isOpen: false, text: "Tue–Thu 5 PM – 11 PM · Fri–Sat Till 1 AM" };

    const now = new Date();
    const day = now.getDay();
    const mins = now.getHours() * 60 + now.getMinutes();

    const prevDay = (day + 6) % 7;
    const prevSched = schedule[prevDay];
    if (prevSched && !prevSched.closed && prevSched.overnight) {
      const prevClose = parseHHMM(prevSched.close);
      if (mins < prevClose) {
        return {
          isOpen: true,
          text: `Open now · until ${formatTime12(prevSched.close)}`
        };
      }
    }

    const todaySched = schedule[day];
    if (todaySched && !todaySched.closed) {
      const openM = parseHHMM(todaySched.open);
      const closeM = parseHHMM(todaySched.close);
      if (todaySched.overnight) {
        if (mins >= openM) {
          return {
            isOpen: true,
            text: `Open now · until ${formatTime12(todaySched.close)}`
          };
        }
      } else if (mins >= openM && mins < closeM) {
        return {
          isOpen: true,
          text: `Open now · until ${formatTime12(todaySched.close)}`
        };
      }

      if (mins < openM) {
        return {
          isOpen: false,
          text: `Closed · Opens ${todaySched.short} ${formatTime12(todaySched.open)}`
        };
      }
    }

    for (let offset = 1; offset <= 7; offset++) {
      const nextSched = schedule[(day + offset) % 7];
      if (nextSched && !nextSched.closed) {
        return {
          isOpen: false,
          text: `Closed · Opens ${nextSched.short} ${formatTime12(nextSched.open)}`
        };
      }
    }

    return { isOpen: false, text: "Closed" };
  }

  function initHeroStatus() {
    const pill = $("#hero-status-pill");
    if (!pill) return;
    const textEl = $(".status-text", pill);

    const update = () => {
      const status = computeLiveStatus();
      pill.classList.toggle("is-open", status.isOpen);
      pill.classList.toggle("is-closed", !status.isOpen);
      if (textEl) textEl.textContent = status.text;
    };

    update();
    window.setInterval(update, 60000);
  }

  function initHeroEmbers() {
    const canvas = $("#hero-embers");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Pre-render ONE soft radial-gradient blurred glow sprite onto tiny offscreen canvas
    const spriteSize = 48;
    const sprite = document.createElement("canvas");
    sprite.width = spriteSize;
    sprite.height = spriteSize;
    const sctx = sprite.getContext("2d");
    const half = spriteSize / 2;
    const grad = sctx.createRadialGradient(half, half, 0, half, half, half);
    grad.addColorStop(0, "rgba(255, 236, 178, 1)");
    grad.addColorStop(0.28, "rgba(232, 201, 107, 0.72)");
    grad.addColorStop(0.62, "rgba(212, 175, 55, 0.22)");
    grad.addColorStop(1, "rgba(212, 175, 55, 0)");
    sctx.fillStyle = grad;
    sctx.fillRect(0, 0, spriteSize, spriteSize);

    let width = 0;
    let height = 0;
    let dpr = 1;
    const emberCount = layoutCache.isMobile ? 22 : 38;
    const embers = [];

    function resetEmber(e, randomY = false) {
      e.x = Math.random() * width;
      e.y = randomY ? Math.random() * height : height + 20 + Math.random() * 60;
      e.radius = 4 + Math.random() * 14;
      e.vy = -(0.22 + Math.random() * 0.55);
      e.vx = (Math.random() - 0.5) * 0.25;
      e.driftAmp = 0.2 + Math.random() * 0.6;
      e.phase = Math.random() * Math.PI * 2;
      e.alpha = 0.2 + Math.random() * 0.55;
    }

    function resizeCanvas() {
      const rect = canvas.parentElement ? canvas.parentElement.getBoundingClientRect() : null;
      width = rect ? rect.width : window.innerWidth;
      height = rect ? rect.height : window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (!embers.length) {
        for (let i = 0; i < emberCount; i++) {
          const e = {};
          resetEmber(e, true);
          embers.push(e);
        }
      }
    }

    resizeCanvas();
    onLayoutRecalc(resizeCanvas);

    function drawFrame(now) {
      ctx.clearRect(0, 0, width, height);
      const t = now * 0.001;
      for (let i = 0; i < embers.length; i++) {
        const e = embers[i];
        e.y += e.vy;
        e.x += e.vx + Math.sin(t + e.phase) * e.driftAmp * 0.25;
        if (e.y < -30 || e.x < -30 || e.x > width + 30) {
          resetEmber(e, false);
        }
        const flicker = 0.78 + 0.22 * Math.sin(t * 2.2 + e.phase);
        ctx.globalAlpha = e.alpha * flicker;
        const r = e.radius;
        ctx.drawImage(sprite, e.x - r, e.y - r, r * 2, r * 2);
      }
      ctx.globalAlpha = 1;
    }

    if (prefersReducedMotion) {
      drawFrame(0);
      return;
    }

    let rafId = 0;
    function tick(now) {
      if (!visibility.hero || document.hidden) {
        rafId = 0;
        return;
      }
      drawFrame(now);
      rafId = window.requestAnimationFrame(tick);
    }

    function startLoop() {
      if (!rafId && visibility.hero && !document.hidden) {
        rafId = window.requestAnimationFrame(tick);
      }
    }

    document.addEventListener("nocturne:visibility", (e) => {
      if (e.detail && e.detail.key === "hero" && e.detail.visible) startLoop();
    });
    document.addEventListener("visibilitychange", startLoop);
    startLoop();
  }

  function createGarnishSVG(type, color) {
    const c = escapeHTML(color || "#D4AF37");
    switch (type) {
      case "gold-leaf":
      case "dust":
        return `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><polygon points="12,2 17,9 22,12 15,16 12,22 8,15 2,12 9,8" fill="${c}" opacity="0.92"/></svg>`;
      case "herb":
      case "leaf":
        return `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M4 19C4 10 11 4 20 4c0 9-6 15-16 15z" fill="${c}"/><path d="M4 19L15 8" stroke="rgba(255,255,255,0.4)" stroke-width="1.2"/></svg>`;
      case "citrus":
      case "zest":
        return `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M4 12a8 8 0 0 0 16 0z" fill="${c}"/><path d="M6.5 12a5.5 5.5 0 0 0 11 0" fill="none" stroke="rgba(255,255,255,0.45)" stroke-width="1.2"/></svg>`;
      case "berry":
        return `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><circle cx="12" cy="14" r="6" fill="${c}"/><path d="M12 8c1-3 4-4 6-4" fill="none" stroke="#5A8F5E" stroke-width="1.6" stroke-linecap="round"/></svg>`;
      case "star":
        return `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M12 2l2.2 6.8H21l-5.5 4 2.1 6.8L12 15.6l-5.6 4 2.1-6.8L3 8.8h6.8z" fill="${c}"/></svg>`;
      case "ring":
        return `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><circle cx="12" cy="12" r="6.5" fill="none" stroke="${c}" stroke-width="2.5"/></svg>`;
      case "crystal":
        return `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><polygon points="12,3 20,12 12,21 4,12" fill="${c}" opacity="0.9"/></svg>`;
      case "blossom":
        return `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><circle cx="12" cy="7" r="3.5" fill="${c}"/><circle cx="17" cy="11" r="3.5" fill="${c}"/><circle cx="15" cy="17" r="3.5" fill="${c}"/><circle cx="9" cy="17" r="3.5" fill="${c}"/><circle cx="7" cy="11" r="3.5" fill="${c}"/><circle cx="12" cy="12.5" r="2.5" fill="#F5EFE6"/></svg>`;
      default:
        return `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M6 15c2-6 8-9 13-6-1 6-6 9-13 6z" fill="${c}"/></svg>`;
    }
  }

  function initHeroTable() {
    const dishes = DATA.signatureDishes || [];
    const ring = $("#hero-ring");
    const stage = $("#hero-table-stage");
    const garnishesEl = $("#hero-garnishes");
    const prevBtn = $("#hero-prev");
    const nextBtn = $("#hero-next");
    const zoomBtn = $("#hero-zoom-btn");
    const zoomClose = $("#hero-zoom-close");

    const courseEl = $("#hero-dish-course");
    const badgeEl = $("#hero-dish-badge");
    const titleEl = $("#hero-dish-title");
    const priceEl = $("#hero-dish-price");
    const descEl = $("#hero-dish-desc");

    if (!ring || !stage || !dishes.length) return;

    const count = dishes.length;
    const stepDeg = 360 / count;
    let activeIndex = 0;
    let ringAngle = 0;
    let isZoomed = false;

    // Build / update all 8 plates while keeping index 0 smooth
    const existingPlate0 = $(".hero-plate[data-index='0']", ring);
    ring.innerHTML = "";
    const plateEls = [];

    dishes.forEach((dish, i) => {
      const fig = i === 0 && existingPlate0 ? existingPlate0 : document.createElement("figure");
      fig.className = "hero-plate" + (i === 0 ? " is-active" : "");
      fig.dataset.index = String(i);
      fig.style.setProperty("--angle", `${i * stepDeg}deg`);
      fig.setAttribute("tabindex", "0");
      fig.setAttribute("aria-label", `${dish.name} — ${formatINR(dish.price)}`);

      let img = $("img", fig);
      if (!img) {
        img = document.createElement("img");
        img.width = 520;
        img.height = 520;
        img.decoding = "async";
        img.alt = `${dish.name} plated on warm stoneware`;
        fig.appendChild(img);
      }

      loadProgressiveImage(img, dish.thumb, dish.image);
      ring.appendChild(fig);
      plateEls.push(fig);
    });

    function applyRingRotation(deg) {
      ring.style.setProperty("--table-rot", `${deg}deg`);
    }

    function updateDishInfo(idx) {
      const dish = dishes[idx];
      if (!dish) return;
      if (courseEl) courseEl.textContent = dish.course;
      if (badgeEl) {
        badgeEl.textContent = dish.veg ? "Veg" : "Non-Veg";
        badgeEl.setAttribute("aria-label", dish.veg ? "Vegetarian" : "Non-Vegetarian");
        badgeEl.classList.toggle("diet-veg", dish.veg);
        badgeEl.classList.toggle("diet-nonveg", !dish.veg);
        badgeEl.classList.toggle("is-veg", dish.veg);
        badgeEl.classList.toggle("is-nonveg", !dish.veg);
      }
      if (titleEl) titleEl.textContent = dish.name;
      if (priceEl) priceEl.textContent = formatINR(dish.price);
      if (descEl) descEl.textContent = dish.description;

      plateEls.forEach((p, i) => {
        p.classList.toggle("is-active", i === idx);
      });
    }

    function normalizeIndex(idx) {
      return ((idx % count) + count) % count;
    }

    function selectDishByStep(deltaStep) {
      if (isZoomed) setZoomed(false);
      ringAngle -= deltaStep * stepDeg;
      activeIndex = normalizeIndex(Math.round(-ringAngle / stepDeg));
      applyRingRotation(ringAngle, false);
      updateDishInfo(activeIndex);
    }

    function selectDishByIndex(targetIdx) {
      if (isZoomed) setZoomed(false);
      const currNorm = normalizeIndex(Math.round(-ringAngle / stepDeg));
      let diff = normalizeIndex(targetIdx) - currNorm;
      if (diff > count / 2) diff -= count;
      if (diff < -count / 2) diff += count;
      selectDishByStep(diff);
    }

    function burstGarnishes(dish) {
      if (!garnishesEl) return;
      garnishesEl.innerHTML = "";
      const pool =
        dish.garnishes && dish.garnishes.length
          ? dish.garnishes
          : DATA.garnishSprites || [];
      if (!pool.length) return;

      const stageSize = Math.min(stage.clientWidth || 440, stage.clientHeight || 440);
      const minR = stageSize * 0.28;
      const maxR = stageSize * 0.48;
      const total = 14;

      const frag = document.createDocumentFragment();
      for (let i = 0; i < total; i++) {
        const g = pool[i % pool.length];
        const angle = (i / total) * Math.PI * 2 + (Math.random() - 0.5) * 0.35;
        const radius = minR + Math.random() * (maxR - minR);
        const gx = Math.round(Math.cos(angle) * radius);
        const gy = Math.round(Math.sin(angle) * radius);
        const grot = Math.round((Math.random() - 0.5) * 260);

        const el = document.createElement("span");
        el.className = "garnish-sprite";
        el.title = g.label;
        el.style.setProperty("--gx", `${gx}px`);
        el.style.setProperty("--gy", `${gy}px`);
        el.style.setProperty("--grot", `${grot}deg`);
        el.style.setProperty("--gdelay", `${(i * 22)}ms`);
        el.innerHTML = createGarnishSVG(g.svgType, g.color);
        frag.appendChild(el);
      }
      garnishesEl.appendChild(frag);
      void garnishesEl.offsetWidth;
      garnishesEl.classList.add("is-bursting");
    }

    function setZoomed(zoom) {
      isZoomed = zoom;
      stage.classList.toggle("is-zoomed", zoom);
      if (zoomBtn) zoomBtn.setAttribute("aria-expanded", zoom ? "true" : "false");
      if (zoomClose) {
        if (zoom) {
          zoomClose.removeAttribute("hidden");
        } else {
          zoomClose.setAttribute("hidden", "");
        }
      }
      if (zoom) {
        burstGarnishes(dishes[activeIndex]);
      } else if (garnishesEl) {
        garnishesEl.classList.remove("is-bursting");
        garnishesEl.innerHTML = "";
      }
    }

    if (prevBtn) prevBtn.addEventListener("click", () => selectDishByStep(-1));
    if (nextBtn) nextBtn.addEventListener("click", () => selectDishByStep(1));
    if (zoomBtn) zoomBtn.addEventListener("click", () => setZoomed(!isZoomed));
    if (zoomClose) zoomClose.addEventListener("click", () => setZoomed(false));

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && isZoomed) setZoomed(false);
    });

    plateEls.forEach((plate, idx) => {
      plate.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          selectDishByIndex(idx);
        }
      });
    });

    // Pointer drag with snap-to-nearest-dish physics
    let dragging = false;
    let dragStartAngle = 0;
    let dragStartRing = 0;
    let dragStartX = 0;
    let dragStartY = 0;
    let stageCx = 0;
    let stageCy = 0;
    let dragMoved = false;

    const pointerAngle = (x, y) => Math.atan2(y - stageCy, x - stageCx) * (180 / Math.PI);

    stage.addEventListener("pointerdown", (e) => {
      if (isZoomed || e.target.closest("button")) return;
      const rect = stage.getBoundingClientRect();
      stageCx = rect.left + rect.width / 2;
      stageCy = rect.top + rect.height / 2;
      dragging = true;
      dragMoved = false;
      dragStartX = e.clientX;
      dragStartY = e.clientY;
      dragStartAngle = pointerAngle(e.clientX, e.clientY);
      dragStartRing = ringAngle;
      stage.classList.add("is-dragging");
      try {
        stage.setPointerCapture(e.pointerId);
      } catch (_) {}
    });

    stage.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const dist = Math.hypot(e.clientX - dragStartX, e.clientY - dragStartY);
      if (dist > 6) dragMoved = true;
      if (!dragMoved) return;

      const currentAngle = pointerAngle(e.clientX, e.clientY);
      let delta = currentAngle - dragStartAngle;
      if (delta > 180) delta -= 360;
      if (delta < -180) delta += 360;

      ringAngle = dragStartRing + delta;
      applyRingRotation(ringAngle, true);

      const nearestIdx = normalizeIndex(Math.round(-ringAngle / stepDeg));
      if (nearestIdx !== activeIndex) {
        activeIndex = nearestIdx;
        updateDishInfo(activeIndex);
      }
    });

    const finishDrag = (e) => {
      if (!dragging) return;
      dragging = false;
      stage.classList.remove("is-dragging");
      try {
        if (stage.hasPointerCapture(e.pointerId)) {
          stage.releasePointerCapture(e.pointerId);
        }
      } catch (_) {}

      if (!dragMoved) {
        const clickedPlate = e.target.closest(".hero-plate");
        if (clickedPlate) {
          const idx = Number(clickedPlate.dataset.index);
          if (idx === activeIndex) {
            setZoomed(true);
          } else {
            selectDishByIndex(idx);
          }
          return;
        }
      }

      const snappedDeg = Math.round(ringAngle / stepDeg) * stepDeg;
      ringAngle = snappedDeg;
      activeIndex = normalizeIndex(Math.round(-ringAngle / stepDeg));
      applyRingRotation(ringAngle, false);
      updateDishInfo(activeIndex);
    };

    stage.addEventListener("pointerup", finishDrag);
    stage.addEventListener("pointercancel", finishDrag);

    applyRingRotation(0, true);
    updateDishInfo(0);
  }

  /* ==========================================================================
     4. SECTION 2 — #build-table ("Set Your Own Table")
     ========================================================================== */
  function initTableBuilder() {
    const tabsEl = $("#builder-tabs");
    const listEl = $("#builder-list");
    const platesEl = $("#builder-plates");
    const emptyHint = $("#builder-empty-hint");
    const countEl = $("#builder-count");
    const itemsEl = $("#builder-items");
    const totalEl = $("#builder-total");
    const bookBtn = $("#builder-book-btn");
    const waBtn = $("#builder-wa-btn");

    if (!tabsEl || !listEl || !platesEl) return;

    const categories = DATA.menuCategories || [];
    const allItems = DATA.menuItems || [];
    let activeCatId = categories[0]?.id || "appetizers";

    // Pre-computed radial/grid table placement spots (% coordinates inside round table)
    const tableSpots = [
      { x: 50, y: 50, rot: -4 },
      { x: 31, y: 34, rot: 8 },
      { x: 69, y: 34, rot: -9 },
      { x: 30, y: 66, rot: -6 },
      { x: 70, y: 66, rot: 7 },
      { x: 50, y: 22, rot: 4 },
      { x: 20, y: 50, rot: -10 },
      { x: 80, y: 50, rot: 9 },
      { x: 50, y: 78, rot: -5 },
      { x: 38, y: 48, rot: 6 },
      { x: 62, y: 48, rot: -7 },
      { x: 50, y: 36, rot: 3 }
    ];
    const plateNodes = new Map();

    function renderTabs() {
      tabsEl.innerHTML = "";
      const frag = document.createDocumentFragment();
      categories.forEach((cat) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "builder-tab" + (cat.id === activeCatId ? " is-active" : "");
        btn.setAttribute("role", "tab");
        btn.setAttribute("aria-selected", cat.id === activeCatId ? "true" : "false");
        btn.dataset.category = cat.id;
        btn.textContent = cat.label;
        btn.addEventListener("click", () => {
          activeCatId = cat.id;
          renderTabs();
          renderDishList();
        });
        frag.appendChild(btn);
      });
      tabsEl.appendChild(frag);
    }

    function renderDishList() {
      const catItems = allItems.filter((item) => item.category === activeCatId);
      listEl.innerHTML = "";
      const frag = document.createDocumentFragment();

      catItems.forEach((item) => {
        const qty = order[item.id] || 0;
        const row = document.createElement("div");
        row.className = "builder-dish-row" + (qty > 0 ? " is-selected" : "");
        row.dataset.id = item.id;
        row.innerHTML = `
          <img class="builder-dish-thumb" src="${escapeHTML(item.thumb)}" alt="${escapeHTML(item.name)}" width="58" height="58" loading="lazy" decoding="async">
          <div class="builder-dish-meta">
            <div class="builder-dish-title">
              <span class="diet-dot ${item.veg ? "is-veg" : "is-nonveg"}" title="${item.veg ? "Vegetarian" : "Non-Vegetarian"}" aria-label="${item.veg ? "Vegetarian" : "Non-Vegetarian"}"></span>
              <span>${escapeHTML(item.name)}</span>
            </div>
            <p class="builder-dish-desc">${escapeHTML(item.description)}</p>
          </div>
          <span class="builder-dish-price">${formatINR(item.price)}</span>
          <button type="button" class="builder-add-btn" data-id="${escapeHTML(item.id)}" aria-label="Add ${escapeHTML(item.name)} to table">
            ${qty > 0 ? `+` : "+"}
          </button>
        `;
        frag.appendChild(row);
      });

      listEl.appendChild(frag);
    }

    listEl.addEventListener("click", (e) => {
      const btn = e.target.closest(".builder-add-btn");
      if (!btn) return;
      adjustOrderItem(btn.dataset.id, 1);
    });

    function reassignPlateSpots() {
      let idx = 0;
      plateNodes.forEach((plateEl) => {
        const spot = tableSpots[idx % tableSpots.length];
        plateEl.style.left = `${spot.x}%`;
        plateEl.style.top = `${spot.y}%`;
        plateEl.style.setProperty("--plate-rot", `${spot.rot}deg`);
        idx++;
      });
    }

    function syncPlates(changedId, delta) {
      if (changedId) {
        const qty = order[changedId] || 0;
        const item = catalogById.get(changedId);
        let plateEl = plateNodes.get(changedId);

        if (qty <= 0 && plateEl) {
          plateEl.remove();
          plateNodes.delete(changedId);
          reassignPlateSpots();
        } else if (qty > 0 && item) {
          if (!plateEl) {
            plateEl = document.createElement("div");
            plateEl.className = "dropped-plate";
            plateEl.dataset.id = changedId;
            plateEl.title = item.name;
            const img = document.createElement("img");
            img.alt = item.name;
            img.width = 96;
            img.height = 96;
            loadProgressiveImage(img, item.thumb, item.image);
            plateEl.appendChild(img);

            const badge = document.createElement("span");
            badge.className = "plate-qty-badge";
            badge.hidden = qty <= 1;
            badge.textContent = `×${qty}`;
            plateEl.appendChild(badge);

            platesEl.appendChild(plateEl);
            plateNodes.set(changedId, plateEl);
            reassignPlateSpots();
          } else {
            const badge = $(".plate-qty-badge", plateEl);
            if (badge) {
              badge.hidden = qty <= 1;
              badge.textContent = `×${qty}`;
            }
          }

          if (delta > 0) {
            plateEl.classList.remove("is-bouncing");
            void plateEl.offsetWidth;
            plateEl.classList.add("is-bouncing");
          }
        }
      }

      if (emptyHint) {
        emptyHint.hidden = plateNodes.size > 0;
      }
    }

    function syncTicket(summary) {
      if (countEl) {
        countEl.textContent =
          summary.totalCount === 1 ? "1 item" : `${summary.totalCount} items`;
      }
      if (totalEl) {
        totalEl.textContent = formatINR(summary.totalPrice);
      }
      if (!itemsEl) return;

      if (!summary.entries.length) {
        itemsEl.innerHTML = `<li class="builder-items-empty">No dishes selected yet.</li>`;
        return;
      }

      const frag = document.createDocumentFragment();
      summary.entries.forEach(({ item, qty, subtotal }) => {
        const li = document.createElement("li");
        li.className = "ticket-line";
        li.innerHTML = `
          <span class="ticket-line-name">${escapeHTML(item.name)}</span>
          <div class="ticket-line-controls">
            <button type="button" class="qty-btn" data-id="${escapeHTML(item.id)}" data-delta="-1" aria-label="Decrease ${escapeHTML(item.name)}">&minus;</button>
            <span class="qty-val">${qty}</span>
            <button type="button" class="qty-btn" data-id="${escapeHTML(item.id)}" data-delta="1" aria-label="Increase ${escapeHTML(item.name)}">+</button>
          </div>
          <span class="ticket-line-price">${formatINR(subtotal)}</span>
        `;
        frag.appendChild(li);
      });
      itemsEl.innerHTML = "";
      itemsEl.appendChild(frag);
    }

    itemsEl?.addEventListener("click", (e) => {
      const btn = e.target.closest(".qty-btn");
      if (!btn) return;
      adjustOrderItem(btn.dataset.id, Number(btn.dataset.delta) || 0);
    });

    onOrderChange((summary, changedId, delta) => {
      syncPlates(changedId, delta);
      syncTicket(summary);
      renderDishList();
    });

    if (bookBtn) {
      bookBtn.addEventListener("click", () => {
        const bookingSection = $("#booking");
        if (bookingSection) {
          bookingSection.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth" });
        }
      });
    }

    if (waBtn) {
      waBtn.addEventListener("click", () => {
        const summary = getOrderSummary();
        const phone = DATA.brand?.whatsappNumber || "15551234567";
        const lines = summary.entries.length
          ? summary.entries.map(
              ({ item, qty, subtotal }) => `• ${qty}× ${item.name} — ${formatINR(subtotal)}`
            )
          : ["• No dishes selected yet (General Table Inquiry)"];
        const msg = [
          `Hello ${DATA.brand?.name || "NOCTURNE"}, I would like to pre-order for my table:`,
          "",
          ...lines,
          "",
          `Estimated Total: ${formatINR(summary.totalPrice)}`
        ].join("\n");
        window.open(`https://wa.me/${phone}?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
      });
    }

    renderTabs();
    renderDishList();
    syncTicket(getOrderSummary());
  }

  /* ==========================================================================
     5. SECTION 3 — #kitchen (Curated Combos)
     ========================================================================== */
  function initKitchenCombos() {
    const container = $("#kitchen-combos");
    const combos = DATA.kitchenShowcase?.combos;
    if (!container || !Array.isArray(combos)) return;

    const frag = document.createDocumentFragment();
    combos.forEach((combo) => {
      const card = document.createElement("article");
      card.className = "combo-card";
      card.innerHTML = `
        <div class="combo-media">
          <img src="${escapeHTML(combo.thumb)}" alt="${escapeHTML(combo.title)}" loading="lazy" decoding="async">
          <span class="combo-tag">${escapeHTML(combo.tag)}</span>
          <span class="combo-rating" aria-label="Rated ${escapeHTML(combo.rating)} out of 5">&#9733; ${escapeHTML(combo.rating)}</span>
        </div>
        <div class="combo-body">
          <h4 class="combo-title">${escapeHTML(combo.title)}</h4>
          <p class="combo-desc">${escapeHTML(combo.description)}</p>
          <div class="combo-prices">
            <del>${formatINR(combo.originalPrice)}</del>
            <strong class="combo-price">${formatINR(combo.price)}</strong>
            <span class="combo-savings">Save ${formatINR(combo.savings)}</span>
          </div>
          <button type="button" class="btn-primary combo-add-btn" data-combo-id="${escapeHTML(combo.id)}">Add combo to table</button>
        </div>
      `;
      const img = $("img", card);
      loadProgressiveImage(img, combo.thumb, combo.image);
      frag.appendChild(card);
    });

    container.innerHTML = "";
    container.appendChild(frag);

    container.addEventListener("click", (e) => {
      const btn = e.target.closest(".combo-add-btn");
      if (!btn) return;
      const comboId = btn.dataset.comboId;
      adjustOrderItem(comboId, 1);

      btn.textContent = "Added to table ✓";
      btn.classList.add("is-added");
      window.clearTimeout(btn._resetTimer);
      btn._resetTimer = window.setTimeout(() => {
        btn.textContent = "Add combo to table";
        btn.classList.remove("is-added");
      }, 1500);
    });
  }

  /* ==========================================================================
     6. SECTION 4 — #dining (Interactive Dining Strips)
     ========================================================================== */
  function initDiningStrips() {
    const container = $("#dining-strips");
    const stripsData = DATA.diningStrips;
    if (!container || !Array.isArray(stripsData)) return;

    const frag = document.createDocumentFragment();
    stripsData.forEach((strip, idx) => {
      const article = document.createElement("article");
      article.className = "dining-strip" + (idx === 0 ? " is-open" : "");
      article.setAttribute("role", "listitem");
      article.setAttribute("tabindex", "0");
      article.dataset.index = String(idx);
      article.innerHTML = `
        <img class="strip-bg" src="${escapeHTML(strip.thumb)}" alt="${escapeHTML(strip.title)}" loading="lazy" decoding="async">
        <div class="strip-scrim" aria-hidden="true"></div>
        <span class="strip-vertical-label" aria-hidden="true">${escapeHTML(strip.title)}</span>
        <div class="strip-content">
          <h3>${escapeHTML(strip.title)}</h3>
          <p>${escapeHTML(strip.description)}</p>
          <span class="strip-meta">${escapeHTML(strip.subtitle)} · ${escapeHTML(strip.capacity)}</span>
        </div>
      `;
      loadProgressiveImage($("img", article), strip.thumb, strip.image);
      frag.appendChild(article);
    });

    container.innerHTML = "";
    container.appendChild(frag);

    const strips = $$(".dining-strip", container);
    let activeIdx = 0;
    let tapLocked = false;
    let tapScrollY = 0;

    function openStrip(index) {
      if (index === activeIdx && strips[index]?.classList.contains("is-open")) return;
      activeIdx = index;
      strips.forEach((el, i) => {
        el.classList.toggle("is-open", i === index);
      });
    }

    strips.forEach((strip, idx) => {
      strip.addEventListener("pointerenter", () => {
        if (window.innerWidth > 768) {
          openStrip(idx);
        }
      });

      strip.addEventListener("focus", () => {
        openStrip(idx);
      });

      strip.addEventListener("click", () => {
        openStrip(idx);
        if (window.innerWidth <= 768) {
          tapScrollY = window.scrollY;
          tapLocked = true;
        }
      });

      strip.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openStrip(idx);
        }
      });
    });

    let scrollTicking = false;
    window.addEventListener(
      "scroll",
      () => {
        if (window.innerWidth > 768 || !visibility.dining) return;
        if (tapLocked) {
          if (Math.abs(window.scrollY - tapScrollY) > window.innerHeight / 3) {
            tapLocked = false;
          } else {
            return;
          }
        }
        if (scrollTicking) return;
        scrollTicking = true;
        window.requestAnimationFrame(() => {
          scrollTicking = false;
          if (window.innerWidth > 768 || tapLocked) return;
          const targetY = window.innerHeight * 0.55;
          let bestIdx = activeIdx;
          let bestDist = Infinity;
          for (let i = 0; i < strips.length; i++) {
            const rect = strips[i].getBoundingClientRect();
            const center = rect.top + rect.height / 2;
            const dist = Math.abs(center - targetY);
            if (dist < bestDist) {
              bestDist = dist;
              bestIdx = i;
            }
          }
          openStrip(bestIdx);
        });
      },
      { passive: true }
    );
  }

  /* ==========================================================================
     7. SECTION 5 — #drinks (Typewriter + Pinned Horizontal Reel + Jelly Ribbon)
     ========================================================================== */
  function initDrinksSection() {
    const pinWrap = $("#drinks-pin-wrap");
    const typewriterEl = $("#drinks-typewriter");
    const track = $("#drinks-track");
    const viewport = $(".drinks-viewport");
    const progressFill = $("#drinks-progress-fill");
    const counterEl = $("#drinks-counter");
    const drinksSection = $("#drinks");

    // Ensure .drinks-sticky wrapper exists inside #drinks-pin-wrap for sticky pinning
    if (pinWrap && !$(".drinks-sticky", pinWrap)) {
      const sticky = document.createElement("div");
      sticky.className = "drinks-sticky";
      while (pinWrap.firstChild) {
        sticky.appendChild(pinWrap.firstChild);
      }
      pinWrap.appendChild(sticky);
    }

    const drinks = DATA.drinksReel?.drinks || [];
    if (track && drinks.length) {
      const frag = document.createDocumentFragment();
      drinks.forEach((drink) => {
        const card = document.createElement("article");
        card.className = "drink-card";
        card.setAttribute("role", "listitem");
        card.innerHTML = `
          <div class="drink-card-media">
            <img src="${escapeHTML(drink.thumb)}" alt="${escapeHTML(drink.name)}" loading="lazy" decoding="async">
            <span class="drink-num">${escapeHTML(drink.num)}</span>
          </div>
          <div class="drink-card-body">
            <h3>${escapeHTML(drink.name)}</h3>
            <p>${escapeHTML(drink.notes)}</p>
            <span class="drink-price">${formatINR(drink.price)}</span>
          </div>
        `;
        loadProgressiveImage($("img", card), drink.thumb, drink.image);
        frag.appendChild(card);
      });
      track.innerHTML = "";
      track.appendChild(frag);
    }

    // Typewriter effect
    if (typewriterEl && DATA.drinksReel) {
      const adjectives = DATA.drinksReel.adjectives || [];
      const finalText = DATA.drinksReel.finalStatement || "Crafted for the Night.";

      if (prefersReducedMotion) {
        typewriterEl.textContent = finalText;
      } else {
        let started = false;
        const runTypewriter = async () => {
          if (started) return;
          started = true;
          const sleep = (ms) => new Promise((r) => window.setTimeout(r, ms));
          const typeWord = async (text, speed = 58) => {
            for (let i = 1; i <= text.length; i++) {
              typewriterEl.textContent = text.slice(0, i);
              await sleep(speed);
            }
          };
          const eraseWord = async (text, speed = 34) => {
            for (let i = text.length - 1; i >= 0; i--) {
              typewriterEl.textContent = text.slice(0, i);
              await sleep(speed);
            }
          };

          for (let idx = 0; idx < adjectives.length; idx++) {
            const word = `${adjectives[idx]}.`;
            await typeWord(word, 56);
            await sleep(680);
            await eraseWord(word, 30);
            await sleep(140);
          }
          await typeWord(finalText, 52);
          typewriterEl.classList.add("is-complete");
        };

        if ("IntersectionObserver" in window && drinksSection) {
          const io = new IntersectionObserver(
            (entries, obs) => {
              if (entries.some((e) => e.isIntersecting)) {
                obs.disconnect();
                runTypewriter();
              }
            },
            { threshold: 0.2 }
          );
          io.observe(drinksSection);
        } else {
          runTypewriter();
        }
      }
    }

    // Pinned horizontal scroll reel
    if (pinWrap && track && viewport && drinks.length) {
      onLayoutRecalc(() => {
        const vw = viewport.clientWidth || window.innerWidth;
        const maxX = Math.max(0, track.scrollWidth - vw);
        const hold = Math.round(Math.min(240, window.innerHeight * 0.22));
        const pinHeight = window.innerHeight + maxX + hold * 2;
        pinWrap.style.height = `${pinHeight}px`;

        layoutCache.drinks.top = measureDocTop(pinWrap);
        layoutCache.drinks.height = pinHeight;
        layoutCache.drinks.maxX = maxX;
        layoutCache.drinks.hold = hold;
      });

      let currentX = 0;
      let targetX = 0;
      let currentTilt = 0;
      let lastCounterText = "";
      let lastProgress = -1;
      let reelRaf = 0;

      function computeTargetFromScroll() {
        const { top, maxX, hold } = layoutCache.drinks;
        if (maxX <= 0) return { x: 0, progress: 0 };
        const scrolled = window.scrollY - top;
        const p = clamp((scrolled - hold) / maxX, 0, 1);
        return { x: -p * maxX, progress: p };
      }

      function renderReel(immediate = false) {
        const { x, progress } = computeTargetFromScroll();
        targetX = x;

        if (immediate || prefersReducedMotion) {
          currentX = targetX;
          currentTilt = 0;
        } else {
          const dx = targetX - currentX;
          currentX += dx * 0.16;
          const desiredTilt = clamp(dx * 0.06, -5.5, 5.5);
          currentTilt += (desiredTilt - currentTilt) * 0.2;
        }

        track.style.transform = `translate3d(${currentX.toFixed(2)}px, 0, 0)`;
        track.style.setProperty("--tilt", `${currentTilt.toFixed(2)}deg`);

        if (progressFill && Math.abs(progress - lastProgress) > 0.001) {
          lastProgress = progress;
          progressFill.style.width = `${(progress * 100).toFixed(2)}%`;
        }

        if (counterEl) {
          const activeIdx = Math.min(
            drinks.length - 1,
            Math.round(progress * (drinks.length - 1))
          );
          const text = `${String(activeIdx + 1).padStart(2, "0")} / ${String(drinks.length).padStart(2, "0")}`;
          if (text !== lastCounterText) {
            lastCounterText = text;
            counterEl.textContent = text;
          }
        }
      }

      function tickReel() {
        if (!visibility.drinks && Math.abs(targetX - currentX) < 0.2) {
          reelRaf = 0;
          return;
        }
        renderReel(false);
        const settled =
          Math.abs(targetX - currentX) < 0.15 && Math.abs(currentTilt) < 0.04;
        if (settled) {
          currentX = targetX;
          currentTilt = 0;
          renderReel(true);
          reelRaf = 0;
          return;
        }
        reelRaf = window.requestAnimationFrame(tickReel);
      }

      function wakeReel() {
        if (prefersReducedMotion) {
          renderReel(true);
          return;
        }
        if (!reelRaf && visibility.drinks) {
          reelRaf = window.requestAnimationFrame(tickReel);
        }
      }

      window.addEventListener("scroll", wakeReel, { passive: true });
      document.addEventListener("nocturne:visibility", (e) => {
        if (e.detail && e.detail.key === "drinks" && e.detail.visible) {
          renderReel(true);
        }
      });
    }

    // Mouse-reactive wavy SVG jelly ribbon
    const svg = $("#jelly-ribbon-svg");
    const jellyPath = $("#jelly-path");
    const strokePath = $(".jelly-ribbon-stroke", svg || document);
    const textPath = $("#jelly-text-path");

    if (svg && jellyPath && textPath) {
      const baseText =
        DATA.drinksReel?.ribbonText ||
        "NOCTURNE MIXOLOGY · MIDNIGHT MANHATTAN · GOLDEN HOUR · CRIMSON SMOKE · ";
      textPath.textContent = baseText + baseText + baseText;

      const numPoints = 22;
      const startX = -40;
      const endX = 1480;
      const points = [];
      for (let i = 0; i < numPoints; i++) {
        const x = startX + ((endX - startX) * i) / (numPoints - 1);
        points.push({ x, y: 80, vy: 0 });
      }

      let pointerActive = false;
      let pointerSvgX = 720;
      let pointerSvgY = 80;
      let cachedSvgRect = null;
      let textOffsetPct = 0;
      let ribbonRaf = 0;

      onLayoutRecalc(() => {
        cachedSvgRect = svg.getBoundingClientRect();
      });

      svg.addEventListener("pointerenter", () => {
        cachedSvgRect = svg.getBoundingClientRect();
        pointerActive = true;
      });

      svg.addEventListener("pointermove", (e) => {
        if (!cachedSvgRect) cachedSvgRect = svg.getBoundingClientRect();
        const w = cachedSvgRect.width || 1440;
        const h = cachedSvgRect.height || 160;
        pointerSvgX = ((e.clientX - cachedSvgRect.left) / w) * 1440;
        pointerSvgY = ((e.clientY - cachedSvgRect.top) / h) * 160;
        pointerActive = true;
      });

      svg.addEventListener("pointerleave", () => {
        pointerActive = false;
      });

      function buildSmoothPath(pts) {
        let d = `M${pts[0].x.toFixed(1)},${pts[0].y.toFixed(1)}`;
        for (let i = 1; i < pts.length - 1; i++) {
          const xc = (pts[i].x + pts[i + 1].x) * 0.5;
          const yc = (pts[i].y + pts[i + 1].y) * 0.5;
          d += ` Q${pts[i].x.toFixed(1)},${pts[i].y.toFixed(1)} ${xc.toFixed(1)},${yc.toFixed(1)}`;
        }
        const last = pts[pts.length - 1];
        d += ` T${last.x.toFixed(1)},${last.y.toFixed(1)}`;
        return d;
      }

      function tickRibbon(now) {
        if (!visibility.jelly || document.hidden || prefersReducedMotion) {
          ribbonRaf = 0;
          return;
        }
        const t = now * 0.002;
        for (let i = 0; i < numPoints; i++) {
          const p = points[i];
          let targetY = 80 + Math.sin(i * 0.48 + t) * 24;
          if (pointerActive) {
            const dx = p.x - pointerSvgX;
            const dist = Math.abs(dx);
            if (dist < 260) {
              const influence = 1 - dist / 260;
              const pull = (pointerSvgY - 80) * 0.9 * influence * influence;
              targetY += clamp(pull, -42, 42);
            }
          }
          const force = (targetY - p.y) * 0.16;
          p.vy = (p.vy + force) * 0.82;
          p.y += p.vy;
        }

        const d = buildSmoothPath(points);
        jellyPath.setAttribute("d", d);
        if (strokePath) strokePath.setAttribute("d", d);

        textOffsetPct = (textOffsetPct - 0.045) % 33.333;
        textPath.setAttribute("startOffset", `${textOffsetPct.toFixed(2)}%`);

        ribbonRaf = window.requestAnimationFrame(tickRibbon);
      }

      function startRibbon() {
        if (!ribbonRaf && visibility.jelly && !document.hidden && !prefersReducedMotion) {
          ribbonRaf = window.requestAnimationFrame(tickRibbon);
        }
      }

      document.addEventListener("nocturne:visibility", (e) => {
        if (e.detail && e.detail.key === "jelly" && e.detail.visible) startRibbon();
      });
      document.addEventListener("visibilitychange", startRibbon);
      startRibbon();
    }
  }

  /* ==========================================================================
     8. SECTION 6 — #offers (Promo Offers Slider)
     ========================================================================== */
  function initOffersSlider() {
    const track = $("#offers-track");
    const dotsEl = $("#offers-dots");
    const prevBtn = $("#offers-prev");
    const nextBtn = $("#offers-next");
    const viewport = $(".offers-viewport");
    const offers = DATA.offers || [];

    if (!track || !offers.length) return;

    const slideFrag = document.createDocumentFragment();
    const dotFrag = document.createDocumentFragment();

    offers.forEach((offer, idx) => {
      const slide = document.createElement("article");
      slide.className = "offer-card" + (idx === 0 ? " is-active" : "");
      slide.dataset.index = String(idx);
      slide.innerHTML = `
        <div class="offer-media">
          <img src="${escapeHTML(offer.thumb)}" alt="${escapeHTML(offer.title)}" loading="lazy" decoding="async">
        </div>
        <div class="offer-body">
          <span class="offer-badge">${escapeHTML(offer.badge)}</span>
          <h3>${escapeHTML(offer.title)}</h3>
          <p class="offer-subtitle">${escapeHTML(offer.subtitle)}</p>
          <p class="offer-desc">${escapeHTML(offer.description)}</p>
          <div class="offer-meta">
            <span class="offer-code">Code: <strong>${escapeHTML(offer.code)}</strong></span>
            <span class="offer-valid">${escapeHTML(offer.validDays)}</span>
          </div>
          <a href="#booking" class="btn-primary offer-cta">${escapeHTML(offer.ctaText || "Reserve Now")}</a>
        </div>
      `;
      loadProgressiveImage($("img", slide), offer.thumb, offer.image);
      slideFrag.appendChild(slide);

      if (dotsEl) {
        const dot = document.createElement("button");
        dot.type = "button";
        dot.className = "offer-dot" + (idx === 0 ? " is-active" : "");
        dot.setAttribute("role", "tab");
        dot.setAttribute("aria-selected", idx === 0 ? "true" : "false");
        dot.setAttribute("aria-label", `Show offer ${idx + 1}: ${offer.title}`);
        dot.dataset.index = String(idx);
        dotFrag.appendChild(dot);
      }
    });

    track.innerHTML = "";
    track.appendChild(slideFrag);
    if (dotsEl) {
      dotsEl.innerHTML = "";
      dotsEl.appendChild(dotFrag);
    }

    const slides = $$(".offer-card", track);
    const dots = dotsEl ? $$(".offer-dot", dotsEl) : [];
    let current = 0;

    function goTo(index, immediate = false) {
      current = ((index % offers.length) + offers.length) % offers.length;
      track.style.transition =
        immediate || prefersReducedMotion
          ? "none"
          : "transform 0.55s cubic-bezier(0.22, 1, 0.36, 1)";
      track.style.transform = `translate3d(-${current * 100}%, 0, 0)`;

      slides.forEach((s, i) => s.classList.toggle("is-active", i === current));
      dots.forEach((d, i) => {
        d.classList.toggle("is-active", i === current);
        d.setAttribute("aria-selected", i === current ? "true" : "false");
      });
    }

    prevBtn?.addEventListener("click", () => goTo(current - 1));
    nextBtn?.addEventListener("click", () => goTo(current + 1));
    dotsEl?.addEventListener("click", (e) => {
      const dot = e.target.closest(".offer-dot");
      if (!dot) return;
      goTo(Number(dot.dataset.index) || 0);
    });

    // Touch / pointer swipe
    const dragTarget = viewport || track;
    let dragging = false;
    let startX = 0;
    let deltaX = 0;

    dragTarget.addEventListener("pointerdown", (e) => {
      if (e.target.closest("a, button")) return;
      dragging = true;
      startX = e.clientX;
      deltaX = 0;
      track.style.transition = "none";
      try {
        dragTarget.setPointerCapture(e.pointerId);
      } catch (_) {}
    });

    dragTarget.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      deltaX = e.clientX - startX;
      const width = dragTarget.clientWidth || 1;
      const pct = -current * 100 + (deltaX / width) * 100;
      track.style.transform = `translate3d(${pct.toFixed(2)}%, 0, 0)`;
    });

    const endSwipe = (e) => {
      if (!dragging) return;
      dragging = false;
      try {
        if (dragTarget.hasPointerCapture(e.pointerId)) {
          dragTarget.releasePointerCapture(e.pointerId);
        }
      } catch (_) {}
      const threshold = Math.min(80, (dragTarget.clientWidth || 300) * 0.18);
      if (deltaX < -threshold) {
        goTo(current + 1);
      } else if (deltaX > threshold) {
        goTo(current - 1);
      } else {
        goTo(current);
      }
    };

    dragTarget.addEventListener("pointerup", endSwipe);
    dragTarget.addEventListener("pointercancel", endSwipe);

    goTo(0, true);
  }

  /* ==========================================================================
     9. SECTION 7 — #menu-book (Scroll-Driven 3D Menu Book)
     ========================================================================== */
  function initMenuBook() {
    const pinWrap = $("#book-pin-wrap");
    const book3d = $("#book-3d");
    const coverFront = $(".book-cover-front", book3d || document);
    const leavesContainer = $("#book-leaves");
    const chaptersNav = $("#book-chapters");

    const chapters = DATA.menuChapters || DATA.menuCategories || [];
    const allItems = DATA.menuItems || [];
    if (!pinWrap || !book3d || !leavesContainer || !chapters.length) return;

    function getChapterPhoto(chapter, items) {
      if (chapter.image) return chapter.image;
      if (chapter.id === "sommelier") {
        const reserve = items.find((i) => i.id === "sommelier-reserve-flight");
        if (reserve) return reserve.image;
      }
      return items[0]?.image || "assets/full/grand-dining-hall.webp";
    }

    function renderPhotoFaceHTML(chapter, items, idx) {
      const photo = getChapterPhoto(chapter, items);
      return `
        <div class="leaf-photo-page">
          <img src="${escapeHTML(photo)}" alt="${escapeHTML(chapter.label)}" loading="lazy" decoding="async">
          <div class="chapter-title-overlay">
            <span class="chapter-num">Chapter ${String(idx + 1).padStart(2, "0")}</span>
            <h3>${escapeHTML(chapter.label)}</h3>
            <p>${escapeHTML(chapter.subtitle || "")}</p>
          </div>
        </div>
      `;
    }

    function renderMenuFaceHTML(chapter, items, idx) {
      const rows = items
        .map(
          (item) => `
          <li class="menu-entry">
            <div class="menu-entry-head">
              <span class="diet-dot ${item.veg ? "is-veg" : "is-nonveg"}" aria-label="${item.veg ? "Vegetarian" : "Non-Vegetarian"}"></span>
              <span class="menu-entry-name">${escapeHTML(item.name)}</span>
              <span class="menu-leader" aria-hidden="true"></span>
              <span class="menu-entry-price">${formatINR(item.price)}</span>
            </div>
            <p class="menu-entry-desc">${escapeHTML(item.description)}</p>
          </li>
        `
        )
        .join("");

      return `
        <div class="leaf-menu-page">
          <div class="leaf-menu-header">
            <span>Chapter ${String(idx + 1).padStart(2, "0")} · ${escapeHTML(chapter.subtitle || "")}</span>
            <h4>${escapeHTML(chapter.label)}</h4>
          </div>
          <ul class="leaf-menu-list">${rows}</ul>
          <div class="leaf-menu-footer">
            <span>NOCTURNE</span>
            <span>${String(idx + 1).padStart(2, "0")} / ${String(chapters.length).padStart(2, "0")}</span>
          </div>
        </div>
      `;
    }

    // Build leaves:
    // Spread k (0..N-1): Left = Chapter k Photo (on back of Leaf k, where Leaf 0 is Front Cover),
    // Right = Chapter k Menu (on front of Leaf k+1).
    const chapterData = chapters.map((ch) => {
      const items = allItems.filter((item) => item.category === ch.id);
      return { ch, items };
    });

    leavesContainer.innerHTML = "";
    const leafEls = [];

    // Leaf 0 = Front cover leaf (front face mirrors cover/title, back face = Chapter 0 Photo)
    // Leaves 1..N-1 = front face Chapter (i-1) Menu, back face Chapter i Photo
    // Leaf N = front face Chapter (N-1) Menu, back face Endpaper
    const totalLeaves = chapterData.length + 1; // 6 leaves for 5 chapters -> 5 turns open all 5 spreads
    const totalTurns = chapterData.length; // 5 turns: turn 0 opens cover to Spread 0; turns 1..4 flip to Spreads 1..4

    for (let i = 0; i < totalLeaves; i++) {
      const leaf = document.createElement("div");
      leaf.className = "book-leaf is-flat";
      leaf.dataset.leaf = String(i);
      leaf.style.zIndex = String(totalLeaves - i);

      let frontHTML = "";
      let backHTML = "";

      if (i === 0) {
        frontHTML = `
          <div class="leaf-cover-inner">
            <span class="book-cover-monogram">N</span>
            <span class="book-cover-title">NOCTURNE</span>
            <span class="book-cover-sub">EVENING FOLIO</span>
          </div>
        `;
        backHTML = renderPhotoFaceHTML(chapterData[0].ch, chapterData[0].items, 0);
      } else if (i < chapterData.length) {
        frontHTML = renderMenuFaceHTML(chapterData[i - 1].ch, chapterData[i - 1].items, i - 1);
        backHTML = renderPhotoFaceHTML(chapterData[i].ch, chapterData[i].items, i);
      } else {
        frontHTML = renderMenuFaceHTML(chapterData[i - 1].ch, chapterData[i - 1].items, i - 1);
        backHTML = `
          <div class="leaf-menu-page leaf-colophon">
            <span class="book-cover-monogram">N</span>
            <h4>NOCTURNE</h4>
            <p>123 Nightfall Avenue · Metropolis</p>
          </div>
        `;
      }

      leaf.innerHTML = `
        <div class="leaf-face leaf-front">${frontHTML}</div>
        <div class="leaf-face leaf-back">${backHTML}</div>
      `;
      leavesContainer.appendChild(leaf);
      leafEls.push(leaf);
    }

    // Quick-jump chapter chips
    let chapterChips = [];
    if (chaptersNav) {
      const chipFrag = document.createDocumentFragment();
      chapterData.forEach(({ ch }, idx) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "chapter-chip" + (idx === 0 ? " is-active" : "");
        btn.dataset.chapter = String(idx);
        btn.textContent = ch.label;
        chipFrag.appendChild(btn);
      });
      chaptersNav.innerHTML = "";
      chaptersNav.appendChild(chipFrag);
      chapterChips = $$(".chapter-chip", chaptersNav);
    }

    onLayoutRecalc(() => {
      const vh = window.innerHeight;
      const isMob = window.innerWidth <= 768;
      // Desktop: viewport * (1 + totalLeaves * 0.8); Mobile: compact height with zero dead whitespace
      const height = isMob
        ? Math.round(Math.max(540, vh * (0.95 + totalTurns * 0.42)))
        : Math.round(vh * (1 + totalLeaves * 0.8));
      pinWrap.style.height = `${height}px`;
      layoutCache.book.top = measureDocTop(pinWrap);
      layoutCache.book.height = height;
      layoutCache.book.totalTurns = totalTurns;
      layoutCache.book.halfWidth = Math.round((book3d.clientWidth || 380) * 0.5);
    });

    function getSpreadScrollY(chapterIdx) {
      const { top, height } = layoutCache.book;
      const scrollSpan = Math.max(1, height - window.innerHeight);
      // Turn 0 = 0..1/totalTurns (so Spread 0 is settled at progress = 1/totalTurns)
      const targetProgress = clamp((chapterIdx + 1) / totalTurns, 0, 1);
      // Slight hold at end
      return Math.round(top + targetProgress * scrollSpan * 0.92);
    }

    chaptersNav?.addEventListener("click", (e) => {
      const chip = e.target.closest(".chapter-chip");
      if (!chip) return;
      const idx = Number(chip.dataset.chapter) || 0;
      const y = getSpreadScrollY(idx);
      window.scrollTo({ top: y, behavior: prefersReducedMotion ? "auto" : "smooth" });
    });

    let lastActiveChapter = -1;
    let bookRaf = 0;

    function updateBookFromScroll() {
      const { top, height } = layoutCache.book;
      const scrollSpan = Math.max(1, height - window.innerHeight);
      const rawP = clamp((window.scrollY - top) / (scrollSpan * 0.92), 0, 1);
      const scaled = rawP * totalTurns;

      if (layoutCache.isMobile) {
        // Mobile single-page clean view: zero 3D off-screen flip, show active leaf cleanly
        book3d.style.setProperty("--book-shift", "0px");
        const activeLeafIdx = clamp(Math.round(scaled), 0, totalLeaves - 1);
        if (coverFront) {
          coverFront.style.transform = "none";
          coverFront.style.opacity = activeLeafIdx === 0 ? "1" : "0";
          coverFront.style.pointerEvents = activeLeafIdx === 0 ? "auto" : "none";
          coverFront.style.zIndex = activeLeafIdx === 0 ? "10" : "0";
        }
        for (let i = 0; i < totalLeaves; i++) {
          const leaf = leafEls[i];
          const isActive = i === activeLeafIdx;
          leaf.classList.add("is-flat");
          leaf.style.transform = "none";
          leaf.style.opacity = isActive ? "1" : "0";
          leaf.style.pointerEvents = isActive ? "auto" : "none";
          leaf.style.zIndex = isActive ? "9" : "1";
          leaf.style.setProperty("--shade", "0");
        }
        const activeChapter = clamp(activeLeafIdx - 1, 0, chapters.length - 1);
        if (activeChapter !== lastActiveChapter) {
          lastActiveChapter = activeChapter;
          chapterChips.forEach((chip, idx) => {
            chip.classList.toggle("is-active", idx === activeChapter);
          });
        }
        return;
      }

      // Desktop 3D book mode
      const openFactor = clamp(scaled, 0, 1);
      const halfBookW = layoutCache.book.halfWidth || 190;
      const shiftPx = Math.round(halfBookW * openFactor);
      book3d.style.setProperty("--book-shift", `${shiftPx}px`);

      // Sync front cover with Leaf 0 turn
      const t0 = clamp(scaled, 0, 1);
      if (coverFront) {
        const coverAngle = -180 * t0;
        coverFront.style.opacity = "1";
        coverFront.style.pointerEvents = "";
        coverFront.style.transform = `rotateY(${coverAngle.toFixed(2)}deg)`;
        coverFront.classList.toggle("is-flat", t0 === 0 || t0 === 1);
        coverFront.style.zIndex = t0 > 0.5 ? "1" : String(totalLeaves + 2);
      }

      for (let i = 0; i < totalLeaves; i++) {
        const leaf = leafEls[i];
        leaf.style.opacity = "1";
        leaf.style.pointerEvents = "";
        const t = i < totalTurns ? clamp(scaled - i, 0, 1) : 0;
        const isFlat = t <= 0.001 || t >= 0.999;
        const cleanT = t <= 0.001 ? 0 : t >= 0.999 ? 1 : t;

        leaf.classList.toggle("is-flat", isFlat);
        const angle = -180 * cleanT;
        const lift = Math.sin(Math.PI * cleanT);
        const shade = (lift * 0.35).toFixed(3);

        leaf.style.transform = isFlat
          ? `rotateY(${angle}deg)`
          : `rotateY(${angle.toFixed(2)}deg) translateZ(${(lift * 14).toFixed(1)}px)`;
        leaf.style.setProperty("--shade", shade);
        leaf.style.zIndex =
          cleanT >= 0.5 ? String(i + 2) : String(totalLeaves - i + 1);
      }

      const activeChapter = clamp(Math.round(scaled - 0.5), 0, chapters.length - 1);
      if (activeChapter !== lastActiveChapter) {
        lastActiveChapter = activeChapter;
        chapterChips.forEach((chip, idx) => {
          chip.classList.toggle("is-active", idx === activeChapter);
        });
      }
    }

    function onBookScroll() {
      if (!visibility.menuBook) return;
      if (!bookRaf) {
        bookRaf = window.requestAnimationFrame(() => {
          bookRaf = 0;
          updateBookFromScroll();
        });
      }
    }

    window.addEventListener("scroll", onBookScroll, { passive: true });
    document.addEventListener("nocturne:visibility", (e) => {
      if (e.detail && e.detail.key === "menuBook" && e.detail.visible) {
        updateBookFromScroll();
      }
    });
    onLayoutRecalc(updateBookFromScroll);
  }

  /* ==========================================================================
     10. SECTION 8 — #stations (Dual-Station Wipe)
     ========================================================================== */
  function initStationsWipe() {
    const wipeEl = $("#station-wipe");
    const leftPane = $("#station-left");
    const rightPane = $("#station-right");
    const bgTrack = $(".stations-bg-track");
    const handle = $("#station-handle");
    const previewEl = $("#station-preview");

    const stations = DATA.stations || [];
    const leftData = stations.find((s) => s.side === "left") || stations[0];
    const rightData = stations.find((s) => s.side === "right") || stations[1];
    if (!wipeEl || !leftData || !rightData) return;

    if (bgTrack) {
      const text = `${leftData.marqueeText || ""}${rightData.marqueeText || ""}`;
      bgTrack.innerHTML = `<span>${escapeHTML(text)}</span><span>${escapeHTML(text)}</span>`;
    }

    if (leftPane) {
      const img = $("img", leftPane);
      const label = $(".station-label", leftPane);
      const desc = $("p", leftPane);
      if (img) loadProgressiveImage(img, leftData.thumb, leftData.image);
      if (label) label.textContent = leftData.title;
      if (desc) desc.textContent = leftData.description;
    }

    if (rightPane) {
      const img = $("img", rightPane);
      const label = $(".station-label", rightPane);
      const desc = $("p", rightPane);
      if (img) loadProgressiveImage(img, rightData.thumb, rightData.image);
      if (label) label.textContent = rightData.title;
      if (desc) desc.textContent = rightData.description;
    }

    let currentPct = 50;
    let lastPreviewSide = "";
    let dragging = false;
    let lastUserInteraction = 0;

    function updatePreview(pct) {
      if (!previewEl) return;
      const side = pct >= 50 ? "left" : "right";
      if (side === lastPreviewSide) return;
      lastPreviewSide = side;
      const card = (side === "left" ? leftData : rightData).seatingCard;
      if (!card) return;
      previewEl.innerHTML = `
        <img src="${escapeHTML(card.thumb)}" alt="${escapeHTML(card.title)} seating preview" width="112" height="84" loading="lazy">
        <div class="station-preview-copy">
          <span class="station-preview-kicker">Featured Seating</span>
          <h3>${escapeHTML(card.title)}</h3>
          <p>${escapeHTML(card.seats)} · ${escapeHTML(card.note)}</p>
        </div>
      `;
    }

    function setWipe(pct) {
      currentPct = clamp(pct, 10, 90);
      wipeEl.style.setProperty("--wipe", `${currentPct.toFixed(2)}%`);
      if (handle) {
        handle.setAttribute("aria-valuenow", String(Math.round(currentPct)));
      }
      updatePreview(currentPct);
    }

    function updateFromPointer(clientX) {
      const rect = wipeEl.getBoundingClientRect();
      if (!rect.width) return;
      const pct = ((clientX - rect.left) / rect.width) * 100;
      setWipe(pct);
    }

    const startDrag = (e) => {
      dragging = true;
      lastUserInteraction = performance.now();
      wipeEl.classList.add("is-dragging");
      updateFromPointer(e.clientX);
      try {
        wipeEl.setPointerCapture(e.pointerId);
      } catch (_) {}
    };

    wipeEl.addEventListener("pointerdown", startDrag);
    window.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      lastUserInteraction = performance.now();
      updateFromPointer(e.clientX);
    });
    const endDrag = (e) => {
      if (!dragging) return;
      dragging = false;
      wipeEl.classList.remove("is-dragging");
      lastUserInteraction = performance.now();
      try {
        if (e && e.pointerId !== undefined && wipeEl.hasPointerCapture(e.pointerId)) {
          wipeEl.releasePointerCapture(e.pointerId);
        }
      } catch (_) {}
    };
    window.addEventListener("pointerup", endDrag);
    window.addEventListener("pointercancel", endDrag);

    handle?.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        lastUserInteraction = performance.now();
        setWipe(currentPct - 5);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        lastUserInteraction = performance.now();
        setWipe(currentPct + 5);
      }
    });

    setWipe(50);

    if (!prefersReducedMotion) {
      let rafId = 0;
      function tickSweep(now) {
        if (!visibility.stations || document.hidden) {
          rafId = 0;
          return;
        }
        if (!dragging && now - lastUserInteraction > 3500) {
          const sweep = 50 + Math.sin(now * 0.0011) * 18;
          setWipe(sweep);
        }
        rafId = window.requestAnimationFrame(tickSweep);
      }
      function startSweep() {
        if (!rafId && visibility.stations && !document.hidden) {
          rafId = window.requestAnimationFrame(tickSweep);
        }
      }
      document.addEventListener("nocturne:visibility", (e) => {
        if (e.detail && e.detail.key === "stations" && e.detail.visible) startSweep();
      });
      document.addEventListener("visibilitychange", startSweep);
      startSweep();
    }
  }

  /* ==========================================================================
     11. SECTION 9 — #nights ("Every Night Has a Mood" Marquee)
     ========================================================================== */
  function initNightsMarquee() {
    const marquee = $("#nights-marquee");
    const track = $("#nights-track");
    const toggleBtn = $("#nights-toggle");
    const nights = DATA.nights || [];
    if (!marquee || !track || !nights.length) return;

    const tilts = [-1.8, 1.5, -1.2, 2.0, -1.5, 1.4];

    function buildCard(night, idx, isClone) {
      const card = document.createElement("article");
      card.className = "night-card";
      card.style.setProperty("--tilt", `${tilts[idx % tilts.length]}deg`);
      card.dataset.id = night.id;
      if (isClone) card.setAttribute("aria-hidden", "true");
      card.innerHTML = `
        <div class="night-card-media">
          <img src="${escapeHTML(night.thumb)}" alt="${escapeHTML(night.title)}" loading="lazy" decoding="async">
          <span class="night-day-pill">${escapeHTML(night.day)}</span>
        </div>
        <div class="night-bar">
          <h3>${escapeHTML(night.title)}</h3>
          <button type="button" class="night-arrow" aria-label="Details for ${escapeHTML(night.title)}" aria-expanded="false">
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M7 17L17 7M9 7h8v8" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>
          </button>
        </div>
        <div class="night-details">
          <p class="night-hours">${escapeHTML(night.category)} · ${escapeHTML(night.hours)}</p>
          <p class="night-desc">${escapeHTML(night.description)}</p>
        </div>
      `;
      loadProgressiveImage($("img", card), night.thumb, night.image);
      return card;
    }

    const frag = document.createDocumentFragment();
    nights.forEach((n, idx) => frag.appendChild(buildCard(n, idx, false)));
    nights.forEach((n, idx) => frag.appendChild(buildCard(n, idx, true)));
    track.innerHTML = "";
    track.appendChild(frag);

    const cards = $$(".night-card", track);
    let manualPaused = false;

    function syncMarqueePaused() {
      const anyOpen = cards.some((c) => c.classList.contains("is-open"));
      marquee.classList.toggle("is-paused", manualPaused || anyOpen);
    }

    function closeAllCards(exceptCard = null) {
      cards.forEach((c) => {
        if (c !== exceptCard && c.classList.contains("is-open")) {
          c.classList.remove("is-open");
          $(".night-arrow", c)?.setAttribute("aria-expanded", "false");
        }
      });
    }

    cards.forEach((card) => {
      card.addEventListener("pointerenter", () => {
        if (window.innerWidth > 768) {
          closeAllCards(card);
          card.classList.add("is-open");
          $(".night-arrow", card)?.setAttribute("aria-expanded", "true");
          syncMarqueePaused();
        }
      });

      card.addEventListener("pointerleave", () => {
        if (window.innerWidth > 768) {
          card.classList.remove("is-open");
          $(".night-arrow", card)?.setAttribute("aria-expanded", "false");
          syncMarqueePaused();
        }
      });

      card.addEventListener("click", () => {
        const willOpen = !card.classList.contains("is-open");
        closeAllCards(willOpen ? card : null);
        card.classList.toggle("is-open", willOpen);
        $(".night-arrow", card)?.setAttribute("aria-expanded", willOpen ? "true" : "false");
        syncMarqueePaused();
      });
    });

    if (toggleBtn) {
      toggleBtn.addEventListener("click", () => {
        manualPaused = !manualPaused;
        toggleBtn.setAttribute("aria-pressed", manualPaused ? "true" : "false");
        toggleBtn.textContent = manualPaused ? "Resume Motion" : "Pause Motion";
        syncMarqueePaused();
      });
    }
  }

  /* ==========================================================================
     12. SECTION 10 — #booking (One-Screen Reservation & Pre-Order Concierge)
     ========================================================================== */
  function initBookingConcierge() {
    const datesEl = $("#booking-dates");
    const timesEl = $("#booking-times");
    const zonesEl = $("#booking-zones");
    const decBtn = $("#guests-dec");
    const incBtn = $("#guests-inc");
    const guestsValEl = $("#guests-val");
    const nameInput = $("#guest-name");
    const phoneInput = $("#guest-phone");
    const form = $("#booking-form");
    const waBtn = $("#booking-wa-btn");
    const stampEl = $("#ticket-stamp");
    const preorderBanner = $("#booking-preorder-banner");
    const venueSlidesEl = $("#booking-venue-slides");

    const ticketDate = $("#ticket-date");
    const ticketTime = $("#ticket-time");
    const ticketZone = $("#ticket-zone");
    const ticketGuests = $("#ticket-guests");
    const ticketGuest = $("#ticket-guest");
    const ticketPreorder = $("#ticket-preorder");

    if (!datesEl || !timesEl || !zonesEl || !form) return;

    const schedule = DATA.openingHours?.schedule || {};
    const zones = DATA.seatingZones || [];
    const minGuests = DATA.openingHours?.guestRange?.min || 1;
    const maxGuests = DATA.openingHours?.guestRange?.max || 8;

    const state = {
      dateObj: null,
      dateLabel: "",
      time: "7:30 PM",
      zone: zones.find((z) => z.name === "Grand Dining Hall") || zones[0] || { id: "grand-dining-hall", name: "Grand Dining Hall" },
      guests: 2
    };

    // Rotating venue slides
    if (venueSlidesEl && zones.length) {
      const slideFrag = document.createDocumentFragment();
      zones.forEach((zone, idx) => {
        const fig = document.createElement("figure");
        fig.className = "venue-slide" + (zone.id === state.zone.id ? " is-active" : "");
        fig.dataset.zoneId = zone.id;
        fig.innerHTML = `<img src="${escapeHTML(zone.thumb)}" alt="${escapeHTML(zone.name)} at NOCTURNE" loading="lazy" decoding="async">`;
        loadProgressiveImage($("img", fig), zone.thumb, zone.image);
        slideFrag.appendChild(fig);
        if (idx === 0 && !zones.some((z) => z.id === state.zone.id)) {
          fig.classList.add("is-active");
        }
      });
      venueSlidesEl.innerHTML = "";
      venueSlidesEl.appendChild(slideFrag);

      const slides = $$(".venue-slide", venueSlidesEl);
      let slideIdx = Math.max(0, slides.findIndex((s) => s.classList.contains("is-active")));

      function showVenueSlide(idx) {
        slideIdx = ((idx % slides.length) + slides.length) % slides.length;
        slides.forEach((s, i) => s.classList.toggle("is-active", i === slideIdx));
      }

      if (!prefersReducedMotion && slides.length > 1) {
        window.setInterval(() => {
          if (visibility.booking && !document.hidden) {
            showVenueSlide(slideIdx + 1);
          }
        }, 4500);
      }

      state.showZoneSlide = (zoneId) => {
        const match = slides.findIndex((s) => s.dataset.zoneId === zoneId);
        if (match >= 0) showVenueSlide(match);
      };
    }

    // Generate 10 days starting today
    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const dateOptions = [];
    for (let i = 0; i < 10; i++) {
      const d = new Date(today);
      d.setDate(today.getDate() + i);
      const dayNum = d.getDay();
      const daySched = schedule[dayNum] || { short: "Day", closed: false };
      const label = i === 0 ? `Today · ${daySched.short} ${d.getDate()}` : `${daySched.short} · ${monthNames[d.getMonth()]} ${d.getDate()}`;
      const fullLabel = `${daySched.day || daySched.short}, ${monthNames[d.getMonth()]} ${d.getDate()}`;
      dateOptions.push({
        date: d,
        dayNum,
        closed: Boolean(daySched.closed),
        chipLabel: label,
        fullLabel,
        iso: d.toISOString().slice(0, 10)
      });
    }

    const firstOpen = dateOptions.find((d) => !d.closed) || dateOptions[0];
    state.dateObj = firstOpen.date;
    state.dateLabel = firstOpen.fullLabel;

    function renderDates() {
      const frag = document.createDocumentFragment();
      dateOptions.forEach((opt) => {
        const btn = document.createElement("button");
        btn.type = "button";
        const isSelected = !opt.closed && state.dateObj && opt.iso === state.dateObj.toISOString().slice(0, 10);
        btn.className = "chip-btn" + (isSelected ? " is-active" : "");
        btn.setAttribute("role", "radio");
        btn.setAttribute("aria-checked", isSelected ? "true" : "false");
        btn.dataset.iso = opt.iso;
        if (opt.closed) {
          btn.disabled = true;
          btn.innerHTML = `<span>${escapeHTML(opt.chipLabel)}</span><small>Closed</small>`;
        } else {
          btn.textContent = opt.chipLabel;
        }
        frag.appendChild(btn);
      });
      datesEl.innerHTML = "";
      datesEl.appendChild(frag);
    }

    function renderTimes() {
      const day = state.dateObj ? state.dateObj.getDay() : 2;
      const isWeekend = day === 5 || day === 6;
      const slots = isWeekend
        ? DATA.openingHours?.timeSlots?.weekend || []
        : DATA.openingHours?.timeSlots?.weekday || [];

      if (!slots.includes(state.time)) {
        state.time = slots.includes("7:30 PM") ? "7:30 PM" : slots[0] || "7:30 PM";
      }

      const frag = document.createDocumentFragment();
      slots.forEach((slot) => {
        const btn = document.createElement("button");
        btn.type = "button";
        const isSelected = slot === state.time;
        btn.className = "chip-btn" + (isSelected ? " is-active" : "");
        btn.setAttribute("role", "radio");
        btn.setAttribute("aria-checked", isSelected ? "true" : "false");
        btn.dataset.time = slot;
        btn.textContent = slot;
        frag.appendChild(btn);
      });
      timesEl.innerHTML = "";
      timesEl.appendChild(frag);
    }

    function renderZones() {
      const frag = document.createDocumentFragment();
      zones.forEach((zone) => {
        const btn = document.createElement("button");
        btn.type = "button";
        const isSelected = state.zone && zone.id === state.zone.id;
        btn.className = "zone-card" + (isSelected ? " is-active" : "");
        btn.setAttribute("role", "radio");
        btn.setAttribute("aria-checked", isSelected ? "true" : "false");
        btn.dataset.zoneId = zone.id;
        btn.innerHTML = `
          <img class="zone-thumb" src="${escapeHTML(zone.thumb)}" alt="${escapeHTML(zone.name)}" width="54" height="54" loading="lazy" decoding="async">
          <div class="zone-card-copy">
            <strong>${escapeHTML(zone.name)}</strong>
            <span>${escapeHTML(zone.capacity)}</span>
          </div>
        `;
        loadProgressiveImage($("img", btn), zone.thumb, zone.image);
        frag.appendChild(btn);
      });
      zonesEl.innerHTML = "";
      zonesEl.appendChild(frag);
    }

    function syncTicketAndPreorder() {
      const summary = getOrderSummary();
      if (ticketDate) ticketDate.textContent = state.dateLabel || "Select a date";
      if (ticketTime) ticketTime.textContent = state.time;
      if (ticketZone) ticketZone.textContent = state.zone?.name || "Grand Dining Hall";
      if (ticketGuests) {
        ticketGuests.textContent = state.guests === 1 ? "1 Guest" : `${state.guests} Guests`;
      }
      if (guestsValEl) guestsValEl.textContent = String(state.guests);
      if (ticketGuest) ticketGuest.textContent = nameInput?.value.trim() || "—";

      if (ticketPreorder) {
        ticketPreorder.textContent =
          summary.totalCount > 0
            ? `${summary.totalCount} ${summary.totalCount === 1 ? "item" : "items"} · ${formatINR(summary.totalPrice)}`
            : "None";
      }

      if (preorderBanner) {
        if (summary.totalCount > 0) {
          const itemList = summary.entries
            .map(({ item, qty }) => `${qty}× ${item.name}`)
            .join(", ");
          preorderBanner.innerHTML = `
            <strong>Table Pre-Order Attached (${formatINR(summary.totalPrice)}):</strong>
            <span>${escapeHTML(itemList)}</span>
          `;
          preorderBanner.classList.add("has-items");
          preorderBanner.removeAttribute("hidden");
        } else {
          preorderBanner.innerHTML = "";
          preorderBanner.classList.remove("has-items");
          preorderBanner.setAttribute("hidden", "");
        }
      }

      if (decBtn) decBtn.disabled = state.guests <= minGuests;
      if (incBtn) incBtn.disabled = state.guests >= maxGuests;
    }

    datesEl.addEventListener("click", (e) => {
      const btn = e.target.closest(".chip-btn");
      if (!btn || btn.disabled) return;
      const opt = dateOptions.find((d) => d.iso === btn.dataset.iso);
      if (!opt) return;
      state.dateObj = opt.date;
      state.dateLabel = opt.fullLabel;
      renderDates();
      renderTimes();
      syncTicketAndPreorder();
    });

    timesEl.addEventListener("click", (e) => {
      const btn = e.target.closest(".chip-btn");
      if (!btn) return;
      state.time = btn.dataset.time;
      renderTimes();
      syncTicketAndPreorder();
    });

    zonesEl.addEventListener("click", (e) => {
      const btn = e.target.closest(".zone-card");
      if (!btn) return;
      const found = zones.find((z) => z.id === btn.dataset.zoneId);
      if (!found) return;
      state.zone = found;
      renderZones();
      state.showZoneSlide?.(found.id);
      syncTicketAndPreorder();
    });

    decBtn?.addEventListener("click", () => {
      state.guests = clamp(state.guests - 1, minGuests, maxGuests);
      syncTicketAndPreorder();
    });

    incBtn?.addEventListener("click", () => {
      state.guests = clamp(state.guests + 1, minGuests, maxGuests);
      syncTicketAndPreorder();
    });

    nameInput?.addEventListener("input", () => {
      nameInput.classList.remove("is-invalid");
      nameInput.setCustomValidity("");
      syncTicketAndPreorder();
    });

    phoneInput?.addEventListener("input", () => {
      phoneInput.classList.remove("is-invalid");
      phoneInput.setCustomValidity("");
    });

    onOrderChange(() => {
      syncTicketAndPreorder();
    });

    function validateBooking() {
      const nameVal = nameInput ? nameInput.value.trim() : "";
      const phoneVal = phoneInput ? phoneInput.value.trim() : "";
      const digitCount = phoneVal.replace(/\D/g, "").length;

      let valid = true;
      if (nameInput) {
        if (nameVal.length < 2) {
          nameInput.classList.add("is-invalid");
          nameInput.setCustomValidity("Please enter your name (at least 2 characters).");
          valid = false;
        } else {
          nameInput.classList.remove("is-invalid");
          nameInput.setCustomValidity("");
        }
      }

      if (phoneInput) {
        if (digitCount < 7) {
          phoneInput.classList.add("is-invalid");
          phoneInput.setCustomValidity("Please enter a valid phone or WhatsApp number.");
          valid = false;
        } else {
          phoneInput.classList.remove("is-invalid");
          phoneInput.setCustomValidity("");
        }
      }

      if (!valid) {
        form.reportValidity();
      }
      return valid;
    }

    function buildBookingWhatsAppURL() {
      const summary = getOrderSummary();
      const nameVal = nameInput?.value.trim() || "Guest";
      const phoneVal = phoneInput?.value.trim() || "—";
      const waNum = DATA.brand?.whatsappNumber || "15551234567";

      const lines = [
        `NOCTURNE Table Reservation Request`,
        `────────────────────────`,
        `Date: ${state.dateLabel}`,
        `Time: ${state.time}`,
        `Zone: ${state.zone?.name || "Grand Dining Hall"}`,
        `Guests: ${state.guests}`,
        `Name: ${nameVal}`,
        `Phone: ${phoneVal}`
      ];

      if (summary.entries.length) {
        lines.push("", "Pre-Ordered Dishes:");
        summary.entries.forEach(({ item, qty, subtotal }) => {
          lines.push(`• ${qty}× ${item.name} — ${formatINR(subtotal)}`);
        });
        lines.push(`Pre-Order Total: ${formatINR(summary.totalPrice)}`);
      }

      return `https://wa.me/${waNum}?text=${encodeURIComponent(lines.join("\n"))}`;
    }

    function stampTicket() {
      const url = buildBookingWhatsAppURL();
      if (stampEl) {
        stampEl.textContent = "Requested";
        stampEl.classList.add("is-stamped");
      }
      if (waBtn) {
        waBtn.classList.add("is-ready");
        waBtn.setAttribute("href", url);
        waBtn.dataset.waHref = url;
      }
    }

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!validateBooking()) return;
      stampTicket();
      syncTicketAndPreorder();
    });

    waBtn?.addEventListener("click", (e) => {
      e.preventDefault();
      if (!validateBooking()) return;
      stampTicket();
      window.open(waBtn.href, "_blank", "noopener");
    });

    renderDates();
    renderTimes();
    renderZones();
    syncTicketAndPreorder();
  }

  /* ==========================================================================
     BOOTSTRAP
     ========================================================================== */
  function init() {
    initVisibilityObservers();
    initLazyVideos();
    initNavigation();
    initHeroStatus();
    initHeroEmbers();
    initHeroTable();
    initTableBuilder();
    initKitchenCombos();
    initDiningStrips();
    initDrinksSection();
    initOffersSlider();
    initMenuBook();
    initStationsWipe();
    initNightsMarquee();
    initBookingConcierge();

    recalculateLayout();

    let resizeTimer = 0;
    const debouncedRecalc = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(recalculateLayout, 120);
    };
    window.addEventListener("resize", debouncedRecalc, { passive: true });
    window.addEventListener("orientationchange", debouncedRecalc, { passive: true });
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(recalculateLayout).catch(() => {});
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
