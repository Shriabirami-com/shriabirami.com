/**
 * Shri Abirami Enterprises — Contact, B2B Inquiry & FAQ Controller
 */

(function () {
  "use strict";

  document.addEventListener("DOMContentLoaded", () => {
    if (document.body.dataset.page !== "contact") return;

    const params = new URLSearchParams(window.location.search);
    const tabs = document.querySelectorAll("[data-inquiry-tab]");
    const typeInput = document.getElementById("inquiry-type");
    const b2bFields = document.getElementById("b2b-extra-fields");
    const form = document.getElementById("contact-inquiry-form");
    const statusBox = document.getElementById("inquiry-status-box");

    function setInquiryTab(type) {
      if (typeInput) typeInput.value = type;
      tabs.forEach((t) => t.classList.toggle("is-active", t.dataset.inquiryTab === type));
      if (b2bFields) b2bFields.style.display = type === "b2b" ? "flex" : "none";
    }

    if (params.get("type") === "b2b") {
      setInquiryTab("b2b");
    }

    tabs.forEach((tab) => {
      tab.addEventListener("click", () => setInquiryTab(tab.dataset.inquiryTab));
    });

    function buildFormattedMessage() {
      const type = typeInput?.value === "b2b" ? "B2B / Dealer Bulk Inquiry" : "Customer Inquiry";
      const name = document.getElementById("inq-name")?.value.trim() || "";
      const phone = document.getElementById("inq-phone")?.value.trim() || "";
      const email = document.getElementById("inq-email")?.value.trim() || "";
      const stateVal = document.getElementById("inq-state")?.value || "";
      const company = document.getElementById("inq-company")?.value.trim() || "";
      const qty = document.getElementById("inq-qty")?.value.trim() || "";
      const product = document.getElementById("inq-product")?.value || "";
      const msg = document.getElementById("inq-message")?.value.trim() || "";

      const lines = [
        `*${type} — Shri Abirami Enterprises*`,
        `*Name:* ${name}`,
        `*Phone:* ${phone}`
      ];
      if (email) lines.push(`*Email:* ${email}`);
      lines.push(`*Region:* ${stateVal}`);
      if (company) lines.push(`*Company/Store:* ${company}`);
      if (qty) lines.push(`*Estimated Quantity:* ${qty} units`);
      lines.push(`*Product Interest:* ${product}`);
      lines.push(`*Message:* ${msg}`);
      return lines.join("\n");
    }

    form?.addEventListener("submit", (e) => {
      e.preventDefault();
      try {
        const log = JSON.parse(localStorage.getItem("abirami_inquiries_v1") || "[]");
        log.unshift({
          id: "INQ-" + Date.now().toString().slice(-6),
          createdAt: new Date().toLocaleString("en-IN"),
          type: typeInput?.value === "b2b" ? "b2b" : "retail",
          name: document.getElementById("inq-name")?.value.trim() || "Visitor",
          phone: document.getElementById("inq-phone")?.value.trim() || "",
          email: document.getElementById("inq-email")?.value.trim() || "",
          region: document.getElementById("inq-state")?.value || "",
          company: document.getElementById("inq-company")?.value.trim() || "",
          qty: document.getElementById("inq-qty")?.value.trim() || "",
          product: document.getElementById("inq-product")?.value || "",
          message: document.getElementById("inq-message")?.value.trim() || "",
          status: "New"
        });
        localStorage.setItem("abirami_inquiries_v1", JSON.stringify(log.slice(0, 100)));
      } catch {}
      const text = encodeURIComponent(buildFormattedMessage());
      const waUrl = `https://wa.me/${window.ABIRAMI_SITE.contact.whatsappNumber}?text=${text}`;
      window.open(waUrl, "_blank", "noopener");
      if (statusBox) {
        statusBox.style.display = "block";
        statusBox.textContent = "Inquiry prepared! WhatsApp chat opened with your formatted inquiry details.";
      }
      window.AbiramiApp?.showToast("Inquiry opened in WhatsApp");
    });

    document.getElementById("copy-inquiry-email-btn")?.addEventListener("click", () => {
      const subject = encodeURIComponent(
        typeInput?.value === "b2b" ? "B2B / Dealer Bulk Inquiry - Shri Abirami" : "Product & Support Inquiry - Shri Abirami"
      );
      const body = encodeURIComponent(buildFormattedMessage().replace(/\*/g, ""));
      window.location.href = `mailto:${window.ABIRAMI_SITE.contact.email}?subject=${subject}&body=${body}`;
    });

    // FAQ Accordion
    document.querySelectorAll(".faq-trigger").forEach((trigger) => {
      trigger.addEventListener("click", () => {
        const item = trigger.closest(".faq-item");
        if (!item) return;
        const isOpen = item.classList.contains("is-open");
        document.querySelectorAll(".faq-item").forEach((i) => i.classList.remove("is-open"));
        if (!isOpen) item.classList.add("is-open");
      });
    });
  });
})();
