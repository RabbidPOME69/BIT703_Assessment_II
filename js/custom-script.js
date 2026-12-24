/* ==========================================================================
 *  Aotearoa Adventure Gear - Interactive Features & Client-Side Validation
 *  ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
    initHomeCarousel();
    initFloatingAnchor();
    initShopFilterAndSort();
    initProductDetailValidation();
    initShoppingCart();
    initShippingCalculator();
    initShippingFormValidation();
    initPaymentFormValidation();
});

/* --------------------------------------------------------------------------
 *  SHARED VALIDATION HELPERS
 *  -------------------------------------------------------------------------- */
function setFieldValidity(inputEl, isValid, customMessage = "") {
    if (!inputEl) return true;
    const feedbackEl = inputEl.parentElement.querySelector(".invalid-feedback");

    if (isValid) {
        inputEl.classList.remove("is-invalid");
        inputEl.classList.add("is-valid");
    } else {
        inputEl.classList.remove("is-valid");
        inputEl.classList.add("is-invalid");
        if (feedbackEl && customMessage) {
            feedbackEl.textContent = customMessage;
        }
    }
    return isValid;
}

// Rejects HTML tags (< or >) to help prevent client-side XSS injection
function containsDangerousChars(value) {
    return /[<>]/.test(value);
}

// Validates non-negative currency numbers with up to 2 decimal places
function isValidNonNegativeCurrency(rawValue) {
    const trimmed = String(rawValue).trim();
    if (trimmed === "") return false;
    const currencyRegex = /^\d+(\.\d{1,2})?$/;
    const numericVal = parseFloat(trimmed);
    return currencyRegex.test(trimmed) && !isNaN(numericVal) && numericVal >= 0;
}

// Validates whole-number product quantities within an allowed range
function isValidQuantity(rawValue, min = 1, max = 20) {
    const trimmed = String(rawValue).trim();
    if (!/^\d+$/.test(trimmed)) return false;
    const qty = parseInt(trimmed, 10);
    return !isNaN(qty) && qty >= min && qty <= max;
}

/* --------------------------------------------------------------------------
 *  1. HOME PAGE: Interactive Featured Products Carousel
 *  -------------------------------------------------------------------------- */
function initHomeCarousel() {
    const carouselEl = document.getElementById("featuredProductsCarousel");
    const statusText = document.getElementById("carouselStatusText");

    if (!carouselEl || typeof bootstrap === "undefined") return;

    new bootstrap.Carousel(carouselEl, {
        interval: 5000,
        pause: "hover",
        wrap: true
    });

    carouselEl.addEventListener("slid.bs.carousel", (event) => {
        const totalSlides = carouselEl.querySelectorAll(".carousel-item").length;
        const currentSlide = event.to + 1;
        if (statusText) {
            statusText.textContent = `Showing Slide ${currentSlide} of ${totalSlides}`;
        }
    });
}

/* --------------------------------------------------------------------------
 *  2. HOME PAGE: Fancy Floating Navigation Anchor
 *  -------------------------------------------------------------------------- */
function initFloatingAnchor() {
    const floatingBtn = document.getElementById("floatingNavAnchor");
    if (!floatingBtn) return;

    window.addEventListener("scroll", () => {
        const scrollPos = window.scrollY;

        if (scrollPos > 150) {
            floatingBtn.classList.add("visible");
        } else {
            floatingBtn.classList.remove("visible");
        }

        if (scrollPos > 450) {
            floatingBtn.setAttribute("href", "#top");
            floatingBtn.innerHTML = "&uarr; Back to Top";
        } else {
            floatingBtn.setAttribute("href", "#featured-products");
            floatingBtn.innerHTML = "&darr; Featured Gear";
        }
    });

    floatingBtn.addEventListener("click", (event) => {
        event.preventDefault();
        const targetId = floatingBtn.getAttribute("href");
        const targetSection = document.querySelector(targetId);

        if (targetSection) {
            targetSection.scrollIntoView({ behavior: "smooth", block: "start" });
        }
    });
}

