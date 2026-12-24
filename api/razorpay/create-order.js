import {
  buildBasicAuthHeader,
  computeOrderTotal,
  generateReceipt,
  getCorsHeaders,
  getRazorpayCredentials,
  loadDynamicCatalogPrices,
  saveOrderToBlob,
  truncateNote
} from "../../lib/razorpay/helpers.js";

const RAZORPAY_ORDERS_URL = "https://api.razorpay.com/v1/orders";

export async function OPTIONS(request) {
  return new Response(null, { status: 204, headers: getCorsHeaders(request) });
}

export async function POST(request) {
  const headers = getCorsHeaders(request);
  const creds = getRazorpayCredentials();

  if (!creds) {
    return Response.json(
      {
        ok: false,
        error: "Razorpay server credentials are not configured. Set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in Vercel environment variables."
      },
      { status: 503, headers }
    );
  }

  let payload;
  try {
    payload = await request.json();
  } catch {
    return Response.json(
      { ok: false, error: "Invalid JSON request body." },
      { status: 400, headers }
    );
  }

  const customer = payload?.customer || {};
  const customerName = truncateNote(customer.name, 100);
  const customerPhone = truncateNote(customer.phone, 24);
  const customerEmail = truncateNote(customer.email, 120);
  const customerAddress = truncateNote(customer.address, 240);
  const customerGstin = truncateNote(customer.gstin, 30);

  if (customerName.length < 2 || customerPhone.replace(/\D/g, "").length < 10 || customerAddress.length < 5) {
    return Response.json(
      { ok: false, error: "Please provide valid customer name, 10-digit phone number, and delivery address." },
      { status: 400, headers }
    );
  }

  const dynamicPrices = await loadDynamicCatalogPrices();
  const calc = computeOrderTotal(payload?.items, payload?.region, dynamicPrices);
  if (calc.error) {
    return Response.json({ ok: false, error: calc.error }, { status: 400, headers });
  }
  if (!Number.isInteger(calc.amountPaise) || calc.amountPaise < 100) {
    return Response.json(
      { ok: false, error: "Order amount must be at least 100 paise (₹1.00)." },
      { status: 400, headers }
    );
  }

  const isCodAdvance = payload?.paymentMode === "cod_149";
  const payableAmountPaise = isCodAdvance ? 14900 : calc.amountPaise;
  const payableInr = isCodAdvance ? 149 : calc.totalInr;
  const codBalanceInr = isCodAdvance ? Math.max(0, calc.totalInr - 149) : 0;

  const receipt = generateReceipt();
  const skuSummary = truncateNote(
    calc.items.map((item) => `${item.sku}x${item.qty}`).join(", "),
    240
  );

  const razorpayBody = {
    amount: payableAmountPaise,
    currency: "INR",
    receipt,
    notes: {
      store: "Shri Abirami Enterprises",
      receipt,
      payment_mode: isCodAdvance ? "cod_149_advance" : "full_online",
      order_total_inr: String(calc.totalInr),
      cod_balance_inr: String(codBalanceInr),
      buyer_mode: payload?.buyerMode === "b2b" ? "b2b" : "retail",
      region: calc.region,
      units: String(calc.totalUnits),
      items: skuSummary,
      customer_name: customerName,
      customer_phone: customerPhone,
      customer_email: customerEmail || "N/A",
      delivery_address: customerAddress,
      gstin: customerGstin || "N/A"
    }
  };

  try {
    const rzpRes = await fetch(RAZORPAY_ORDERS_URL, {
      method: "POST",
      headers: {
        Authorization: buildBasicAuthHeader(creds.keyId, creds.keySecret),
        "Content-Type": "application/json"
      },
      body: JSON.stringify(razorpayBody)
    });

    const rzpData = await rzpRes.json().catch(() => ({}));
    if (!rzpRes.ok || !rzpData.id) {
      console.error("[razorpay/create-order] Razorpay API rejected order creation", {
        status: rzpRes.status,
        code: rzpData?.error?.code,
        description: rzpData?.error?.description
      });
      const responseStatus =
        rzpRes.status === 401
          ? 401
          : rzpRes.status >= 400 && rzpRes.status < 500
          ? 400
          : 500;
      const fallbackMsg =
        responseStatus === 401
          ? "Razorpay authentication failed. Verify RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET."
          : "Unable to create Razorpay order. Please try again.";
      return Response.json(
        {
          ok: false,
          error: rzpData?.error?.description || fallbackMsg
        },
        { status: responseStatus, headers }
      );
    }

    const itemsForRecord = Array.isArray(payload?.items)
      ? payload.items.map((it, idx) => ({
          sku: calc.items[idx]?.sku || it.sku,
          name: it.name || calc.items[idx]?.sku || "Product",
          color: it.color || "Standard",
          image: typeof it.image === "string" ? it.image : "",
          qty: calc.items[idx]?.qty || Number(it.qty || 1),
          price: calc.items[idx]?.unitPriceInr || Number(it.unitPrice || 0)
        }))
      : [];

    await saveOrderToBlob({
      id: receipt,
      orderRef: receipt,
      createdAt: new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" }),
      customer: {
        name: customerName,
        phone: customerPhone,
        email: customerEmail,
        address: customerAddress,
        gstin: customerGstin
      },
      regionLabel: calc.region,
      totalQty: calc.totalUnits,
      subtotal: calc.totalInr,
      items: itemsForRecord,
      payment: {
        verified: false,
        status: "awaiting_payment",
        method: isCodAdvance ? "cod_149" : "razorpay",
        razorpayOrderId: rzpData.id,
        amountInr: payableInr,
        codAdvanceInr: isCodAdvance ? 149 : 0,
        codBalanceInr,
        shippingInr: calc.shippingInr
      }
    });

    return Response.json(
      {
        ok: true,
        keyId: creds.keyId,
        orderId: rzpData.id,
        order_id: rzpData.id,
        receipt,
        amount: rzpData.amount,
        currency: rzpData.currency || "INR",
        subtotalInr: calc.subtotalInr,
        shippingInr: calc.shippingInr,
        totalInr: calc.totalInr,
        totalUnits: calc.totalUnits
      },
      { status: 200, headers }
    );
  } catch (err) {
    console.error("[razorpay/create-order] Unexpected error", {
      message: err instanceof Error ? err.message : String(err)
    });
    return Response.json(
      { ok: false, error: "Could not reach Razorpay API. Please try again in a moment." },
      { status: 500, headers }
    );
  }
}

export async function GET(request) {
  return Response.json(
    { ok: false, error: "Method Not Allowed. Use POST." },
    { status: 405, headers: getCorsHeaders(request) }
  );
}
