import crypto from "node:crypto";
import { list, put } from "@vercel/blob";
import { buildBasicAuthHeader, getCorsHeaders, getRazorpayCredentials } from "../../lib/razorpay/helpers.js";

const PUBLIC_BLOB_PATH = "abirami-store/public-state.json";
const DEFAULT_ADMIN_PIN = "1996";

function getAdminBlobPath(token) {
  const suffix = crypto
    .createHmac("sha256", String(token || "abirami"))
    .update("abirami-admin-records-v1")
    .digest("hex")
    .slice(0, 16);
  return `abirami-store/admin-${suffix}.json`;
}

async function readBlobJson(pathname, token) {
  const { blobs } = await list({ prefix: pathname, limit: 1, token });
  const match = (blobs || []).find((b) => b.pathname === pathname) || blobs?.[0];
  if (!match || !match.url) return null;
  const res = await fetch(`${match.url}?t=${Date.now()}`, { cache: "no-store" });
  if (!res.ok) return null;
  return res.json();
}

async function writeBlobJson(pathname, payload, token) {
  return put(pathname, JSON.stringify(payload), {
    access: "public",
    allowOverwrite: true,
    addRandomSuffix: false,
    contentType: "application/json",
    cacheControlMaxAge: 0,
    token
  });
}

function sanitizePublicSettings(settings) {
  if (!settings || typeof settings !== "object") return null;
  const copy = { ...settings };
  delete copy.pin;
  return copy;
}

async function reconcilePendingRazorpayOrders(adminState, adminPath, token) {
  const creds = getRazorpayCredentials();
  const orders = Array.isArray(adminState?.orders) ? adminState.orders : [];
  if (!creds || orders.length === 0) return orders;

  const pendingTargets = orders
    .filter((o) => o && !o.payment?.verified && o.payment?.razorpayOrderId)
    .slice(0, 15);
  if (pendingTargets.length === 0) return orders;

  const authHeader = buildBasicAuthHeader(creds.keyId, creds.keySecret);
  let mutated = false;

  await Promise.all(
    pendingTargets.map(async (order) => {
      try {
        const rzpOrderId = String(order.payment.razorpayOrderId || "").trim();
        if (!rzpOrderId) return;
        const res = await fetch(
          `https://api.razorpay.com/v1/orders/${encodeURIComponent(rzpOrderId)}/payments`,
          { method: "GET", headers: { Authorization: authHeader } }
        );
        if (!res.ok) return;
        const data = await res.json().catch(() => ({}));
        const payments = Array.isArray(data?.items) ? data.items : [];
        const paid = payments.find((p) => p && (p.status === "captured" || p.status === "authorized"));
        if (!paid) return;

        order.payment = {
          ...(order.payment || {}),
          verified: true,
          status: paid.status || "captured",
          paymentId: paid.id || order.payment.paymentId || "",
          method: paid.method || order.payment.method || "online",
          amountInr: typeof paid.amount === "number" ? paid.amount / 100 : order.payment.amountInr
        };
        if (!order.fulfillmentStatus || order.fulfillmentStatus === "Pending") {
          order.fulfillmentStatus = "Confirmed";
        }
        mutated = true;
      } catch {
        // Ignore transient Razorpay API errors during reconciliation
      }
    })
  );

  if (mutated) {
    try {
      await writeBlobJson(
        adminPath,
        {
          ...adminState,
          orders,
          updatedAt: new Date().toISOString()
        },
        token
      );
    } catch {
      // Ignore write error; still return reconciled orders to Admin UI
    }
  }

  return orders;
}

export async function OPTIONS(request) {
  return new Response(null, { status: 204, headers: getCorsHeaders(request) });
}

export async function GET(request) {
  const baseHeaders = getCorsHeaders(request);
  const headers = {
    ...baseHeaders,
    "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0"
  };

  const token = process.env.BLOB_READ_WRITE_TOKEN;
  if (!token) {
    return Response.json(
      { ok: true, configured: false, catalog: null, settings: null },
      { status: 200, headers }
    );
  }

  try {
    const url = new URL(request.url);
    const scope = url.searchParams.get("scope") || "public";
    const publicState = (await readBlobJson(PUBLIC_BLOB_PATH, token)) || {};

    if (scope === "admin") {
      const adminPath = getAdminBlobPath(token);
      const adminState = (await readBlobJson(adminPath, token)) || {};
      const expectedPin = String(adminState.adminPin || process.env.ADMIN_PIN || DEFAULT_ADMIN_PIN);
      const providedPin = String(request.headers.get("x-admin-pin") || "").trim();

      if (!providedPin || providedPin !== expectedPin) {
        return Response.json({ ok: false, error: "Invalid Admin PIN." }, { status: 401, headers });
      }

      const reconciledOrders = Array.isArray(adminState.orders)
        ? await reconcilePendingRazorpayOrders(adminState, adminPath, token)
        : null;

      return Response.json(
        {
          ok: true,
          configured: true,
          catalog: publicState.catalog || null,
          settings: publicState.settings || null,
          orders: reconciledOrders,
          inquiries: Array.isArray(adminState.inquiries) ? adminState.inquiries : null,
          updatedAt: publicState.updatedAt || adminState.updatedAt || null
        },
        { status: 200, headers }
      );
    }

    return Response.json(
      {
        ok: true,
        configured: true,
        catalog: publicState.catalog || null,
        settings: sanitizePublicSettings(publicState.settings),
        updatedAt: publicState.updatedAt || null
      },
      { status: 200, headers }
    );
  } catch (err) {
    return Response.json(
      { ok: false, error: err instanceof Error ? err.message : "Failed to load store state." },
      { status: 500, headers }
    );
  }
}