/* --------------------------------------------------------------------------
 *  SHOP PAGE: Search Bar, Category Tiles, Browse All & URL Query Filtering
 *  -------------------------------------------------------------------------- */
function initShopFilter() {
    const productGrid = document.getElementById("productGrid");
    if (!productGrid) return;

    const searchForm = document.getElementById("shopFilterForm");
    const searchInput = document.getElementById("searchGear");
    const searchFeedback = document.getElementById("searchGearFeedback");
    const browseAllBtn = document.getElementById("browseAllBtn");
    const shopNowBtn = document.getElementById("shopNowBtn");
    const statusEl = document.getElementById("filterStatusText");
    const emptyEl = document.getElementById("noProductsMessage");
    const catalogueSection = document.getElementById("product-catalogue");
    const items = Array.from(document.querySelectorAll(".shop-item"));
    const categoryCards = document.querySelectorAll("[data-filter-category]");

    let activeCategory = "";

    function applyFilters() {
        const rawQuery = searchInput ? searchInput.value.trim() : "";
        const query = rawQuery.toLowerCase();
        let visibleCount = 0;

        items.forEach((item) => {
            const name = (item.dataset.name || "").toLowerCase();
            const category = item.dataset.category || "";
            const matchesQuery = !query || name.includes(query);
            const matchesCategory = !activeCategory || category === activeCategory;
            const show = matchesQuery && matchesCategory;

            item.classList.toggle("d-none", !show);
            if (show) visibleCount += 1;
        });

            if (emptyEl) {
                emptyEl.classList.toggle("d-none", visibleCount > 0);
            }

            if (statusEl) {
                const isFiltered = Boolean(query || activeCategory);
                statusEl.classList.toggle("d-none", !isFiltered);
                if (isFiltered) {
                    const parts = [];
                    if (activeCategory) parts.push(`category: ${activeCategory}`);
                    if (rawQuery) parts.push(`search: "${rawQuery}"`);
                    statusEl.textContent = `Showing ${visibleCount} of ${items.length} products (${parts.join(", ")})`;
                }
            }
    }

    if (searchForm && searchInput) {
        searchForm.addEventListener("submit", (e) => {
            e.preventDefault();
            const hasInvalidChars = /[<>]/.test(searchInput.value);
            searchInput.classList.toggle("is-invalid", hasInvalidChars);
            if (searchFeedback) searchFeedback.classList.toggle("d-block", hasInvalidChars);
            if (hasInvalidChars) return;

            applyFilters();
            if (catalogueSection) catalogueSection.scrollIntoView({ behavior: "smooth" });
        });

        searchInput.addEventListener("input", () => {
            if (!/[<>]/.test(searchInput.value)) {
                searchInput.classList.remove("is-invalid");
                if (searchFeedback) searchFeedback.classList.remove("d-block");
            }
        });

        // Support searches submitted from the index.html header bar (?q=...)
        const urlQuery = new URLSearchParams(window.location.search).get("q");
        if (urlQuery && !/[<>]/.test(urlQuery)) {
            searchInput.value = urlQuery;
            applyFilters();
        }
    }

    categoryCards.forEach((card) => {
        card.addEventListener("click", (e) => {
            e.preventDefault();
            activeCategory = card.dataset.filterCategory || "";
            applyFilters();
            if (catalogueSection) catalogueSection.scrollIntoView({ behavior: "smooth" });
        });
    });

    function resetAllFilters(e) {
        e.preventDefault();
        activeCategory = "";
        if (searchInput) {
            searchInput.value = "";
            searchInput.classList.remove("is-invalid");
        }
        if (searchFeedback) searchFeedback.classList.remove("d-block");
        applyFilters();
        if (catalogueSection) catalogueSection.scrollIntoView({ behavior: "smooth" });
    }

    if (browseAllBtn) browseAllBtn.addEventListener("click", resetAllFilters);
    if (shopNowBtn) shopNowBtn.addEventListener("click", resetAllFilters);
}

/* --------------------------------------------------------------------------
 *  SHOP PAGE: Newsletter Email Validation
 *  -------------------------------------------------------------------------- */
