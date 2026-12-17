import {
  INCLUDE_SHIPPING,
  getCorsHeaders,
  getRazorpayCredentials
} from "../../lib/razorpay/helpers.js";

export async function OPTIONS(request) {
  return new Response(null, { status: 204, headers: getCorsHeaders(request) });
}

export async function GET(request) {
  const headers = getCorsHeaders(request);
  const creds = getRazorpayCredentials();

  if (!creds) {
    return Response.json(
      {
        configured: false,
        keyId: null,
        currency: "INR",
        includeShipping: INCLUDE_SHIPPING
      },
      { status: 200, headers }
    );
  }

  return Response.json(
    {
      configured: true,
      keyId: creds.keyId,
      mode: creds.keyId.startsWith("rzp_live_") ? "live" : "test",
      currency: "INR",
      includeShipping: INCLUDE_SHIPPING
    },
    { status: 200, headers }
  );
}
