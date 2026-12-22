import crypto from "node:crypto";
import { list, put } from "@vercel/blob";

/**
 * Authoritative server-side SKU -> INR price map matching js/products.js.
 * Always compute payable amounts on the server — never trust client-supplied prices.
 */
export const CATALOG_PRICE_INR = Object.freeze({
  // Hot Star & SUN Storage / Instant
  "ABH004": 3950,
  "ABH003-WHT": 3200,
  "ABH003-GRN": 3200,
  "ABH003-MST": 3200,
  "ABH003-MRN": 3200,
  "ABH003-BLU": 3200,
  "ABH001": 1799,
  "ABH002": 1699,

  // High Pressure Car Washer (WN-5000)
  "ABH008": 7500,

  // Switch & MCB Model (1L / 3kW)
  "ABH-SMCB-BLU": 2350,
  "ABH-SMCB-GRN": 2350,
  "ABH-SMCB-MET": 2350,
  "ABH-SMCB-RED": 2350,
  "ABH-SUN-SMCB-BLU": 2299,
  "ABH-SUN-SMCB-GRN": 2299,
  "ABH-SUN-SMCB-MET": 2299,
  "ABH-SUN-SMCB-RED": 2299,

  // MCB Model (1L / 3kW)
  "ABH-MCB-BLU": 2250,
  "ABH-MCB-GRN": 2250,
  "ABH-MCB-MET": 2250,
  "ABH-MCB-RED": 2250,
  "ABH-SUN-MCB-BLU": 2198,
  "ABH-SUN-MCB-GRN": 2198,
  "ABH-SUN-MCB-MET": 2198,
  "ABH-SUN-MCB-RED": 2198,

  // Switch Model (1L / 3kW)
  "ABH-SW-BLU": 2150,
  "ABH-SW-GRN": 2150,
  "ABH-SW-MET": 2150,
  "ABH-SW-RED": 2150,
  "ABH-SUN-SW-BLU": 2250,
  "ABH-SUN-SW-GRN": 2250,
  "ABH-SUN-SW-MET": 2250,
  "ABH-SUN-SW-RED": 2250,

  // Reset Model (1L / 3kW)
  "ABH-RST-BLU": 1799,
  "ABH-RST-GRN": 1799,
  "ABH-RST-MET": 1799,
  "ABH-RST-RED": 1799,
  "ABH-SUN-RST-BLU": 1799,
  "ABH-SUN-RST-GRN": 1799,
  "ABH-SUN-RST-MET": 1799,
  "ABH-SUN-RST-RED": 1799,

  // Bucket Water Heater (20L)
  "ABH007-BLU": 2499,
  "ABH007-GRN": 2499,
  "ABH007-MST": 2499,
  "ABH007-RED": 2499,
  "ABH007-YLW": 2499,

  // Floating Water Heater – Big Size (2000W)
  "ABH005-BLU": 1699,
  "ABH005-GRN": 1699,
  "ABH005-RED": 1699,
  "ABH005-YLW": 1699,

  // Floating Water Heater – Medium Size (2000W)
  "ABH006-BLU": 1599,
  "ABH006-GRN": 1599,
  "ABH006-RED": 1599,
  "ABH006-YLW": 1599,

  // Configurable 1L Water Heater (Color x Safety Model)
  "ABH-CFG-R-RST": 1799,
  "ABH-CFG-R-SW": 1999,
  "ABH-CFG-R-MCB": 2199,
  "ABH-CFG-R-SMCB": 2299,
  "ABH-CFG-G-RST": 1849,
  "ABH-CFG-G-SW": 2199,
  "ABH-CFG-G-MCB": 2250,
  "ABH-CFG-G-SMCB": 2350,
  "ABH-CFG-B-RST": 1849,
  "ABH-CFG-B-SW": 2199,
  "ABH-CFG-B-MCB": 2250,
  "ABH-CFG-B-SMCB": 2350,
  "ABH-CFG-GR-RST": 1849,
  "ABH-CFG-GR-SW": 2199,
  "ABH-CFG-GR-MCB": 2250,
  "ABH-CFG-GR-SMCB": 2350
});

/**
 * Toggle INCLUDE_SHIPPING to true later when ready to collect shipping charges
 * inside Razorpay checkout. Rates match window.ABIRAMI_SITE.shippingRates.
 */
export const INCLUDE_SHIPPING = false;

export const SHIPPING_RATES_INR = Object.freeze({
  tn: 1000,
  kerala: 1500,
  other: 2000,
  bulk: 0
});