function initNewsletterForm() {
    const form = document.getElementById("newsletterForm");
    const emailInput = document.getElementById("newsletterEmail");
    const successEl = document.getElementById("newsletterSuccess");
    if (!form || !emailInput) return;

    form.addEventListener("submit", (e) => {
        e.preventDefault();
        const email = emailInput.value.trim();
        const isValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

        emailInput.classList.toggle("is-invalid", !isValid);
        if (successEl) successEl.classList.toggle("d-none", !isValid);

                          if (isValid) {
                              form.reset();
                          }
    });

    emailInput.addEventListener("input", () => {
        emailInput.classList.remove("is-invalid");
    });
}

/* --------------------------------------------------------------------------
 *  4. PRODUCT DETAIL PAGE: Colour Option Validation
 *  -------------------------------------------------------------------------- */
function initProductDetailValidation() {
    const detailForm = document.getElementById("productDetailForm");
    if (!detailForm) return;

    const colourSelect = document.getElementById("tentColour");
    if (!colourSelect) return;

    function validateDetailForm() {
        return setFieldValidity(colourSelect, colourSelect.value.trim() !== "");
    }

    colourSelect.addEventListener("change", validateDetailForm);

    detailForm.addEventListener("submit", (e) => {
        if (!validateDetailForm()) {
            e.preventDefault();
            colourSelect.focus();
        }
    });
}

/* --------------------------------------------------------------------------
 *  5. SHOPPING CART PAGE: Quantity/Price Validation, Remove at 0 & Summary Sync
 *  -------------------------------------------------------------------------- */
function initShoppingCart() {
    const cartItemsList = document.getElementById("cartItemsList");
    if (!cartItemsList && document.querySelectorAll(".cart-item").length === 0) return;

    const subtotalEl = document.getElementById("orderSubtotal") || document.getElementById("cartSubtotalText");
    const shippingEl = document.getElementById("shippingCost");
    const taxesEl = document.getElementById("orderTaxes");
    const totalEl = document.getElementById("finalOrderTotal") || document.getElementById("cartEstimatedTotal");
    const emptyMsgEl = document.getElementById("emptyCartMessage");

    function recalculateCart() {
        let subtotal = 0;
        const remainingRows = document.querySelectorAll(".cart-item");

        remainingRows.forEach((row) => {
            const unitPrice = parseFloat(row.dataset.price || "0");
            const validPrice = !isNaN(unitPrice) && unitPrice >= 0 ? unitPrice : 0;

            const qtyInput = row.querySelector(".cart-qty-input");
            const qtyValid = isValidQuantity(qtyInput.value, 0, 20);

            // Show red error styling only for invalid input — never add is-valid (no green tick)
            qtyInput.classList.remove("is-valid");
            qtyInput.classList.toggle("is-invalid", !qtyValid);

            const fallbackQty = parseInt(row.dataset.lastQty || "1", 10);
            const safeQty = qtyValid ? parseInt(qtyInput.value, 10) : fallbackQty;
            if (qtyValid && safeQty > 0) {
                row.dataset.lastQty = String(safeQty);
            }

            const lineTotal = validPrice * safeQty;
            subtotal += lineTotal;

            // Update the matching line price in the Summary column
            const itemId = row.dataset.itemId;
            if (itemId) {
                const summaryPriceEl = document.querySelector(`.summary-item[data-item-id="${itemId}"] .summary-item-price`);
                if (summaryPriceEl) {
                    summaryPriceEl.textContent = `$${lineTotal.toFixed(2)}`;
                }
            }
        });

        if (emptyMsgEl) {
            emptyMsgEl.classList.toggle("d-none", remainingRows.length > 0);
        }

        localStorage.setItem("aagCartSubtotal", subtotal.toFixed(2));

        const taxes = subtotal * 0.15;
        const grandTotal = subtotal + taxes;

        if (subtotalEl) subtotalEl.textContent = `$${subtotal.toFixed(2)}`;
        if (shippingEl) {
            shippingEl.innerHTML = `<span class="text-success fw-bold">FREE</span>`;
        }
        if (taxesEl) taxesEl.textContent = `$${taxes.toFixed(2)}`;
        if (totalEl) totalEl.textContent = `$${grandTotal.toFixed(2)} NZD`;

        document.querySelectorAll(".navbar a.btn-aag-primary").forEach((badge) => {
            badge.textContent = "Your Cart";
        });
    }

    document.querySelectorAll(".cart-qty-input").forEach((input) => {
        input.addEventListener("input", (event) => {
            const qtyInput = event.target;
            const row = qtyInput.closest(".cart-item");
            const qtyValid = isValidQuantity(qtyInput.value, 0, 20);

            if (qtyValid && parseInt(qtyInput.value, 10) === 0 && row) {
                const itemId = row.dataset.itemId;
                if (itemId) {
                    const summaryItem = document.querySelector(`.summary-item[data-item-id="${itemId}"]`);
                    if (summaryItem) summaryItem.remove();
                }
                row.remove();
            }

            recalculateCart();
        });
    });

    recalculateCart();
}