export async function POST(request) {
  const baseHeaders = getCorsHeaders(request);
  const headers = {
    ...baseHeaders,
    "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0"
  };

  const token = process.env.BLOB_READ_WRITE_TOKEN;
  if (!token) {
    return Response.json(
      { ok: false, configured: false, error: "BLOB_READ_WRITE_TOKEN is not configured." },
      { status: 503, headers }
    );
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, error: "Invalid JSON payload." }, { status: 400, headers });
  }

  try {
    const scope = body?.scope || "admin";
    const adminPath = getAdminBlobPath(token);

    // Public storefront order/inquiry submission (appends safely without exposing existing records)
    if (scope === "public-order" && body?.order && typeof body.order === "object") {
      const adminState = (await readBlobJson(adminPath, token)) || {};
      const orders = Array.isArray(adminState.orders) ? adminState.orders : [];
      const orderId = String(body.order.id || `ORD-${Date.now()}`);
      const existingIdx = orders.findIndex((o) => o && o.id === orderId);
      if (existingIdx !== -1) orders[existingIdx] = body.order;
      else orders.unshift(body.order);

      await writeBlobJson(
        adminPath,
        {
          ...adminState,
          orders: orders.slice(0, 500),
          updatedAt: new Date().toISOString()
        },
        token
      );
      return Response.json({ ok: true, saved: "order" }, { status: 200, headers });
    }

    if (scope === "public-inquiry" && body?.inquiry && typeof body.inquiry === "object") {
      const adminState = (await readBlobJson(adminPath, token)) || {};
      const inquiries = Array.isArray(adminState.inquiries) ? adminState.inquiries : [];
      inquiries.unshift(body.inquiry);

      await writeBlobJson(
        adminPath,
        {
          ...adminState,
          inquiries: inquiries.slice(0, 500),
          updatedAt: new Date().toISOString()
        },
        token
      );
      return Response.json({ ok: true, saved: "inquiry" }, { status: 200, headers });
    }

    // Admin write path: validate PIN
    const adminState = (await readBlobJson(adminPath, token)) || {};
    const expectedPin = String(adminState.adminPin || process.env.ADMIN_PIN || DEFAULT_ADMIN_PIN);
    const providedPin = String(request.headers.get("x-admin-pin") || "").trim();

    if (!providedPin || providedPin !== expectedPin) {
      return Response.json({ ok: false, error: "Invalid Admin PIN." }, { status: 401, headers });
    }

    const now = new Date().toISOString();

    if (body.catalog !== undefined || body.settings !== undefined) {
      const publicState = (await readBlobJson(PUBLIC_BLOB_PATH, token)) || {};
      const nextPublic = {
        catalog: body.catalog !== undefined ? body.catalog : (publicState.catalog || null),
        settings: body.settings !== undefined ? sanitizePublicSettings(body.settings) : (publicState.settings || null),
        updatedAt: now
      };
      await writeBlobJson(PUBLIC_BLOB_PATH, nextPublic, token);
    }

    if (body.orders !== undefined || body.inquiries !== undefined || body.adminPin !== undefined) {
      const nextAdmin = {
        orders: body.orders !== undefined ? body.orders : (adminState.orders || []),
        inquiries: body.inquiries !== undefined ? body.inquiries : (adminState.inquiries || []),
        adminPin: body.adminPin ? String(body.adminPin).trim() : (adminState.adminPin || expectedPin),
        updatedAt: now
      };
      await writeBlobJson(adminPath, nextAdmin, token);
    }

    return Response.json({ ok: true, updatedAt: now }, { status: 200, headers });
  } catch (err) {
    return Response.json(
      { ok: false, error: err instanceof Error ? err.message : "Failed to save store state." },
      { status: 500, headers }
    );
  }
}