export function getRazorpayCredentials() {
  const keyId = (process.env.RAZORPAY_KEY_ID || "").trim();
  const keySecret = (process.env.RAZORPAY_KEY_SECRET || "").trim();
  if (!keyId || !keySecret || keyId.includes("replace_with") || keySecret.includes("replace_with")) {
    return null;
  }
  return { keyId, keySecret };
}

export function buildBasicAuthHeader(keyId, keySecret) {
  return "Basic " + Buffer.from(`${keyId}:${keySecret}`, "utf8").toString("base64");
}

export function generateReceipt() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const suffix = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `ABM-${y}${m}${d}-${suffix}`;
}

export function timingSafeHexEqual(a, b) {
  if (typeof a !== "string" || typeof b !== "string") return false;
  const cleanA = a.trim().toLowerCase();
  const cleanB = b.trim().toLowerCase();
  if (!/^[a-f0-9]+$/.test(cleanA) || !/^[a-f0-9]+$/.test(cleanB)) return false;
  if (cleanA.length !== cleanB.length) return false;
  return crypto.timingSafeEqual(Buffer.from(cleanA, "hex"), Buffer.from(cleanB, "hex"));
}

export async function loadDynamicCatalogPrices() {
  const prices = {};
  const token = (process.env.BLOB_READ_WRITE_TOKEN || "").trim();
  if (!token) return prices;

  try {
    const pathname = "abirami-store/public-state.json";
    const { blobs } = await list({ prefix: pathname, limit: 1, token });
    const match = (blobs || []).find((b) => b.pathname === pathname) || blobs?.[0];
    if (!match || !match.url) return prices;

    const res = await fetch(`${match.url}?t=${Date.now()}`, { cache: "no-store" });
    if (!res.ok) return prices;

    const state = await res.json();
    const catalog = state?.catalog;
    if (!catalog || typeof catalog !== "object") return prices;

    if (Array.isArray(catalog.customProducts)) {
      for (const cp of catalog.customProducts) {
        if (!cp) continue;
        const basePrice = Number(cp.price || 0);
        if (cp.sku && Number.isFinite(basePrice) && basePrice >= 1) {
          prices[String(cp.sku).trim()] = Math.round(basePrice);
        }
        if (Array.isArray(cp.variants)) {
          for (const v of cp.variants) {
            const vPrice = Number(v?.price || basePrice || 0);
            if (v?.sku && Number.isFinite(vPrice) && vPrice >= 1) {
              prices[String(v.sku).trim()] = Math.round(vPrice);
            }
          }
        }
      }
    }

    if (catalog.edits && typeof catalog.edits === "object") {
      for (const patch of Object.values(catalog.edits)) {
        if (!patch || typeof patch !== "object") continue;
        const editPrice = Number(patch.price || 0);
        if (!Number.isFinite(editPrice) || editPrice < 1) continue;
        if (patch.sku) prices[String(patch.sku).trim()] = Math.round(editPrice);
        if (Array.isArray(patch.skus)) {
          for (const s of patch.skus) {
            if (s) prices[String(s).trim()] = Math.round(editPrice);
          }
        }
      }
    }
  } catch {
    // Fall back to static catalog + client unitPrice if Blob is unreachable
  }

  return prices;
}

export function computeOrderTotal(rawItems, region = "tn", dynamicPrices = {}) {
  if (!Array.isArray(rawItems) || rawItems.length === 0) {
    return { error: "Cart is empty. Add at least one product before paying." };
  }
  if (rawItems.length > 50) {
    return { error: "Too many line items in a single online order. Please use WhatsApp B2B request." };
  }

  let subtotalInr = 0;
  let totalUnits = 0;
  const normalizedItems = [];

  for (const entry of rawItems) {
    const sku = String(entry?.sku || "").trim();
    const qty = Number(entry?.qty);

    let unitPriceInr = null;
    if (sku && Object.prototype.hasOwnProperty.call(dynamicPrices, sku)) {
      unitPriceInr = dynamicPrices[sku];
    } else if (sku && Object.prototype.hasOwnProperty.call(CATALOG_PRICE_INR, sku)) {
      unitPriceInr = CATALOG_PRICE_INR[sku];
    } else {
      const clientUnit = Math.round(Number(entry?.unitPrice || 0));
      if (sku && Number.isFinite(clientUnit) && clientUnit >= 1 && clientUnit <= 500000) {
        unitPriceInr = clientUnit;
      }
    }

    if (!sku || unitPriceInr === null) {
      return { error: `Unknown or unsupported product SKU: ${sku || "(missing)"}` };
    }
    if (!Number.isInteger(qty) || qty < 1 || qty > 100) {
      return { error: `Invalid quantity for SKU ${sku}. Quantity must be an integer between 1 and 100.` };
    }

    subtotalInr += unitPriceInr * qty;
    totalUnits += qty;
    normalizedItems.push({ sku, qty, unitPriceInr });
  }

  const safeRegion = Object.prototype.hasOwnProperty.call(SHIPPING_RATES_INR, region) ? region : "tn";
  const shippingInr = INCLUDE_SHIPPING ? SHIPPING_RATES_INR[safeRegion] : 0;
  const totalInr = subtotalInr + shippingInr;
  const amountPaise = Math.round(totalInr * 100);

  if (amountPaise < 100) {
    return { error: "Order amount must be at least ₹1.00." };
  }

  return {
    items: normalizedItems,
    totalUnits,
    region: safeRegion,
    subtotalInr,
    shippingInr,
    totalInr,
    amountPaise
  };
}

