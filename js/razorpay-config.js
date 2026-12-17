/**
 * Shri Abirami Enterprises — Public Razorpay Checkout Configuration
 *
 * SECURITY:
 * - Only your PUBLIC Key ID (rzp_test_... / rzp_live_...) may ever appear in browser code.
 * - NEVER place RAZORPAY_KEY_SECRET or RAZORPAY_WEBHOOK_SECRET in this file.
 * - When deployed to Vercel with RAZORPAY_KEY_ID & RAZORPAY_KEY_SECRET env vars set,
 *   leave `keyId` blank and the storefront will load the public key from /api/razorpay/config.
 */
window.ABIRAMI_RAZORPAY = {
  keyId: "",
  currency: "INR",
  businessName: "Shri Abirami Enterprises",
  businessDescription: "ISO 9001:2015 Water Heaters & High Pressure Car Washers",
  logoUrl: "https://shriabirami.com/wp-content/uploads/2023/09/cropped-cropped-abirami-logo-192x192.png",
  themeColor: "#C93326",
  includeShipping: false, // Mirror INCLUDE_SHIPPING in lib/razorpay/helpers.js when enabling shipping later
  endpoints: {
    config: "/api/razorpay/config",
    createOrder: "/api/razorpay/create-order",
    verifyPayment: "/api/razorpay/verify-payment"
  },
  // Set true ONLY for local UI preview with an rzp_test_ key when no backend server is running.
  // Payments in client-only mode are UNVERIFIED and live keys (rzp_live_) are always blocked.
  allowClientOnlyTestMode: false
};
