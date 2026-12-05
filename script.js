/* =========================================
   TIJEPUCHO — PROFESSIONAL WEBSITE JAVASCRIPT
========================================= */

document.addEventListener("DOMContentLoaded", function () {

    /* =====================================
       MOBILE NAVIGATION
    ===================================== */

    const menuToggle = document.getElementById("menuToggle");
    const navLinks = document.getElementById("navLinks");

    if (menuToggle && navLinks) {

        menuToggle.addEventListener("click", function () {

            navLinks.classList.toggle("active");

            const isOpen =
                navLinks.classList.contains("active");

            menuToggle.setAttribute(
                "aria-expanded",
                isOpen
            );

        });


        /* Close menu after selecting a link */

        const links =
            navLinks.querySelectorAll("a");

        links.forEach(function (link) {

            link.addEventListener("click", function () {

                navLinks.classList.remove("active");

                menuToggle.setAttribute(
                    "aria-expanded",
                    "false"
                );

            });

        });

    }


    /* =====================================
       AUTOMATIC COPYRIGHT YEAR
    ===================================== */

    const year =
        document.getElementById("year");

    if (year) {

        year.textContent =
            new Date().getFullYear();

    }


    /* =====================================
       HEADER EFFECT WHEN SCROLLING
    ===================================== */

    const header =
        document.querySelector(".header");

    if (header) {

        window.addEventListener("scroll", function () {

            if (window.scrollY > 20) {

                header.style.boxShadow =
                    "0 8px 30px rgba(0, 0, 0, 0.08)";

            } else {

                header.style.boxShadow =
                    "none";

            }

        });

    }


    /* =====================================
       SCROLL REVEAL ANIMATIONS
    ===================================== */

    const revealElements =
        document.querySelectorAll(
            ".impact-card, .contact-card, .about-content, .section-heading"
        );


    const observer =
        new IntersectionObserver(

            function (entries, observer) {

                entries.forEach(function (entry) {

                    if (entry.isIntersecting) {

                        entry.target.classList.add("visible");

                        observer.unobserve(entry.target);

                    }

                });

            },

            {
                threshold: 0.15
            }

        );


    revealElements.forEach(function (element) {

        element.classList.add("reveal");

        observer.observe(element);

    });


    /* =====================================
       SMOOTH INTERNAL NAVIGATION
    ===================================== */

    const internalLinks =
        document.querySelectorAll(
            'a[href^="#"]'
        );


    internalLinks.forEach(function (link) {

        link.addEventListener("click", function (event) {

            const targetId =
                this.getAttribute("href");

            if (
                targetId &&
                targetId !== "#"
            ) {

                const target =
                    document.querySelector(targetId);

                if (target) {

                    event.preventDefault();

                    target.scrollIntoView({
                        behavior: "smooth",
                        block: "start"
                    });

                }

            }

        });

    });


    /* =====================================
       DONATION MODAL BACKDROP CLICK
    ===================================== */

    const donationModal =
        document.getElementById("donationModal");

    if (donationModal) {

        donationModal.addEventListener("click", function (event) {

            if (event.target === donationModal) {

                closeDonation();

            }

        });

    }

});


// =========================
// SUPABASE CONNECTION
// =========================

const SUPABASE_URL = "https://hfuabyrqbvfzuvhdxzvf.supabase.co";

const SUPABASE_ANON_KEY = "sb_publishable_-ltslBHtsG9r-9g2rnJITg_4Ka3n1M9";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_ANON_KEY
);


// =========================
// DONATION MODAL
// =========================

let selectedAmount = 0;

function setPaymentMessage(text, isError) {
    const messageEl = document.getElementById("paymentMessage");

    if (!messageEl) {
        return;
    }

    messageEl.textContent = text;
    messageEl.style.color = isError ? "#b91c1c" : "#174d2a";
}

function openDonation() {
    const modal = document.getElementById("donationModal");

    if (modal) {
        modal.style.display = "flex";
        setPaymentMessage("", false);
    }
}

function closeDonation() {
    const modal = document.getElementById("donationModal");

    if (modal) {
        modal.style.display = "none";
    }
}

function selectAmount(amount) {
    selectedAmount = amount;
    const customInput = document.getElementById("customAmount");

    if (customInput) {
        customInput.value = amount;
    }

    setPaymentMessage("", false);
}

function getDonationAmount() {
    const customInput = document.getElementById("customAmount");
    const customValue = customInput ? Number(customInput.value) : 0;

    if (customValue > 0) {
        return customValue;
    }

    return selectedAmount > 0 ? selectedAmount : 0;
}


// =========================
// SAVE & HANDLE DONATIONS
// =========================

async function saveDonation(amount, paymentMethod) {
    const { data, error } = await supabaseClient
        .from("donations")
        .insert([
            {
                amount: amount,
                currency: "USD",
                payment_method: paymentMethod,
                status: "pending"
            }
        ]);

    if (error) {
        console.error("Donation error:", error);
        setPaymentMessage(
            "Could not record your donation right now. Please try again.",
            true
        );
        return false;
    }

    return true;
}

async function handleDonation(paymentMethod) {
    const amount = getDonationAmount();

    if (!amount || amount <= 0) {
        setPaymentMessage(
            "Please select or enter a valid donation amount first.",
            true
        );
        return;
    }

    setPaymentMessage("Recording your $" + amount + " donation...", false);

    const saved = await saveDonation(amount, paymentMethod);

    if (saved) {
        setPaymentMessage(
            "Recorded $" + amount + " via " + paymentMethod + ". Complete your transfer to finalize.",
            false
        );
    }
}

function payWithPayPal() {
    handleDonation("PayPal");
}

function payWithBinance() {
    handleDonation("Binance Pay");
}

function payWithCard(brandName) {
    handleDonation(brandName || "Card (Visa/Mastercard)");
}

function payWithMobileMoney(providerName) {
    handleDonation(providerName);
}