export function getCorsHeaders(request) {
  const allowedRaw = (process.env.ALLOWED_ORIGIN || "").trim();
  const origin = request.headers.get("origin") || "";
  const headers = {
    "Cache-Control": "no-store"
  };

  if (allowedRaw && origin) {
    const allowedList = allowedRaw.split(",").map((s) => s.trim()).filter(Boolean);
    if (allowedList.includes(origin)) {
      headers["Access-Control-Allow-Origin"] = origin;
      headers["Vary"] = "Origin";
      headers["Access-Control-Allow-Methods"] = "GET, POST, OPTIONS";
      headers["Access-Control-Allow-Headers"] = "Content-Type";
    }
  }
  return headers;
}

export function truncateNote(value, maxLen = 200) {
  return String(value || "").replace(/\s+/g, " ").trim().slice(0, maxLen);
}

export function getAdminBlobPath(token) {
  const suffix = crypto
    .createHmac("sha256", String(token || "abirami"))
    .update("abirami-admin-records-v1")
    .digest("hex")
    .slice(0, 16);
  return `abirami-store/admin-${suffix}.json`;
}

export async function saveOrderToBlob(orderPatch) {
  const token = (process.env.BLOB_READ_WRITE_TOKEN || "").trim();
  if (!token || !orderPatch || typeof orderPatch !== "object") return false;

  try {
    const adminPath = getAdminBlobPath(token);
    const { blobs } = await list({ prefix: adminPath, limit: 1, token });
    const match = (blobs || []).find((b) => b.pathname === adminPath) || blobs?.[0];

    let adminState = {};
    if (match && match.url) {
      const res = await fetch(`${match.url}?t=${Date.now()}`, { cache: "no-store" });
      if (res.ok) {
        adminState = (await res.json()) || {};
      }
    }

    const orders = Array.isArray(adminState.orders) ? adminState.orders : [];
    const targetRef = String(orderPatch.orderRef || orderPatch.id || "").trim();
    const targetRzpOrderId = String(orderPatch.payment?.razorpayOrderId || "").trim();

    const idx = orders.findIndex((o) => {
      if (!o) return false;
      if (targetRef && (o.orderRef === targetRef || o.id === targetRef)) return true;
      if (targetRzpOrderId && o.payment?.razorpayOrderId === targetRzpOrderId) return true;
      return false;
    });

    if (idx !== -1) {
      const existing = orders[idx];
      orders[idx] = {
        ...existing,
        ...orderPatch,
        id: existing.id || orderPatch.id || targetRef || `ORD-${Date.now()}`,
        orderRef: existing.orderRef || orderPatch.orderRef || targetRef,
        customer: orderPatch.customer && orderPatch.customer.name ? orderPatch.customer : existing.customer,
        items: Array.isArray(orderPatch.items) && orderPatch.items.length ? orderPatch.items : existing.items,
        payment: { ...(existing.payment || {}), ...(orderPatch.payment || {}) }
      };
    } else {
      orders.unshift({
        ...orderPatch,
        id: orderPatch.id || targetRef || `ORD-${Date.now()}`,
        orderRef: orderPatch.orderRef || targetRef || `ORD-${Date.now()}`
      });
    }

    await put(
      adminPath,
      JSON.stringify({
        ...adminState,
        orders: orders.slice(0, 500),
        updatedAt: new Date().toISOString()
      }),
      {
        access: "public",
        allowOverwrite: true,
        addRandomSuffix: false,
        contentType: "application/json",
        cacheControlMaxAge: 0,
        token
      }
    );
    return true;
  } catch (err) {
    console.error("[blob/saveOrderToBlob] Failed to persist order", {
      message: err instanceof Error ? err.message : String(err)
    });
    return false;
  }
}
