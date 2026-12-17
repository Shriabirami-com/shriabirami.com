import crypto from "node:crypto";
import { timingSafeHexEqual } from "../../lib/razorpay/helpers.js";

/**
 * Razorpay Webhook Handler (configure in Razorpay Dashboard -> Settings -> Webhooks)
 * Recommended events: payment.captured, payment.failed, order.paid
 * Always verify x-razorpay-signature against the EXACT raw request body text.
 */
export async function POST(request) {
  const webhookSecret = (process.env.RAZORPAY_WEBHOOK_SECRET || "").trim();
  if (!webhookSecret || webhookSecret.includes("replace_with")) {
    console.error("[razorpay/webhook] RAZORPAY_WEBHOOK_SECRET is not configured");
    return Response.json(
      { ok: false, error: "Webhook secret is not configured." },
      { status: 503 }
    );
  }

  const receivedSignature = (request.headers.get("x-razorpay-signature") || "").trim();
  if (!receivedSignature) {
    return Response.json({ ok: false, error: "Missing x-razorpay-signature header." }, { status: 400 });
  }

  const rawBody = await request.text();
  const expectedSignature = crypto
    .createHmac("sha256", webhookSecret)
    .update(rawBody, "utf8")
    .digest("hex");

  if (!timingSafeHexEqual(expectedSignature, receivedSignature)) {
    console.error("[razorpay/webhook] Invalid webhook signature");
    return Response.json({ ok: false, error: "Invalid webhook signature." }, { status: 400 });
  }

  let event;
  try {
    event = JSON.parse(rawBody);
  } catch {
    return Response.json({ ok: false, error: "Malformed JSON webhook body." }, { status: 400 });
  }

  const eventType = String(event?.event || "unknown");
  const paymentEntity = event?.payload?.payment?.entity;
  const orderEntity = event?.payload?.order?.entity;

  // Persist idempotently by event / payment ID once a database (Supabase/Neon/Upstash) is added.
  console.info("[razorpay/webhook] Verified event received", {
    event: eventType,
    paymentId: paymentEntity?.id || null,
    orderId: paymentEntity?.order_id || orderEntity?.id || null,
    status: paymentEntity?.status || orderEntity?.status || null,
    amountPaise: paymentEntity?.amount || orderEntity?.amount || null
  });

  return Response.json({ ok: true, received: true, event: eventType }, { status: 200 });
}

export async function GET() {
  return Response.json({ ok: false, error: "Method Not Allowed. Use POST." }, { status: 405 });
}
