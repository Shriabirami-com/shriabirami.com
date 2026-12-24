/**
 * Shri Abirami Enterprises — Complete Store Admin Console
 * Syncs live with localStorage keys used by the storefront:
 *   - abirami_orders_v1
 *   - abirami_inquiries_v1
 *   - abirami_admin_catalog_v1
 *   - abirami_admin_settings_v1
 *   - abirami_admin_pin_v1
 */

(function () {
  "use strict";

  const KEYS = {
    ORDERS: "abirami_orders_v1",
    INQUIRIES: "abirami_inquiries_v1",
    CATALOG: "abirami_admin_catalog_v1",
    SETTINGS: "abirami_admin_settings_v1",
    PIN: "abirami_admin_pin_v1",
    AUTH_SESSION: "abirami_admin_unlocked"
  };

  const DEFAULT_PIN = "1996";
  const TAB_META = {
    dashboard: { title: "Dashboard Overview", sub: "Real-time store metrics, Razorpay status & quick controls" },
    orders: { title: "Orders & Payments", sub: "Manage online Razorpay orders, print bills in all ratios & track dispatch" },
    products: { title: "Products & Stock", sub: "All 51 catalog products — edit prices, stock levels & add new items" },
    customers: { title: "Customers & B2B Inquiries", sub: "Buyer directory & wholesale/support lead tracker" },
    settings: { title: "Storefront & Shipping", sub: "Update GSTIN, WhatsApp contact, factory address & regional shipping" },
    system: { title: "Razorpay & Backup", sub: "Gateway health check, Admin PIN & JSON backup/restore" }
  };

  let dashPeriod = "all";

  function loadJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function saveJson(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function inr(num) {
    return "₹" + Number(num || 0).toLocaleString("en-IN");
  }

  function toast(msg) {
    const stack = document.getElementById("admin-toast-stack");
    if (!stack) return;
    const el = document.createElement("div");
    el.className = "toast";
    el.textContent = msg;
    stack.appendChild(el);
    setTimeout(() => {
      el.style.opacity = "0";
      setTimeout(() => el.remove(), 220);
    }, 2600);
  }

  function getOrders() {
    return loadJson(KEYS.ORDERS, []);
  }

  async function pushCloudState(payload, silent = false) {
    try {
      const res = await fetch("/api/store/state", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-admin-pin": getPin()
        },
        body: JSON.stringify({ scope: "admin", ...payload })
      });
      if (!res.ok) return false;
      const data = await res.json();
      if (data && data.ok && !silent) {
        toast("Live cloud sync updated for all devices ✓");
      }
      return Boolean(data && data.ok);
    } catch {
      return false;
    }
  }

  async function syncFromCloud() {
    try {
      const res = await fetch(`/api/store/state?scope=admin&t=${Date.now()}`, {
        headers: { "x-admin-pin": getPin() },
        cache: "no-store"
      });
      if (!res.ok) return false;
      const data = await res.json();
      if (!data || !data.ok || data.configured === false) return false;

      if (data.catalog && typeof data.catalog === "object") {
        saveJson(KEYS.CATALOG, data.catalog);
      }
      if (data.settings && typeof data.settings === "object") {
        saveJson(KEYS.SETTINGS, data.settings);
      }
      if (Array.isArray(data.orders)) {
        saveJson(KEYS.ORDERS, data.orders);
      }
      if (Array.isArray(data.inquiries)) {
        saveJson(KEYS.INQUIRIES, data.inquiries);
      }
      window.applyAbiramiCatalogOverrides?.();
      renderProductCategoriesFilter();
      renderAll();
      return true;
    } catch {
      return false;
    }
  }

  function saveOrders(list) {
    saveJson(KEYS.ORDERS, list);
    pushCloudState({ orders: list }, true);
  }

  function getInquiries() {
    return loadJson(KEYS.INQUIRIES, []);
  }

  function saveInquiries(list) {
    saveJson(KEYS.INQUIRIES, list);
    pushCloudState({ inquiries: list }, true);
  }

  function getCatalogOverrides() {
    return loadJson(KEYS.CATALOG, { edits: {}, hiddenIds: [], customProducts: [] });
  }

  function saveCatalogOverrides(ov) {
    saveJson(KEYS.CATALOG, ov);
    window.applyAbiramiCatalogOverrides?.();
    pushCloudState({ catalog: ov }, false);
  }

  function getPin() {
    return localStorage.getItem(KEYS.PIN) || DEFAULT_PIN;
  }

  function openAdminModal(title, html) {
    const modal = document.getElementById("admin-modal");
    const titleEl = document.getElementById("admin-modal-title");
    const bodyEl = document.getElementById("admin-modal-body");
    if (!modal || !titleEl || !bodyEl) return;
    titleEl.textContent = title;
    bodyEl.innerHTML = html;
    modal.classList.add("is-open");
  }

  function closeAdminModal() {
    document.getElementById("admin-modal")?.classList.remove("is-open");
  }

  function downloadFile(filename, content, mime) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function switchTab(tabId) {
    document.querySelectorAll("[data-admin-tab]").forEach((b) => {
      b.classList.toggle("is-active", b.dataset.adminTab === tabId);
    });
    document.querySelectorAll("[data-admin-panel]").forEach((p) => {
      p.classList.toggle("is-active", p.dataset.adminPanel === tabId);
    });
    const meta = TAB_META[tabId] || TAB_META.dashboard;
    const tEl = document.getElementById("admin-page-title");
    const sEl = document.getElementById("admin-page-sub");
    if (tEl) tEl.textContent = meta.title;
    if (sEl) sEl.textContent = meta.sub;
    document.getElementById("admin-sidebar")?.classList.remove("is-open");
  }

  /* ========================================================================
     1. Advanced Dashboard & Analytics
     ======================================================================== */
  function parseOrderTimestamp(o) {
    if (o.timestamp) return Number(o.timestamp);
    const m = /^ABM-(\d{4})(\d{2})(\d{2})/.exec(String(o.orderRef || ""));
    if (m) return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])).getTime();
    return Date.now();
  }

  function filterOrdersByPeriod(orders) {
    if (dashPeriod === "all") return orders;
    const now = Date.now();
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    const cutoff =
      dashPeriod === "today"
        ? startOfToday.getTime()
        : dashPeriod === "7d"
        ? now - 7 * 86400000
        : now - 30 * 86400000;
    return orders.filter((o) => parseOrderTimestamp(o) >= cutoff);
  }

  function renderDashboard() {
    const allOrders = getOrders();
    const orders = filterOrdersByPeriod(allOrders);
    const inquiries = getInquiries();
    const products = window.ABIRAMI_PRODUCTS || [];
    const expanded = window.getExpandedCatalogItems ? window.getExpandedCatalogItems() : products;

    let totalRev = 0;
    let verifiedRev = 0;
    let paidCount = 0;
    let manualPaidCount = 0;
    let pendingPayCount = 0;
    let awaitingDispatchCount = 0;
    let totalUnits = 0;
    const uniqueCustomers = new Set();
    const productStats = new Map();

    orders.forEach((o) => {
      const amt = Number((o.payment && o.payment.amountInr) || o.subtotal || 0);
      const isCancelled = o.fulfillmentStatus === "Cancelled";
      if (!isCancelled) totalRev += amt;
      if (o.payment && o.payment.verified) {
        if (o.payment.method === "manual_upi" || o.payment.method === "cash" || o.payment.method === "bill") {
          manualPaidCount++;
        } else {
          paidCount++;
          if (!isCancelled) verifiedRev += amt;
        }
      } else {
        pendingPayCount++;
      }
      if (!o.fulfillmentStatus || o.fulfillmentStatus === "Pending" || o.fulfillmentStatus === "Confirmed") {
        awaitingDispatchCount++;
      }
      if (o.customer && (o.customer.phone || o.customer.name)) {
        uniqueCustomers.add((o.customer.phone || o.customer.name).trim());
      }
      (o.items || []).forEach((it) => {
        const qty = Number(it.qty || 1);
        totalUnits += qty;
        const key = it.sku || it.name;
        const prev = productStats.get(key) || { name: it.name, sku: it.sku || "", units: 0, rev: 0 };
        prev.units += qty;
        prev.rev += Number(it.price || 0) * qty;
        productStats.set(key, prev);
      });
    });

    const avgOrder = orders.length ? Math.round(totalRev / orders.length) : 0;
    const paidRatio = orders.length ? Math.round(((paidCount + manualPaidCount) / orders.length) * 100) : 0;
    const lowStockProducts = products.filter((p) => typeof p.stockQty === "number" && p.stockQty <= 5);

    document.getElementById("kpi-revenue").textContent = inr(totalRev);
    document.getElementById("kpi-avg-order").textContent = `Avg Order: ${inr(avgOrder)}`;
    document.getElementById("kpi-verified-rev").textContent = inr(verifiedRev);
    document.getElementById("kpi-paid-count").textContent = `${paidCount} Razorpay verified`;
    document.getElementById("kpi-orders").textContent = String(orders.length);
    document.getElementById("kpi-pending-count").textContent = `${awaitingDispatchCount} awaiting dispatch`;
    document.getElementById("kpi-paid-ratio").textContent = `${paidRatio}%`;
    document.getElementById("kpi-units-sold").textContent = `${totalUnits} total units billed`;
    document.getElementById("kpi-products").textContent = String(expanded.length);
    document.getElementById("kpi-variants").textContent = `${products.length} families • ${lowStockProducts.length} low stock`;
    document.getElementById("kpi-customers").textContent = String(uniqueCustomers.size);
    document.getElementById("kpi-inquiries").textContent = `${inquiries.filter((i) => i.status !== "Closed").length} open leads`;

    document.getElementById("nav-orders-count").textContent = String(allOrders.length);
    document.getElementById("nav-products-count").textContent = String(expanded.length);
    document.getElementById("nav-inquiries-count").textContent = String(inquiries.length);

    // SVG Revenue Bar Chart
    const chartEl = document.getElementById("dash-revenue-chart");
    if (chartEl) {
      const chartOrders = orders.slice(0, 7).reverse();
      if (chartOrders.length === 0) {
        chartEl.innerHTML = `<div class="admin-empty">No order data for this period. Click <strong>Load Sample Data</strong> or create a bill.</div>`;
      } else {
        const w = 520;
        const h = 190;
        const padB = 28;
        const padT = 22;
        const maxAmt = Math.max(1000, ...chartOrders.map((o) => Number((o.payment && o.payment.amountInr) || o.subtotal || 0)));
        const slotW = w / chartOrders.length;
        const barW = Math.min(44, slotW * 0.56);
        const barsSvg = chartOrders.map((o, idx) => {
          const val = Number((o.payment && o.payment.amountInr) || o.subtotal || 0);
          const bh = Math.max(8, ((val / maxAmt) * (h - padB - padT)));
          const x = idx * slotW + (slotW - barW) / 2;
          const y = h - padB - bh;
          const lbl = String(o.orderRef || "").slice(-4);
          return `
            <rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${bh.toFixed(1)}" rx="6" fill="#C93326" opacity="0.9"></rect>
            <text x="${(x + barW / 2).toFixed(1)}" y="${(y - 5).toFixed(1)}" text-anchor="middle" font-size="10" font-weight="700" fill="#2E130E">${esc(inr(val))}</text>
            <text x="${(x + barW / 2).toFixed(1)}" y="${h - 8}" text-anchor="middle" font-size="10" fill="#6B554F">#${esc(lbl)}</text>
          `;
        }).join("");
        chartEl.innerHTML = `<svg viewBox="0 0 ${w} ${h}" style="width:100%;height:auto;display:block;" aria-label="Revenue trend">${barsSvg}</svg>`;
      }
    }

    // Payment & Fulfillment Mix
    const mixEl = document.getElementById("dash-mix-breakdown");
    if (mixEl) {
      const tot = Math.max(1, orders.length);
      const rzpPct = Math.round((paidCount / tot) * 100);
      const manPct = Math.round((manualPaidCount / tot) * 100);
      const pendPct = Math.max(0, 100 - rzpPct - manPct);
      const dispatchedCnt = orders.filter((o) => o.fulfillmentStatus === "Dispatched" || o.fulfillmentStatus === "Delivered").length;
      mixEl.innerHTML = `
        <div class="admin-mix-stack" title="Razorpay vs Manual Paid vs Pending">
          <div class="admin-mix-seg" style="width:${rzpPct}%;background:#157F56;"></div>
          <div class="admin-mix-seg" style="width:${manPct}%;background:#C93326;"></div>
          <div class="admin-mix-seg" style="width:${pendPct}%;background:#E5A514;"></div>
        </div>
        <div class="admin-mix-legend">
          <div class="admin-mix-item"><span><i class="admin-mix-dot" style="background:#157F56;"></i>Razorpay Paid</span><strong>${paidCount}</strong></div>
          <div class="admin-mix-item"><span><i class="admin-mix-dot" style="background:#C93326;"></i>Direct / Bill Paid</span><strong>${manualPaidCount}</strong></div>
          <div class="admin-mix-item"><span><i class="admin-mix-dot" style="background:#E5A514;"></i>Pending / COD</span><strong>${pendingPayCount}</strong></div>
          <div class="admin-mix-item"><span><i class="admin-mix-dot" style="background:#2E130E;"></i>Dispatched / Done</span><strong>${dispatchedCnt}</strong></div>
        </div>
      `;
    }

    // Top Selling Products
    const topEl = document.getElementById("dash-top-products");
    if (topEl) {
      const ranked = Array.from(productStats.values()).sort((a, b) => b.rev - a.rev).slice(0, 5);
      if (ranked.length === 0) {
        topEl.innerHTML = `<div class="admin-empty">Top selling models will appear once orders or bills are saved.</div>`;
      } else {
        topEl.innerHTML = ranked.map((p) => `
          <div class="admin-alert-item">
            <div>
              <strong>${esc(p.name)}</strong>
              <div style="font-size:0.74rem;color:var(--text-muted);">${esc(p.sku)} • ${p.units} unit(s)</div>
            </div>
            <strong style="color:var(--brand-primary);">${inr(p.rev)}</strong>
          </div>
        `).join("");
      }
    }

    // Inventory Health & Alerts
    const alertEl = document.getElementById("dash-stock-alerts");
    if (alertEl) {
      if (lowStockProducts.length === 0) {
        alertEl.innerHTML = `
          <div class="admin-sys-box" style="background:var(--success-bg);border-color:#B7E4D3;color:var(--success);">
            <strong>All ${products.length} product families are well stocked!</strong><br>
            Update stock quantities anytime inside <strong>Products &amp; Stock</strong>.
          </div>
        `;
      } else {
        alertEl.innerHTML = lowStockProducts.slice(0, 5).map((p) => `
          <div class="admin-alert-item" style="border-color:#F3D9A4;background:var(--warning-bg);">
            <div>
              <strong>${esc(p.shortName || p.name)}</strong>
              <div style="font-size:0.74rem;color:var(--text-muted);">SKU: ${esc(p.sku)}</div>
            </div>
            <strong style="color:var(--warning);">${p.stockQty} left</strong>
          </div>
        `).join("");
      }
    }

    const recentEl = document.getElementById("dash-recent-orders");
    if (recentEl) {
      if (orders.length === 0) {
        recentEl.innerHTML = `<div class="admin-empty">No orders recorded yet. Click <strong>Load Sample Data</strong> above or place an order on the storefront.</div>`;
      } else {
        recentEl.innerHTML = `
          <div class="table-scroll">
            <table class="admin-table">
              <thead><tr><th>Order</th><th>Customer</th><th>Amount</th><th>Status</th><th>Bill</th></tr></thead>
              <tbody>
                ${orders.slice(0, 5).map((o) => {
                  const isPaid = o.payment && o.payment.verified;
                  const statusLbl = o.fulfillmentStatus || (isPaid ? "Confirmed" : "Pending");
                  return `<tr>
                    <td><strong>${esc(o.orderRef)}</strong><br><span style="font-size:0.74rem;color:var(--text-muted);">${esc(o.createdAt || "")}</span></td>
                    <td>${esc(o.customer?.name || "Customer")}<br><span style="font-size:0.74rem;color:var(--text-muted);">${esc(o.customer?.phone || "")}</span></td>
                    <td><strong>${inr((o.payment && o.payment.amountInr) || o.subtotal)}</strong></td>
                    <td><span class="receipt-status-pill ${isPaid ? "receipt-status-pill--paid" : "receipt-status-pill--pending"}">${esc(statusLbl)}</span></td>
                    <td><button type="button" class="btn btn-primary btn-sm" data-dash-print="${esc(o.orderRef)}">Print Bill</button></td>
                  </tr>`;
                }).join("")}
              </tbody>
            </table>
          </div>
        `;
        recentEl.querySelectorAll("[data-dash-print]").forEach((btn) => {
          btn.addEventListener("click", () => openOrderBillPrintModal(btn.dataset.dashPrint));
        });
      }
    }

    const barsEl = document.getElementById("dash-category-bars");
    if (barsEl) {
      const catCounts = {};
      products.forEach((p) => {
        const key = p.categoryLabel || p.category || "Other";
        catCounts[key] = (catCounts[key] || 0) + (Array.isArray(p.variants) ? p.variants.length : 1);
      });
      const entries = Object.entries(catCounts).sort((a, b) => b[1] - a[1]).slice(0, 6);
      const maxVal = Math.max(1, ...entries.map((e) => e[1]));
      barsEl.innerHTML = entries.map(([label, count]) => `
        <div class="admin-bar-row">
          <div class="admin-bar-row__top">
            <span>${esc(label)}</span>
            <strong>${count} SKU(s)</strong>
          </div>
          <div class="admin-bar-track">
            <div class="admin-bar-fill" style="width:${Math.round((count / maxVal) * 100)}%"></div>
          </div>
        </div>
      `).join("");
    }
  }

  /* ========================================================================
     2. Orders & Payments Manager
     ======================================================================== */
  function findOrderItemImage(item) {
    if (item && typeof item.image === "string" && item.image.trim()) return item.image.trim();
    const products = window.ABIRAMI_PRODUCTS || [];
    const sku = String(item?.sku || "").trim().toLowerCase();
    const name = String(item?.name || "").trim().toLowerCase();
    for (const p of products) {
      if (sku && String(p.sku || "").trim().toLowerCase() === sku) {
        return p.variants?.[0]?.image || p.image || "";
      }
      if (Array.isArray(p.variants)) {
        const vMatch = p.variants.find((v) => sku && String(v.sku || "").trim().toLowerCase() === sku);
        if (vMatch?.image) return vMatch.image;
      }
      if (name && (String(p.name || "").trim().toLowerCase() === name || String(p.shortName || "").trim().toLowerCase() === name)) {
        return p.variants?.[0]?.image || p.image || "";
      }
    }
    return "https://shriabirami.com/wp-content/uploads/2024/10/red-Switch-MCB.png";
  }

  function openOrderImageModal(imgUrl, title) {
    openAdminModal(title || "Product Image", `
      <div style="display:flex;flex-direction:column;align-items:center;gap:0.85rem;">
        <div style="width:100%;max-height:70vh;display:flex;align-items:center;justify-content:center;background:#FFF;border:1px solid var(--border);border-radius:12px;padding:0.75rem;">
          <img src="${esc(imgUrl)}" alt="${esc(title || "Product Image")}" style="max-width:100%;max-height:64vh;object-fit:contain;display:block;border-radius:8px;" />
        </div>
        <button type="button" class="btn btn-outline btn-sm" id="ord-img-close-btn">Close</button>
      </div>
    `);
    document.getElementById("ord-img-close-btn")?.addEventListener("click", closeAdminModal);
  }

  function renderOrdersTable() {
    const wrap = document.getElementById("orders-table-wrap");
    if (!wrap) return;
    const q = (document.getElementById("orders-search-input")?.value || "").trim().toLowerCase();
    const statusFilter = document.getElementById("orders-status-filter")?.value || "all";

    const orders = getOrders().filter((o) => {
      const isPaid = Boolean(o.payment && o.payment.verified);
      const fStatus = o.fulfillmentStatus || (isPaid ? "Confirmed" : "Pending");
      if (statusFilter === "paid" && !isPaid) return false;
      if (statusFilter === "pending" && isPaid) return false;
      if (!["all", "paid", "pending"].includes(statusFilter) && fStatus !== statusFilter) return false;

      if (!q) return true;
      const blob = [
        o.orderRef,
        o.customer?.name,
        o.customer?.phone,
        o.payment?.paymentId,
        o.payment?.razorpayOrderId,
        o.trackingId
      ].join(" ").toLowerCase();
      return blob.includes(q);
    });

    if (orders.length === 0) {
      wrap.innerHTML = `<div class="admin-empty">No matching orders found.</div>`;
      return;
    }

    const statuses = ["Pending", "Confirmed", "Packed", "Dispatched", "Delivered", "Cancelled"];

    wrap.innerHTML = `
      <table class="admin-table">
        <thead>
          <tr>
            <th>Order Ref</th>
            <th>Customer</th>
            <th>Items</th>
            <th>Amount &amp; Payment</th>
            <th>Fulfillment</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          ${orders.map((o) => {
            const isPaid = Boolean(o.payment && o.payment.verified);
            const curStatus = o.fulfillmentStatus || (isPaid ? "Confirmed" : "Pending");
            const amt = (o.payment && o.payment.amountInr) || o.subtotal;
            const itemsHtml = (o.items || []).map((i) => {
              const imgUrl = findOrderItemImage(i);
              return `
                <div style="display:flex;align-items:center;gap:0.5rem;margin-bottom:0.35rem;">
                  <button type="button" data-zoom-img="${esc(imgUrl)}" data-zoom-title="${esc(i.name || "Product")}" title="View full image" style="background:none;border:0;padding:0;cursor:zoom-in;flex-shrink:0;">
                    <img src="${esc(imgUrl)}" alt="${esc(i.name || "Product")}" style="width:36px;height:36px;object-fit:contain;border-radius:6px;border:1px solid var(--border);background:#FFF;padding:2px;display:block;" />
                  </button>
                  <div style="line-height:1.25;">
                    <div style="font-weight:600;color:var(--text-main);">${esc(i.name)} × ${i.qty}</div>
                    <div style="font-size:0.7rem;color:var(--text-muted);">${esc(i.sku || "")}${i.color ? ` • ${esc(i.color)}` : ""}</div>
                  </div>
                </div>
              `;
            }).join("");
            return `
              <tr>
                <td>
                  <strong>${esc(o.orderRef)}</strong>
                  <div style="font-size:0.74rem;color:var(--text-muted);">${esc(o.createdAt || "")}</div>
                  ${o.trackingId ? `<div style="font-size:0.72rem;color:var(--brand-primary);font-weight:600;">AWB: ${esc(o.trackingId)}</div>` : ""}
                </td>
                <td>
                  <strong>${esc(o.customer?.name || "Guest")}</strong>
                  <div style="font-size:0.75rem;color:var(--text-secondary);">${esc(o.customer?.phone || "")}</div>
                  <div style="font-size:0.72rem;color:var(--text-muted);">${esc(o.regionLabel || "")}</div>
                </td>
                <td style="min-width:200px;max-width:260px;font-size:0.78rem;">${itemsHtml || "—"}</td>
                <td>
                  <strong>${inr(amt)}</strong>
                  <div style="margin-top:0.2rem;">
                    <span class="receipt-status-pill ${isPaid ? "receipt-status-pill--paid" : "receipt-status-pill--pending"}">
                      ${isPaid ? "Razorpay Paid" : esc(o.payment?.method === "whatsapp" ? "WhatsApp / COD" : "Pending")}
                    </span>
                  </div>
                  ${o.payment?.paymentId ? `<div style="font-size:0.7rem;color:var(--text-muted);margin-top:0.15rem;">${esc(o.payment.paymentId)}</div>` : ""}
                </td>
                <td>
                  <select class="admin-status-select" data-order-status="${esc(o.orderRef)}">
                    ${statuses.map((st) => `<option value="${st}" ${curStatus === st ? "selected" : ""}>${st}</option>`).join("")}
                  </select>
                </td>
                <td>
                  <div style="display:flex;gap:0.35rem;flex-wrap:wrap;">
                    <button type="button" class="btn btn-primary btn-sm" data-print-order="${esc(o.orderRef)}">Print Bill</button>
                    <button type="button" class="btn btn-outline btn-sm" data-view-order="${esc(o.orderRef)}">View</button>
                    <button type="button" class="btn btn-ghost btn-sm" data-del-order="${esc(o.orderRef)}" style="color:#B91C1C;">Del</button>
                  </div>
                </td>
              </tr>
            `;
          }).join("")}
        </tbody>
      </table>
    `;

    wrap.querySelectorAll("[data-order-status]").forEach((sel) => {
      sel.addEventListener("change", () => {
        const ref = sel.dataset.orderStatus;
        const list = getOrders();
        const item = list.find((x) => x.orderRef === ref);
        if (item) {
          item.fulfillmentStatus = sel.value;
          saveOrders(list);
          renderDashboard();
          toast(`Order ${ref} updated to ${sel.value}`);
        }
      });
    });

    wrap.querySelectorAll("[data-zoom-img]").forEach((btn) => {
      btn.addEventListener("click", () => openOrderImageModal(btn.dataset.zoomImg, btn.dataset.zoomTitle));
    });

    wrap.querySelectorAll("[data-print-order]").forEach((btn) => {
      btn.addEventListener("click", () => openOrderBillPrintModal(btn.dataset.printOrder));
    });

    wrap.querySelectorAll("[data-view-order]").forEach((btn) => {
      btn.addEventListener("click", () => openOrderDetailModal(btn.dataset.viewOrder));
    });

    wrap.querySelectorAll("[data-del-order]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const ref = btn.dataset.delOrder;
        const filtered = getOrders().filter((x) => x.orderRef !== ref);
        saveOrders(filtered);
        renderAll();
        toast(`Deleted order ${ref}`);
      });
    });
  }

  function openOrderDetailModal(orderRef) {
    const o = getOrders().find((x) => x.orderRef === orderRef);
    if (!o) return;
    const isPaid = Boolean(o.payment && o.payment.verified);
    const amt = (o.payment && o.payment.amountInr) || o.subtotal;
    const cleanPhone = String(o.customer?.phone || "").replace(/\D/g, "");
    const waPhone = cleanPhone.length === 10 ? "91" + cleanPhone : cleanPhone;

    openAdminModal(`Order ${o.orderRef}`, `
      <div class="admin-form-stack">
        <div class="admin-sys-box">
          <strong>${esc(o.customer?.name || "")}</strong> • ${esc(o.customer?.phone || "")}<br>
          ${o.customer?.email ? `Email: ${esc(o.customer.email)}<br>` : ""}
          Address: ${esc(o.customer?.address || "N/A")}<br>
          ${o.customer?.gstin ? `GSTIN: ${esc(o.customer.gstin)}<br>` : ""}
          Payment: <strong>${isPaid ? "Verified Paid via Razorpay" : "Pay Later / Manual"}</strong> (${inr(amt)})
          ${o.payment?.paymentId ? `<br>Payment ID: <code>${esc(o.payment.paymentId)}</code>` : ""}
        </div>

        <div>
          <strong style="font-size:0.86rem;">Order Items</strong>
          <div style="margin-top:0.35rem;border:1px solid var(--border);border-radius:8px;padding:0.6rem 0.8rem;">
            ${(o.items || []).map((i) => {
              const imgUrl = findOrderItemImage(i);
              return `
              <div style="display:flex;align-items:center;justify-content:space-between;gap:0.6rem;font-size:0.83rem;padding:0.35rem 0;border-bottom:1px solid var(--border);">
                <div style="display:flex;align-items:center;gap:0.55rem;">
                  <button type="button" data-zoom-img="${esc(imgUrl)}" data-zoom-title="${esc(i.name || "Product")}" title="View full image" style="background:none;border:0;padding:0;cursor:zoom-in;flex-shrink:0;">
                    <img src="${esc(imgUrl)}" alt="${esc(i.name || "Product")}" style="width:40px;height:40px;object-fit:contain;border-radius:6px;border:1px solid var(--border);background:#FFF;padding:2px;display:block;" />
                  </button>
                  <span>${esc(i.name)} (${esc(i.color || "Standard")}) × ${i.qty}</span>
                </div>
                <strong>${inr(i.price * i.qty)}</strong>
              </div>
              `;
            }).join("")}
            <div style="display:flex;justify-content:space-between;padding-top:0.45rem;font-weight:800;">
              <span>Total</span>
              <span style="color:var(--brand-primary);">${inr(amt)}</span>
            </div>
          </div>
        </div>

        <form id="order-tracking-form" class="admin-form-stack">
          <div>
            <label for="ord-tracking-input">Courier / AWB Tracking Number</label>
            <input type="text" id="ord-tracking-input" class="form-input" value="${esc(o.trackingId || "")}" placeholder="e.g., DTDC-CJB992817" />
          </div>
          <div style="display:flex;gap:0.5rem;flex-wrap:wrap;">
            <button type="submit" class="btn btn-primary btn-sm">Save Tracking</button>
            ${waPhone ? `<a class="btn btn-whatsapp btn-sm" target="_blank" rel="noopener" href="https://wa.me/${esc(waPhone)}?text=${encodeURIComponent(`Hello ${o.customer?.name || ""}, update for your Shri Abirami order ${o.orderRef}: Status is ${o.fulfillmentStatus || "Confirmed"}. ${o.trackingId ? "Tracking: " + o.trackingId : ""}`)}">WhatsApp Customer</a>` : ""}
            <button type="button" class="btn btn-outline btn-sm" id="ord-detail-print-btn">Print Bill (All Ratios)</button>
          </div>
        </form>
      </div>
    `);

    document.getElementById("admin-modal-body")?.querySelectorAll("[data-zoom-img]").forEach((btn) => {
      btn.addEventListener("click", () => openOrderImageModal(btn.dataset.zoomImg, btn.dataset.zoomTitle));
    });

    document.getElementById("ord-detail-print-btn")?.addEventListener("click", () => {
      openOrderBillPrintModal(orderRef);
    });

    document.getElementById("order-tracking-form")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const list = getOrders();
      const target = list.find((x) => x.orderRef === orderRef);
      if (target) {
        target.trackingId = document.getElementById("ord-tracking-input")?.value.trim() || "";
        saveOrders(list);
        closeAdminModal();
        renderOrdersTable();
        toast("Tracking saved");
      }
    });
  }

  function openOrderBillPrintModal(orderRef) {
    const o = getOrders().find((x) => x.orderRef === orderRef);
    if (!o) return;

    const site = window.ABIRAMI_SITE;
    const savedSettings = loadJson(KEYS.SETTINGS, {});
    const defaultGstPct = typeof savedSettings?.gstPercent === "number" ? savedSettings.gstPercent : 18;
    const logoUrl = site.assets?.logoHeader || "https://shriabirami.com/wp-content/uploads/2023/10/cropped-abi-logo-with-reee-PhotoRoom.png-PhotoRoom-300x116.png";
    let currentPaper = "a4";
    let customGstPercent = defaultGstPct;

    openAdminModal(`Print Bill • ${o.orderRef}`, `
      <div class="bill-ratio-bar admin-no-print">
        <div style="display:flex;flex-direction:column;gap:0.3rem;">
          <strong style="font-size:0.76rem;text-transform:uppercase;color:var(--text-muted);">Select Printer Paper Ratio</strong>
          <div class="bill-ratio-pills" id="bill-paper-pills">
            <button type="button" class="tab-pill is-active" data-paper-ratio="a4">A4 Full</button>
            <button type="button" class="tab-pill" data-paper-ratio="a5">A5 Half-Page</button>
            <button type="button" class="tab-pill" data-paper-ratio="80mm">80mm Thermal</button>
            <button type="button" class="tab-pill" data-paper-ratio="58mm">58mm Mini POS</button>
          </div>
        </div>
        <div style="display:flex;align-items:center;gap:0.5rem;flex-wrap:wrap;">
          <label for="bill-print-gst-pct" style="font-size:0.75rem;font-weight:700;color:var(--text-muted);">GST / Service %</label>
          <input type="number" id="bill-print-gst-pct" class="form-input" min="0" max="100" step="0.5" value="${customGstPercent}" style="width:74px;padding:0.3rem 0.45rem;font-size:0.82rem;" />
          <button type="button" class="btn btn-primary btn-sm" id="bill-do-print-btn">Print to Printer</button>
        </div>
      </div>

      <div id="order-print-bill-wrap"></div>
    `);

    function renderBillSheet() {
      const wrap = document.getElementById("order-print-bill-wrap");
      if (!wrap) return;

      const isPaid = Boolean(o.payment && o.payment.verified);
      const items = Array.isArray(o.items) ? o.items : [];
      const itemsTotal = items.reduce((sum, it) => sum + Number(it.price || 0) * Number(it.qty || 1), 0);
      const shippingInr = Number((o.payment && o.payment.shippingInr) || 0);
      const grandTotal = Number((o.payment && o.payment.amountInr) || o.subtotal || itemsTotal + shippingInr);

      const gstRate = Math.max(0, Math.min(100, Number(customGstPercent || 0)));
      const taxable = gstRate > 0 ? Math.round((itemsTotal / (1 + gstRate / 100)) * 100) / 100 : itemsTotal;
      const gstAmt = gstRate > 0 ? Math.round((itemsTotal - taxable) * 100) / 100 : 0;
      const regionStr = String(o.regionLabel || o.customer?.address || "").toLowerCase();
      const isIntra = regionStr.includes("tamil nadu") || regionStr.includes("coimbatore") || !regionStr;
      const isThermal = currentPaper === "80mm" || currentPaper === "58mm";

      wrap.innerHTML = `
        <div class="admin-invoice-sheet admin-invoice-sheet--${currentPaper}" id="order-print-bill">
          <div class="inv-head">
            <div>
              <img src="${esc(logoUrl)}" alt="Shri Abirami Enterprises" class="inv-logo" onerror="this.style.display='none'" />
              <h2>${esc(site.legalName || "Shri Abirami Enterprises")}</h2>
              <div>${esc(site.contact?.factoryAddress || "Coimbatore, Tamil Nadu")}</div>
              <div><strong>GSTIN:</strong> ${esc(site.gstin || "33ADJPR8628M1ZV")} • <strong>Ph:</strong> ${esc((site.contact?.phones || [])[0] || "+91 99944 50500")}</div>
            </div>
            <div class="inv-meta">
              <div style="font-size:0.95em;font-weight:800;color:#2E130E;">${gstRate > 0 ? "TAX INVOICE" : "ORDER BILL"}</div>
              <div><strong>Bill No:</strong> ${esc(o.orderRef)}</div>
              <div><strong>Date:</strong> ${esc(o.createdAt || "")}</div>
              <div><strong>Status:</strong> ${isPaid ? "PAID (VERIFIED)" : "PAY LATER / PENDING"}</div>
            </div>
          </div>

          <div class="inv-billto">
            <div>
              <div style="font-size:0.78em;text-transform:uppercase;color:#7D554B;font-weight:700;">Customer Details</div>
              <strong>${esc(o.customer?.name || "Customer")}</strong><br>
              Ph: ${esc(o.customer?.phone || "N/A")}<br>
              ${o.customer?.email ? `Email: ${esc(o.customer.email)}<br>` : ""}
              ${esc(o.customer?.address || "")}
            </div>
            <div>
              <div style="font-size:0.78em;text-transform:uppercase;color:#7D554B;font-weight:700;">Payment &amp; Dispatch</div>
              Method: <strong>${esc(String(o.payment?.method || "online").toUpperCase())}</strong><br>
              ${o.payment?.paymentId ? `Pay ID: ${esc(o.payment.paymentId)}<br>` : ""}
              ${o.customer?.gstin ? `Cust GSTIN: ${esc(o.customer.gstin)}<br>` : ""}
              Region: ${esc(o.regionLabel || "India")} ${o.trackingId ? `• AWB: ${esc(o.trackingId)}` : ""}
            </div>
          </div>

          <table class="inv-table">
            <thead>
              <tr>
                ${isThermal ? "" : "<th>#</th>"}
                <th>Item</th>
                <th class="num">Qty</th>
                <th class="num">Rate</th>
                <th class="num">Amt</th>
              </tr>
            </thead>
            <tbody>
              ${items.map((it, i) => `
                <tr>
                  ${isThermal ? "" : `<td>${i + 1}</td>`}
                  <td><strong>${esc(it.name)}</strong>${it.sku ? `<br><span style="font-size:0.8em;color:#7D554B;">${esc(it.sku)}${it.color ? " • " + esc(it.color) : ""}</span>` : ""}</td>
                  <td class="num">${it.qty}</td>
                  <td class="num">${inr(it.price)}</td>
                  <td class="num"><strong>${inr(Number(it.price || 0) * Number(it.qty || 1))}</strong></td>
                </tr>
              `).join("")}
            </tbody>
          </table>

          <div class="inv-totals">
            <div class="inv-totals__row"><span>Items Subtotal (${o.totalQty || items.length})</span><strong>${inr(itemsTotal)}</strong></div>
            ${gstRate > 0 ? `<div class="inv-totals__row"><span>Taxable Value</span><span>${inr(taxable)}</span></div>` : ""}
            ${gstRate > 0 && isIntra ? `
              <div class="inv-totals__row"><span>CGST (${gstRate / 2}%)</span><span>${inr(gstAmt / 2)}</span></div>
              <div class="inv-totals__row"><span>SGST (${gstRate / 2}%)</span><span>${inr(gstAmt / 2)}</span></div>
            ` : gstRate > 0 ? `
              <div class="inv-totals__row"><span>IGST (${gstRate}%)</span><span>${inr(gstAmt)}</span></div>
            ` : ""}
            ${shippingInr > 0 ? `<div class="inv-totals__row"><span>Shipping</span><span>${inr(shippingInr)}</span></div>` : ""}
            <div class="inv-totals__row inv-totals__grand"><span>Grand Total</span><span>${inr(grandTotal)}</span></div>
          </div>

          <div class="inv-foot">
            <div>Thank you for choosing <strong>Shri Abirami®</strong>!</div>
            <div>ISO 9001:2015 Certified • shriabirami.com</div>
          </div>
        </div>
      `;
    }

    renderBillSheet();

    document.querySelectorAll("[data-paper-ratio]").forEach((pill) => {
      pill.addEventListener("click", () => {
        currentPaper = pill.dataset.paperRatio || "a4";
        document.querySelectorAll("[data-paper-ratio]").forEach((p) => p.classList.toggle("is-active", p === pill));
        renderBillSheet();
      });
    });

    document.getElementById("bill-print-gst-pct")?.addEventListener("input", (e) => {
      customGstPercent = Math.max(0, Math.min(100, Number(e.target.value || 0)));
      renderBillSheet();
    });

    document.getElementById("bill-do-print-btn")?.addEventListener("click", () => {
      window.print();
    });
  }

  function openManualOrderModal() {
    const products = window.ABIRAMI_PRODUCTS || [];
    openAdminModal("Create Manual / Phone Order", `
      <form id="manual-order-form" class="admin-form-stack">
        <div>
          <label for="mo-product">Select Product</label>
          <select id="mo-product" class="form-select">
            ${products.map((p) => `<option value="${esc(p.id)}">${esc(p.name)} — ${inr(p.price)}</option>`).join("")}
          </select>
        </div>
        <div class="checkout-form-row">
          <div>
            <label for="mo-qty">Quantity</label>
            <input type="number" id="mo-qty" class="form-input" value="1" min="1" max="100" required />
          </div>
          <div>
            <label for="mo-pay-status">Payment Status</label>
            <select id="mo-pay-status" class="form-select">
              <option value="paid">Paid (Bank/UPI/Cash)</option>
              <option value="pending">Pending / COD</option>
            </select>
          </div>
        </div>
        <div class="checkout-form-row">
          <div>
            <label for="mo-name">Customer Name *</label>
            <input type="text" id="mo-name" class="form-input" required placeholder="Customer or Dealer Name" />
          </div>
          <div>
            <label for="mo-phone">Phone Number *</label>
            <input type="tel" id="mo-phone" class="form-input" required placeholder="+91 98..." />
          </div>
        </div>
        <div>
          <label for="mo-address">Delivery Address *</label>
          <textarea id="mo-address" rows="2" class="form-textarea" required placeholder="City, State, Pincode"></textarea>
        </div>
        <button type="submit" class="btn btn-primary">Save Manual Order</button>
      </form>
    `);

    document.getElementById("manual-order-form")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const pid = document.getElementById("mo-product").value;
      const qty = Math.max(1, Number(document.getElementById("mo-qty").value || 1));
      const payState = document.getElementById("mo-pay-status").value;
      const prod = products.find((p) => p.id === pid) || products[0];
      const subtotal = prod.price * qty;
      const now = new Date();
      const ref = `ABM-${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}-${Math.floor(1000 + Math.random() * 9000)}`;

      const list = getOrders();
      list.unshift({
        orderRef: ref,
        createdAt: now.toLocaleString("en-IN"),
        customer: {
          name: document.getElementById("mo-name").value.trim(),
          phone: document.getElementById("mo-phone").value.trim(),
          email: "",
          address: document.getElementById("mo-address").value.trim(),
          gstin: ""
        },
        regionLabel: "Manual / Direct",
        totalQty: qty,
        subtotal,
        fulfillmentStatus: payState === "paid" ? "Confirmed" : "Pending",
        items: [{
          productId: prod.id,
          name: prod.shortName || prod.name,
          color: prod.variants?.[0]?.color || "Standard",
          sku: prod.sku,
          price: prod.price,
          qty
        }],
        payment: {
          verified: payState === "paid",
          status: payState === "paid" ? "captured" : "pending",
          method: payState === "paid" ? "manual_upi" : "whatsapp",
          amountInr: subtotal
        }
      });
      saveOrders(list);
      closeAdminModal();
      renderAll();
      toast(`Manual order ${ref} created`);
    });
  }

  /* ========================================================================
     3. Products & Inventory Manager
     ======================================================================== */
  function renderProductCategoriesFilter() {
    const sel = document.getElementById("products-cat-filter");
    if (!sel) return;
    const prev = sel.value;
    const cats = window.ABIRAMI_CATEGORIES || [];
    sel.innerHTML = cats.map((c) => `<option value="${esc(c.id)}">${esc(c.label)}</option>`).join("");
    if (prev && cats.some((c) => c.id === prev)) sel.value = prev;
  }

  function createCustomCategory(label, description = "") {
    const cleanLabel = String(label || "").trim();
    if (!cleanLabel) return { error: "Category name is required." };
    const id = cleanLabel
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
    if (!id || id === "all") return { error: "Please enter a valid category name." };
    const existing = (window.ABIRAMI_CATEGORIES || []).find(
      (c) => c.id === id || String(c.label || "").toLowerCase() === cleanLabel.toLowerCase()
    );
    if (existing) return { error: `Category "${existing.label}" already exists.` };

    const newCat = {
      id,
      label: cleanLabel,
      count: 0,
      description: String(description || "").trim() || `${cleanLabel} collection`,
      isCustom: true,
    };

    const ov = getCatalogOverrides();
    ov.customCategories = Array.isArray(ov.customCategories) ? ov.customCategories : [];
    ov.customCategories.push({ id: newCat.id, label: newCat.label, description: newCat.description });
    saveCatalogOverrides(ov);

    if (Array.isArray(window.ABIRAMI_CATEGORIES)) {
      window.ABIRAMI_CATEGORIES.push(newCat);
    }
    renderProductCategoriesFilter();
    renderCustomCategoryChips();
    renderProductsTable();
    return { category: newCat };
  }

  function deleteCustomCategory(catId) {
    const ov = getCatalogOverrides();
    ov.customCategories = (ov.customCategories || []).filter((c) => c.id !== catId);
    saveCatalogOverrides(ov);
    if (Array.isArray(window.ABIRAMI_CATEGORIES)) {
      const idx = window.ABIRAMI_CATEGORIES.findIndex((c) => c.id === catId && c.isCustom);
      if (idx !== -1) window.ABIRAMI_CATEGORIES.splice(idx, 1);
    }
    renderProductCategoriesFilter();
    renderCustomCategoryChips();
    renderProductsTable();
    toast("Custom category removed.");
  }

  function renderCustomCategoryChips() {
    const wrap = document.getElementById("products-custom-cats");
    if (!wrap) return;
    const customCats = (window.ABIRAMI_CATEGORIES || []).filter((c) => c.isCustom);
    if (customCats.length === 0) {
      wrap.innerHTML = "";
      wrap.style.display = "none";
      return;
    }
    wrap.style.display = "flex";
    const products = window.ABIRAMI_PRODUCTS || [];
    wrap.innerHTML = customCats
      .map((c) => {
        const count = products.filter((p) => p.category === c.id).length;
        return `<span class="admin-badge" style="display:inline-flex;align-items:center;gap:0.4rem;background:#FFF4F2;color:#C83228;border:1px solid rgba(200,50,40,0.25);padding:0.25rem 0.6rem;border-radius:999px;font-size:0.78rem;font-weight:600;">
          ${esc(c.label)} (${count})
          <button type="button" data-del-cat="${esc(c.id)}" title="Remove category" style="background:none;border:none;color:inherit;cursor:pointer;font-size:0.95rem;line-height:1;padding:0 0.1rem;">&times;</button>
        </span>`;
      })
      .join("");
    wrap.querySelectorAll("[data-del-cat]").forEach((btn) => {
      btn.addEventListener("click", () => deleteCustomCategory(btn.dataset.delCat));
    });
  }

  function openCategoryModal() {
    openAdminModal("Add New Category", `
      <form id="admin-category-form" class="admin-form-stack">
        <div>
          <label for="cf-label">Category Name *</label>
          <input type="text" id="cf-label" class="form-input" required placeholder="e.g., Solar Water Heaters" />
        </div>
        <div>
          <label for="cf-desc">Description</label>
          <input type="text" id="cf-desc" class="form-input" placeholder="e.g., Rooftop solar thermal water heating systems" />
        </div>
        <div id="cf-error" style="color:#B91C1C;font-size:0.85rem;min-height:1.1rem;"></div>
        <div style="display:flex;gap:0.75rem;justify-content:flex-end;">
          <button type="button" class="btn btn-outline" id="cf-cancel-btn">Cancel</button>
          <button type="submit" class="btn btn-primary">Create Category</button>
        </div>
      </form>
    `);

    document.getElementById("cf-cancel-btn")?.addEventListener("click", closeAdminModal);
    document.getElementById("admin-category-form")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const label = document.getElementById("cf-label")?.value || "";
      const desc = document.getElementById("cf-desc")?.value || "";
      const res = createCustomCategory(label, desc);
      const errEl = document.getElementById("cf-error");
      if (res.error) {
        if (errEl) errEl.textContent = res.error;
        return;
      }
      closeAdminModal();
      toast(`Category "${res.category.label}" added!`);
    });
  }

  function renderProductsTable() {
    const wrap = document.getElementById("products-table-wrap");
    if (!wrap) return;
    const q = (document.getElementById("products-search-input")?.value || "").trim().toLowerCase();
    const cat = document.getElementById("products-cat-filter")?.value || "all";

    const expanded = window.getExpandedCatalogItems ? window.getExpandedCatalogItems() : (window.ABIRAMI_PRODUCTS || []);
    const list = expanded.filter((p) => {
      if (cat !== "all" && p.category !== cat) return false;
      if (!q) return true;
      return [p.name, p.sku, p.power, p.capacity, p.categoryLabel, p.displayVariant?.color].join(" ").toLowerCase().includes(q);
    });

    if (list.length === 0) {
      wrap.innerHTML = `<div class="admin-empty">No products match your search.</div>`;
      return;
    }

    wrap.innerHTML = `
      <table class="admin-table">
        <thead>
          <tr>
            <th>Product (${list.length})</th>
            <th>SKU / Category</th>
            <th>Price (₹)</th>
            <th>Stock</th>
            <th>Featured</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          ${list.map((p) => {
            const targetId = p.parentId || p.id;
            const img = p.displayVariant?.image || p.variants?.[0]?.image || "";
            const stockQty = typeof p.stockQty === "number" ? p.stockQty : 25;
            return `
              <tr>
                <td>
                  <div style="display:flex;align-items:center;gap:0.65rem;">
                    <img class="admin-thumb" src="${esc(img)}" alt="" />
                    <div>
                      <strong>${esc(p.name)}</strong>
                      <div style="font-size:0.74rem;color:var(--text-muted);">${esc(p.power || "")} • ${esc(p.capacity || "")}${p.displayVariant?.color ? " • " + esc(p.displayVariant.color) : ""}</div>
                    </div>
                  </div>
                </td>
                <td>
                  <code>${esc(p.sku)}</code>
                  <div style="font-size:0.73rem;color:var(--text-muted);">${esc(p.categoryLabel || p.category)}</div>
                </td>
                <td>
                  <input type="number" class="admin-inline-input" value="${Number(p.price || 0)}" min="1" data-prod-price="${esc(targetId)}" />
                </td>
                <td>
                  <input type="number" class="admin-inline-input" style="width:68px;" value="${stockQty}" min="0" data-prod-stock="${esc(targetId)}" />
                </td>
                <td>
                  <input type="checkbox" data-prod-featured="${esc(targetId)}" ${p.featured ? "checked" : ""} aria-label="Featured product" />
                </td>
                <td>
                  <div style="display:flex;gap:0.35rem;">
                    <button type="button" class="btn btn-outline btn-sm" data-edit-prod="${esc(targetId)}">Edit</button>
                    <button type="button" class="btn btn-ghost btn-sm" data-hide-prod="${esc(targetId)}" style="color:#B91C1C;">Remove</button>
                  </div>
                </td>
              </tr>
            `;
          }).join("")}
        </tbody>
      </table>
    `;

    wrap.querySelectorAll("[data-prod-price]").forEach((inp) => {
      inp.addEventListener("change", () => {
        const id = inp.dataset.prodPrice;
        const val = Math.max(1, Math.round(Number(inp.value || 0)));
        updateProductOverride(id, { price: val });
        toast("Price updated (syncs to storefront)");
      });
    });

    wrap.querySelectorAll("[data-prod-stock]").forEach((inp) => {
      inp.addEventListener("change", () => {
        const id = inp.dataset.prodStock;
        const val = Math.max(0, Math.round(Number(inp.value || 0)));
        updateProductOverride(id, { stockQty: val, stockStatus: val === 0 ? "Out of Stock" : val < 5 ? "Low Stock" : "In Stock" });
        toast("Stock updated");
      });
    });

    wrap.querySelectorAll("[data-prod-featured]").forEach((chk) => {
      chk.addEventListener("change", () => {
        updateProductOverride(chk.dataset.prodFeatured, { featured: chk.checked });
        toast("Featured flag updated");
      });
    });

    wrap.querySelectorAll("[data-edit-prod]").forEach((btn) => {
      btn.addEventListener("click", () => openProductModal(btn.dataset.editProd));
    });

    wrap.querySelectorAll("[data-hide-prod]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.hideProd;
        const ov = getCatalogOverrides();
        if (!ov.hiddenIds.includes(id)) ov.hiddenIds.push(id);
        ov.customProducts = (ov.customProducts || []).filter((c) => c.id !== id);
        saveCatalogOverrides(ov);
        const idx = window.ABIRAMI_PRODUCTS.findIndex((p) => p.id === id);
        if (idx !== -1) window.ABIRAMI_PRODUCTS.splice(idx, 1);
        renderAll();
        toast("Product removed from active catalog");
      });
    });
  }

  function updateProductOverride(productId, patch) {
    const ov = getCatalogOverrides();
    const p = (window.ABIRAMI_PRODUCTS || []).find((x) => x.id === productId);
    if (p) {
      Object.assign(p, patch);
      if (typeof patch.price === "number" && Array.isArray(p.variants)) {
        p.variants.forEach((v) => { v.price = patch.price; });
      }
    }
    const custom = (ov.customProducts || []).find((c) => c.id === productId);
    if (custom) {
      Object.assign(custom, patch);
      if (typeof patch.price === "number" && Array.isArray(custom.variants)) {
        custom.variants.forEach((v) => { v.price = patch.price; });
      }
    } else {
      const skus = Array.isArray(p?.variants) ? p.variants.map((v) => v.sku).filter(Boolean) : [];
      if (p?.sku && !skus.includes(p.sku)) skus.push(p.sku);
      ov.edits[productId] = {
        ...(ov.edits[productId] || {}),
        ...patch,
        ...(p?.sku ? { sku: p.sku } : {}),
        ...(skus.length ? { skus } : {})
      };
    }
    saveCatalogOverrides(ov);
  }

  function compressImageFile(file, maxDim = 640, quality = 0.86) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error("Could not read image file."));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error("Invalid image file."));
        img.onload = () => {
          const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
          const w = Math.max(1, Math.round(img.width * scale));
          const h = Math.max(1, Math.round(img.height * scale));
          const canvas = document.createElement("canvas");
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext("2d");
          ctx.fillStyle = "#FFFFFF";
          ctx.fillRect(0, 0, w, h);
          ctx.drawImage(img, 0, 0, w, h);
          resolve(canvas.toDataURL("image/jpeg", quality));
        };
        img.src = String(reader.result || "");
      };
      reader.readAsDataURL(file);
    });
  }

  function openProductModal(productId = null) {
    const existing = productId ? (window.ABIRAMI_PRODUCTS || []).find((p) => p.id === productId) : null;
    const cats = (window.ABIRAMI_CATEGORIES || []).filter((c) => c.id !== "all");
    const defaultImg = existing?.variants?.[0]?.image || "https://shriabirami.com/wp-content/uploads/2024/10/red-Switch-MCB.png";
    const defaultColor = existing?.variants?.[0]?.color || "Red";

    openAdminModal(existing ? `Edit ${existing.shortName || existing.name}` : "Add New Product", `
      <form id="admin-product-form" class="admin-form-stack">
        <div>
          <label for="pf-name">Product Title *</label>
          <input type="text" id="pf-name" class="form-input" required value="${esc(existing?.name || "")}" placeholder="e.g., Abirami Instant Geyser 2L" />
        </div>
        <div class="checkout-form-row">
          <div>
            <label for="pf-sku">SKU Code *</label>
            <input type="text" id="pf-sku" class="form-input" required value="${esc(existing?.sku || "")}" placeholder="e.g., ABH009" ${existing ? "readonly" : ""} />
          </div>
          <div>
            <div style="display:flex;align-items:center;justify-content:space-between;gap:0.5rem;">
              <label for="pf-cat" style="margin:0;">Category</label>
              <button type="button" id="pf-inline-cat-toggle" style="background:none;border:none;color:#C83228;font-size:0.78rem;font-weight:600;cursor:pointer;padding:0;">+ New Category</button>
            </div>
            <select id="pf-cat" class="form-select">
              ${cats.map((c) => `<option value="${esc(c.id)}" ${existing?.category === c.id ? "selected" : ""}>${esc(c.label)}</option>`).join("")}
            </select>
            <div id="pf-inline-cat-box" style="display:none;margin-top:0.4rem;gap:0.4rem;align-items:center;">
              <input type="text" id="pf-inline-cat-input" class="form-input" placeholder="New category name..." style="flex:1;padding:0.35rem 0.55rem;font-size:0.82rem;" />
              <button type="button" class="btn btn-primary btn-sm" id="pf-inline-cat-add">Add</button>
            </div>
          </div>
        </div>
        <div class="checkout-form-row">
          <div>
            <label for="pf-price">Price (₹) *</label>
            <input type="number" id="pf-price" class="form-input" required min="1" value="${Number(existing?.price || 1999)}" />
          </div>
          <div>
            <label for="pf-stock">Stock Quantity</label>
            <input type="number" id="pf-stock" class="form-input" min="0" value="${typeof existing?.stockQty === "number" ? existing.stockQty : 25}" />
          </div>
        </div>
        <div class="checkout-form-row">
          <div>
            <label for="pf-power">Power Rating</label>
            <input type="text" id="pf-power" class="form-input" value="${esc(existing?.power || "3000W")}" />
          </div>
          <div>
            <label for="pf-cap">Capacity</label>
            <input type="text" id="pf-cap" class="form-input" value="${esc(existing?.capacity || "1 Litre")}" />
          </div>
        </div>
        <div class="checkout-form-row">
          <div>
            <label for="pf-badge">Card Badge</label>
            <input type="text" id="pf-badge" class="form-input" value="${esc(existing?.badge || "New Launch")}" />
          </div>
          <div>
            <label for="pf-color">Finish / Color</label>
            <select id="pf-color" class="form-select">
              ${["Red", "Blue", "Green", "White", "Metallic", "Grey", "Yellow", "Mustard", "Maroon", "White & Grey"].map((col) => `<option value="${esc(col)}" ${defaultColor === col ? "selected" : ""}>${esc(col)}</option>`).join("")}
            </select>
          </div>
        </div>
        <div>
          <label>Product Photo (Upload from Device or Paste URL)</label>
          <div style="display:flex;align-items:center;gap:0.75rem;flex-wrap:wrap;padding:0.65rem;border:1px dashed var(--border-strong);border-radius:10px;background:var(--bg-page);">
            <img id="pf-img-preview" src="${esc(defaultImg)}" alt="Preview" style="width:62px;height:62px;object-fit:contain;border-radius:8px;border:1px solid var(--border);background:#FFF;padding:3px;flex-shrink:0;" />
            <div style="flex:1;min-width:190px;display:flex;flex-direction:column;gap:0.45rem;">
              <label class="btn btn-outline btn-sm" style="cursor:pointer;align-self:flex-start;">
                Upload Photo from Device
                <input type="file" id="pf-img-file" accept="image/*" hidden />
              </label>
              <input type="text" id="pf-img" class="form-input" value="${esc(defaultImg)}" placeholder="Or paste image URL..." />
            </div>
          </div>
        </div>
        <div>
          <label for="pf-desc">Description</label>
          <textarea id="pf-desc" rows="2" class="form-textarea">${esc(existing?.description || "ISO 9001:2015 certified Shri Abirami appliance built with shockproof ABS body and pure copper heating coil.")}</textarea>
        </div>
        <label style="display:flex;align-items:center;gap:0.45rem;cursor:pointer;">
          <input type="checkbox" id="pf-featured" ${existing?.featured !== false ? "checked" : ""} />
          <span>Show in Featured Products</span>
        </label>
        <button type="submit" class="btn btn-primary">${existing ? "Save Changes" : "Add Product to Storefront"}</button>
      </form>
    `);

    const imgInput = document.getElementById("pf-img");
    const imgPreview = document.getElementById("pf-img-preview");

    const inlineCatToggle = document.getElementById("pf-inline-cat-toggle");
    const inlineCatBox = document.getElementById("pf-inline-cat-box");
    const inlineCatInput = document.getElementById("pf-inline-cat-input");
    const inlineCatAdd = document.getElementById("pf-inline-cat-add");
    const catSelect = document.getElementById("pf-cat");

    inlineCatToggle?.addEventListener("click", () => {
      if (!inlineCatBox) return;
      const open = inlineCatBox.style.display === "flex";
      inlineCatBox.style.display = open ? "none" : "flex";
      if (!open) inlineCatInput?.focus();
    });

    inlineCatAdd?.addEventListener("click", () => {
      const label = inlineCatInput?.value || "";
      const res = createCustomCategory(label);
      if (res.error) {
        toast(res.error);
        return;
      }
      if (catSelect) {
        const opt = document.createElement("option");
        opt.value = res.category.id;
        opt.textContent = res.category.label;
        opt.selected = true;
        catSelect.appendChild(opt);
        catSelect.value = res.category.id;
      }
      if (inlineCatInput) inlineCatInput.value = "";
      if (inlineCatBox) inlineCatBox.style.display = "none";
      toast(`Category "${res.category.label}" added!`);
    });

    imgInput?.addEventListener("input", () => {
      if (imgPreview && imgInput.value.trim()) imgPreview.src = imgInput.value.trim();
    });

    document.getElementById("pf-img-file")?.addEventListener("change", async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        const dataUrl = await compressImageFile(file);
        if (imgInput) imgInput.value = dataUrl;
        if (imgPreview) imgPreview.src = dataUrl;
        toast("Photo loaded from device");
      } catch (err) {
        toast(err instanceof Error ? err.message : "Could not load image");
      }
    });

    document.getElementById("admin-product-form")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("pf-name").value.trim();
      const sku = document.getElementById("pf-sku").value.trim().toUpperCase();
      const category = document.getElementById("pf-cat").value;
      const catObj = (window.ABIRAMI_CATEGORIES || cats).find((c) => c.id === category);
      const price = Math.max(1, Math.round(Number(document.getElementById("pf-price").value || 0)));
      const stockQty = Math.max(0, Math.round(Number(document.getElementById("pf-stock").value || 0)));
      const power = document.getElementById("pf-power").value.trim();
      const capacity = document.getElementById("pf-cap").value.trim();
      const badge = document.getElementById("pf-badge").value.trim();
      const color = document.getElementById("pf-color").value || "Red";
      const image = document.getElementById("pf-img").value.trim();
      const description = document.getElementById("pf-desc").value.trim();
      const featured = document.getElementById("pf-featured").checked;

      if (existing) {
        updateProductOverride(existing.id, {
          name,
          category,
          categoryLabel: catObj?.label || existing.categoryLabel,
          price,
          stockQty,
          power,
          capacity,
          badge,
          image,
          description,
          featured
        });
        if (existing.variants?.[0]) {
          if (image) existing.variants[0].image = image;
          existing.variants[0].color = color;
        }
        toast(`Updated ${name}`);
      } else {
        const newId = "custom-" + sku.toLowerCase().replace(/[^a-z0-9]+/g, "-") + "-" + Date.now().toString().slice(-4);
        const newProd = {
          id: newId,
          sku,
          name,
          shortName: name.slice(0, 28),
          series: "Abirami",
          category,
          categoryLabel: catObj?.label || category,
          subCategory: catObj?.label || "Abirami Appliance",
          safetyLevel: "4-Level Safety",
          power,
          capacity,
          voltage: "220–240V AC",
          pressure: "6.5 Bar",
          plugType: "16A Power Point",
          price,
          stockQty,
          featured,
          badge,
          tagline: description.slice(0, 90),
          description,
          specs: { "Capacity": capacity, "Heating Power": power },
          boxContents: ["1 × Shri Abirami Appliance", "Warranty card & user manual"],
          variants: [{ id: newId + "-" + color.toLowerCase().replace(/[^a-z0-9]+/g, ""), color, model: sku, price, sku, image }],
          gallery: [image]
        };
        const ov = getCatalogOverrides();
        ov.customProducts.push(newProd);
        saveCatalogOverrides(ov);
        window.ABIRAMI_PRODUCTS.push(newProd);
        toast(`Added ${name} — now live in Shop & Home product cards`);
      }

      closeAdminModal();
      renderAll();
    });
  }

  /* ========================================================================
     4. Customers & B2B Inquiries
     ======================================================================== */
  function renderCustomersAndInquiries() {
    const orders = getOrders();
    const map = new Map();
    orders.forEach((o) => {
      const key = (o.customer?.phone || o.customer?.name || "Guest").trim();
      const prev = map.get(key) || {
        name: o.customer?.name || "Guest",
        phone: o.customer?.phone || "",
        email: o.customer?.email || "",
        gstin: o.customer?.gstin || "",
        orders: 0,
        spent: 0
      };
      prev.orders += 1;
      prev.spent += Number((o.payment && o.payment.amountInr) || o.subtotal || 0);
      map.set(key, prev);
    });

    const customers = Array.from(map.values());
    document.getElementById("customers-total-badge").textContent = `${customers.length} customer(s)`;
    const custWrap = document.getElementById("customers-table-wrap");
    if (custWrap) {
      if (customers.length === 0) {
        custWrap.innerHTML = `<div class="admin-empty">No customer records yet.</div>`;
      } else {
        custWrap.innerHTML = `
          <table class="admin-table">
            <thead><tr><th>Customer</th><th>Orders</th><th>Total Spent</th></tr></thead>
            <tbody>
              ${customers.map((c) => `
                <tr>
                  <td>
                    <strong>${esc(c.name)}</strong>
                    <div style="font-size:0.74rem;color:var(--text-muted);">${esc(c.phone)} ${c.gstin ? "• GST: " + esc(c.gstin) : ""}</div>
                  </td>
                  <td>${c.orders}</td>
                  <td><strong>${inr(c.spent)}</strong></td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        `;
      }
    }

    const inqWrap = document.getElementById("inquiries-list-wrap");
    const inquiries = getInquiries();
    if (inqWrap) {
      if (inquiries.length === 0) {
        inqWrap.innerHTML = `<div class="admin-empty">No B2B or contact inquiries logged yet.</div>`;
      } else {
        inqWrap.innerHTML = inquiries.map((inq) => {
          const cleanP = String(inq.phone || "").replace(/\D/g, "");
          const waP = cleanP.length === 10 ? "91" + cleanP : cleanP;
          return `
            <div class="admin-lead-item">
              <div class="admin-lead-item__top">
                <div>
                  <strong>${esc(inq.name)}</strong>
                  <span class="badge badge--soft" style="margin-left:0.35rem;">${esc(inq.type === "b2b" ? "B2B" : "Retail")}</span>
                </div>
                <select class="admin-status-select" data-inq-status="${esc(inq.id)}">
                  ${["New", "Quoted", "Converted", "Closed"].map((st) => `<option value="${st}" ${inq.status === st ? "selected" : ""}>${st}</option>`).join("")}
                </select>
              </div>
              <div style="font-size:0.78rem;color:var(--text-secondary);">
                ${esc(inq.phone)} • ${esc(inq.product || "General")} ${inq.qty ? `(${esc(inq.qty)} units)` : ""}
              </div>
              <p style="font-size:0.8rem;margin:0.35rem 0 0.5rem;color:var(--text-main);">${esc(inq.message)}</p>
              <div style="display:flex;gap:0.4rem;">
                ${waP ? `<a class="btn btn-whatsapp btn-sm" target="_blank" rel="noopener" href="https://wa.me/${esc(waP)}?text=${encodeURIComponent(`Hello ${inq.name}, thank you for contacting Shri Abirami Enterprises regarding ${inq.product || "our products"}.`)}">Reply WhatsApp</a>` : ""}
                <button type="button" class="btn btn-ghost btn-sm" data-del-inq="${esc(inq.id)}" style="color:#B91C1C;">Delete</button>
              </div>
            </div>
          `;
        }).join("");

        inqWrap.querySelectorAll("[data-inq-status]").forEach((sel) => {
          sel.addEventListener("change", () => {
            const list = getInquiries();
            const found = list.find((x) => x.id === sel.dataset.inqStatus);
            if (found) {
              found.status = sel.value;
              saveInquiries(list);
              renderDashboard();
              toast("Inquiry status updated");
            }
          });
        });

        inqWrap.querySelectorAll("[data-del-inq]").forEach((btn) => {
          btn.addEventListener("click", () => {
            saveInquiries(getInquiries().filter((x) => x.id !== btn.dataset.delInq));
            renderAll();
            toast("Inquiry removed");
          });
        });
      }
    }
  }

  function openAddInquiryModal() {
    openAdminModal("Log Customer / B2B Lead", `
      <form id="admin-inq-form" class="admin-form-stack">
        <div class="checkout-form-row">
          <div>
            <label for="ai-name">Contact Name *</label>
            <input type="text" id="ai-name" class="form-input" required />
          </div>
          <div>
            <label for="ai-phone">Phone / WhatsApp *</label>
            <input type="tel" id="ai-phone" class="form-input" required />
          </div>
        </div>
        <div class="checkout-form-row">
          <div>
            <label for="ai-type">Lead Type</label>
            <select id="ai-type" class="form-select">
              <option value="b2b">B2B / Dealer</option>
              <option value="retail">Retail</option>
            </select>
          </div>
          <div>
            <label for="ai-qty">Est. Quantity</label>
            <input type="text" id="ai-qty" class="form-input" placeholder="e.g., 25" />
          </div>
        </div>
        <div>
          <label for="ai-product">Product Interest</label>
          <input type="text" id="ai-product" class="form-input" value="Switch & MCB 1L / Hot Star" />
        </div>
        <div>
          <label for="ai-msg">Notes / Requirement</label>
          <textarea id="ai-msg" rows="2" class="form-textarea"></textarea>
        </div>
        <button type="submit" class="btn btn-primary">Save Lead</button>
      </form>
    `);

    document.getElementById("admin-inq-form")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const list = getInquiries();
      list.unshift({
        id: "INQ-" + Date.now().toString().slice(-6),
        createdAt: new Date().toLocaleString("en-IN"),
        type: document.getElementById("ai-type").value,
        name: document.getElementById("ai-name").value.trim(),
        phone: document.getElementById("ai-phone").value.trim(),
        qty: document.getElementById("ai-qty").value.trim(),
        product: document.getElementById("ai-product").value.trim(),
        message: document.getElementById("ai-msg").value.trim(),
        status: "New"
      });
      saveInquiries(list);
      closeAdminModal();
      renderAll();
      toast("Lead saved");
    });
  }

  /* ========================================================================
     5. Storefront & Shipping Settings + Razorpay Health
     ======================================================================== */
  function populateSettingsForm() {
    const site = window.ABIRAMI_SITE;
    document.getElementById("set-gstin").value = site.gstin || "";
    const savedSettings = loadJson(KEYS.SETTINGS, {});
    const gstPctEl = document.getElementById("set-gst-percent");
    if (gstPctEl) gstPctEl.value = typeof savedSettings?.gstPercent === "number" ? savedSettings.gstPercent : 18;
    document.getElementById("set-email").value = site.contact.email || "";
    document.getElementById("set-whatsapp").value = site.contact.whatsappNumber || "";
    document.getElementById("set-phones").value = (site.contact.phones || []).join(", ");
    document.getElementById("set-address").value = site.contact.factoryAddress || "";

    document.getElementById("ship-tn-rate").value = site.shippingRates.tn.baseRate;
    document.getElementById("ship-tn-days").value = site.shippingRates.tn.days;
    document.getElementById("ship-kl-rate").value = site.shippingRates.kerala.baseRate;
    document.getElementById("ship-kl-days").value = site.shippingRates.kerala.days;
    document.getElementById("ship-other-rate").value = site.shippingRates.other.baseRate;
    document.getElementById("ship-other-days").value = site.shippingRates.other.days;
    document.getElementById("ship-bulk-rate").value = site.shippingRates.bulk.baseRate;
    document.getElementById("ship-bulk-days").value = site.shippingRates.bulk.days;
  }

  async function checkRazorpayHealth() {
    const chip = document.getElementById("admin-rzp-chip");
    const box = document.getElementById("sys-rzp-details");
    const endpoint = window.ABIRAMI_RAZORPAY?.endpoints?.config || "/api/razorpay/config";

    try {
      const res = await fetch(endpoint, { method: "GET" });
      const ctype = res.headers.get("content-type") || "";
      if (!res.ok || !ctype.includes("application/json")) {
        throw new Error(`HTTP ${res.status} (static local server without /api/razorpay serverless runtime)`);
      }
      const data = await res.json();
      if (data.configured) {
        const isLive = data.mode === "live";
        if (chip) {
          chip.textContent = isLive ? "Razorpay: LIVE" : "Razorpay: TEST";
          chip.className = `admin-rzp-chip ${isLive ? "is-live" : "is-test"}`;
        }
        if (box) {
          box.innerHTML = `
            <strong>Status:</strong> Connected (${esc(String(data.mode || "").toUpperCase())} Mode)<br>
            <strong>Public Key ID:</strong> <code>${esc(data.keyId)}</code><br>
            <strong>Currency:</strong> ${esc(data.currency)} • <strong>Include Shipping:</strong> ${String(data.includeShipping)}
          `;
        }
      } else {
        if (chip) {
          chip.textContent = "Razorpay: Not Configured";
          chip.className = "admin-rzp-chip";
        }
        if (box) {
          box.innerHTML = `Endpoint reachable, but <code>RAZORPAY_KEY_ID</code> / <code>RAZORPAY_KEY_SECRET</code> are not set on the server.`;
        }
      }
    } catch (err) {
      if (chip) {
        chip.textContent = "Razorpay: Local Static Mode";
        chip.className = "admin-rzp-chip";
      }
      if (box) {
        box.innerHTML = `
          <strong>Local Static Preview Detected:</strong> <code>${esc(endpoint)}</code> is served by your Vercel Node.js deployment.<br>
          Deploy to Vercel or run <code>vercel dev</code> to inspect live/test API responses here. (${esc(err.message)})
        `;
      }
    }
  }

  function loadDemoData() {
    const orders = getOrders();
    if (orders.length === 0) {
      saveOrders([
        {
          orderRef: "ABM-20261221-4821",
          createdAt: "21/12/2026, 10:15 am",
          customer: { name: "Karthik Subramanian", phone: "+91 98422 11890", email: "karthik@example.com", address: "RS Puram, Coimbatore, TN - 641002", gstin: "" },
          regionLabel: "Tamil Nadu",
          totalQty: 2,
          subtotal: 4700,
          fulfillmentStatus: "Dispatched",
          trackingId: "DTDC-CJB441920",
          items: [{ productId: "switch-mcb-model", name: "Switch & MCB 1L", color: "Red", sku: "ABH-SMCB-RED", price: 2350, qty: 2 }],
          payment: { verified: true, status: "captured", method: "upi", paymentId: "pay_DemoRzp001", razorpayOrderId: "order_Demo001", amountInr: 4700 }
        },
        {
          orderRef: "ABM-20261221-3194",
          createdAt: "21/12/2026, 11:40 am",
          customer: { name: "Anitha Nair", phone: "+91 94470 55210", email: "", address: "Edappally, Kochi, Kerala - 682024", gstin: "" },
          regionLabel: "Kerala",
          totalQty: 1,
          subtotal: 3950,
          fulfillmentStatus: "Pending",
          items: [{ productId: "hot-star-3l", name: "Hot Star 3L Geyser", color: "White & Grey", sku: "ABH004", price: 3950, qty: 1 }],
          payment: { verified: false, status: "pending", method: "whatsapp", amountInr: 3950 }
        }
      ]);
    }
    const inqs = getInquiries();
    if (inqs.length === 0) {
      saveInquiries([
        {
          id: "INQ-904112",
          createdAt: "21/12/2026, 09:30 am",
          type: "b2b",
          name: "Senthil Hardware & Electricals",
          phone: "+91 98940 77321",
          qty: "30",
          product: "Switch & MCB 1L + 20L Bucket",
          message: "Need dealer price sheet with GST invoice for Salem district.",
          status: "New"
        }
      ]);
    }
    renderAll();
    toast("Sample orders & B2B lead loaded");
  }

  function exportOrdersCsv() {
    const rows = [["OrderRef", "Date", "Customer", "Phone", "Address", "AmountINR", "PaymentStatus", "PaymentID", "Fulfillment", "Tracking"]];
    getOrders().forEach((o) => {
      rows.push([
        o.orderRef,
        o.createdAt,
        o.customer?.name,
        o.customer?.phone,
        o.customer?.address,
        (o.payment && o.payment.amountInr) || o.subtotal,
        o.payment?.verified ? "Paid" : "Pending",
        o.payment?.paymentId || "",
        o.fulfillmentStatus || "Pending",
        o.trackingId || ""
      ]);
    });
    const csv = rows.map((r) => r.map((v) => `"${String(v ?? "").replace(/"/g, '""')}"`).join(",")).join("\n");
    downloadFile(`abirami-orders-${Date.now()}.csv`, csv, "text/csv;charset=utf-8");
  }

  function exportCatalogCsv() {
    const rows = [["ID", "SKU", "Name", "Category", "PriceINR", "Stock", "Power", "Capacity"]];
    const expanded = window.getExpandedCatalogItems ? window.getExpandedCatalogItems() : (window.ABIRAMI_PRODUCTS || []);
    expanded.forEach((p) => {
      rows.push([p.id, p.sku, p.name, p.categoryLabel || p.category, p.price, typeof p.stockQty === "number" ? p.stockQty : 25, p.power, p.capacity]);
    });
    const csv = rows.map((r) => r.map((v) => `"${String(v ?? "").replace(/"/g, '""')}"`).join(",")).join("\n");
    downloadFile(`abirami-catalog-${Date.now()}.csv`, csv, "text/csv;charset=utf-8");
  }

  function renderAll() {
    renderDashboard();
    renderOrdersTable();
    renderCustomCategoryChips();
    renderProductsTable();
    renderCustomersAndInquiries();
    populateSettingsForm();
  }

  function unlockWorkspace() {
    sessionStorage.setItem(KEYS.AUTH_SESSION, "1");
    document.getElementById("admin-auth-gate").style.display = "none";
    document.getElementById("admin-shell").hidden = false;
    renderProductCategoriesFilter();
    renderAll();
    checkRazorpayHealth();
    syncFromCloud();
    if ("Notification" in window && window.isSecureContext && Notification.permission === "default") {
      Notification.requestPermission().catch(() => {});
    }
    if (!window.__abiramiAdminPoll) {
      window.__abiramiAdminPoll = setInterval(() => {
        const prevCount = getOrders().length;
        syncFromCloud().then((ok) => {
          if (!ok) return;
          const nextOrders = getOrders();
          if (nextOrders.length > prevCount && nextOrders[0]) {
            const latest = nextOrders[0];
            if ("Notification" in window && Notification.permission === "granted") {
              new Notification(`New Order • ${latest.orderRef}`, {
                body: `${latest.customer?.name || "Customer"} placed an order of ${inr((latest.payment && latest.payment.amountInr) || latest.subtotal)}`,
                icon: "https://shriabirami.com/wp-content/uploads/2023/09/cropped-cropped-abirami-logo-192x192.png"
              });
            }
            toast(`New order received: ${latest.orderRef}`);
          }
        });
      }, 25000);
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    if (document.body.dataset.page !== "admin") return;

    if (sessionStorage.getItem(KEYS.AUTH_SESSION) === "1") {
      unlockWorkspace();
    }

    document.getElementById("admin-login-form")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const entered = document.getElementById("admin-pin-input")?.value.trim() || "";
      const errEl = document.getElementById("admin-login-error");
      if (entered === getPin()) {
        if (errEl) errEl.textContent = "";
        unlockWorkspace();
      } else if (errEl) {
        errEl.textContent = "Incorrect PIN. Default PIN is 1996.";
      }
    });

    document.getElementById("admin-lock-btn")?.addEventListener("click", () => {
      sessionStorage.removeItem(KEYS.AUTH_SESSION);
      window.location.reload();
    });

    // Sidebar navigation + mobile drawer
    document.querySelectorAll("[data-admin-tab]").forEach((btn) => {
      btn.addEventListener("click", () => switchTab(btn.dataset.adminTab));
    });
    document.querySelectorAll("[data-jump-tab]").forEach((btn) => {
      btn.addEventListener("click", () => switchTab(btn.dataset.jumpTab));
    });
    document.getElementById("admin-menu-toggle")?.addEventListener("click", () => {
      document.getElementById("admin-sidebar")?.classList.add("is-open");
    });
    document.getElementById("admin-sidebar-close")?.addEventListener("click", () => {
      document.getElementById("admin-sidebar")?.classList.remove("is-open");
    });

    // Modal close
    document.getElementById("admin-modal-close")?.addEventListener("click", closeAdminModal);
    document.getElementById("admin-modal")?.addEventListener("click", (e) => {
      if (e.target.id === "admin-modal") closeAdminModal();
    });

    // Filters
    document.getElementById("orders-search-input")?.addEventListener("input", renderOrdersTable);
    document.getElementById("orders-status-filter")?.addEventListener("change", renderOrdersTable);
    document.getElementById("products-search-input")?.addEventListener("input", renderProductsTable);
    document.getElementById("products-cat-filter")?.addEventListener("change", renderProductsTable);

    // Quick Buttons
    document.getElementById("quick-manual-order-btn")?.addEventListener("click", openManualOrderModal);
    document.getElementById("orders-new-btn")?.addEventListener("click", openManualOrderModal);
    document.getElementById("quick-add-product-btn")?.addEventListener("click", () => openProductModal(null));
    document.getElementById("products-new-btn")?.addEventListener("click", () => openProductModal(null));
    document.getElementById("products-add-cat-btn")?.addEventListener("click", openCategoryModal);
    document.getElementById("add-inquiry-btn")?.addEventListener("click", openAddInquiryModal);

    // Dashboard Period Pills
    document.querySelectorAll("[data-dash-period]").forEach((pill) => {
      pill.addEventListener("click", () => {
        dashPeriod = pill.dataset.dashPeriod || "all";
        document.querySelectorAll("[data-dash-period]").forEach((p) => p.classList.toggle("is-active", p === pill));
        renderDashboard();
      });
    });

    // Exports & Demo
    document.getElementById("dash-load-demo-btn")?.addEventListener("click", loadDemoData);
    document.getElementById("dash-export-orders-btn")?.addEventListener("click", exportOrdersCsv);
    document.getElementById("orders-export-csv-btn")?.addEventListener("click", exportOrdersCsv);
    document.getElementById("dash-export-catalog-btn")?.addEventListener("click", exportCatalogCsv);
    document.getElementById("products-export-csv-btn")?.addEventListener("click", exportCatalogCsv);
    document.getElementById("dash-check-rzp-btn")?.addEventListener("click", () => {
      switchTab("system");
      checkRazorpayHealth();
    });
    document.getElementById("sys-recheck-rzp-btn")?.addEventListener("click", checkRazorpayHealth);

    // Settings Form
    document.getElementById("admin-settings-form")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const phones = document.getElementById("set-phones").value.split(",").map((s) => s.trim()).filter(Boolean);
      const settings = {
        gstin: document.getElementById("set-gstin").value.trim(),
        gstPercent: Math.max(0, Math.min(100, Number(document.getElementById("set-gst-percent")?.value || 0))),
        contact: {
          email: document.getElementById("set-email").value.trim(),
          whatsappNumber: document.getElementById("set-whatsapp").value.trim(),
          phones,
          factoryAddress: document.getElementById("set-address").value.trim()
        },
        shippingRates: {
          tn: { baseRate: Number(document.getElementById("ship-tn-rate").value || 0), days: document.getElementById("ship-tn-days").value.trim() },
          kerala: { baseRate: Number(document.getElementById("ship-kl-rate").value || 0), days: document.getElementById("ship-kl-days").value.trim() },
          other: { baseRate: Number(document.getElementById("ship-other-rate").value || 0), days: document.getElementById("ship-other-days").value.trim() },
          bulk: { baseRate: Number(document.getElementById("ship-bulk-rate").value || 0), days: document.getElementById("ship-bulk-days").value.trim() }
        }
      };
      saveJson(KEYS.SETTINGS, settings);
      pushCloudState({ settings }, false);
      toast("Store settings saved (live across all devices)");
    });

    document.getElementById("reset-settings-btn")?.addEventListener("click", () => {
      localStorage.removeItem(KEYS.SETTINGS);
      toast("Settings reset — reloading defaults");
      setTimeout(() => window.location.reload(), 600);
    });

    // PIN Update
    document.getElementById("admin-pin-form")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const val = document.getElementById("new-admin-pin").value.trim();
      if (val.length < 4) {
        toast("PIN must be at least 4 characters");
        return;
      }
      localStorage.setItem(KEYS.PIN, val);
      document.getElementById("new-admin-pin").value = "";
      toast("Admin PIN updated");
    });

    // Full JSON Backup / Restore / Reset
    document.getElementById("sys-export-json-btn")?.addEventListener("click", () => {
      const payload = {
        exportedAt: new Date().toISOString(),
        orders: getOrders(),
        inquiries: getInquiries(),
        catalog: getCatalogOverrides(),
        settings: loadJson(KEYS.SETTINGS, null)
      };
      downloadFile(`abirami-backup-${Date.now()}.json`, JSON.stringify(payload, null, 2), "application/json");
    });

    document.getElementById("sys-import-json-input")?.addEventListener("change", (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const data = JSON.parse(String(reader.result || "{}"));
          if (Array.isArray(data.orders)) saveOrders(data.orders);
          if (Array.isArray(data.inquiries)) saveInquiries(data.inquiries);
          if (data.catalog) saveCatalogOverrides(data.catalog);
          if (data.settings) saveJson(KEYS.SETTINGS, data.settings);
          toast("Backup restored — refreshing");
          setTimeout(() => window.location.reload(), 600);
        } catch {
          toast("Invalid backup JSON file");
        }
      };
      reader.readAsText(file);
    });

    document.getElementById("sys-reset-all-btn")?.addEventListener("click", () => {
      if (!window.confirm("Reset all admin catalog overrides, settings, and demo orders?")) return;
      localStorage.removeItem(KEYS.CATALOG);
      localStorage.removeItem(KEYS.SETTINGS);
      localStorage.removeItem(KEYS.ORDERS);
      localStorage.removeItem(KEYS.INQUIRIES);
      toast("All admin overrides cleared");
      setTimeout(() => window.location.reload(), 600);
    });
  });
})();