/* --------------------------------------------------------------------------
 *  6. SHIPPING DETAILS PAGE: Automatic Free Shipping Over $600
 *  -------------------------------------------------------------------------- */
function initShippingCalculator() {
    const subtotalEl = document.getElementById("orderSubtotal");
    const shippingCostEl = document.getElementById("shippingCost");
    const taxesEl = document.getElementById("orderTaxes");
    const finalTotalEl = document.getElementById("finalOrderTotal");
    const badgeEl = document.getElementById("freeShippingBadge");

    if (!subtotalEl || !shippingCostEl || !finalTotalEl) return;

    const freeShippingRadio = document.getElementById("freeShipping");
    const nextDayRadio = document.getElementById("nextDayDelivery");

    const savedSubtotal = parseFloat(localStorage.getItem("aagCartSubtotal"));
    const subtotal = !isNaN(savedSubtotal) && savedSubtotal >= 0 ? savedSubtotal : 568.0;

    function updateShippingTotal() {
        const selectedShippingFee = nextDayRadio && nextDayRadio.checked ? 20.0 : 0.0;
        const qualifiesForFreeShipping = subtotal > 600;
        const shippingFee = qualifiesForFreeShipping ? 0.0 : selectedShippingFee;
        const taxes = subtotal * 0.15;
        const grandTotal = subtotal + shippingFee + taxes;

        subtotalEl.textContent = `$${subtotal.toFixed(2)}`;
        if (taxesEl) taxesEl.textContent = `$${taxes.toFixed(2)}`;

        if (shippingFee === 0) {
            shippingCostEl.innerHTML = `<span class="text-success fw-bold">FREE</span>`;
        } else {
            shippingCostEl.textContent = `$${shippingFee.toFixed(2)}`;
        }

        if (badgeEl) {
            if (qualifiesForFreeShipping) {
                badgeEl.className = "alert alert-success py-2 px-3 small fw-bold mt-2 mb-0";
                badgeEl.textContent = "FREE NZ Shipping automatically applied (order total exceeds $600.00)!";
            } else {
                const needed = (600.01 - subtotal).toFixed(2);
                badgeEl.className = "small text-muted mt-2 mb-0";
                badgeEl.textContent = `Spend $${needed} more for automatic FREE shipping on all delivery options.`;
            }
        }

        finalTotalEl.textContent = `$${grandTotal.toFixed(2)} NZD`;
    }

    if (freeShippingRadio) freeShippingRadio.addEventListener("change", updateShippingTotal);
    if (nextDayRadio) nextDayRadio.addEventListener("change", updateShippingTotal);

    updateShippingTotal();
}

/* --------------------------------------------------------------------------
 *  7. SHIPPING DETAILS FORM VALIDATION (Email, Postcode, Date, Phone)
 *  -------------------------------------------------------------------------- */
