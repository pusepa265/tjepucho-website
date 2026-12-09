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

  let selectedMethod = "";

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

  openBtns.forEach((btn) => btn.addEventListener("click", openModal));
  if (closeBtn) closeBtn.addEventListener("click", closeModal);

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
    });
  });

  if (form) {
    form.addEventListener("submit", async (event) => {
      event.preventDefault();

      const donorName = document.getElementById("donorName")?.value.trim() || "";
      const amount = document.getElementById("donationAmount")?.value || "";

      if (!selectedMethod) {
        if (statusEl) statusEl.textContent = "Please select a payment method first.";
        return;
      }

      if (statusEl) statusEl.textContent = "Processing...";

      try {
        const res = await fetch("/api/donate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            donor_name: donorName,
            amount: amount,
            method: selectedMethod,
          }),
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
        paymentButtons.forEach((b) => b.classList.remove("is-selected"));
        selectedMethod = "";
      } catch (err) {
        if (statusEl) statusEl.textContent = "Network error while submitting donation.";
      }
    });
  }
})();
