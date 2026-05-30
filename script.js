/* =============================================
   Mal-X Technologies — main.js
   Handles contact form validation & submission.
   ============================================= */

(() => {
  "use strict";

  /* ── DOM references ── */
  const form      = document.getElementById("contact-form");
  const statusBox = document.getElementById("form-status");
  const submitBtn = document.getElementById("submit-btn");

  if (!form) return; // guard: page may not have a form

  /* ── Validation rules ── */
  const RULES = {
    name:    { required: true, minLength: 2,  label: "Name" },
    email:   { required: true, pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, label: "Email" },
    message: { required: true, minLength: 10, label: "Message" },
  };

  /* ── Helpers ── */

  /**
   * Validate a single field.
   * @param {HTMLElement} field
   * @returns {string} Error message or empty string.
   */
  function validateField(field) {
    const rule  = RULES[field.name];
    const value = field.value.trim();
    if (!rule) return "";
    if (rule.required && !value)                       return `${rule.label} is required.`;
    if (rule.minLength && value.length < rule.minLength) return `${rule.label} must be at least ${rule.minLength} characters.`;
    if (rule.pattern   && !rule.pattern.test(value))    return `Please enter a valid ${rule.label.toLowerCase()}.`;
    return "";
  }

  /**
   * Show or clear an inline field error.
   */
  function setFieldError(fieldName, message) {
    const field   = form.elements[fieldName];
    const errorEl = form.querySelector(`[data-for="${fieldName}"]`);
    if (!field || !errorEl) return;

    if (message) {
      field.classList.add("invalid");
      errorEl.textContent = message;
      errorEl.classList.remove("hidden");
    } else {
      field.classList.remove("invalid");
      errorEl.textContent = "";
      errorEl.classList.add("hidden");
    }
  }

  /** Validate all fields; returns true when valid. */
  function validateAll() {
    let valid = true;
    for (const name of Object.keys(RULES)) {
      const err = validateField(form.elements[name]);
      setFieldError(name, err);
      if (err) valid = false;
    }
    return valid;
  }

  /** Show a status banner. */
  function showStatus(message, type) {
    statusBox.textContent = message;
    statusBox.className   = `form-status ${type}`;
    statusBox.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  /** Hide the status banner. */
  function clearStatus() {
    statusBox.textContent = "";
    statusBox.className   = "form-status hidden";
  }

  /* ── Inline validation on blur / input ── */
  for (const name of Object.keys(RULES)) {
    const field = form.elements[name];
    if (!field) continue;
    field.addEventListener("blur",  () => setFieldError(name, validateField(field)));
    field.addEventListener("input", () => { if (field.classList.contains("invalid")) setFieldError(name, validateField(field)); });
  }

  /* ── Submit ── */
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    clearStatus();
    if (!validateAll()) return;

    const payload = {
      name:    form.elements.name.value.trim(),
      email:   form.elements.email.value.trim(),
      message: form.elements.message.value.trim(),
    };

    submitBtn.disabled    = true;
    submitBtn.textContent = "Sending…";

    try {
      /*
       * Replace ENDPOINT with your real backend or a service like Formspree:
       *   const ENDPOINT = "https://formspree.io/f/YOUR_FORM_ID";
       */
      const ENDPOINT = "/api/contact"; // ← update this

      const res = await fetch(ENDPOINT, {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify(payload),
      });

      if (!res.ok) throw new Error(`Server error ${res.status}`);

      showStatus("Thanks! We'll be in touch soon.", "success");
      form.reset();

    } catch (err) {
      console.error("Contact form error:", err);
      showStatus("Something went wrong. Please email us directly at hello@mal-x.com.", "error");
    } finally {
      submitBtn.disabled    = false;
      submitBtn.textContent = "Send Message";
    }
  });

})();