function initShippingFormValidation() {
    const shippingForm = document.getElementById("shippingForm");
    if (!shippingForm) return;

    const firstName = document.getElementById("firstName");
    const lastName = document.getElementById("lastName");
    const email = document.getElementById("emailAddress");
    const phone = document.getElementById("phoneNumber");
    const street = document.getElementById("streetAddress");
    const city = document.getElementById("city");
    const region = document.getElementById("nzRegion");
    const postcode = document.getElementById("postcode");
    const deliveryDate = document.getElementById("deliveryDate");

    // Set minimum selectable date in HTML5 date picker to today
    const todayStr = new Date().toISOString().split("T")[0];
    if (deliveryDate) {
        deliveryDate.setAttribute("min", todayStr);
    }

    const nameRegex = /^[A-Za-zÀ-ÖØ-öø-ÿ\s'\-]{2,50}$/;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/;
    const nzPhoneRegex = /^(?:\+?64|0)[2-9]\d{1,2}[\s\-]?\d{3}[\s\-]?\d{3,4}$/;

    function validatePostcode(val) {
        if (!/^\d{4}$/.test(val.trim())) return false;
        const codeNum = parseInt(val.trim(), 10);

        // Valid New Zealand postcode range: 0110 to 9893
        return codeNum >= 110 && codeNum <= 9893;
    }

    function validateFutureDate(val) {
        if (!val) return false;
        const selected = new Date(val + "T00:00:00");
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        return !isNaN(selected.getTime()) && selected >= today;
    }

    function validateShippingAll() {
        const vFirst = setFieldValidity(firstName, nameRegex.test(firstName.value.trim()));
        const vLast = setFieldValidity(lastName, nameRegex.test(lastName.value.trim()));
        const vEmail = setFieldValidity(email, emailRegex.test(email.value.trim()));
        const vPhone = setFieldValidity(phone, nzPhoneRegex.test(phone.value.trim()));
        const vStreet = setFieldValidity(
            street,
            street.value.trim().length >= 5 && !containsDangerousChars(street.value)
        );
        const vCity = setFieldValidity(city, nameRegex.test(city.value.trim()));
        const vRegion = setFieldValidity(region, region.value !== "");
        const vPost = setFieldValidity(postcode, validatePostcode(postcode.value));
        const vDate = setFieldValidity(deliveryDate, validateFutureDate(deliveryDate.value));

        return vFirst && vLast && vEmail && vPhone && vStreet && vCity && vRegion && vPost && vDate;
    }

    // Real-time validation on blur/input
    firstName.addEventListener("blur", () => setFieldValidity(firstName, nameRegex.test(firstName.value.trim())));
    lastName.addEventListener("blur", () => setFieldValidity(lastName, nameRegex.test(lastName.value.trim())));
    email.addEventListener("blur", () => setFieldValidity(email, emailRegex.test(email.value.trim())));
    phone.addEventListener("blur", () => setFieldValidity(phone, nzPhoneRegex.test(phone.value.trim())));
    street.addEventListener("blur", () =>
    setFieldValidity(street, street.value.trim().length >= 5 && !containsDangerousChars(street.value))
    );
    city.addEventListener("blur", () => setFieldValidity(city, nameRegex.test(city.value.trim())));
    region.addEventListener("change", () => setFieldValidity(region, region.value !== ""));
    postcode.addEventListener("input", () => setFieldValidity(postcode, validatePostcode(postcode.value)));
    deliveryDate.addEventListener("change", () => setFieldValidity(deliveryDate, validateFutureDate(deliveryDate.value)));

    shippingForm.addEventListener("submit", (e) => {
        if (!validateShippingAll()) {
            e.preventDefault();
            const firstInvalid = shippingForm.querySelector(".is-invalid");
            if (firstInvalid) firstInvalid.focus();
        }
    });
}

/* --------------------------------------------------------------------------
 *  8. PAYMENT OPTIONS FORM VALIDATION (Card, Expiry Date & Currency)
 *  -------------------------------------------------------------------------- */
function initPaymentFormValidation() {
    const paymentForm = document.getElementById("paymentForm");
    if (!paymentForm) return;

    const payCardRadio = document.getElementById("payCard");
    const cardFieldsBox = document.getElementById("cardDetailsFields");
    const cardName = document.getElementById("cardName");
    const cardNumber = document.getElementById("cardNumber");
    const cardExpiry = document.getElementById("cardExpiry");
    const cardCvv = document.getElementById("cardCvv");
    const donationInput = document.getElementById("donationAmount");
    const successAlert = document.getElementById("paymentSuccessAlert");

    // Auto-format card number with spaces every 4 digits
    cardNumber.addEventListener("input", () => {
        const digitsOnly = cardNumber.value.replace(/\D/g, "").slice(0, 16);
        cardNumber.value = digitsOnly.replace(/(.{4})/g, "$1 ").trim();
        setFieldValidity(cardNumber, isValidCardDigits(cardNumber.value));
    });

    // Auto-insert slash in MM/YY expiry input
    cardExpiry.addEventListener("input", () => {
        let val = cardExpiry.value.replace(/\D/g, "").slice(0, 4);
        if (val.length >= 3) {
            val = `${val.slice(0, 2)}/${val.slice(2)}`;
        }
        cardExpiry.value = val;
        setFieldValidity(cardExpiry, isValidFutureExpiry(cardExpiry.value));
    });

    // Enable/disable card inputs depending on selected payment method
    document.querySelectorAll('input[name="paymentMethod"]').forEach((radio) => {
        radio.addEventListener("change", () => {
            const isCard = payCardRadio.checked;
            cardFieldsBox.querySelectorAll("input").forEach((inp) => {
                inp.disabled = !isCard;
                if (!isCard) {
                    inp.classList.remove("is-invalid", "is-valid");
                }
            });
        });
    });

    function isValidCardDigits(val) {
        const digits = val.replace(/\s+/g, "");
        return /^\d{13,19}$/.test(digits);
    }

    function isValidFutureExpiry(val) {
        const match = /^(0[1-9]|1[0-2])\/(\d{2})$/.exec(val.trim());
        if (!match) return false;

        const expMonth = parseInt(match[1], 10);
        const expYear = 2000 + parseInt(match[2], 10);

        const now = new Date();
        const currentMonth = now.getMonth() + 1;
        const currentYear = now.getFullYear();

        return expYear > currentYear || (expYear === currentYear && expMonth >= currentMonth);
    }

    function validatePaymentAll() {
        let allValid = true;

        if (payCardRadio.checked) {
            const nameOk = /^[A-Za-zÀ-ÖØ-öø-ÿ\s'\.\-]{2,60}$/.test(cardName.value.trim());
            allValid = setFieldValidity(cardName, nameOk) && allValid;
            allValid = setFieldValidity(cardNumber, isValidCardDigits(cardNumber.value)) && allValid;
            allValid = setFieldValidity(cardExpiry, isValidFutureExpiry(cardExpiry.value)) && allValid;
            allValid = setFieldValidity(cardCvv, /^\d{3,4}$/.test(cardCvv.value.trim())) && allValid;
        }

        if (donationInput) {
            const donationOk = isValidNonNegativeCurrency(donationInput.value);
            allValid = setFieldValidity(donationInput, donationOk) && allValid;
        }

        return allValid;
    }

    cardName.addEventListener("blur", () => {
        const ok = /^[A-Za-zÀ-ÖØ-öø-ÿ\s'\.\-]{2,60}$/.test(cardName.value.trim());
        setFieldValidity(cardName, ok);
    });
    cardCvv.addEventListener("input", () => {
        setFieldValidity(cardCvv, /^\d{3,4}$/.test(cardCvv.value.trim()));
    });
    if (donationInput) {
        donationInput.addEventListener("input", () => {
            setFieldValidity(donationInput, isValidNonNegativeCurrency(donationInput.value));
        });
    }

    paymentForm.addEventListener("submit", (e) => {
        e.preventDefault();
        if (!validatePaymentAll()) {
            const firstInvalid = paymentForm.querySelector(".is-invalid");
            if (firstInvalid) firstInvalid.focus();
            return;
        }

        if (successAlert) {
            successAlert.classList.remove("d-none");
            successAlert.scrollIntoView({ behavior: "smooth", block: "center" });
        }
    });
}
