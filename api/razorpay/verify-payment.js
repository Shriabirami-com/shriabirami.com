import crypto from "node:crypto";
import {
  buildBasicAuthHeader,
  getCorsHeaders,
  getRazorpayCredentials,
  saveOrderToBlob,
  timingSafeHexEqual
} from "../../lib/razorpay/helpers.js";

const ORDER_ID_RE = /^order_[A-Za-z0-9]+$/;
const PAYMENT_ID_RE = /^pay_[A-Za-z0-9]+$/;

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
        verified: false,
        error: "Razorpay server credentials are not configured."
      },
      { status: 503, headers }
    );
  }

  let payload;
  try {
    payload = await request.json();
  } catch {
    return Response.json(
      { ok: false, verified: false, error: "Invalid JSON request body." },
      { status: 400, headers }
    );
  }

  const orderId = String(payload?.razorpay_order_id || "").trim();
  const paymentId = String(payload?.razorpay_payment_id || "").trim();
  const signature = String(payload?.razorpay_signature || "").trim();
  const receipt = String(payload?.receipt || "").trim().slice(0, 40);

  if (!ORDER_ID_RE.test(orderId) || !PAYMENT_ID_RE.test(paymentId) || !signature) {
    return Response.json(
      { ok: false, verified: false, error: "Missing or malformed Razorpay verification fields." },
      { status: 400, headers }
    );
  }

  const expectedSignature = crypto
    .createHmac("sha256", creds.keySecret)
    .update(`${orderId}|${paymentId}`)
    .digest("hex");

  if (!timingSafeHexEqual(expectedSignature, signature)) {
    console.error("[razorpay/verify-payment] Signature mismatch", { orderId, paymentId });
    return Response.json(
      {
        ok: false,
        verified: false,
        error: "Payment signature verification failed. Please contact Shri Abirami support with your Payment ID."
      },
      { status: 400, headers }
    );
  }

  // Defense-in-depth: cross-check payment status and order_id directly with Razorpay
  let paymentDetails = {
    status: "verified",
    method: "online",
    amountInr: null,
    currency: "INR"
  };

  try {
    const authHeader = buildBasicAuthHeader(creds.keyId, creds.keySecret);
    const payRes = await fetch(`https://api.razorpay.com/v1/payments/${encodeURIComponent(paymentId)}`, {
      method: "GET",
      headers: { Authorization: authHeader }
    });

    if (payRes.ok) {
      const payData = await payRes.json();
      if (payData.order_id && payData.order_id !== orderId) {
        console.error("[razorpay/verify-payment] Payment order_id mismatch", {
          orderId,
          paymentOrderId: payData.order_id,
          paymentId
        });
        return Response.json(
          { ok: false, verified: false, error: "Payment does not match the created order." },
          { status: 400, headers }
        );
      }
      if (payData.status === "failed" || payData.status === "refunded") {
        console.error("[razorpay/verify-payment] Payment status not payable", {
          orderId,
          paymentId,
          status: payData.status
        });
        return Response.json(
          { ok: false, verified: false, error: `Payment status is ${payData.status}.` },
          { status: 400, headers }
        );
      }

      paymentDetails = {
        status: payData.status || "captured",
        method: payData.method || "online",
        amountInr: typeof payData.amount === "number" ? payData.amount / 100 : null,
        currency: payData.currency || "INR"
      };
    } else {
      console.error("[razorpay/verify-payment] Secondary payment fetch returned non-OK", {
        status: payRes.status,
        paymentId
      });
    }
  } catch (err) {
    console.error("[razorpay/verify-payment] Secondary payment fetch failed", {
      message: err instanceof Error ? err.message : String(err),
      paymentId
    });
  }

  const orderSnapshot = payload?.order && typeof payload.order === "object" ? payload.order : {};
  await saveOrderToBlob({
    ...orderSnapshot,
    id: receipt || orderId,
    orderRef: receipt || orderSnapshot.orderRef || orderId,
    createdAt: orderSnapshot.createdAt || new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" }),
    payment: {
      verified: true,
      status: paymentDetails.status || "captured",
      method: paymentDetails.method || "online",
      paymentId,
      razorpayOrderId: orderId,
      amountInr: paymentDetails.amountInr ?? orderSnapshot.subtotal ?? null,
      currency: paymentDetails.currency || "INR"
    }
  });

  return Response.json(
    {
      ok: true,
      verified: true,
      orderId,
      paymentId,
      receipt,
      ...paymentDetails
    },
    { status: 200, headers }
  );
}

export async function GET(request) {
  return Response.json(
    { ok: false, error: "Method Not Allowed. Use POST." },
    { status: 405, headers: getCorsHeaders(request) }
  );
}
