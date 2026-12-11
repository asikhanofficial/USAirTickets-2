(function () {
  "use strict";

  document.addEventListener("DOMContentLoaded", function () {
    initYear();
    initMobileMenu();
    initFlightEnquiryForm();
    initFaqAccordion();
    initCallPopup();
  });

  function initYear() {
    var yearEl = document.getElementById("current-year");
    if (yearEl) {
      yearEl.textContent = String(new Date().getFullYear());
    }
  }

  /* ------------------------------------------------------------------------
     Mobile Navigation Drawer
     ------------------------------------------------------------------------ */
  function initMobileMenu() {
    var toggleBtn = document.getElementById("menu-toggle");
    var mobileMenu = document.getElementById("mobile-menu");
    if (!toggleBtn || !mobileMenu) return;

    var mobileLinks = mobileMenu.querySelectorAll("a");

    function setMenuOpen(isOpen) {
      toggleBtn.setAttribute("aria-expanded", String(isOpen));
      toggleBtn.setAttribute(
        "aria-label",
        isOpen ? "Close navigation menu" : "Open navigation menu"
      );
      if (isOpen) {
        mobileMenu.removeAttribute("hidden");
      } else {
        mobileMenu.setAttribute("hidden", "");
      }
    }

    toggleBtn.addEventListener("click", function () {
      var expanded = toggleBtn.getAttribute("aria-expanded") === "true";
      setMenuOpen(!expanded);
    });

    mobileLinks.forEach(function (link) {
      link.addEventListener("click", function () {
        setMenuOpen(false);
      });
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && toggleBtn.getAttribute("aria-expanded") === "true") {
        setMenuOpen(false);
        toggleBtn.focus();
      }
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 960 && toggleBtn.getAttribute("aria-expanded") === "true") {
        setMenuOpen(false);
      }
    });
  }

  /* ------------------------------------------------------------------------
     Flight & Travel Enquiry Form (Static Honest Summary + Direct Call Prompt)
     ------------------------------------------------------------------------ */
  function initFlightEnquiryForm() {
    var form = document.getElementById("flight-enquiry-form");
    var tripBtns = document.querySelectorAll(".trip-toggle-btn");
    var fromInput = document.getElementById("from-city");
    var toInput = document.getElementById("to-city");
    var swapBtn = document.getElementById("swap-cities-btn");
    var depInput = document.getElementById("departure-date");
    var retInput = document.getElementById("return-date");
    var retGroup = document.getElementById("return-date-group");
    var passengersInput = document.getElementById("passengers");
    var cabinInput = document.getElementById("cabin-class");
    var errorEl = document.getElementById("enquiry-error");
    var resultBox = document.getElementById("enquiry-result");
    var summaryList = document.getElementById("enquiry-summary-list");
    var editBtn = document.getElementById("edit-enquiry-btn");

    if (!form || !depInput || !retInput) return;

    var tripType = "round-trip";

    // Set sensible minimum dates to today
    var todayStr = formatDateISO(new Date());
    depInput.min = todayStr;
    retInput.min = todayStr;

    depInput.addEventListener("change", function () {
      if (depInput.value) {
        retInput.min = depInput.value;
        if (retInput.value && retInput.value < depInput.value) {
          retInput.value = depInput.value;
        }
      }
    });

    // Trip type toggle (Round Trip / One Way)
    tripBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        tripType = btn.getAttribute("data-trip") || "round-trip";
        tripBtns.forEach(function (b) {
          var active = b === btn;
          b.classList.toggle("is-active", active);
          b.setAttribute("aria-pressed", String(active));
        });

        var isOneWay = tripType === "one-way";
        retInput.disabled = isOneWay;
        retInput.required = !isOneWay;
        if (retGroup) {
          retGroup.classList.toggle("is-disabled", isOneWay);
        }
        if (isOneWay) {
          retInput.value = "";
        }
        clearError();
      });
    });

    // Swap cities
    if (swapBtn && fromInput && toInput) {
      swapBtn.addEventListener("click", function () {
        var temp = fromInput.value;
        fromInput.value = toInput.value;
        toInput.value = temp;
      });
    }

    // Submit handler
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      clearError();

      var fromVal = fromInput.value.trim();
      var toVal = toInput.value.trim();
      var depVal = depInput.value;
      var retVal = retInput.value;
      var passengersVal = passengersInput.value;
      var cabinVal = cabinInput.value;

      if (!fromVal) {
        showError("Please enter your departure city or airport.");
        fromInput.focus();
        return;
      }

      if (!toVal) {
        showError("Please enter your destination city or airport.");
        toInput.focus();
        return;
      }

      if (!depVal) {
        showError("Please select a departure date.");
        depInput.focus();
        return;
      }

      if (tripType === "round-trip" && !retVal) {
        showError("Please select a return date for your round-trip enquiry.");
        retInput.focus();
        return;
      }

      if (tripType === "round-trip" && retVal < depVal) {
        showError("Return date cannot be earlier than the departure date.");
        retInput.focus();
        return;
      }

      renderSummary([
        { label: "Trip Type", value: tripType === "round-trip" ? "Round Trip" : "One Way" },
        { label: "Route", value: fromVal + " to " + toVal },
        { label: "Departure", value: formatReadableDate(depVal) },
        tripType === "round-trip"
          ? { label: "Return", value: formatReadableDate(retVal) }
          : null,
        { label: "Travelers", value: passengersVal },
        { label: "Cabin Class", value: cabinVal }
      ]);

      resultBox.removeAttribute("hidden");
      resultBox.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });

    if (editBtn) {
      editBtn.addEventListener("click", function () {
        resultBox.setAttribute("hidden", "");
        fromInput.focus();
      });
    }

    function showError(message) {
      if (!errorEl) return;
      errorEl.textContent = message;
      errorEl.removeAttribute("hidden");
    }

    function clearError() {
      if (!errorEl) return;
      errorEl.textContent = "";
      errorEl.setAttribute("hidden", "");
    }

    function renderSummary(items) {
      if (!summaryList) return;
      summaryList.innerHTML = "";
      items.forEach(function (item) {
        if (!item) return;
        var wrapper = document.createElement("div");
        wrapper.className = "enquiry-summary-item";

        var dt = document.createElement("dt");
        dt.textContent = item.label;

        var dd = document.createElement("dd");
        dd.textContent = item.value;

        wrapper.appendChild(dt);
        wrapper.appendChild(dd);
        summaryList.appendChild(wrapper);
      });
    }

    function formatDateISO(date) {
      var year = date.getFullYear();
      var month = String(date.getMonth() + 1).padStart(2, "0");
      var day = String(date.getDate()).padStart(2, "0");
      return year + "-" + month + "-" + day;
    }

    function formatReadableDate(isoStr) {
      var parts = isoStr.split("-");
      if (parts.length !== 3) return isoStr;
      var dateObj = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
      return dateObj.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric"
      });
    }
  }

  /* ------------------------------------------------------------------------
     FAQ Accordion
     ------------------------------------------------------------------------ */
  function initFaqAccordion() {
    var accordion = document.getElementById("faq-accordion");
    if (!accordion) return;

    var triggers = accordion.querySelectorAll(".faq-trigger");

    triggers.forEach(function (trigger) {
      trigger.addEventListener("click", function () {
        var isExpanded = trigger.getAttribute("aria-expanded") === "true";
        var panelId = trigger.getAttribute("aria-controls");
        var panel = panelId ? document.getElementById(panelId) : null;

        // Close other items for clean single-open accordion
        triggers.forEach(function (otherTrigger) {
          if (otherTrigger !== trigger) {
            otherTrigger.setAttribute("aria-expanded", "false");
            var otherPanelId = otherTrigger.getAttribute("aria-controls");
            var otherPanel = otherPanelId ? document.getElementById(otherPanelId) : null;
            if (otherPanel) {
              otherPanel.setAttribute("hidden", "");
            }
          }
        });

        trigger.setAttribute("aria-expanded", String(!isExpanded));
        if (panel) {
          if (isExpanded) {
            panel.setAttribute("hidden", "");
          } else {
            panel.removeAttribute("hidden");
          }
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     Automatic Call Popup (Opens exactly 1000ms after page load on every load)
     ------------------------------------------------------------------------ */
  function initCallPopup() {
    var overlay = document.getElementById("call-popup-overlay");
    var closeBtn = document.getElementById("popup-close-btn");
    if (!overlay || !closeBtn) return;

    var lastFocusedElement = null;
    var isPopupOpen = false;

    function openPopup() {
      if (isPopupOpen) return;
      lastFocusedElement = document.activeElement;
      isPopupOpen = true;
      overlay.removeAttribute("hidden");
      document.body.classList.add("modal-open");

      // Trigger opacity/transform transition on next frame
      requestAnimationFrame(function () {
        overlay.classList.add("is-visible");
      });

      closeBtn.focus();
    }

    function closePopup() {
      if (!isPopupOpen) return;
      isPopupOpen = false;
      overlay.classList.remove("is-visible");
      document.body.classList.remove("modal-open");

      window.setTimeout(function () {
        if (!isPopupOpen) {
          overlay.setAttribute("hidden", "");
        }
      }, 200);

      if (lastFocusedElement && typeof lastFocusedElement.focus === "function") {
        lastFocusedElement.focus();
      }
    }

    // Open automatically after 1000 milliseconds on every fresh page load
    window.setTimeout(openPopup, 1000);

    // Close on X button click
    closeBtn.addEventListener("click", closePopup);

    // Close when clicking dark backdrop outside popup card
    overlay.addEventListener("click", function (event) {
      if (event.target === overlay) {
        closePopup();
      }
    });

    // Close on Escape key
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && isPopupOpen) {
        closePopup();
      }
    });
  }
})();
