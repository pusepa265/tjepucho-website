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
  const expiryWrap = document.getElementById("expiryWrap");
  const mobileMoneyFields = document.getElementById("mobileMoneyFields");
  const paypalFields = document.getElementById("paypalFields");

  const cardNumberEl = document.getElementById("cardNumber");
  const cardExpiryEl = document.getElementById("cardExpiry");
  const cardCvvEl = document.getElementById("cardCvv");
  const mobileNameEl = document.getElementById("mobileDonorName");
  const mobilePhoneEl = document.getElementById("mobilePhone");
  const mobileAmountEl = document.getElementById("mobileAmount");
  const paypalEmailEl = document.getElementById("paypalEmail");

  let selectedMethod = "";
  let expiryRevealed = false;

  function syncMethodPanels(method) {
    const isVisa = method === "Visa Card";
    const isMobileMoney = method === "Airtel Money" || method === "TNM MPAMBA";
    const isPayPal = method === "PayPal";

    if (visaFields) visaFields.hidden = !isVisa;
    if (mobileMoneyFields) mobileMoneyFields.hidden = !isMobileMoney;
    if (paypalFields) paypalFields.hidden = !isPayPal;

    if (!isVisa) {
      expiryRevealed = false;
      if (expiryWrap) expiryWrap.hidden = true;
    } else if (expiryWrap) {
      expiryWrap.hidden = !expiryRevealed;
    }

    if (submitBtn) {
      submitBtn.textContent = isMobileMoney ? "Continue Payment" : "Continue";
    }
  }

  function resetDonationUI() {
    selectedMethod = "";
    expiryRevealed = false;
    paymentButtons.forEach((b) => b.classList.remove("is-selected"));
    syncMethodPanels("");
    if (statusEl) statusEl.textContent = "";
  }

  function openModal() {
    if (!modal) return;
    if (form) form.reset();
    if (visaFields) visaFields.hidden = true;
    if (expiryWrap) expiryWrap.hidden = true;
    if (mobileMoneyFields) mobileMoneyFields.hidden = true;
    if (paypalFields) paypalFields.hidden = true;
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    resetDonationUI();
  }

  function closeModal() {
    if (!modal) return;
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
  }

  if (cardNumberEl) {
    const revealExpiry = () => {
      expiryRevealed = true;
      if (expiryWrap) expiryWrap.hidden = false;
    };
    cardNumberEl.addEventListener("pointerdown", revealExpiry);
    cardNumberEl.addEventListener("focus", revealExpiry);
    cardNumberEl.addEventListener("input", revealExpiry);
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
      expiryRevealed = false;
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
        const cvv = (cardCvvEl?.value || "").trim();
        const expiry = (cardExpiryEl?.value || "").trim();

        if (!cardNumber || !cvv) {
          if (statusEl) statusEl.textContent = "Please enter your card number and CVV.";
          return;
        }
        if (expiryRevealed && !expiry) {
          if (statusEl) statusEl.textContent = "Please enter your card expiry date.";
          return;
        }
        payload.card_number = cardNumber;
        payload.card_cvv = cvv;
        if (expiry) payload.card_expiry = expiry;
      }

      if (selectedMethod === "Airtel Money" || selectedMethod === "TNM MPAMBA") {
        const donorName = (mobileNameEl?.value || "").trim();
        const phoneNumber = (mobilePhoneEl?.value || "").trim();
        const amountVal = parseFloat(mobileAmountEl?.value || "");

        if (!donorName) {
          if (statusEl) statusEl.textContent = "Please enter the donor's name.";
          return;
        }
        if (!phoneNumber) {
          if (statusEl) statusEl.textContent = "Please enter the phone number.";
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

      if (selectedMethod === "PayPal") {
        const paypalEmail = (paypalEmailEl?.value || "").trim();
        if (!paypalEmail) {
          if (statusEl) statusEl.textContent = "Please enter your PayPal email.";
          return;
        }
        payload.paypal_email = paypalEmail;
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
          const isMobileMoney = payload.method === "Airtel Money" || payload.method === "TNM MPAMBA";
          const promptNote = isMobileMoney && payload.phone_number
            ? ` Check ${payload.phone_number} for the ${payload.method} prompt.`
            : "";
          statusEl.textContent = `${data.message} (Ref: ${data.reference}).${promptNote}`;
        }
        form.reset();
        resetDonationUI();
      } catch (err) {
        if (statusEl) statusEl.textContent = "Network error while submitting donation.";
      }
    });
  }
})();
