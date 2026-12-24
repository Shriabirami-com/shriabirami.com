/**
 * Shri Abirami Enterprises — Global App Runtime
 * Handles navigation drawer, cart persistence, quick view modal, product comparison,
 * global search, region/buyer-mode preferences, and homepage interactive sections.
 */

(function () {
  "use strict";

  const STORAGE_KEYS = {
    CART: "abirami_cart_v1",
    COMPARE: "abirami_compare_v1",
    REGION: "abirami_region_v1",
    MODE: "abirami_buyer_mode_v1",
    ORDERS: "abirami_orders_v1"
  };

  const DEFAULT_RAZORPAY_CONFIG = {
    keyId: "",
    currency: "INR",
    businessName: "Shri Abirami Enterprises",
    businessDescription: "ISO 9001:2015 Water Heaters & High Pressure Car Washers",
    logoUrl: "https://shriabirami.com/wp-content/uploads/2023/09/cropped-cropped-abirami-logo-192x192.png",
    themeColor: "#C93326",
    includeShipping: false,
    endpoints: {
      config: "/api/razorpay/config",
      createOrder: "/api/razorpay/create-order",
      verifyPayment: "/api/razorpay/verify-payment"
    },
    allowClientOnlyTestMode: false
  };

  const FALLBACK_SVG =
    "data:image/svg+xml;charset=UTF-8," +
    encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" width="320" height="240" viewBox="0 0 320 240"><rect width="320" height="240" fill="#FAF9F7"/><rect x="108" y="42" width="104" height="142" rx="18" fill="#FFFFFF" stroke="#CFC8BC" stroke-width="4"/><circle cx="160" cy="100" r="22" fill="#FDF0EE" stroke="#C93326" stroke-width="4"/><text x="160" y="212" text-anchor="middle" font-family="sans-serif" font-size="14" font-weight="700" fill="#2E130E">Shri Abirami Appliance</text></svg>'
    );

  const state = {
    cart: loadJson(STORAGE_KEYS.CART, []),
    compare: loadJson(STORAGE_KEYS.COMPARE, []),
    orders: loadJson(STORAGE_KEYS.ORDERS, []),
    region: localStorage.getItem(STORAGE_KEYS.REGION) || "tn",
    buyerMode: localStorage.getItem(STORAGE_KEYS.MODE) || "retail",
    heroSlideIdx: 0,
    qvProduct: null,
    qvVariantIdx: 0,
    qvQty: 1,
    checkoutDraft: {
      name: "",
      phone: "",
      email: "",
      address: "",
      gstin: "",
      paymentMethod: "razorpay"
    }
  };

  function loadJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function saveState() {
    localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(state.cart));
    localStorage.setItem(STORAGE_KEYS.COMPARE, JSON.stringify(state.compare));
    localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(state.orders.slice(0, 15)));
    localStorage.setItem(STORAGE_KEYS.REGION, state.region);
    localStorage.setItem(STORAGE_KEYS.MODE, state.buyerMode);
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatPrice(num) {
    return "₹" + Number(num || 0).toLocaleString("en-IN");
  }

  function findProductById(id) {
    const base = window.ABIRAMI_PRODUCTS.find((p) => p.id === id);
    if (base) return base;
    const expanded = window.getExpandedCatalogItems ? window.getExpandedCatalogItems() : [];
    return expanded.find((p) => p.id === id) || null;
  }

  function handleImgError(img) {
    if (img.dataset.fallbackApplied) return;
    img.dataset.fallbackApplied = "1";
    img.src = FALLBACK_SVG;
  }

  // Expose safe fallback globally for inline HTML onerror if needed
  window.__abiramiImgFallback = handleImgError;

  /* ========================================================================
     Mount Shared Overlays (Mobile Drawer, Cart, Quick View, Compare, Search)
     ======================================================================== */

  function mountOverlays() {
    const root = document.getElementById("app-overlays");
    if (!root) return;

    root.innerHTML = `
      <div class="drawer-backdrop" id="drawer-backdrop"></div>

      <!-- Mobile Navigation Drawer -->
      <aside class="mobile-drawer" id="mobile-drawer" aria-label="Mobile Navigation">
        <div class="mobile-drawer__head">
          <strong style="font-family: var(--font-display); font-size: 1.15rem; color: var(--bg-espresso);">Abirami<span style="color: var(--brand-primary);">®</span> Menu</strong>
          <button type="button" class="circle-btn" id="close-mobile-menu-btn" aria-label="Close menu">✕</button>
        </div>
        <div class="mobile-drawer__body">
          <a class="mobile-nav-link" href="index.html">Home</a>
          <a class="mobile-nav-link" href="shop.html">All Products (51)</a>
          <a class="mobile-nav-link" href="shop.html?category=instant-water-heater">Hot Star &amp; SUN Geysers</a>
          <a class="mobile-nav-link" href="shop.html?category=switch-mcb-model">1L Instant Running Geysers</a>
          <a class="mobile-nav-link" href="shop.html?category=floating-water-heater-big">Floating Water Heaters</a>
          <a class="mobile-nav-link" href="shop.html?category=bucket-water-heater">20L Bucket Heaters</a>
          <a class="mobile-nav-link" href="shop.html?category=car-washer">WN-5000 Car Washer</a>
          <a class="mobile-nav-link" href="iso.html">ISO 9001:2015 Certificate</a>
          <a class="mobile-nav-link" href="about.html">About Us (Est. 1996)</a>
          <a class="mobile-nav-link" href="contact.html">Contact &amp; B2B Quote</a>
          <a class="mobile-nav-link" href="policies.html">Shipping, Returns &amp; Warranty</a>
        </div>
        <div class="mobile-drawer__foot">
          <a href="https://wa.me/919994450500" target="_blank" rel="noopener" class="btn btn-whatsapp btn-sm">WhatsApp +91 99944 50500</a>
          <a href="tel:+919843150500" class="btn btn-outline btn-sm">Call +91 98431 50500</a>
        </div>
      </aside>

      <!-- Cart Slide-Over Drawer -->
      <aside class="cart-drawer" id="cart-drawer" aria-label="Shopping Cart">
        <div class="cart-drawer__head">
          <div>
            <h3 style="margin: 0; font-size: 1.15rem;">Your Cart (<span id="cart-drawer-count">0</span>)</h3>
            <div id="cart-buyer-badge" style="font-size: 0.76rem; color: var(--brand-primary); font-weight: 700;"></div>
          </div>
          <button type="button" class="circle-btn" id="close-cart-btn" aria-label="Close cart">✕</button>
        </div>
        <div class="cart-drawer__body" id="cart-drawer-body"></div>
        <div class="cart-drawer__foot" id="cart-drawer-foot"></div>
      </aside>

      <!-- Quick View Modal -->
      <div class="modal-overlay" id="quickview-modal" role="dialog" aria-modal="true" aria-labelledby="qv-title">
        <div class="modal-card">
          <div class="modal-head">
            <span id="qv-category-label" style="font-size: 0.8rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: var(--brand-primary);">Product Details</span>
            <button type="button" class="circle-btn" data-close-modal="quickview-modal" aria-label="Close modal">✕</button>
          </div>
          <div class="modal-body" id="quickview-modal-body"></div>
        </div>
      </div>

      <!-- Compare Modal -->
      <div class="modal-overlay" id="compare-modal" role="dialog" aria-modal="true" aria-labelledby="compare-modal-title">
        <div class="modal-card">
          <div class="modal-head">
            <h3 id="compare-modal-title" style="margin: 0;">Side-by-Side Specification Comparison</h3>
            <div style="display: flex; gap: 0.5rem; align-items: center;">
              <button type="button" class="btn btn-ghost btn-sm" id="clear-compare-btn">Clear All</button>
              <button type="button" class="circle-btn" data-close-modal="compare-modal" aria-label="Close comparison">✕</button>
            </div>
          </div>
          <div class="modal-body" id="compare-modal-body"></div>
        </div>
      </div>

      <!-- Global Search Modal -->
      <div class="modal-overlay" id="search-modal" role="dialog" aria-modal="true" aria-labelledby="search-modal-title">
        <div class="modal-card">
          <div class="modal-head">
            <h3 id="search-modal-title" style="margin: 0;">Search Shri Abirami Catalog</h3>
            <button type="button" class="circle-btn" data-close-modal="search-modal" aria-label="Close search">✕</button>
          </div>
          <div class="modal-body">
            <input type="search" id="global-search-input" class="form-input" placeholder="Search by model, SKU (ABH004), color, 160 Bar, MCB, 3L, Bucket..." autocomplete="off" />
            <div id="global-search-results" style="margin-top: 1rem; display: flex; flex-direction: column; gap: 0.65rem; max-height: 55vh; overflow-y: auto;"></div>
          </div>
        </div>
      </div>

      <!-- Order Inquiry Checkout Modal -->
      <div class="modal-overlay" id="checkout-modal" role="dialog" aria-modal="true" aria-labelledby="checkout-modal-title">
        <div class="modal-card modal-card--sm">
          <div class="modal-head">
            <h3 id="checkout-modal-title" style="margin: 0;">Complete Order / Dispatch Request</h3>
            <button type="button" class="circle-btn" data-close-modal="checkout-modal" aria-label="Close checkout">✕</button>
          </div>
          <div class="modal-body" id="checkout-modal-body"></div>
        </div>
      </div>

      <!-- Sticky Compare Tray -->
      <div class="compare-tray" id="compare-tray">
        <div style="font-size: 0.86rem; font-weight: 600;">
          <span id="compare-tray-text">0 products selected to compare</span>
        </div>
        <div style="display: flex; gap: 0.5rem;">
          <button type="button" class="btn btn-outline-light btn-sm" id="tray-clear-compare">Clear</button>
          <button type="button" class="btn btn-primary btn-sm" id="tray-open-compare">Compare Now</button>
        </div>
      </div>

      <!-- Floating WhatsApp Assist -->
      <a class="whatsapp-float" href="https://wa.me/919994450500?text=Hello%20Shri%20Abirami%20Enterprises%2C%20I%20would%20like%20assistance%20with%20your%20products." target="_blank" rel="noopener" aria-label="Chat on WhatsApp">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
        <span class="whatsapp-float__text">WhatsApp Order / Support</span>
      </a>

      <!-- Toast Stack -->
      <div class="toast-stack" id="toast-stack" aria-live="polite"></div>
    `;
  }

  function showToast(message) {
    const stack = document.getElementById("toast-stack");
    if (!stack) return;
    const toast = document.createElement("div");
    toast.className = "toast";
    toast.textContent = message;
    stack.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = "0";
      toast.style.transform = "translateX(16px)";
      toast.style.transition = "all 0.2s ease";
      setTimeout(() => toast.remove(), 220);
    }, 2600);
  }

  /* ========================================================================
     Region & Buyer Mode Synchronization
     ======================================================================== */

  function syncGlobalControls() {
    const regionSelect = document.getElementById("global-region-select");
    const modeBtn = document.getElementById("global-buyer-mode-btn");
    const modeLabel = document.getElementById("global-buyer-mode-label");
    const heroRegionNote = document.getElementById("hero-stage-region-note");

    if (regionSelect) {
      regionSelect.value = state.region;
    }

    if (modeBtn && modeLabel) {
      const isB2B = state.buyerMode === "b2b";
      modeBtn.classList.toggle("is-b2b", isB2B);
      modeLabel.textContent = isB2B ? "B2B / Reseller Mode" : "Retail Buyer";
    }

    if (heroRegionNote && window.ABIRAMI_SITE) {
      const rInfo = window.ABIRAMI_SITE.shippingRates[state.region] || window.ABIRAMI_SITE.shippingRates.tn;
      heroRegionNote.textContent = `${rInfo.label}: ${rInfo.days} (${rInfo.carrier})`;
    }
  }

  /* ========================================================================
     Drawer & Modal Open / Close Helpers
     ======================================================================== */

  function openDrawer(drawerId) {
    closeAllOverlays(false);
    document.getElementById("drawer-backdrop")?.classList.add("is-open");
    document.getElementById(drawerId)?.classList.add("is-open");
    document.body.style.overflow = "hidden";
  }

  function openModal(modalId) {
    closeAllOverlays(false);
    document.getElementById(modalId)?.classList.add("is-open");
    document.body.style.overflow = "hidden";
  }

  let activeQuickViewCleanup = null;

  function attach360Rotator(stageEl, options = {}) {
    if (!stageEl) return () => {};
    const rotator3d = stageEl.querySelector(".rotator-3d");
    const angleEl = options.angleEl || stageEl.querySelector("[data-rotator-angle]");
    const sliderEl = options.sliderEl || null;
    if (!rotator3d) return () => {};

    let angleY = 0;
    let angleX = 0;
    let velocityY = 0;
    let isDragging = false;
    let didDrag = false;
    let pointerId = null;
    let startX = 0;
    let startY = 0;
    let lastX = 0;
    let lastY = 0;
    let autoSpin = false;
    let tiltActive = false;
    let rafId = null;
    let orientationHandler = null;
    const frameImages = [...new Set((options.frames || []).filter(Boolean))];
    const productImage = stageEl.querySelector("img");
    let displayedFrame = "";

    function normalizeDeg(deg) {
      return ((Math.round(deg) % 360) + 360) % 360;
    }

    function applyTransform() {
      const norm = normalizeDeg(angleY);
      // Step through the real product gallery as the user turns the viewer.
      // A text panel on the reverse side made the old control look like a spin
      // while hiding the product for half of each turn.
      if (productImage && frameImages.length) {
        const frame = frameImages[Math.floor((norm / 360) * frameImages.length) % frameImages.length];
        if (frame && frame !== displayedFrame) {
          displayedFrame = frame;
          delete productImage.dataset.fallbackApplied;
          productImage.src = frame;
        }
      }
      if (angleEl) {
        angleEl.textContent = norm === 0 && !isDragging && !autoSpin && !tiltActive ? "↻ 360°" : `↻ ${norm}°`;
      }
      if (sliderEl && !isDragging) {
        sliderEl.value = String(norm);
      }
    }

    function tick() {
      let needsNext = false;
      if (autoSpin && !isDragging) {
        angleY += 0.85;
        angleX *= 0.9;
        needsNext = true;
      } else if (!isDragging && Math.abs(velocityY) > 0.08) {
        angleY += velocityY;
        velocityY *= 0.92;
        angleX *= 0.92;
        needsNext = true;
      } else if (!isDragging && Math.abs(angleX) > 0.15 && !tiltActive) {
        angleX *= 0.88;
        needsNext = true;
      }

      applyTransform();
      if (needsNext) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = null;
      }
    }

    function ensureTick() {
      if (!rafId) {
        rafId = requestAnimationFrame(tick);
      }
    }

    function onPointerDown(e) {
      if (e.target.closest("button, a, input")) return;
      isDragging = true;
      didDrag = false;
      pointerId = e.pointerId;
      startX = lastX = e.clientX;
      startY = lastY = e.clientY;
      velocityY = 0;
      stageEl.classList.add("is-dragging");
      if (stageEl.setPointerCapture) {
        try { stageEl.setPointerCapture(pointerId); } catch {}
      }
    }

    function onPointerMove(e) {
      if (!isDragging || e.pointerId !== pointerId) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      const totalDx = Math.abs(e.clientX - startX);
      const totalDy = Math.abs(e.clientY - startY);

      if (totalDx > 6 && totalDx >= totalDy * 0.85) {
        didDrag = true;
      }
      if (didDrag || options.lockHorizontal) {
        angleY += dx * 1.15;
        velocityY = dx * 0.65;
        angleX = Math.max(-10, Math.min(10, angleX - dy * 0.25));
        applyTransform();
      }
      lastX = e.clientX;
      lastY = e.clientY;
    }

    function onPointerUp(e) {
      if (!isDragging || e.pointerId !== pointerId) return;
      isDragging = false;
      stageEl.classList.remove("is-dragging");
      if (stageEl.releasePointerCapture) {
        try { stageEl.releasePointerCapture(pointerId); } catch {}
      }
      if (didDrag) {
        stageEl.dataset.justDragged = "1";
        setTimeout(() => { delete stageEl.dataset.justDragged; }, 80);
        ensureTick();
      }
    }

    stageEl.addEventListener("pointerdown", onPointerDown);
    stageEl.addEventListener("pointermove", onPointerMove);
    stageEl.addEventListener("pointerup", onPointerUp);
    stageEl.addEventListener("pointercancel", onPointerUp);

    if (sliderEl) {
      sliderEl.addEventListener("input", () => {
        autoSpin = false;
        velocityY = 0;
        angleY = Number(sliderEl.value);
        applyTransform();
        options.onAutoChange?.(false);
      });
    }

    function setAutoSpin(val) {
      autoSpin = Boolean(val);
      options.onAutoChange?.(autoSpin);
      if (autoSpin) ensureTick();
    }

    function resetAngle() {
      autoSpin = false;
      velocityY = 0;
      angleY = 0;
      angleX = 0;
      options.onAutoChange?.(false);
      applyTransform();
    }

    async function toggleTilt() {
      if (tiltActive) {
        tiltActive = false;
        if (orientationHandler) {
          window.removeEventListener("deviceorientation", orientationHandler);
          orientationHandler = null;
        }
        options.onTiltChange?.(false);
        return false;
      }

      if (typeof DeviceOrientationEvent === "undefined") {
        showToast("Screen tilt sensor is not available on this device; drag horizontally to rotate 360°.");
        return false;
      }

      if (typeof DeviceOrientationEvent.requestPermission === "function") {
        try {
          const perm = await DeviceOrientationEvent.requestPermission();
          if (perm !== "granted") {
            showToast("Motion sensor permission denied.");
            return false;
          }
        } catch {
          showToast("Could not enable motion sensor.");
          return false;
        }
      }

      tiltActive = true;
      autoSpin = false;
      options.onAutoChange?.(false);
      options.onTiltChange?.(true);

      let baseGamma = null;
      orientationHandler = (ev) => {
        if (!tiltActive || ev.gamma == null) return;
        if (baseGamma === null) baseGamma = ev.gamma;
        const deltaGamma = ev.gamma - baseGamma;
        angleY = deltaGamma * 4;
        if (ev.beta != null) {
          angleX = Math.max(-10, Math.min(10, (ev.beta - 45) * 0.2));
        }
        applyTransform();
      };
      window.addEventListener("deviceorientation", orientationHandler);
      showToast("Tilt & turn your screen to rotate the product 360°");
      return true;
    }

    applyTransform();

    return {
      setAutoSpin,
      getAutoSpin: () => autoSpin,
      resetAngle,
      toggleTilt,
      cleanup: () => {
        if (rafId) cancelAnimationFrame(rafId);
        if (orientationHandler) {
          window.removeEventListener("deviceorientation", orientationHandler);
        }
        stageEl.removeEventListener("pointerdown", onPointerDown);
        stageEl.removeEventListener("pointermove", onPointerMove);
        stageEl.removeEventListener("pointerup", onPointerUp);
        stageEl.removeEventListener("pointercancel", onPointerUp);
      }
    };
  }

  function closeAllOverlays(restoreScroll = true) {
    if (activeQuickViewCleanup) {
      activeQuickViewCleanup();
      activeQuickViewCleanup = null;
    }
    document.getElementById("drawer-backdrop")?.classList.remove("is-open");
    document.getElementById("mobile-drawer")?.classList.remove("is-open");
    document.getElementById("cart-drawer")?.classList.remove("is-open");
    document.getElementById("shop-sidebar")?.classList.remove("is-mobile-open");
    document.querySelectorAll(".modal-overlay").forEach((m) => m.classList.remove("is-open"));
    if (restoreScroll) {
      document.body.style.overflow = "";
    }
  }

  /* ========================================================================
     Cart Logic & Rendering
     ======================================================================== */

  function addProductToCart(productId, variantIdx = 0, qty = 1) {
    const product = findProductById(productId);
    if (!product) return;
    const variant = product.variants[variantIdx] || product.variants[0];
    const cartKey = `${product.parentId || product.id}__${variant.id}`;

    const existing = state.cart.find((item) => item.key === cartKey);
    if (existing) {
      existing.qty += qty;
    } else {
      state.cart.push({
        key: cartKey,
        productId: product.parentId || product.id,
        variantId: variant.id,
        name: product.shortName || product.name,
        fullName: product.name,
        color: variant.color,
        model: variant.model,
        sku: variant.sku,
        price: variant.price,
        image: variant.image,
        qty: qty
      });
    }

    saveState();
    renderCart();
    updateHeaderBadges();
    showToast(`Added ${product.shortName || product.name} (${variant.color}) to cart`);
  }

  function updateCartQty(key, delta) {
    const idx = state.cart.findIndex((i) => i.key === key);
    if (idx === -1) return;
    state.cart[idx].qty += delta;
    if (state.cart[idx].qty <= 0) {
      state.cart.splice(idx, 1);
    }
    saveState();
    renderCart();
    updateHeaderBadges();
  }

  function removeCartItem(key) {
    state.cart = state.cart.filter((i) => i.key !== key);
    saveState();
    renderCart();
    updateHeaderBadges();
  }

  function getCartTotals() {
    const totalQty = state.cart.reduce((sum, i) => sum + i.qty, 0);
    const subtotal = state.cart.reduce((sum, i) => sum + i.price * i.qty, 0);
    return { totalQty, subtotal };
  }

  function buildWhatsAppOrderText(customerInfo = null, orderRef = null, itemsOverride = null, paymentInfo = null) {
    const regionObj = window.ABIRAMI_SITE.shippingRates[state.region] || window.ABIRAMI_SITE.shippingRates.tn;
    const items = itemsOverride || state.cart;
    const totalQty = items.reduce((sum, i) => sum + i.qty, 0);
    const subtotal = items.reduce((sum, i) => sum + i.price * i.qty, 0);
    const shippingAmount = paymentInfo && typeof paymentInfo.shippingInr === "number" ? paymentInfo.shippingInr : 0;
    const totalAmount = paymentInfo && typeof paymentInfo.amountInr === "number" ? paymentInfo.amountInr : subtotal + shippingAmount;
    const lines = [
      `Hello Shri Abirami Enterprises,`,
      orderRef ? `Order Reference: *${orderRef}*` : `I would like to place an order / request dispatch details:`,
      ``,
      `*Buyer Mode:* ${state.buyerMode === "b2b" ? "B2B / Reseller Bulk" : "Retail Customer"}`,
      `*Delivery Region:* ${regionObj.label} (${regionObj.days})`,
      ``
    ];

    items.forEach((item, idx) => {
      lines.push(`${idx + 1}. ${item.fullName} — ${item.model} (${item.color}) [SKU: ${item.sku}] × ${item.qty} = ${formatPrice(item.price * item.qty)}`);
    });

    lines.push(``);
    lines.push(`*Total Units:* ${totalQty}`);
    lines.push(`*Product Subtotal:* ${formatPrice(subtotal)}`);
    if (shippingAmount > 0) {
      lines.push(`*Shipping:* ${formatPrice(shippingAmount)}`);
      lines.push(`*Total Paid:* ${formatPrice(totalAmount)}`);
    }

    if (paymentInfo) {
      lines.push(``);
      if (paymentInfo.verified) {
        lines.push(`*Payment Status:* PAID (Verified via Razorpay)`);
        if (paymentInfo.paymentId) lines.push(`*Razorpay Payment ID:* ${paymentInfo.paymentId}`);
        if (paymentInfo.razorpayOrderId) lines.push(`*Razorpay Order ID:* ${paymentInfo.razorpayOrderId}`);
        if (paymentInfo.method) lines.push(`*Method:* ${String(paymentInfo.method).toUpperCase()}`);
      } else if (paymentInfo.status === "unverified_test") {
        lines.push(`*Payment Status:* TEST MODE (Unverified)`);
        if (paymentInfo.paymentId) lines.push(`*Razorpay Payment ID:* ${paymentInfo.paymentId}`);
      } else {
        lines.push(`*Payment Status:* Pay Later / Confirm on WhatsApp`);
      }
    }

    if (customerInfo) {
      lines.push(``);
      lines.push(`*Customer Name:* ${customerInfo.name}`);
      lines.push(`*Phone:* ${customerInfo.phone}`);
      if (customerInfo.email) lines.push(`*Email:* ${customerInfo.email}`);
      lines.push(`*Address:* ${customerInfo.address}`);
      if (customerInfo.gstin) lines.push(`*GSTIN:* ${customerInfo.gstin}`);
    }

    return encodeURIComponent(lines.join("\n"));
  }

  function renderCart() {
    const body = document.getElementById("cart-drawer-body");
    const foot = document.getElementById("cart-drawer-foot");
    const countEl = document.getElementById("cart-drawer-count");
    const buyerBadge = document.getElementById("cart-buyer-badge");
    if (!body || !foot) return;

    const { totalQty, subtotal } = getCartTotals();
    if (countEl) countEl.textContent = String(totalQty);
    if (buyerBadge) {
      const rInfo = window.ABIRAMI_SITE.shippingRates[state.region] || window.ABIRAMI_SITE.shippingRates.tn;
      buyerBadge.textContent = `${state.buyerMode === "b2b" ? "B2B Bulk Inquiry Mode" : "Retail Order"} • ${rInfo.label}`;
    }

    if (state.cart.length === 0) {
      body.innerHTML = `
        <div style="text-align: center; padding: 3rem 1rem; color: var(--text-muted);">
          <p style="font-weight: 600; color: var(--text-main); margin-bottom: 0.4rem;">Your cart is empty</p>
          <p style="font-size: 0.88rem; margin-bottom: 1.25rem;">Browse our water heaters, floating heaters, 20L buckets, or WN-5000 car washer to add items.</p>
          <a href="shop.html" class="btn btn-primary btn-sm">Browse Catalog</a>
        </div>
      `;
      foot.innerHTML = "";
      return;
    }

    body.innerHTML = state.cart
      .map(
        (item) => `
      <div class="cart-item">
        <img class="cart-item__img" src="${escapeHtml(item.image)}" alt="${escapeHtml(item.name)}" onerror="window.__abiramiImgFallback(this)" />
        <div class="cart-item__info">
          <div class="cart-item__title">${escapeHtml(item.name)}</div>
          <div class="cart-item__meta">${escapeHtml(item.model)} • ${escapeHtml(item.color)} • SKU: ${escapeHtml(item.sku)}</div>
          <div class="cart-item__bottom">
            <div class="qty-stepper">
              <button type="button" data-cart-dec="${escapeHtml(item.key)}" aria-label="Decrease quantity">−</button>
              <span>${item.qty}</span>
              <button type="button" data-cart-inc="${escapeHtml(item.key)}" aria-label="Increase quantity">+</button>
            </div>
            <div style="display: flex; align-items: center; gap: 0.65rem;">
              <strong style="font-family: var(--font-display); font-size: 0.96rem;">${formatPrice(item.price * item.qty)}</strong>
              <button type="button" data-cart-del="${escapeHtml(item.key)}" style="border: none; background: transparent; color: var(--text-muted); font-size: 0.85rem;" aria-label="Remove item">✕</button>
            </div>
          </div>
        </div>
      </div>
    `
      )
      .join("");

    const rInfo = window.ABIRAMI_SITE.shippingRates[state.region] || window.ABIRAMI_SITE.shippingRates.tn;
    const waUrl = `https://wa.me/${window.ABIRAMI_SITE.contact.whatsappNumber}?text=${buildWhatsAppOrderText()}`;

    foot.innerHTML = `
      <div style="display: flex; justify-content: space-between; font-size: 0.84rem; color: var(--text-secondary);">
        <span>Delivery Estimate (${escapeHtml(rInfo.label)}):</span>
        <strong>${escapeHtml(rInfo.days)}</strong>
      </div>
      <div style="display: flex; justify-content: space-between; align-items: baseline;">
        <span style="font-weight: 600;">Product Subtotal:</span>
        <strong style="font-family: var(--font-display); font-size: 1.35rem; color: var(--brand-primary);">${formatPrice(subtotal)}</strong>
      </div>
      <div style="font-size: 0.76rem; color: var(--text-muted);">
        Dispatch via ${escapeHtml(rInfo.carrier)}. Confirm courier/freight rate directly on WhatsApp or via order form.
      </div>
      <div style="display: grid; grid-template-columns: 1fr; gap: 0.5rem;">
        <button type="button" id="open-checkout-modal-btn" class="btn btn-primary">Pay Online (Razorpay) / Checkout</button>
        <button type="button" id="open-cod-checkout-btn" class="btn btn-outline">Cash on Delivery (Pay ₹149 Advance)</button>
      </div>
    `;
  }

  function updateHeaderBadges() {
    const { totalQty } = getCartTotals();
    const cartBadge = document.getElementById("header-cart-count");
    const cmpBadge = document.getElementById("header-compare-count");
    const cmpTray = document.getElementById("compare-tray");
    const cmpText = document.getElementById("compare-tray-text");

    if (cartBadge) cartBadge.textContent = String(totalQty);
    if (cmpBadge) cmpBadge.textContent = String(state.compare.length);

    if (cmpTray && cmpText) {
      cmpTray.classList.toggle("is-visible", state.compare.length > 0);
      cmpText.textContent = `${state.compare.length} of 3 products selected to compare`;
    }
  }

  /* ========================================================================
     Product Card Component (Shared between Home & Shop)
     ======================================================================== */

  function renderProductCard(product, options = {}) {
    const enableRotator = options.enableRotator !== false;
    const imgAttrs = options.eager ? 'loading="eager" decoding="async"' : 'loading="lazy"';
    const card = document.createElement("article");
    card.className = "product-card";
    card.dataset.productId = product.id;

    let activeIdx = 0;
    const defaultVariant = product.displayVariant || product.variants[0];
    if (defaultVariant) {
      const found = product.variants.findIndex((v) => v.id === defaultVariant.id);
      if (found >= 0) activeIdx = found;
    }

    const baseId = product.parentId || product.id;
    const isCompared = state.compare.includes(baseId);
    const activeVariant = product.variants[activeIdx] || product.variants[0];

    // Unique colors & models for interactive controls on grouped cards
    const uniqueColors = [];
    const seenColor = new Set();
    product.variants.forEach((v, idx) => {
      if (!seenColor.has(v.color)) {
        seenColor.add(v.color);
        uniqueColors.push({ color: v.color, idx });
      }
    });

    const uniqueModels = [];
    const seenModel = new Set();
    product.variants.forEach((v) => {
      if (!seenModel.has(v.model)) {
        seenModel.add(v.model);
        uniqueModels.push(v.model);
      }
    });

    const swatchesHtml =
      uniqueColors.length > 1
        ? `<div class="swatch-row">
            ${uniqueColors
              .map(({ color, idx }) => {
                const hex = window.ABIRAMI_COLOR_HEX[color] || "#888888";
                const activeClass = activeVariant.color === color ? "is-active" : "";
                return `<button type="button" class="swatch-btn ${activeClass}" data-swatch-color="${escapeHtml(color)}" data-swatch-idx="${idx}" style="background-color: ${hex};" title="${escapeHtml(color)}" aria-label="Select ${escapeHtml(color)} finish"></button>`;
              })
              .join("")}
            <span class="swatch-label" data-card-color-label>${escapeHtml(activeVariant.color)}</span>
          </div>`
        : `<div style="font-size: 0.78rem; color: var(--text-muted);">Finish: <strong>${escapeHtml(activeVariant.color)}</strong></div>`;

    const modelHtml =
      uniqueModels.length > 1
        ? `<div class="model-mini-row">
            ${uniqueModels
              .map(
                (m) =>
                  `<button type="button" class="model-mini-btn ${activeVariant.model === m ? "is-active" : ""}" data-card-model="${escapeHtml(m)}">${escapeHtml(m)}</button>`
              )
              .join("")}
          </div>`
        : "";

    card.innerHTML = `
      <div class="product-card__media" data-card-stage>
        ${product.badge ? `<span class="product-card__badge">${escapeHtml(product.badge)}</span>` : ""}
        <button type="button" class="product-card__compare-btn ${isCompared ? "is-selected" : ""}" data-toggle-compare="${escapeHtml(baseId)}" aria-label="Toggle compare">
          ${isCompared ? "✓ Comparing" : "+ Compare"}
        </button>
        <div class="rotator-3d" data-open-qv>
          <div class="rotator-face rotator-face--front">
            <img data-card-img src="${escapeHtml(activeVariant.image)}" alt="${escapeHtml(product.name)}" ${imgAttrs} onerror="window.__abiramiImgFallback(this)" />
          </div>
          <div class="rotator-face rotator-face--back">
            <span class="rotator-back__eyebrow">Shri Abirami • ISO 9001:2015</span>
            <div class="rotator-back__title">${escapeHtml(product.shortName || product.name)}</div>
            <div class="rotator-back__specs">
              <span class="rotator-back__chip">${escapeHtml(product.power)}</span>
              <span class="rotator-back__chip">${escapeHtml(product.capacity)}</span>
              <span class="rotator-back__chip">${escapeHtml(product.safetyLevel)}</span>
              <span class="rotator-back__chip" data-card-back-sku>${escapeHtml(activeVariant.sku)}</span>
            </div>
          </div>
        </div>
        <div class="rotator-shadow"></div>
      </div>
      <div class="product-card__body">
        <div class="product-card__meta">
          <span>${escapeHtml(product.subCategory || product.categoryLabel)}</span>
          <span class="product-card__sku" data-card-sku>${escapeHtml(activeVariant.sku)}</span>
        </div>
        <h3 class="product-card__title" data-open-qv>${escapeHtml(product.name)}</h3>
        <div class="product-card__specs">
          <span class="spec-chip">${escapeHtml(product.power)}</span>
          <span class="spec-chip">${escapeHtml(product.capacity)}</span>
          <span class="spec-chip">${escapeHtml(product.safetyLevel)}</span>
        </div>
        ${modelHtml}
        ${swatchesHtml}
        <div class="product-card__foot">
          <div class="product-card__price-wrap">
            <span class="product-card__price" data-card-price>${formatPrice(activeVariant.price)}</span>
            <span class="product-card__tax-note">${state.buyerMode === "b2b" ? "B2B bulk pricing eligible" : "Incl. warranty card"}</span>
          </div>
          <div class="product-card__actions">
            <button type="button" class="btn btn-outline btn-sm" data-open-qv>View</button>
            <button type="button" class="btn btn-primary btn-sm" data-card-add>Add</button>
          </div>
        </div>
      </div>
    `;

    let selectedColor = activeVariant.color;
    let selectedModel = activeVariant.model;

    function syncCardVariant() {
      let matchIdx = product.variants.findIndex(
        (v) => v.color === selectedColor && v.model === selectedModel
      );
      if (matchIdx === -1) {
        matchIdx = product.variants.findIndex((v) => v.color === selectedColor);
      }
      if (matchIdx === -1) matchIdx = 0;
      activeIdx = matchIdx;
      const v = product.variants[activeIdx];
      selectedColor = v.color;
      selectedModel = v.model;

      const imgEl = card.querySelector("[data-card-img]");
      const skuEl = card.querySelector("[data-card-sku]");
      const backSkuEl = card.querySelector("[data-card-back-sku]");
      const priceEl = card.querySelector("[data-card-price]");
      const colorLbl = card.querySelector("[data-card-color-label]");

      if (imgEl) {
        delete imgEl.dataset.fallbackApplied;
        imgEl.src = v.image;
      }
      if (skuEl) skuEl.textContent = v.sku;
      if (backSkuEl) backSkuEl.textContent = v.sku;
      if (priceEl) priceEl.textContent = formatPrice(v.price);
      if (colorLbl) colorLbl.textContent = v.color;

      card.querySelectorAll("[data-swatch-color]").forEach((b) => {
        b.classList.toggle("is-active", b.dataset.swatchColor === selectedColor);
      });
      card.querySelectorAll("[data-card-model]").forEach((b) => {
        b.classList.toggle("is-active", b.dataset.cardModel === selectedModel);
      });
    }

    card.querySelectorAll("[data-swatch-color]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        selectedColor = btn.dataset.swatchColor;
        syncCardVariant();
      });
    });

    card.querySelectorAll("[data-card-model]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        selectedModel = btn.dataset.cardModel;
        syncCardVariant();
      });
    });

    const cardStage = card.querySelector("[data-card-stage]");

    card.querySelectorAll("[data-open-qv]").forEach((el) => {
      el.addEventListener("click", (e) => {
        if (e.target.closest("[data-toggle-compare]")) return;
        if (cardStage?.dataset.justDragged) return;
        openQuickView(product.id, activeIdx);
      });
    });

    card.querySelector("[data-card-add]")?.addEventListener("click", (e) => {
      e.stopPropagation();
      addProductToCart(product.id, activeIdx, 1);
    });

    card.querySelector("[data-toggle-compare]")?.addEventListener("click", (e) => {
      e.stopPropagation();
      toggleCompare(baseId);
    });

    return card;
  }

  /* ========================================================================
     Quick View Modal
     ======================================================================== */

  function openQuickView(productId, initialVariantIdx = 0) {
    const product = findProductById(productId);
    if (!product) return;

    state.qvProduct = product;
    state.qvVariantIdx = initialVariantIdx;
    state.qvQty = 1;

    renderQuickViewBody();
    openModal("quickview-modal");
  }

  function renderQuickViewBody() {
    const product = state.qvProduct;
    const body = document.getElementById("quickview-modal-body");
    const catLabel = document.getElementById("qv-category-label");
    if (!product || !body) return;

    const variant = product.variants[state.qvVariantIdx] || product.variants[0];
    if (catLabel) catLabel.textContent = product.categoryLabel;

    // Collect unique gallery URLs starting with active variant image
    const gallerySet = new Set([variant.image, ...(product.gallery || []), ...product.variants.map((v) => v.image)]);
    const gallery = Array.from(gallerySet).filter(Boolean);

    const uniqueColors = [];
    const seenC = new Set();
    product.variants.forEach((v) => {
      if (!seenC.has(v.color)) {
        seenC.add(v.color);
        uniqueColors.push(v.color);
      }
    });

    const uniqueModels = [];
    const seenM = new Set();
    product.variants.forEach((v) => {
      if (!seenM.has(v.model)) {
        seenM.add(v.model);
        uniqueModels.push(v.model);
      }
    });

    const specsRows = Object.entries(product.specs || {})
      .map(
        ([k, v]) => `
        <div class="spec-kv-row">
          <dt>${escapeHtml(k)}</dt>
          <dd>${escapeHtml(v)}</dd>
        </div>`
      )
      .join("");

    const boxList = (product.boxContents || [])
      .map((item) => `<li style="font-size: 0.85rem; color: var(--text-secondary);">✓ ${escapeHtml(item)}</li>`)
      .join("");

    const waText = encodeURIComponent(
      `Hello Shri Abirami Enterprises, I want to order:\n*Product:* ${product.name}\n*Variant:* ${variant.model} (${variant.color})\n*SKU:* ${variant.sku}\n*Qty:* ${state.qvQty}\n*Price:* ${formatPrice(variant.price * state.qvQty)}`
    );

    body.innerHTML = `
      <div class="quickview-grid">
        <div>
          <div class="qv-stage" id="qv-stage">
            <div class="rotator-3d">
              <div class="rotator-face rotator-face--front">
                <img id="qv-main-img" src="${escapeHtml(variant.image)}" alt="${escapeHtml(product.name)}" onerror="window.__abiramiImgFallback(this)" />
              </div>
              <div class="rotator-face rotator-face--back" style="padding: 1.25rem; gap: 0.55rem;">
                <span class="rotator-back__eyebrow">Shri Abirami • ISO 9001:2015 Certified</span>
                <div class="rotator-back__title" style="font-size: 1.05rem;">${escapeHtml(product.name)}</div>
                <div class="rotator-back__specs" style="gap: 0.4rem;">
                  <span class="rotator-back__chip" style="font-size: 0.74rem; padding: 0.25rem 0.55rem;">${escapeHtml(product.power)}</span>
                  <span class="rotator-back__chip" style="font-size: 0.74rem; padding: 0.25rem 0.55rem;">${escapeHtml(product.capacity)}</span>
                  <span class="rotator-back__chip" style="font-size: 0.74rem; padding: 0.25rem 0.55rem;">${escapeHtml(product.voltage)}</span>
                  <span class="rotator-back__chip" style="font-size: 0.74rem; padding: 0.25rem 0.55rem;">${escapeHtml(product.plugType)}</span>
                  <span class="rotator-back__chip" style="font-size: 0.74rem; padding: 0.25rem 0.55rem;">${escapeHtml(product.safetyLevel)}</span>
                </div>
                <div style="font-size: 0.72rem; color: rgba(255,255,255,0.72); margin-top: 0.25rem;">SKU: ${escapeHtml(variant.sku)} • ${escapeHtml(variant.color)}</div>
              </div>
            </div>
            <div class="rotator-shadow"></div>
          </div>
          <div class="qv-thumbs">
            ${gallery
              .slice(0, 6)
              .map(
                (src, i) => `
              <button type="button" class="qv-thumb ${src === variant.image && i === 0 ? "is-active" : ""}" data-qv-thumb="${escapeHtml(src)}">
                <img src="${escapeHtml(src)}" alt="Preview" onerror="window.__abiramiImgFallback(this)" />
              </button>`
              )
              .join("")}
          </div>
          ${
            boxList
              ? `<div style="margin-top: 1.1rem; background: var(--bg-page); border: 1px solid var(--border); border-radius: var(--radius-sm); padding: 0.85rem;">
                  <div style="font-size: 0.78rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.04em; margin-bottom: 0.4rem;">What's in the Box</div>
                  <ul style="display: flex; flex-direction: column; gap: 0.25rem;">${boxList}</ul>
                </div>`
              : ""
          }
        </div>

        <div style="display: flex; flex-direction: column; gap: 0.8rem;">
          <div style="font-size: 0.78rem; font-weight: 700; color: var(--text-muted);">SKU: ${escapeHtml(variant.sku)} • ${escapeHtml(product.series)}</div>
          <h2 id="qv-title" style="font-size: 1.4rem; margin: 0;">${escapeHtml(product.name)}</h2>
          <div style="display: flex; align-items: baseline; gap: 0.75rem;">
            <span style="font-family: var(--font-display); font-size: 1.65rem; font-weight: 800; color: var(--brand-primary);">${formatPrice(variant.price)}</span>
            <span style="font-size: 0.82rem; color: var(--success); font-weight: 600;">In Stock • Coimbatore Dispatch</span>
          </div>
          <p style="font-size: 0.92rem; color: var(--text-secondary); margin: 0;">${escapeHtml(product.description)}</p>

          ${
            uniqueModels.length > 1
              ? `<div>
                  <div style="font-size: 0.8rem; font-weight: 700; margin-bottom: 0.35rem;">Safety Model: <span style="color: var(--brand-primary);">${escapeHtml(variant.model)}</span></div>
                  <div class="model-mini-row">
                    ${uniqueModels
                      .map(
                        (m) =>
                          `<button type="button" class="model-mini-btn ${variant.model === m ? "is-active" : ""}" data-qv-model="${escapeHtml(m)}">${escapeHtml(m)}</button>`
                      )
                      .join("")}
                  </div>
                </div>`
              : ""
          }

          ${
            uniqueColors.length > 1
              ? `<div>
                  <div style="font-size: 0.8rem; font-weight: 700; margin-bottom: 0.35rem;">Finish / Color: <span style="color: var(--brand-primary);">${escapeHtml(variant.color)}</span></div>
                  <div class="swatch-row">
                    ${uniqueColors
                      .map((c) => {
                        const hex = window.ABIRAMI_COLOR_HEX[c] || "#888";
                        return `<button type="button" class="swatch-btn ${variant.color === c ? "is-active" : ""}" data-qv-color="${escapeHtml(c)}" style="background-color: ${hex};" title="${escapeHtml(c)}"></button>`;
                      })
                      .join("")}
                  </div>
                </div>`
              : ""
          }

          <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 0.65rem; padding-top: 0.35rem;">
            <div class="qty-stepper" style="height: 42px;">
              <button type="button" id="qv-qty-dec" style="height: 40px; width: 34px;">−</button>
              <span id="qv-qty-val">${state.qvQty}</span>
              <button type="button" id="qv-qty-inc" style="height: 40px; width: 34px;">+</button>
            </div>
            <button type="button" id="qv-add-btn" class="btn btn-primary" style="flex: 1;">Add to Cart — ${formatPrice(variant.price * state.qvQty)}</button>
            <a href="https://wa.me/${window.ABIRAMI_SITE.contact.whatsappNumber}?text=${waText}" target="_blank" rel="noopener" class="btn btn-whatsapp">WhatsApp Order</a>
          </div>

          <dl class="spec-kv-list">${specsRows}</dl>
        </div>
      </div>
    `;

    if (activeQuickViewCleanup) {
      activeQuickViewCleanup();
      activeQuickViewCleanup = null;
    }

    body.querySelectorAll("[data-qv-thumb]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const mainImg = document.getElementById("qv-main-img");
        if (mainImg) {
          delete mainImg.dataset.fallbackApplied;
          mainImg.src = btn.dataset.qvThumb;
        }
        body.querySelectorAll(".qv-thumb").forEach((t) => t.classList.remove("is-active"));
        btn.classList.add("is-active");
      });
    });

    body.querySelectorAll("[data-qv-color]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const targetColor = btn.dataset.qvColor;
        const currentModel = variant.model;
        let idx = product.variants.findIndex((v) => v.color === targetColor && v.model === currentModel);
        if (idx === -1) idx = product.variants.findIndex((v) => v.color === targetColor);
        if (idx >= 0) {
          state.qvVariantIdx = idx;
          renderQuickViewBody();
        }
      });
    });

    body.querySelectorAll("[data-qv-model]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const targetModel = btn.dataset.qvModel;
        const currentColor = variant.color;
        let idx = product.variants.findIndex((v) => v.model === targetModel && v.color === currentColor);
        if (idx === -1) idx = product.variants.findIndex((v) => v.model === targetModel);
        if (idx >= 0) {
          state.qvVariantIdx = idx;
          renderQuickViewBody();
        }
      });
    });

    document.getElementById("qv-qty-dec")?.addEventListener("click", () => {
      state.qvQty = Math.max(1, state.qvQty - 1);
      renderQuickViewBody();
    });

    document.getElementById("qv-qty-inc")?.addEventListener("click", () => {
      state.qvQty += 1;
      renderQuickViewBody();
    });

    document.getElementById("qv-add-btn")?.addEventListener("click", () => {
      addProductToCart(product.id, state.qvVariantIdx, state.qvQty);
      closeAllOverlays();
      openDrawer("cart-drawer");
    });
  }

  /* ========================================================================
     Comparison Logic & Modal
     ======================================================================== */

  function toggleCompare(baseProductId) {
    const idx = state.compare.indexOf(baseProductId);
    if (idx >= 0) {
      state.compare.splice(idx, 1);
      showToast("Removed from comparison");
    } else {
      if (state.compare.length >= 3) {
        showToast("Compare up to 3 appliances at once. Clear one to add another.");
        return;
      }
      state.compare.push(baseProductId);
      showToast("Added to comparison tray");
    }
    saveState();
    updateHeaderBadges();
    document.querySelectorAll(`[data-toggle-compare="${baseProductId}"]`).forEach((btn) => {
      const active = state.compare.includes(baseProductId);
      btn.classList.toggle("is-selected", active);
      btn.textContent = active ? "✓ Comparing" : "+ Compare";
    });
  }

  function renderCompareModal() {
    const body = document.getElementById("compare-modal-body");
    if (!body) return;

    if (state.compare.length === 0) {
      body.innerHTML = `
        <div style="text-align: center; padding: 2.5rem 1rem;">
          <p style="color: var(--text-secondary); margin-bottom: 1rem;">Click <strong>+ Compare</strong> on any 2 or 3 products to compare power, plug type, safety architecture, and price side by side.</p>
          <a href="shop.html" class="btn btn-primary btn-sm">Browse Catalog</a>
        </div>
      `;
      return;
    }

    const items = state.compare.map((id) => window.ABIRAMI_PRODUCTS.find((p) => p.id === id)).filter(Boolean);
    const rows = [
      { label: "Starting Price", fn: (p) => `<strong>${formatPrice(p.price)}</strong>` },
      { label: "Category", fn: (p) => escapeHtml(p.categoryLabel) },
      { label: "Power Rating", fn: (p) => escapeHtml(p.power) },
      { label: "Capacity / Flow", fn: (p) => escapeHtml(p.capacity) },
      { label: "Voltage / Pressure", fn: (p) => `${escapeHtml(p.voltage)} • ${escapeHtml(p.pressure)}` },
      { label: "Plug / Wiring", fn: (p) => escapeHtml(p.plugType) },
      { label: "Safety Architecture", fn: (p) => escapeHtml(p.safetyLevel) },
      { label: "Colors / Options", fn: (p) => `${p.variants.length} configuration(s)` }
    ];

    body.innerHTML = `
      <div class="table-scroll">
        <table class="compare-table" style="min-width: 600px;">
          <thead>
            <tr>
              <th>Specification</th>
              ${items
                .map(
                  (p) => `
                <th>
                  <div style="display: flex; align-items: center; gap: 0.5rem;">
                    <img src="${escapeHtml(p.variants[0].image)}" alt="" style="width: 38px; height: 38px; object-fit: contain; background: #FFF; border-radius: 6px; padding: 2px;" onerror="window.__abiramiImgFallback(this)" />
                    <span>${escapeHtml(p.shortName)}</span>
                  </div>
                </th>`
                )
                .join("")}
            </tr>
          </thead>
          <tbody>
            ${rows
              .map(
                (r) => `
              <tr>
                <td><strong>${r.label}</strong></td>
                ${items.map((p) => `<td>${r.fn(p)}</td>`).join("")}
              </tr>`
              )
              .join("")}
            <tr>
              <td><strong>Actions</strong></td>
              ${items
                .map(
                  (p) => `
                <td>
                  <div style="display: flex; gap: 0.4rem;">
                    <button type="button" class="btn btn-primary btn-sm" onclick="window.AbiramiApp.addProductToCart('${escapeHtml(p.id)}', 0)">Add</button>
                    <button type="button" class="btn btn-outline btn-sm" onclick="window.AbiramiApp.openQuickView('${escapeHtml(p.id)}')">Specs</button>
                  </div>
                </td>`
                )
                .join("")}
            </tr>
          </tbody>
        </table>
      </div>
    `;
  }

  /* ========================================================================
     Global Search Modal & Checkout Modal
     ======================================================================== */

  function renderSearchResults(query) {
    const container = document.getElementById("global-search-results");
    if (!container) return;
    const q = query.trim().toLowerCase();

    const pool = window.ABIRAMI_PRODUCTS;
    const matches = q
      ? pool.filter((p) => {
          const blob = [p.name, p.sku, p.categoryLabel, p.power, p.capacity, p.safetyLevel, ...p.variants.map((v) => `${v.color} ${v.model} ${v.sku}`)].join(" ").toLowerCase();
          return blob.includes(q);
        })
      : pool.slice(0, 6);

    if (matches.length === 0) {
      container.innerHTML = `<div style="padding: 1.5rem; text-align: center; color: var(--text-muted);">No matching products found for "${escapeHtml(query)}". Try "3L", "MCB", "Floating", "Bucket", or "Car Washer".</div>`;
      return;
    }

    container.innerHTML = matches
      .map(
        (p) => `
      <div style="display: flex; align-items: center; justify-content: space-between; gap: 0.85rem; padding: 0.65rem 0.85rem; border: 1px solid var(--border); border-radius: var(--radius-sm); background: var(--bg-page);">
        <div style="display: flex; align-items: center; gap: 0.8rem; min-width: 0;">
          <img src="${escapeHtml(p.variants[0].image)}" alt="" style="width: 52px; height: 52px; object-fit: contain; background: #FFF; border-radius: 6px; padding: 3px; border: 1px solid var(--border); flex-shrink: 0;" onerror="window.__abiramiImgFallback(this)" />
          <div style="min-width: 0;">
            <div style="font-weight: 700; font-size: 0.92rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${escapeHtml(p.name)}</div>
            <div style="font-size: 0.78rem; color: var(--text-muted);">${escapeHtml(p.power)} • ${escapeHtml(p.capacity)} • ${p.variants.length} variant(s)</div>
          </div>
        </div>
        <div style="display: flex; align-items: center; gap: 0.5rem; flex-shrink: 0;">
          <strong style="color: var(--brand-primary);">${formatPrice(p.price)}</strong>
          <button type="button" class="btn btn-outline btn-sm" onclick="window.AbiramiApp.openQuickView('${escapeHtml(p.id)}')">View</button>
        </div>
      </div>`
      )
      .join("");
  }

  let swRegistrationPromise = null;

  function initServiceWorker() {
    if ("serviceWorker" in navigator && window.isSecureContext) {
      swRegistrationPromise = navigator.serviceWorker
        .register("./sw.js")
        .catch(() => null);
    }
  }

  function generateOrderRef() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, "0");
    const d = String(now.getDate()).padStart(2, "0");
    const rand = Math.floor(1000 + Math.random() * 9000);
    return `ABM-${y}${m}${d}-${rand}`;
  }

  async function sendOrderOSNotification(order) {
    if (!("Notification" in window)) {
      return { sent: false, code: "unsupported", message: "Browser does not support OS Notifications." };
    }
    if (!window.isSecureContext) {
      return { sent: false, code: "insecure", message: "OS notifications require HTTPS or localhost." };
    }

    let permission = Notification.permission;
    if (permission === "default") {
      try {
        permission = await Promise.race([
          Notification.requestPermission(),
          new Promise((resolve) => setTimeout(() => resolve("default"), 1800))
        ]);
      } catch {
        return { sent: false, code: "error", message: "Could not request OS notification permission." };
      }
    }

    if (permission !== "granted") {
      return { sent: false, code: "denied", message: "OS notification permission was blocked in browser settings." };
    }

    const isPaid = Boolean(order.payment && order.payment.verified);
    const title = isPaid
      ? `Payment Verified • ${order.orderRef}`
      : `Order Confirmed • ${order.orderRef}`;
    const bodyText = isPaid
      ? `Paid ${formatPrice(order.payment.amountInr || order.subtotal)} via Razorpay (${order.payment.paymentId}). Queued for ${order.regionLabel} dispatch.`
      : `Thank you, ${order.customer.name}! ${order.totalQty} item(s) (${formatPrice(order.subtotal)}) queued for ${order.regionLabel} dispatch.`;
    const options = {
      body: bodyText,
      icon: "https://shriabirami.com/wp-content/uploads/2023/09/cropped-cropped-abirami-logo-192x192.png",
      badge: "https://shriabirami.com/wp-content/uploads/2023/09/cropped-cropped-abirami-logo-192x192.png",
      vibrate: [200, 100, 200],
      tag: `abirami-${order.orderRef}`,
      renotify: true,
      data: { url: window.location.href, orderRef: order.orderRef }
    };

    try {
      // ServiceWorkerRegistration.showNotification is required on Android Chrome for real OS notifications
      if ("serviceWorker" in navigator) {
        const reg =
          (swRegistrationPromise ? await swRegistrationPromise : null) ||
          (await navigator.serviceWorker.getRegistration());
        if (reg && typeof reg.showNotification === "function") {
          await reg.showNotification(title, options);
          return { sent: true, code: "sw", message: "Actual OS mobile/desktop notification sent to your device!" };
        }
      }
      new Notification(title, options);
      return { sent: true, code: "web", message: "OS notification sent to your device!" };
    } catch {
      return { sent: false, code: "error", message: "Device blocked notification display; order receipt saved below." };
    }
  }

  let razorpayScriptPromise = null;

  function getRazorpayConfig() {
    const userCfg = window.ABIRAMI_RAZORPAY || {};
    return {
      ...DEFAULT_RAZORPAY_CONFIG,
      ...userCfg,
      endpoints: {
        ...DEFAULT_RAZORPAY_CONFIG.endpoints,
        ...(userCfg.endpoints || {})
      }
    };
  }

  function loadRazorpayCheckoutScript() {
    if (typeof window.Razorpay === "function") {
      return Promise.resolve(window.Razorpay);
    }
    if (razorpayScriptPromise) return razorpayScriptPromise;

    const scriptUrl = "https://checkout.razorpay.com/v1/checkout.js";
    const existing = document.querySelector(`script[src="${scriptUrl}"]`);
    if (existing && existing.dataset.rzpLoadState === "error") {
      existing.remove();
    } else if (existing && existing.dataset.rzpLoadState === "loaded") {
      return Promise.reject(new Error("Razorpay Checkout loaded without exposing window.Razorpay."));
    }

    razorpayScriptPromise = new Promise((resolve, reject) => {
      const target = document.querySelector(`script[src="${scriptUrl}"]`) || document.createElement("script");
      const isNew = !target.parentNode;
      let settled = false;

      const finish = (err) => {
        if (settled) return;
        settled = true;
        clearTimeout(timeoutId);
        if (err) {
          target.dataset.rzpLoadState = "error";
          razorpayScriptPromise = null;
          reject(err);
        } else {
          target.dataset.rzpLoadState = "loaded";
          resolve(window.Razorpay);
        }
      };

      const timeoutId = setTimeout(() => {
        finish(new Error("Timed out loading Razorpay Checkout. Check your internet connection and retry."));
      }, 15000);

      target.addEventListener("load", () => {
        if (typeof window.Razorpay === "function") finish(null);
        else finish(new Error("Razorpay Checkout loaded without exposing window.Razorpay."));
      }, { once: true });

      target.addEventListener("error", () => {
        finish(new Error("Could not load Razorpay Checkout script. Check your internet connection or ad blocker."));
      }, { once: true });

      if (isNew) {
        target.src = scriptUrl;
        target.async = true;
        target.dataset.rzpLoadState = "loading";
        document.head.appendChild(target);
      }
    });

    return razorpayScriptPromise;
  }

  function normalizePhoneForRazorpay(rawPhone) {
    const digits = String(rawPhone || "").replace(/\D/g, "");
    if (digits.length === 10) return `+91${digits}`;
    if (digits.length === 12 && digits.startsWith("91")) return `+${digits}`;
    return String(rawPhone || "").trim();
  }

  function renderOrderReceipt(body, orderRecord, notifyResult, rInfo) {
    const payment = orderRecord.payment || { status: "pending", verified: false };
    const isVerifiedPaid = payment.verified === true;
    const isUnverifiedTest = payment.status === "unverified_test";

    const statusStyle = notifyResult.sent
      ? "background: var(--success-bg); color: var(--success); border: 1px solid #B7E4D3;"
      : "background: var(--warning-bg); color: var(--warning); border: 1px solid #F3D9A4;";

    const pillClass = isVerifiedPaid ? "receipt-status-pill--paid" : "receipt-status-pill--pending";
    const pillText = isVerifiedPaid
      ? "Paid • Verified via Razorpay"
      : isUnverifiedTest
      ? "Test Mode • Unverified Payment"
      : "Pay Later / Confirm on WhatsApp";

    const itemsRows = orderRecord.items
      .map(
        (i) => `
        <div style="display: flex; justify-content: space-between; gap: 0.5rem; font-size: 0.82rem; padding: 0.35rem 0; border-bottom: 1px solid var(--border);">
          <span>${escapeHtml(i.name)} (${escapeHtml(i.color)}) × ${i.qty}</span>
          <strong>${formatPrice(i.price * i.qty)}</strong>
        </div>`
      )
      .join("");

    const paymentMetaHtml =
      payment.paymentId || payment.razorpayOrderId
        ? `
          <div class="payment-meta-grid">
            ${payment.paymentId ? `<div><span>Payment ID</span><strong>${escapeHtml(payment.paymentId)}</strong></div>` : ""}
            ${payment.razorpayOrderId ? `<div><span>Razorpay Order ID</span><strong>${escapeHtml(payment.razorpayOrderId)}</strong></div>` : ""}
            ${payment.method ? `<div><span>Payment Mode</span><strong>${escapeHtml(String(payment.method).toUpperCase())}</strong></div>` : ""}
            <div><span>Payment Status</span><strong>${escapeHtml(isVerifiedPaid ? "CAPTURED / VERIFIED" : "TEST (UNVERIFIED)")}</strong></div>
          </div>
        `
        : "";

    const shippingNote =
      typeof payment.shippingInr === "number" && payment.shippingInr > 0
        ? `
          <div style="display: flex; justify-content: space-between; padding-top: 0.35rem; font-size: 0.84rem; color: var(--text-secondary);">
            <span>Shipping (${escapeHtml(rInfo.label)})</span>
            <strong>${formatPrice(payment.shippingInr)}</strong>
          </div>`
        : `
          <div style="font-size: 0.74rem; color: var(--text-muted); padding-top: 0.25rem;">
            Shipping/freight charges (if applicable) will be confirmed separately before dispatch.
          </div>`;

    const waUrl = `https://wa.me/${window.ABIRAMI_SITE.contact.whatsappNumber}?text=${buildWhatsAppOrderText(
      orderRecord.customer,
      orderRecord.orderRef,
      orderRecord.items,
      payment
    )}`;

    const totalDisplay =
      typeof payment.amountInr === "number" && payment.amountInr > 0
        ? payment.amountInr
        : orderRecord.subtotal;

    const titleEl = document.getElementById("checkout-modal-title");
    if (titleEl) {
      titleEl.textContent = isVerifiedPaid ? "Payment Successful & Order Confirmed ✓" : "Order Placed Successfully ✓";
    }

    body.innerHTML = `
      <div style="display: flex; flex-direction: column; gap: 0.9rem;">
        <div style="background: #ECFDF5; color: #065F46; border: 1px solid #6EE7B7; border-radius: var(--radius-sm); padding: 0.9rem 1rem; display: flex; flex-direction: column; gap: 0.25rem;">
          <strong style="font-size: 0.98rem;">✓ ${isVerifiedPaid ? "Payment Received & Order Placed!" : "Order Confirmed!"}</strong>
          <span style="font-size: 0.82rem;">Order <strong>#${escapeHtml(orderRecord.orderRef)}</strong> has been received in our Coimbatore factory dashboard.</span>
        </div>

        <div style="${statusStyle} border-radius: var(--radius-sm); padding: 0.7rem 0.9rem; font-size: 0.82rem; font-weight: 600;">
          ${notifyResult.sent ? "🔔" : "ℹ"} ${escapeHtml(notifyResult.message)}
        </div>

        ${
          isUnverifiedTest
            ? `<div class="razorpay-status-banner razorpay-status-banner--warning is-visible">
                 <strong>Local Test Mode Notice:</strong> Signature verification was skipped because no backend API was connected. Deploy the included <code>api/razorpay/*</code> Vercel Functions before accepting live payments.
               </div>`
            : ""
        }

        <div style="background: var(--bg-page); border: 1px solid var(--border); border-radius: var(--radius-sm); padding: 0.95rem;">
          <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.45rem; margin-bottom: 0.55rem;">
            <span class="receipt-status-pill ${pillClass}">${escapeHtml(pillText)}</span>
            <strong style="font-family: var(--font-display); color: var(--brand-primary);">${escapeHtml(orderRecord.orderRef)}</strong>
          </div>
          <div style="font-size: 0.83rem; color: var(--text-secondary); margin-bottom: 0.65rem;">
            <strong>${escapeHtml(orderRecord.customer.name)}</strong> • ${escapeHtml(orderRecord.customer.phone)}${orderRecord.customer.email ? ` • ${escapeHtml(orderRecord.customer.email)}` : ""}<br />
            ${escapeHtml(orderRecord.customer.address)}${orderRecord.customer.gstin ? `<br />GSTIN: ${escapeHtml(orderRecord.customer.gstin)}` : ""}<br />
            Dispatch Region: ${escapeHtml(rInfo.label)} (${escapeHtml(rInfo.days)})
          </div>
          ${paymentMetaHtml}
          <div>${itemsRows}</div>
          <div style="display: flex; justify-content: space-between; padding-top: 0.55rem; font-size: 0.96rem;">
            <strong>${isVerifiedPaid ? "Total Paid" : "Product Subtotal"}</strong>
            <strong style="color: var(--brand-primary); font-family: var(--font-display);">${formatPrice(totalDisplay)}</strong>
          </div>
          ${shippingNote}
        </div>

        <div style="display: flex; flex-direction: column; gap: 0.55rem;">
          <a href="${waUrl}" target="_blank" rel="noopener" class="btn btn-whatsapp">Send Order #${escapeHtml(orderRecord.orderRef)} to Owner WhatsApp (+91 99944 50500)</a>
          <a href="index.html" id="chk-go-home-btn" class="btn btn-primary" style="text-align: center;">Go to Home →</a>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 0.5rem;">
            <button type="button" id="chk-resend-os-btn" class="btn btn-outline btn-sm">Resend OS Alert</button>
            <button type="button" id="chk-print-btn" class="btn btn-outline btn-sm">Print Receipt</button>
          </div>
        </div>
      </div>
    `;

    openModal("checkout-modal");
    body.scrollTop = 0;

    document.getElementById("chk-go-home-btn")?.addEventListener("click", (e) => {
      if (document.body.dataset.page === "home") {
        e.preventDefault();
        closeAllOverlays();
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    });

    document.getElementById("chk-resend-os-btn")?.addEventListener("click", async () => {
      const res = await sendOrderOSNotification(orderRecord);
      showToast(res.message);
    });

    document.getElementById("chk-print-btn")?.addEventListener("click", () => {
      window.print();
    });
  }

  function openCheckoutModal() {
    const body = document.getElementById("checkout-modal-body");
    if (!body) return;
    const { totalQty, subtotal } = getCartTotals();

    if (totalQty === 0) {
      body.innerHTML = `
        <div style="text-align: center; padding: 1.5rem 0.5rem; color: var(--text-muted);">
          <p style="font-weight: 600; color: var(--text-main); margin-bottom: 0.4rem;">Your cart is empty</p>
          <p style="font-size: 0.88rem; margin-bottom: 1rem;">Add a water heater or car washer before proceeding to checkout.</p>
          <a href="shop.html" class="btn btn-primary btn-sm">Browse Catalog</a>
        </div>
      `;
      openModal("checkout-modal");
      return;
    }

    const rInfo = window.ABIRAMI_SITE.shippingRates[state.region] || window.ABIRAMI_SITE.shippingRates.tn;
    const cfg = getRazorpayConfig();
    const draft = state.checkoutDraft;
    const initialMethod = draft.paymentMethod === "cod_149" ? "cod_149" : "razorpay";

    body.innerHTML = `
      <form id="checkout-inquiry-form" style="display: flex; flex-direction: column; gap: 0.85rem;" novalidate>
        <div style="background: var(--bg-page); border: 1px solid var(--border); border-radius: var(--radius-sm); padding: 0.85rem; font-size: 0.86rem;">
          <div style="display: flex; justify-content: space-between; align-items: baseline; flex-wrap: wrap; gap: 0.35rem;">
            <strong>Order Summary (${totalQty} item${totalQty === 1 ? "" : "s"})</strong>
            <strong style="font-family: var(--font-display); font-size: 1.15rem; color: var(--brand-primary);">${formatPrice(subtotal)}</strong>
          </div>
          <span style="color: var(--text-secondary); display: block; margin-top: 0.2rem;">Delivery Region: ${escapeHtml(rInfo.label)} (${escapeHtml(rInfo.days)})</span>
          <span style="color: var(--text-muted); font-size: 0.76rem; display: block; margin-top: 0.15rem;">
            ${cfg.includeShipping ? "Shipping calculation will be confirmed on the payment screen." : "Product subtotal only — courier/freight charges confirmed separately on WhatsApp before dispatch."}
          </span>
        </div>

        <div class="payment-methods" role="radiogroup" aria-label="Choose payment option">
          <label class="payment-method-card ${initialMethod === "razorpay" ? "is-selected" : ""}" data-payment-card="razorpay">
            <input type="radio" name="chk-payment-method" value="razorpay" ${initialMethod === "razorpay" ? "checked" : ""} />
            <div class="payment-method-card__content">
              <div class="payment-method-card__head">
                <span class="payment-method-card__title">Pay Online via Razorpay</span>
                <span class="payment-method-badge">Secured</span>
              </div>
              <div class="payment-method-card__desc">UPI (GPay, PhonePe, Paytm), Credit/Debit Cards, Netbanking &amp; Wallets</div>
            </div>
          </label>

          <label class="payment-method-card ${initialMethod === "cod_149" ? "is-selected" : ""}" data-payment-card="cod_149">
            <input type="radio" name="chk-payment-method" value="cod_149" ${initialMethod === "cod_149" ? "checked" : ""} />
            <div class="payment-method-card__content">
              <div class="payment-method-card__head">
                <span class="payment-method-card__title">Cash on Delivery (Pay ₹149 Advance)</span>
                <span class="payment-method-badge payment-method-badge--soft">COD</span>
              </div>
              <div class="payment-method-card__desc">Pay ₹149 via Razorpay to confirm COD; pay remaining balance on delivery</div>
            </div>
          </label>
        </div>

        <div class="checkout-form-row">
          <div>
            <label for="chk-name" style="display: block; font-size: 0.82rem; font-weight: 600; margin-bottom: 0.25rem;">Full Name *</label>
            <input id="chk-name" type="text" class="form-input" required placeholder="Customer or business name" value="${escapeHtml(draft.name)}" />
          </div>
          <div>
            <label for="chk-phone" style="display: block; font-size: 0.82rem; font-weight: 600; margin-bottom: 0.25rem;">Phone / WhatsApp *</label>
            <input id="chk-phone" type="tel" class="form-input" required placeholder="+91 98..." value="${escapeHtml(draft.phone)}" />
          </div>
        </div>

        <div class="checkout-form-row">
          <div>
            <label for="chk-email" style="display: block; font-size: 0.82rem; font-weight: 600; margin-bottom: 0.25rem;">Email (for receipt)</label>
            <input id="chk-email" type="email" class="form-input" placeholder="you@example.com" value="${escapeHtml(draft.email)}" />
          </div>
          <div>
            <label for="chk-gst" style="display: block; font-size: 0.82rem; font-weight: 600; margin-bottom: 0.25rem;">GSTIN (Optional B2B)</label>
            <input id="chk-gst" type="text" class="form-input" placeholder="33XXXXX0000X1Z5" value="${escapeHtml(draft.gstin)}" />
          </div>
        </div>

        <div>
          <label for="chk-addr" style="display: block; font-size: 0.82rem; font-weight: 600; margin-bottom: 0.25rem;">Delivery Address &amp; Pincode *</label>
          <textarea id="chk-addr" rows="2" class="form-textarea" required placeholder="Door No, Street, City, State, Pincode">${escapeHtml(draft.address)}</textarea>
        </div>

        <div class="razorpay-status-banner" id="chk-status-banner" role="alert" aria-live="polite"></div>

        <div class="razorpay-trust-row" id="chk-trust-row" style="${initialMethod === "razorpay" ? "" : "display: none;"}">
          <span>256-bit SSL Encrypted • UPI, Cards &amp; Netbanking</span>
          <strong id="chk-razorpay-mode-label">Powered by Razorpay</strong>
        </div>

        <button type="submit" id="chk-submit-btn" class="btn btn-primary">
          ${initialMethod === "razorpay" ? `Pay ${formatPrice(subtotal)} with Razorpay` : "Place Order & Send OS Notification"}
        </button>
      </form>
    `;

    openModal("checkout-modal");

    const formEl = document.getElementById("checkout-inquiry-form");
    const submitBtn = document.getElementById("chk-submit-btn");
    const statusBanner = document.getElementById("chk-status-banner");
    const trustRow = document.getElementById("chk-trust-row");
    const modeLabelEl = document.getElementById("chk-razorpay-mode-label");

    if (window.location.protocol === "http:" || window.location.protocol === "https:") {
      fetch(cfg.endpoints.config, { method: "GET" })
        .then(async (res) => {
          const ctype = res.headers.get("content-type") || "";
          if (!res.ok || !ctype.includes("application/json")) return null;
          return res.json();
        })
        .then((remoteCfg) => {
          if (!remoteCfg) return;
          if (typeof remoteCfg.includeShipping === "boolean") {
            cfg.includeShipping = remoteCfg.includeShipping;
          }
          if (modeLabelEl && remoteCfg.configured) {
            modeLabelEl.textContent =
              remoteCfg.mode === "test"
                ? "Razorpay (Test Mode Active)"
                : "Powered by Razorpay";
          }
        })
        .catch(() => {});
    }

    function setBanner(message, tone = "info") {
      if (!statusBanner) return;
      if (!message) {
        statusBanner.className = "razorpay-status-banner";
        statusBanner.textContent = "";
        return;
      }
      statusBanner.className = `razorpay-status-banner is-visible razorpay-status-banner--${tone}`;
      statusBanner.textContent = message;
    }

    function getSelectedMethod() {
      const checked = formEl?.querySelector('input[name="chk-payment-method"]:checked');
      return checked ? checked.value : "razorpay";
    }

    function updateMethodUI() {
      const method = getSelectedMethod();
      state.checkoutDraft.paymentMethod = method;
      formEl?.querySelectorAll("[data-payment-card]").forEach((card) => {
        card.classList.toggle("is-selected", card.dataset.paymentCard === method);
      });
      if (trustRow) trustRow.style.display = "flex";
      if (submitBtn && !submitBtn.disabled) {
        submitBtn.textContent =
          method === "cod_149"
            ? "Pay ₹149 with Razorpay to Confirm COD"
            : `Pay ${formatPrice(subtotal)} with Razorpay`;
      }
      setBanner("");
    }

    formEl?.querySelectorAll('input[name="chk-payment-method"]').forEach((radio) => {
      radio.addEventListener("change", updateMethodUI);
    });

    function setButtonBusy(busy, label) {
      if (!submitBtn) return;
      submitBtn.disabled = busy;
      if (label) submitBtn.textContent = label;
      else updateMethodUI();
    }

    async function finalizeOrder(info, orderRef, itemsSnapshot, snapshotTotals, paymentInfo) {
      const orderRecord = {
        id: orderRef,
        orderRef,
        createdAt: new Date().toLocaleString("en-IN"),
        customer: info,
        regionLabel: rInfo.label,
        totalQty: snapshotTotals.totalQty,
        subtotal: snapshotTotals.subtotal,
        items: itemsSnapshot,
        payment: paymentInfo
      };

      state.orders.unshift(orderRecord);
      state.cart = [];
      saveState();
      renderCart();
      updateHeaderBadges();

      try {
        await fetch("/api/store/state", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ scope: "public-order", order: orderRecord }),
          keepalive: true
        }).catch(() => {});
      } catch {
        // Ignore offline/local static server errors
      }

      const notifyResult = await sendOrderOSNotification(orderRecord);
      renderOrderReceipt(body, orderRecord, notifyResult, rInfo);

      // Automatically open WhatsApp message to owner number in a new tab without leaving the site
      if (paymentInfo?.method === "whatsapp" || paymentInfo?.verified) {
        const waUrl = `https://wa.me/${window.ABIRAMI_SITE.contact.whatsappNumber}?text=${buildWhatsAppOrderText(
          orderRecord.customer,
          orderRecord.orderRef,
          orderRecord.items,
          orderRecord.payment
        )}`;
        try {
          window.open(waUrl, "_blank", "noopener");
        } catch {
          // Popup blocker fallback: user still has the prominent WhatsApp button inside the Success Popup
        }
      }
    }

    async function handleRazorpayFlow(info, itemsSnapshot, snapshotTotals, paymentMode = "razorpay") {
      const isCodAdvance = paymentMode === "cod_149";
      const amountPaise = isCodAdvance ? 14900 : Math.round(Number(snapshotTotals.subtotal || 0) * 100);
      if (!Number.isFinite(amountPaise) || amountPaise < 100) {
        setBanner("Minimum payable order amount is ₹1.00 (100 paise).", "error");
        setButtonBusy(false);
        return;
      }

      setBanner("Preparing secure Razorpay checkout...", "info");
      setButtonBusy(true, "Connecting to Razorpay...");

      let RazorpayCtor;
      try {
        RazorpayCtor = await loadRazorpayCheckoutScript();
      } catch (err) {
        setBanner(err instanceof Error ? err.message : "Failed to load Razorpay Checkout.", "error");
        setButtonBusy(false);
        return;
      }

      // Attempt authoritative server-side order creation first
      let serverOrder = null;
      let serverUnavailableReason = "";

      if (window.location.protocol === "http:" || window.location.protocol === "https:") {
        try {
          const orderRes = await fetch(cfg.endpoints.createOrder, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              items: itemsSnapshot.map((item) => ({
                sku: item.sku,
                name: item.name,
                color: item.color,
                image: item.image || "",
                qty: item.qty,
                unitPrice: item.price
              })),
              region: state.region,
              buyerMode: state.buyerMode,
              paymentMode,
              customer: info
            })
          });

          const orderJson = await orderRes.json().catch(() => ({}));
          const createdOrderId = orderJson.orderId || orderJson.order_id;
          if (orderRes.ok && orderJson.ok && createdOrderId && orderJson.keyId) {
            serverOrder = { ...orderJson, orderId: createdOrderId };
          } else if (orderRes.status === 404 || orderRes.status === 405 || orderRes.status === 503) {
            serverUnavailableReason =
              orderJson.error ||
              "Razorpay backend API is not configured yet. Set RAZORPAY_KEY_ID & RAZORPAY_KEY_SECRET on Vercel.";
          } else {
            setBanner(orderJson.error || "Unable to start Razorpay order. Please check details and retry.", "error");
            setButtonBusy(false);
            return;
          }
        } catch {
          serverUnavailableReason =
            "Could not reach /api/razorpay/create-order. Run via Vercel CLI (`vercel dev`) or deploy to Vercel.";
        }
      } else {
        serverUnavailableReason =
          "Online payments require HTTP/HTTPS (Vercel deployment or `vercel dev`). Use WhatsApp / Pay Later for file:// preview.";
      }

      // Secure server-verified Razorpay checkout flow
      if (serverOrder) {
        setBanner("");
        let paymentFailed = false;
        const rzpOptions = {
          key: serverOrder.keyId,
          amount: serverOrder.amount,
          currency: serverOrder.currency || cfg.currency,
          name: cfg.businessName,
          description: cfg.businessDescription,
          image: cfg.logoUrl,
          order_id: serverOrder.orderId,
          prefill: {
            name: info.name,
            email: info.email || undefined,
            contact: normalizePhoneForRazorpay(info.phone)
          },
          notes: {
            receipt: serverOrder.receipt,
            region: rInfo.label,
            buyer_mode: state.buyerMode
          },
          theme: {
            color: cfg.themeColor || "#C93326"
          },
          modal: {
            ondismiss: () => {
              if (!paymentFailed) {
                setBanner("Payment cancelled — your cart and delivery details are still saved.", "info");
              }
              setButtonBusy(false);
            }
          },
          handler: async (rzpResponse) => {
            setBanner("Payment received. Verifying signature securely with server...", "info");
            setButtonBusy(true, "Verifying Payment...");

            try {
              const verifyRes = await fetch(cfg.endpoints.verifyPayment, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  razorpay_order_id: rzpResponse.razorpay_order_id,
                  razorpay_payment_id: rzpResponse.razorpay_payment_id,
                  razorpay_signature: rzpResponse.razorpay_signature,
                  receipt: serverOrder.receipt,
                  order: {
                    id: serverOrder.receipt,
                    orderRef: serverOrder.receipt,
                    createdAt: new Date().toLocaleString("en-IN"),
                    customer: info,
                    regionLabel: rInfo.label,
                    totalQty: snapshotTotals.totalQty,
                    subtotal: snapshotTotals.subtotal,
                    items: itemsSnapshot
                  }
                })
              });

              const verifyJson = await verifyRes.json().catch(() => ({}));
              if (!verifyRes.ok || !verifyJson.ok || !verifyJson.verified) {
                setBanner(
                  `${verifyJson.error || "Signature verification could not be completed."} Payment ID: ${rzpResponse.razorpay_payment_id || "N/A"}. Please contact +91 99944 50500 before retrying.`,
                  "warning"
                );
                setButtonBusy(false);
                return;
              }

              await finalizeOrder(info, serverOrder.receipt, itemsSnapshot, snapshotTotals, {
                verified: true,
                status: verifyJson.status || "captured",
                method: verifyJson.method || "online",
                paymentId: verifyJson.paymentId || rzpResponse.razorpay_payment_id,
                razorpayOrderId: verifyJson.orderId || rzpResponse.razorpay_order_id,
                amountInr: verifyJson.amountInr || serverOrder.totalInr,
                shippingInr: serverOrder.shippingInr || 0
              });
            } catch {
              setBanner(
                `Network error while verifying payment. Keep your Payment ID (${rzpResponse.razorpay_payment_id || "N/A"}) and contact +91 99944 50500 to confirm.`,
                "warning"
              );
              setButtonBusy(false);
            }
          }
        };

        try {
          const rzpInstance = new RazorpayCtor(rzpOptions);
          rzpInstance.on("payment.failed", (evt) => {
            paymentFailed = true;
            const errMsg = evt?.error?.description || "Transaction failed or was declined.";
            const errCode = evt?.error?.code ? ` (${evt.error.code})` : "";
            setBanner(`Payment failed: ${errMsg}${errCode}. Please try again or choose WhatsApp / Pay Later.`, "error");
            setButtonBusy(false);
          });
          rzpInstance.open();
        } catch (err) {
          setBanner(err instanceof Error ? err.message : "Could not open Razorpay Checkout window.", "error");
          setButtonBusy(false);
        }
        return;
      }

      // Explicit client-only TEST preview fallback (strictly blocks rzp_live_ keys)
      const fallbackKey = String(cfg.keyId || "").trim();
      const canUseTestPreview =
        cfg.allowClientOnlyTestMode === true &&
        fallbackKey.startsWith("rzp_test_") &&
        !fallbackKey.includes("replace_with");

      if (canUseTestPreview) {
        setBanner("Opening Razorpay in unverified local Test Mode...", "warning");
        const orderRef = generateOrderRef();
        let previewPaymentFailed = false;
        const rzpInstance = new RazorpayCtor({
          key: fallbackKey,
          amount: amountPaise,
          currency: cfg.currency,
          name: cfg.businessName,
          description: `${cfg.businessDescription} (Test Preview)`,
          image: cfg.logoUrl,
          prefill: {
            name: info.name,
            email: info.email || undefined,
            contact: normalizePhoneForRazorpay(info.phone)
          },
          notes: {
            receipt: orderRef,
            mode: "client_only_test"
          },
          theme: {
            color: cfg.themeColor || "#C93326"
          },
          modal: {
            ondismiss: () => {
              if (!previewPaymentFailed) {
                setBanner("Test payment cancelled — your cart is still saved.", "info");
              }
              setButtonBusy(false);
            }
          },
          handler: async (rzpResponse) => {
            await finalizeOrder(info, orderRef, itemsSnapshot, snapshotTotals, {
              verified: false,
              status: "unverified_test",
              method: "test",
              paymentId: rzpResponse.razorpay_payment_id || "",
              razorpayOrderId: rzpResponse.razorpay_order_id || "",
              amountInr: snapshotTotals.subtotal,
              shippingInr: 0
            });
          }
        });
        rzpInstance.on("payment.failed", (evt) => {
          previewPaymentFailed = true;
          setBanner(`Test payment failed: ${evt?.error?.description || "Declined"}`, "error");
          setButtonBusy(false);
        });
        rzpInstance.open();
        return;
      }

      setBanner(
        `${serverUnavailableReason} You can also switch to "Order via WhatsApp / Pay Later" above to complete your order right now.`,
        "warning"
      );
      setButtonBusy(false);
    }

    formEl?.addEventListener("submit", async (e) => {
      e.preventDefault();
      setBanner("");

      const info = {
        name: document.getElementById("chk-name").value.trim(),
        phone: document.getElementById("chk-phone").value.trim(),
        email: document.getElementById("chk-email").value.trim(),
        address: document.getElementById("chk-addr").value.trim(),
        gstin: document.getElementById("chk-gst").value.trim()
      };

      // Cache draft so cancelled/failed payments preserve form data
      state.checkoutDraft = {
        ...info,
        paymentMethod: getSelectedMethod()
      };

      if (info.name.length < 2) {
        setBanner("Please enter your full name or business name.", "error");
        return;
      }
      if (info.phone.replace(/\D/g, "").length < 10) {
        setBanner("Please enter a valid 10-digit phone or WhatsApp number.", "error");
        return;
      }
      if (info.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(info.email)) {
        setBanner("Please enter a valid email address or leave the email field blank.", "error");
        return;
      }
      if (info.address.length < 5) {
        setBanner("Please enter your complete delivery address and pincode.", "error");
        return;
      }

      const itemsSnapshot = state.cart.map((item) => ({ ...item }));
      const snapshotTotals = { totalQty, subtotal };

      if ("Notification" in window && window.isSecureContext && Notification.permission === "default") {
        try {
          Notification.requestPermission().catch(() => {});
        } catch {
          // Ignore synchronous permission errors
        }
      }

      const selectedMethod = getSelectedMethod();
      await handleRazorpayFlow(info, itemsSnapshot, snapshotTotals, selectedMethod);
      return;
    });
  }

  /* ========================================================================
     Homepage Hero Carousel & Tabbed Product Grid
     ======================================================================== */

  function initHeroBannerCarousel() {
    const carousel = document.getElementById("hero-banner-carousel");
    if (!carousel) return;

    const container = carousel.closest(".hero-banner-container") || carousel;
    const slides = Array.from(carousel.querySelectorAll("[data-banner-slide]"));
    const dots = Array.from(container.querySelectorAll("[data-banner-dot]"));
    if (slides.length <= 1) return;

    let activeIdx = 0;
    let isHovered = false;
    let touchStartX = null;

    function goToSlide(nextIdx) {
      activeIdx = (nextIdx + slides.length) % slides.length;
      slides.forEach((slide, idx) => {
        slide.classList.toggle("is-active", idx === activeIdx);
      });
      dots.forEach((dot, idx) => {
        const isCurrent = idx === activeIdx;
        dot.classList.toggle("is-active", isCurrent);
        dot.setAttribute("aria-selected", String(isCurrent));
      });
    }

    dots.forEach((dot) => {
      dot.addEventListener("click", () => {
        goToSlide(Number(dot.dataset.bannerDot || 0));
      });
    });

    carousel.addEventListener("mouseenter", () => {
      isHovered = true;
    });
    carousel.addEventListener("mouseleave", () => {
      isHovered = false;
    });

    carousel.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        goToSlide(activeIdx - 1);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        goToSlide(activeIdx + 1);
      }
    });

    carousel.addEventListener(
      "touchstart",
      (e) => {
        if (e.touches && e.touches.length === 1) {
          touchStartX = e.touches[0].clientX;
        }
      },
      { passive: true }
    );

    carousel.addEventListener(
      "touchend",
      (e) => {
        if (touchStartX === null || !e.changedTouches || !e.changedTouches.length) return;
        const deltaX = e.changedTouches[0].clientX - touchStartX;
        touchStartX = null;
        if (Math.abs(deltaX) > 40) {
          goToSlide(deltaX < 0 ? activeIdx + 1 : activeIdx - 1);
        }
      },
      { passive: true }
    );

    const prefersReduced =
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!prefersReduced) {
      setInterval(() => {
        if (
          !isHovered &&
          document.visibilityState === "visible" &&
          window.scrollY < 180 &&
          !container.contains(document.activeElement)
        ) {
          goToSlide(activeIdx + 1);
        }
      }, 5500);
    }
  }

  function initCategoryMarquee() {
    const marquee = document.getElementById("category-marquee");
    const track = document.getElementById("category-marquee-track");
    if (!marquee || !track) return;

    const showcaseIds = [
      "switch-mcb-model",
      "hot-star-3l",
      "floating-big",
      "bucket-20l",
      "car-washer-wn5000",
      "unified-water-heater"
    ];
    const showcaseProducts = showcaseIds.map((id) => findProductById(id)).filter(Boolean);
    if (showcaseProducts.length < 2) return;

    track.innerHTML = "";
    showcaseProducts.forEach((product) => {
      track.appendChild(renderProductCard(product, { enableRotator: false, eager: true }));
    });

    const originalCount = showcaseProducts.length;
    const prefersReduced =
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      marquee.classList.add("is-reduced-motion");
      return;
    }

    // Render a second interactive set of the 6 product cards for a seamless right-to-left loop
    showcaseProducts.forEach((product) => {
      const cloneCard = renderProductCard(product, { enableRotator: false, eager: true });
      cloneCard.setAttribute("aria-hidden", "true");
      cloneCard.querySelectorAll("button, a").forEach((el) => {
        el.setAttribute("tabindex", "-1");
      });
      track.appendChild(cloneCard);
    });

    let loopWidth = 0;
    let offset = 0;
    let isHovered = false;
    let isFocused = false;
    let pointerActive = false;
    let isDragging = false;
    let suppressClick = false;
    let startX = 0;
    let startOffset = 0;
    let lastTime = null;
    const speedPxPerSec = 48;

    function measureLoopWidth() {
      const first = track.children[0];
      const cloneFirst = track.children[originalCount];
      if (first && cloneFirst) {
        loopWidth = cloneFirst.offsetLeft - first.offsetLeft;
      } else {
        loopWidth = track.scrollWidth / 2;
      }
      offset = wrapOffset(offset);
      applyOffset();
    }

    function wrapOffset(val) {
      if (loopWidth <= 0) return 0;
      return ((val % loopWidth) + loopWidth) % loopWidth;
    }

    function applyOffset() {
      track.style.transform = `translate3d(${-offset}px, 0, 0)`;
    }

    measureLoopWidth();
    if (typeof ResizeObserver === "function") {
      const ro = new ResizeObserver(measureLoopWidth);
      ro.observe(track);
      ro.observe(marquee);
    } else {
      window.addEventListener("resize", measureLoopWidth);
    }

    marquee.addEventListener("pointerenter", (e) => {
      if (e.pointerType !== "touch") isHovered = true;
    });
    marquee.addEventListener("pointerleave", (e) => {
      if (e.pointerType !== "touch") isHovered = false;
    });
    marquee.addEventListener("focusin", () => {
      isFocused = true;
    });
    marquee.addEventListener("focusout", (e) => {
      if (!marquee.contains(e.relatedTarget)) {
        isFocused = false;
      }
    });

    track.addEventListener("dragstart", (e) => e.preventDefault());

    track.addEventListener(
      "click",
      (e) => {
        if (suppressClick) {
          e.preventDefault();
          e.stopPropagation();
          suppressClick = false;
        }
      },
      true
    );

    marquee.addEventListener("pointerdown", (e) => {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      pointerActive = true;
      isDragging = false;
      suppressClick = false;
      startX = e.clientX;
      startOffset = offset;
    });

    window.addEventListener("pointermove", (e) => {
      if (!pointerActive) return;
      const deltaX = e.clientX - startX;
      if (!isDragging && Math.abs(deltaX) > 6) {
        isDragging = true;
        suppressClick = true;
        track.classList.add("is-dragging");
      }
      if (isDragging) {
        offset = wrapOffset(startOffset - deltaX);
        applyOffset();
      }
    });

    function endDrag() {
      if (!pointerActive) return;
      pointerActive = false;
      isDragging = false;
      track.classList.remove("is-dragging");
      if (suppressClick) {
        setTimeout(() => {
          suppressClick = false;
        }, 60);
      }
    }

    window.addEventListener("pointerup", endDrag);
    window.addEventListener("pointercancel", endDrag);

    marquee.addEventListener(
      "wheel",
      (e) => {
        if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
          e.preventDefault();
          offset = wrapOffset(offset + e.deltaX);
          applyOffset();
        }
      },
      { passive: false }
    );

    function step(timestamp) {
      if (document.visibilityState === "visible" && !isHovered && !isFocused && !isDragging && loopWidth > 0) {
        if (lastTime !== null) {
          const dt = Math.min(0.05, (timestamp - lastTime) / 1000);
          offset = wrapOffset(offset + speedPxPerSec * dt);
          applyOffset();
        }
        lastTime = timestamp;
      } else {
        lastTime = null;
      }
      window.requestAnimationFrame(step);
    }

    window.requestAnimationFrame(step);
  }

  function initWhySafetyLab() {
    const lab = document.getElementById("why-safety-lab");
    if (!lab) return;

    const layers = [
      {
        num: "Layer 01 / 04",
        tag: "Energy Saver",
        heading: "Automatic Capillary Thermostat",
        desc: "Regulates water temperature precisely across daily bath and kitchen cycles, cutting idle power waste automatically.",
        meter: "25%"
      },
      {
        num: "Layer 02 / 04",
        tag: "Dry-Heat Shield",
        heading: "65\u00b0C Thermal Cut-Out",
        desc: "Instant backup thermal cut-off disconnects heating power automatically if inlet water stops or temperature exceeds 65\u00b0C.",
        meter: "50%"
      },
      {
        num: "Layer 03 / 04",
        tag: "High-Rise Safe",
        heading: "6.5 Bar Pressure Release Valve",
        desc: "Engineered for pressurized apartment plumbing up to 6.5 Bar, relieving excess pressure before it stresses the inner tank.",
        meter: "75%"
      },
      {
        num: "Layer 04 / 04",
        tag: "Surge Fail-Safe",
        heading: "Fusible Safety Plug & Built-In MCB",
        desc: "Physical fusible pressure fail-safe paired with integrated MCB electrical tripping (on MCB & Switch+MCB models) guards against surges.",
        meter: "100%"
      }
    ];

    const triggers = Array.from(lab.querySelectorAll("[data-safety-layer]"));
    const tabs = Array.from(lab.querySelectorAll(".why-layer-tab"));
    const tabList = lab.querySelector(".why-layer-tabs");
    const numEl = document.getElementById("why-layer-num");
    const tagEl = document.getElementById("why-layer-tag");
    const headingEl = document.getElementById("why-layer-heading");
    const descEl = document.getElementById("why-layer-desc");
    const meterEl = document.getElementById("why-layer-meter");

    function selectLayer(index) {
      const layer = layers[index];
      if (!layer) return;

      if (numEl) numEl.textContent = layer.num;
      if (tagEl) tagEl.textContent = layer.tag;
      if (headingEl) headingEl.textContent = layer.heading;
      if (descEl) descEl.textContent = layer.desc;
      if (meterEl) meterEl.style.width = layer.meter;

      triggers.forEach((el) => {
        const isMatch = Number(el.dataset.safetyLayer) === index;
        el.classList.toggle("is-active", isMatch);
        if (el.classList.contains("why-layer-tab")) {
          el.setAttribute("aria-selected", isMatch ? "true" : "false");
        }
      });
    }

    triggers.forEach((trigger) => {
      trigger.addEventListener("click", () => {
        const idx = Number(trigger.dataset.safetyLayer);
        if (!Number.isNaN(idx)) selectLayer(idx);
      });
    });

    if (tabList && tabs.length) {
      tabList.addEventListener("keydown", (event) => {
        const currentTab = event.target.closest(".why-layer-tab");
        if (!currentTab) return;
        const currentIdx = tabs.indexOf(currentTab);
        if (currentIdx === -1) return;

        let nextIdx = -1;
        if (event.key === "ArrowRight") nextIdx = (currentIdx + 1) % tabs.length;
        else if (event.key === "ArrowLeft") nextIdx = (currentIdx - 1 + tabs.length) % tabs.length;
        else if (event.key === "Home") nextIdx = 0;
        else if (event.key === "End") nextIdx = tabs.length - 1;

        if (nextIdx !== -1) {
          event.preventDefault();
          const targetTab = tabs[nextIdx];
          targetTab.focus();
          const layerIdx = Number(targetTab.dataset.safetyLayer);
          if (!Number.isNaN(layerIdx)) selectLayer(layerIdx);
        }
      });
    }

    selectLayer(0);
  }

  function initWhyProductVideo() {
    const stage = document.getElementById("why-video-stage");
    if (!stage) return;

    const demos = [
      {
        id: "switch-mcb-model",
        status: "3000W • Instant Running",
        kicker: "1L Instant Running • Dual Safety",
        m1Label: "Water Temp",
        m1Val: "26°C → 55°C",
        m2Label: "Heat-Up",
        m2Val: "< 10 Sec",
        m3Label: "Protection",
        m3Val: "65°C + MCB",
        isWasher: false
      },
      {
        id: "hot-star-3l",
        status: "3000W / 4500W • 6.5 Bar",
        kicker: "3L Storage Instant • High-Rise Ready",
        m1Label: "Water Temp",
        m1Val: "26°C → 62°C",
        m2Label: "Pressure",
        m2Val: "6.5 Bar",
        m3Label: "Protection",
        m3Val: "4-Level Safety",
        isWasher: false
      },
      {
        id: "bucket-20l",
        status: "2000W • Standard 5A Plug",
        kicker: "20L Portable Heated Bucket",
        m1Label: "Bath Temp",
        m1Val: "26°C → 58°C",
        m2Label: "Capacity",
        m2Val: "20 Litres",
        m3Label: "Control",
        m3Val: "Auto Cut-Off",
        isWasher: false
      },
      {
        id: "car-washer-wn5000",
        status: "2000W • 160 Bar Jet",
        kicker: "High-Pressure Cleaner • Self-Intake",
        m1Label: "Jet Output",
        m1Val: "160 Bar",
        m2Label: "Flow Rate",
        m2Val: "6 L / Min",
        m3Label: "Trigger",
        m3Val: "Auto-Stop",
        isWasher: true
      }
    ];

    const tabs = Array.from(stage.querySelectorAll(".why-video-tab"));
    const statusEl = document.getElementById("why-vid-status");
    const imgEl = document.getElementById("why-vid-img");
    const skuEl = document.getElementById("why-vid-sku");
    const catEl = document.getElementById("why-vid-cat");
    const titleEl = document.getElementById("why-vid-title");
    const m1LabelEl = document.getElementById("why-vid-m1-label");
    const m1ValEl = document.getElementById("why-vid-m1-val");
    const m2LabelEl = document.getElementById("why-vid-m2-label");
    const m2ValEl = document.getElementById("why-vid-m2-val");
    const m3LabelEl = document.getElementById("why-vid-m3-label");
    const m3ValEl = document.getElementById("why-vid-m3-val");
    const progressEl = document.getElementById("why-vid-progress");
    const priceEl = document.getElementById("why-vid-price");
    const ctaEl = document.getElementById("why-vid-cta");

    let activeIdx = 0;
    let progress = 0;
    let userLocked = false;
    let timerId = null;

    function renderDemo(idx) {
      activeIdx = idx;
      const d = demos[idx];
      if (!d) return;
      const prod = findProductById(d.id);
      const imgUrl = prod?.variants?.[0]?.image || "";

      stage.classList.toggle("is-washer", Boolean(d.isWasher));
      if (statusEl) statusEl.textContent = d.status;
      if (imgEl && imgUrl) {
        imgEl.src = imgUrl;
        imgEl.alt = prod?.name || d.id;
      }
      if (skuEl) skuEl.textContent = prod?.sku || "";
      if (catEl) catEl.textContent = d.kicker;
      if (titleEl) titleEl.textContent = prod?.shortName || prod?.name || "";
      if (m1LabelEl) m1LabelEl.textContent = d.m1Label;
      if (m1ValEl) m1ValEl.textContent = d.m1Val;
      if (m2LabelEl) m2LabelEl.textContent = d.m2Label;
      if (m2ValEl) m2ValEl.textContent = d.m2Val;
      if (m3LabelEl) m3LabelEl.textContent = d.m3Label;
      if (m3ValEl) m3ValEl.textContent = d.m3Val;
      if (priceEl && prod) priceEl.textContent = formatPrice(prod.price);

      tabs.forEach((tab) => {
        const match = tab.dataset.vidProduct === d.id;
        tab.classList.toggle("is-active", match);
        tab.setAttribute("aria-selected", match ? "true" : "false");
      });

      progress = 0;
      if (progressEl) progressEl.style.width = "0%";
    }

    tabs.forEach((tab, idx) => {
      tab.addEventListener("click", () => {
        userLocked = true;
        renderDemo(idx);
      });
    });

    ctaEl?.addEventListener("click", () => {
      const current = demos[activeIdx];
      if (current) openQuickView(current.id, 0);
    });

    renderDemo(0);
    timerId = window.setInterval(() => {
      progress = Math.min(100, progress + 5);
      if (progressEl) progressEl.style.width = `${progress}%`;
      if (progress >= 100) {
        if (!userLocked) {
          renderDemo((activeIdx + 1) % demos.length);
        } else {
          progress = 0;
        }
      }
    }, 300);
  }

  function initHomePage() {
    if (document.body.dataset.page !== "home") return;

    initHeroBannerCarousel();
    initCategoryMarquee();
    initWhySafetyLab();
    initWhyProductVideo();

    const spotlightIds = ["hot-star-3l", "switch-mcb-model", "bucket-20l", "car-washer-wn5000"];
    const spotlightProducts = spotlightIds.map((id) => findProductById(id)).filter(Boolean);

    const imgEl = document.getElementById("hero-stage-img");
    const titleEl = document.getElementById("hero-stage-title");
    const tagEl = document.getElementById("hero-stage-tag");
    const specsEl = document.getElementById("hero-stage-specs");
    const priceEl = document.getElementById("hero-stage-price");
    const dotsEl = document.getElementById("hero-stage-dots");

    function renderHeroSlide() {
      const p = spotlightProducts[state.heroSlideIdx];
      if (!p || !imgEl) return;
      const v = p.variants[0];
      delete imgEl.dataset.fallbackApplied;
      imgEl.src = v.image;
      imgEl.alt = p.name;
      if (titleEl) titleEl.textContent = p.name;
      if (tagEl) tagEl.textContent = p.badge || p.categoryLabel;
      if (priceEl) priceEl.textContent = formatPrice(v.price);
      if (specsEl) {
        specsEl.innerHTML = [p.capacity, p.power, p.safetyLevel]
          .map((s) => `<span class="spec-chip">${escapeHtml(s)}</span>`)
          .join("");
      }
      if (dotsEl) {
        dotsEl.innerHTML = spotlightProducts
          .map(
            (_, i) =>
              `<button type="button" class="stage-dot ${i === state.heroSlideIdx ? "is-active" : ""}" data-hero-dot="${i}" aria-label="Slide ${i + 1}"></button>`
          )
          .join("");
        dotsEl.querySelectorAll("[data-hero-dot]").forEach((dot) => {
          dot.addEventListener("click", () => {
            state.heroSlideIdx = Number(dot.dataset.heroDot);
            renderHeroSlide();
          });
        });
      }
    }

    if (spotlightProducts.length) {
      renderHeroSlide();
      document.getElementById("hero-prev-btn")?.addEventListener("click", () => {
        state.heroSlideIdx = (state.heroSlideIdx - 1 + spotlightProducts.length) % spotlightProducts.length;
        renderHeroSlide();
      });
      document.getElementById("hero-next-btn")?.addEventListener("click", () => {
        state.heroSlideIdx = (state.heroSlideIdx + 1) % spotlightProducts.length;
        renderHeroSlide();
      });
      document.getElementById("hero-qv-btn")?.addEventListener("click", () => {
        openQuickView(spotlightProducts[state.heroSlideIdx].id, 0);
      });
      document.getElementById("hero-stage-media")?.addEventListener("click", () => {
        openQuickView(spotlightProducts[state.heroSlideIdx].id, 0);
      });
      document.getElementById("hero-add-btn")?.addEventListener("click", () => {
        addProductToCart(spotlightProducts[state.heroSlideIdx].id, 0, 1);
      });
    }

    // Homepage Catalog Preview Tabs
    const grid = document.getElementById("home-product-grid");
    const tabs = document.querySelectorAll("#home-catalog-tabs [data-filter]");

    function renderHomeGrid(filterKey) {
      if (!grid) return;
      let items = [];
      if (filterKey === "featured") {
        items = window.ABIRAMI_PRODUCTS.filter((p) => p.featured);
      } else if (filterKey === "running") {
        items = window.ABIRAMI_PRODUCTS.filter((p) =>
          ["switch-mcb-model", "mcb-model", "switch-model", "reset-model", "water-heater"].includes(p.category)
        );
      } else if (filterKey === "hotstar") {
        items = window.ABIRAMI_PRODUCTS.filter((p) => p.category === "instant-water-heater");
      } else if (filterKey === "portable") {
        items = window.ABIRAMI_PRODUCTS.filter((p) =>
          ["floating-water-heater-big", "floating-water-heater-medium", "bucket-water-heater"].includes(p.category)
        );
      } else if (filterKey === "washer") {
        items = window.ABIRAMI_PRODUCTS.filter((p) => p.category === "car-washer");
      }

      grid.innerHTML = "";
      items.forEach((p) => grid.appendChild(renderProductCard(p)));
    }

    tabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        tabs.forEach((t) => t.classList.remove("is-active"));
        tab.classList.add("is-active");
        renderHomeGrid(tab.dataset.filter);
      });
    });

    renderHomeGrid("featured");
  }

  /* ========================================================================
     Event Binding & Initialization
     ======================================================================== */

  function bindGlobalEvents() {
    document.getElementById("global-region-select")?.addEventListener("change", (e) => {
      state.region = e.target.value;
      saveState();
      syncGlobalControls();
      renderCart();
      const rInfo = window.ABIRAMI_SITE.shippingRates[state.region];
      if (rInfo) showToast(`Delivery region set to ${rInfo.label}`);
    });

    document.getElementById("global-buyer-mode-btn")?.addEventListener("click", () => {
      state.buyerMode = state.buyerMode === "retail" ? "b2b" : "retail";
      saveState();
      syncGlobalControls();
      renderCart();
      showToast(state.buyerMode === "b2b" ? "Switched to B2B / Reseller Mode" : "Switched to Retail Buyer Mode");
    });

    document.getElementById("open-mobile-menu-btn")?.addEventListener("click", () => openDrawer("mobile-drawer"));
    document.getElementById("close-mobile-menu-btn")?.addEventListener("click", () => closeAllOverlays());
    document.getElementById("open-cart-btn")?.addEventListener("click", () => {
      renderCart();
      openDrawer("cart-drawer");
    });
    document.getElementById("close-cart-btn")?.addEventListener("click", () => closeAllOverlays());
    document.getElementById("drawer-backdrop")?.addEventListener("click", () => closeAllOverlays());

    document.getElementById("open-search-btn")?.addEventListener("click", () => {
      openModal("search-modal");
      renderSearchResults("");
      setTimeout(() => document.getElementById("global-search-input")?.focus(), 80);
    });

    document.getElementById("global-search-input")?.addEventListener("input", (e) => {
      renderSearchResults(e.target.value);
    });

    const openCompareHandler = () => {
      renderCompareModal();
      openModal("compare-modal");
    };
    document.getElementById("open-compare-btn")?.addEventListener("click", openCompareHandler);
    document.getElementById("tray-open-compare")?.addEventListener("click", openCompareHandler);

    const clearCompareHandler = () => {
      state.compare = [];
      saveState();
      updateHeaderBadges();
      renderCompareModal();
      document.querySelectorAll("[data-toggle-compare]").forEach((btn) => {
        btn.classList.remove("is-selected");
        btn.textContent = "+ Compare";
      });
    };
    document.getElementById("clear-compare-btn")?.addEventListener("click", clearCompareHandler);
    document.getElementById("tray-clear-compare")?.addEventListener("click", clearCompareHandler);

    document.querySelectorAll("[data-close-modal]").forEach((btn) => {
      btn.addEventListener("click", () => closeAllOverlays());
    });

    document.querySelectorAll(".modal-overlay").forEach((overlay) => {
      overlay.addEventListener("click", (e) => {
        if (e.target === overlay) closeAllOverlays();
      });
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeAllOverlays();
    });

    // Delegated cart drawer clicks
    document.getElementById("cart-drawer")?.addEventListener("click", (e) => {
      const dec = e.target.closest("[data-cart-dec]");
      const inc = e.target.closest("[data-cart-inc]");
      const del = e.target.closest("[data-cart-del]");
      const chk = e.target.closest("#open-checkout-modal-btn");
      const codChk = e.target.closest("#open-cod-checkout-btn");
      if (dec) updateCartQty(dec.dataset.cartDec, -1);
      if (inc) updateCartQty(inc.dataset.cartInc, 1);
      if (del) removeCartItem(del.dataset.cartDel);
      if (chk) {
        state.checkoutDraft.paymentMethod = "razorpay";
        openCheckoutModal();
      }
      if (codChk) {
        state.checkoutDraft.paymentMethod = "cod_149";
        openCheckoutModal();
      }
    });
  }

  function initPreloader() {
    const preloader = document.getElementById("site-preloader");
    if (!preloader) return;

    document.body.style.overflow = "hidden";
    const prefersReduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const holdMs = prefersReduced ? 400 : 1350;
    const slideMs = prefersReduced ? 220 : 680;

    setTimeout(() => {
      preloader.classList.add("is-leaving");
      document.body.style.overflow = "";
      setTimeout(() => {
        preloader.classList.add("is-done");
      }, slideMs);
    }, holdMs);
  }

  document.addEventListener("DOMContentLoaded", () => {
    initPreloader();
    initServiceWorker();
    mountOverlays();
    syncGlobalControls();
    bindGlobalEvents();
    renderCart();
    updateHeaderBadges();
    initHomePage();

    window.addEventListener("abirami:catalog-synced", () => {
      syncGlobalControls();
      renderCart();
      updateHeaderBadges();
      if (document.body.dataset.page === "home") {
        initCategoryMarquee();
      }
    });
  });

  window.AbiramiApp = {
    addProductToCart,
    openQuickView,
    renderProductCard,
    formatPrice,
    toggleCompare,
    showToast,
    openModal,
    closeAllOverlays,
    getState: () => state
  };
})();
