/* ==========================================================================
   NEXROLE — Reusable Form Validation Utilities
   ========================================================================== */

(function (window) {
  'use strict';

  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const URL_RE = /^https?:\/\/.+\..+/i;

  function setError(input, message) {
    if (!input) return false;
    input.classList.add('is-invalid');
    input.classList.remove('is-valid');
    const errEl = findErrorEl(input);
    if (errEl) errEl.textContent = message;
    return false;
  }

  function clearError(input, markValid) {
    if (!input) return true;
    input.classList.remove('is-invalid');
    if (markValid) input.classList.add('is-valid');
    const errEl = findErrorEl(input);
    if (errEl) errEl.textContent = '';
    return true;
  }

  function findErrorEl(input) {
    const id = input.id;
    if (id) {
      const explicit = document.querySelector('[data-error-for="' + id + '"]');
      if (explicit) return explicit;
    }
    const parent = input.closest('.mb-3, .col-md-6, .col-12, .nx-field') || input.parentElement;
    return parent ? parent.querySelector('.nx-error-text') : null;
  }

  function isValidEmail(val) {
    return EMAIL_RE.test(String(val || '').trim());
  }

  function isValidUrl(val) {
    if (!val) return true;
    return URL_RE.test(String(val).trim());
  }

  function evaluatePasswordStrength(pw) {
    const s = String(pw || '');
    let score = 0;
    if (s.length >= 8) score++;
    if (/[A-Z]/.test(s) && /[a-z]/.test(s)) score++;
    if (/\d/.test(s)) score++;
    if (/[^A-Za-z0-9]/.test(s)) score++;
    const labels = ['Too short', 'Weak', 'Fair', 'Strong', 'Excellent'];
    const colors = ['#BD6259', '#BD6259', '#D2A04B', '#66866B', '#173D32'];
    return {
      score,
      pct: Math.max(s.length ? 20 : 0, score * 25),
      label: s.length ? labels[score] : 'Enter a password',
      color: colors[score]
    };
  }

  function validateRequired(input, label) {
    const val = String(input.value || '').trim();
    if (!val) return setError(input, (label || 'This field') + ' is required.');
    return clearError(input, true);
  }

  function validateEmail(input) {
    const val = String(input.value || '').trim();
    if (!val) return setError(input, 'Email address is required.');
    if (!isValidEmail(val)) return setError(input, 'Please enter a valid email address.');
    return clearError(input, true);
  }

  function validatePassword(input, minLen) {
    const len = minLen || 8;
    const val = String(input.value || '');
    if (!val) return setError(input, 'Password is required.');
    if (val.length < len) return setError(input, 'Password must be at least ' + len + ' characters.');
    return clearError(input, true);
  }

  function validateConfirmPassword(pwInput, confirmInput) {
    if (!confirmInput.value) return setError(confirmInput, 'Please confirm your password.');
    if (pwInput.value !== confirmInput.value) return setError(confirmInput, 'Passwords do not match.');
    return clearError(confirmInput, true);
  }

  function wirePasswordToggles() {
    document.querySelectorAll('[data-pw-toggle]').forEach(function (btn) {
      if (btn.dataset.wired) return;
      btn.dataset.wired = '1';
      btn.addEventListener('click', function () {
        const target = document.getElementById(btn.getAttribute('data-pw-toggle'));
        if (!target) return;
        const show = target.type === 'password';
        target.type = show ? 'text' : 'password';
        btn.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
        const icon = btn.querySelector('i');
        if (icon) icon.className = show ? 'bi bi-eye-slash' : 'bi bi-eye';
      });
    });
  }

  window.NexroleValidation = {
    setError,
    clearError,
    isValidEmail,
    isValidUrl,
    evaluatePasswordStrength,
    validateRequired,
    validateEmail,
    validatePassword,
    validateConfirmPassword,
    wirePasswordToggles
  };
})(window);
