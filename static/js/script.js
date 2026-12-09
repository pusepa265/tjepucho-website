(function () {
  const modal = document.getElementById("donateModal");
  const openBtns = [
    document.getElementById("openDonateBtn"),
    document.getElementById("heroDonateBtn"),
    document.getElementById("footerDonateBtn"),
  ].filter(Boolean);
  const closeBtn = document.getElementById("closeDonateBtn");
  const paymentButtons = Array.from(document.querySelectorAll(".pay-option"));
  const form = document.getElementById("donationForm");
  const statusEl = document.getElementById("donationStatus");
  const submitBtn = document.getElementById("donateSubmitBtn");

  const visaFields = document.getElementById("visaFields");
  const mobileMoneyFields = document.getElementById("mobileMoneyFields");
  const cardNumberEl = document.getElementById("cardNumber");
  const cardExpiryEl = document.getElementById("cardExpiry");
  const cardCvvEl = document.getElementById("cardCvv");
  const mobileNameEl = document.getElementById("mobileDonorName");
  const mobilePhoneEl = document.getElementById("mobilePhone");
  const mobileAmountEl = document.getElementById("mobileAmount");

  let selectedMethod = "";

  function syncMethodPanels(method) {
    const isVisa = method === "Visa Card";
    const isMobileMoney = method === "Airtel Money" || method === "TNM MPAMBA";

    if (visaFields) visaFields.hidden = !isVisa;
    if (mobileMoneyFields) mobileMoneyFields.hidden = !isMobileMoney;

    if (submitBtn) {
      submitBtn.textContent = isMobileMoney
        ? "Continue with the Donation"
        : "Continue";
    }
  }

  function resetDonationUI() {
    selectedMethod = "";
    paymentButtons.forEach((b) => b.classList.remove("is-selected"));
    syncMethodPanels("");
    if (statusEl) statusEl.textContent = "";
  }

  function openModal() {
    if (!modal) return;
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    if (statusEl) statusEl.textContent = "";
  }

  function closeModal() {
    if (!modal) return;
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
  }

  openBtns.forEach((btn) => {
    btn.addEventListener("click", openModal);
  });

  if (closeBtn) {
    closeBtn.addEventListener("click", closeModal);
  }

  if (modal) {
    modal.addEventListener("click", (event) => {
      if (event.target === modal) closeModal();
    });
  }

  paymentButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      paymentButtons.forEach((b) => b.classList.remove("is-selected"));
      btn.classList.add("is-selected");
      selectedMethod = btn.dataset.method || "";
      if (statusEl) statusEl.textContent = "";
      syncMethodPanels(selectedMethod);
    });
  });

  if (form) {
    form.addEventListener("submit", async (event) => {
      event.preventDefault();

      if (!selectedMethod) {
        if (statusEl) statusEl.textContent = "Please select a payment method first.";
        return;
      }

      const payload = { method: selectedMethod };

      if (selectedMethod === "Visa Card") {
        const cardNumber = (cardNumberEl?.value || "").replace(/\s+/g, "");
        const expiry = (cardExpiryEl?.value || "").trim();
        const cvv = (cardCvvEl?.value || "").trim();

        if (!cardNumber || !expiry || !cvv) {
          if (statusEl) statusEl.textContent = "Please enter your card number, expiry date, and CVV.";
          return;
        }
        payload.card_number = cardNumber;
        payload.card_expiry = expiry;
        payload.card_cvv = cvv;
      }

      if (selectedMethod === "Airtel Money" || selectedMethod === "TNM MPAMBA") {
        const donorName = (mobileNameEl?.value || "").trim();
        const phoneNumber = (mobilePhoneEl?.value || "").trim();
        const amountVal = parseFloat(mobileAmountEl?.value || "");

        if (!donorName) {
          if (statusEl) statusEl.textContent = "Please enter your name.";
          return;
        }
        if (!phoneNumber) {
          if (statusEl) statusEl.textContent = "Please enter your phone number.";
          return;
        }
        if (!Number.isFinite(amountVal) || amountVal <= 0) {
          if (statusEl) statusEl.textContent = "Please enter a valid donation amount.";
          return;
        }
        payload.donor_name = donorName;
        payload.phone_number = phoneNumber;
        payload.amount = amountVal;
      }

      if (statusEl) statusEl.textContent = "Processing...";

      try {
        const res = await fetch("/api/donate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const data = await res.json();

        if (!res.ok || !data.ok) {
          if (statusEl) statusEl.textContent = data.error || "Could not process request.";
          return;
        }

        if (statusEl) {
          statusEl.textContent = `${data.message} (Ref: ${data.reference})`;
        }
        form.reset();
        resetDonationUI();
      } catch (err) {
        if (statusEl) statusEl.textContent = "Network error while submitting donation.";
      }
    });
  }
})();
