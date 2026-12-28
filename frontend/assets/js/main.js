/* ==========================================================================
   NEXROLE — Core Application Helpers (Theme, Toasts, Modals, Motion, Brand)
   ========================================================================== */

(function (window) {
  'use strict';

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getBasePath() {
    const attr = document.body.getAttribute('data-root');
    return attr !== null ? attr : '';
  }

  function getLogoSvg(size) {
    const s = size || 22;
    return (
      '<svg width="' + s + '" height="' + s + '" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
      '<path d="M6 25V9.5C6 8.6 7.05 8.1 7.75 8.65L16 15.2L12.6 18.4L10 16.3V25H6Z" fill="#F7F5EF"/>' +
      '<path d="M15.4 16.6L24.2 7.8C24.8 7.2 26 7.6 26 8.5V25H22V14.8L18.1 18.7L15.4 16.6Z" fill="#D6B77A"/>' +
      '<circle cx="24" cy="7.5" r="2.2" fill="#C87845"/>' +
      '</svg>'
    );
  }

  function getBrandHtml(opts) {
    const o = opts || {};
    const href = o.href || (getBasePath() + 'index.html');
    const lightClass = o.light ? ' nexrole-brand--light' : '';
    const textCls = o.hideTextClass ? ' ' + o.hideTextClass : '';
    return (
      '<a href="' + href + '" class="nexrole-brand' + lightClass + '" aria-label="Nexrole Home">' +
      '<span class="nexrole-brand-mark">' + getLogoSvg(20) + '</span>' +
      '<span class="sidebar-brand-text' + textCls + '">Nexrole<span class="nexrole-wordmark-dot">.</span></span>' +
      '</a>'
    );
  }

  /* Theme Manager */
  function applyTheme(theme) {
    const valid = theme === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', valid);
    if (window.NexroleStorage) window.NexroleStorage.set('theme', valid);
    document.querySelectorAll('[data-theme-toggle] i').forEach(function (icon) {
      icon.className = valid === 'dark' ? 'bi bi-sun' : 'bi bi-moon-stars';
    });
    document.querySelectorAll('[data-theme-switch]').forEach(function (el) {
      el.checked = valid === 'dark';
    });
    window.dispatchEvent(new CustomEvent('nexrole:themechange', { detail: { theme: valid } }));
  }

  function initTheme() {
    const saved = window.NexroleStorage ? window.NexroleStorage.get('theme', 'light') : 'light';
    applyTheme(saved);
  }

  function toggleTheme() {
    const current = document.documentElement.getAttribute('data-theme') || 'light';
    applyTheme(current === 'dark' ? 'light' : 'dark');
  }

  /* Toast Notification System */
  function ensureToastContainer() {
    let wrap = document.getElementById('nxToastContainer');
    if (!wrap) {
      wrap = document.createElement('div');
      wrap.id = 'nxToastContainer';
      wrap.className = 'nx-toast-container';
      wrap.setAttribute('aria-live', 'polite');
      document.body.appendChild(wrap);
    }
    return wrap;
  }

  function showToast(message, type, title) {
    const tone = type || 'success';
    const iconMap = {
      success: 'bi-check-circle-fill',
      warning: 'bi-exclamation-triangle-fill',
      danger: 'bi-x-circle-fill',
      info: 'bi-info-circle-fill'
    };
    const defaultTitle = {
      success: 'Done',
      warning: 'Heads up',
      danger: 'Action failed',
      info: 'Notice'
    };
    const wrap = ensureToastContainer();
    const el = document.createElement('div');
    el.className = 'nx-toast toast-' + tone;
    el.setAttribute('role', 'status');
    el.innerHTML =
      '<span class="toast-icon"><i class="bi ' + (iconMap[tone] || iconMap.info) + '"></i></span>' +
      '<div><div class="fw-bold small">' + escapeHtml(title || defaultTitle[tone] || 'Nexrole') + '</div>' +
      '<div class="small text-secondary-tone">' + escapeHtml(message) + '</div></div>' +
      '<button type="button" class="nx-toast-close" aria-label="Close">&times;</button>';

    el.querySelector('.nx-toast-close').addEventListener('click', function () {
      el.remove();
    });
    wrap.appendChild(el);
    window.setTimeout(function () {
      if (el.parentNode) {
        el.style.opacity = '0';
        el.style.transform = 'translateY(8px)';
        el.style.transition = 'all 220ms ease';
        window.setTimeout(function () { el.remove(); }, 230);
      }
    }, 3600);
  }

  /* Reusable Confirmation Modal */
  function confirmAction(opts) {
    const o = opts || {};
    let modalEl = document.getElementById('nxConfirmModal');
    if (!modalEl) {
      modalEl = document.createElement('div');
      modalEl.id = 'nxConfirmModal';
      modalEl.className = 'modal fade';
      modalEl.tabIndex = -1;
      modalEl.setAttribute('aria-hidden', 'true');
      modalEl.innerHTML =
        '<div class="modal-dialog modal-dialog-centered modal-sm">' +
        '<div class="modal-content">' +
        '<div class="modal-header border-0 pb-0">' +
        '<h5 class="modal-title fw-bold" id="nxConfirmTitle">Confirm Action</h5>' +
        '<button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>' +
        '</div>' +
        '<div class="modal-body pt-2"><p class="text-secondary-tone mb-0 small" id="nxConfirmBody"></p></div>' +
        '<div class="modal-footer border-0 pt-0">' +
        '<button type="button" class="btn-nx btn-nx-outline btn-nx-sm" data-bs-dismiss="modal">Cancel</button>' +
        '<button type="button" class="btn-nx btn-nx-danger btn-nx-sm" id="nxConfirmBtn">Confirm</button>' +
        '</div></div></div>';
      document.body.appendChild(modalEl);
    }

    modalEl.querySelector('#nxConfirmTitle').textContent = o.title || 'Confirm Action';
    modalEl.querySelector('#nxConfirmBody').textContent = o.message || 'Are you sure you want to continue?';
    const btn = modalEl.querySelector('#nxConfirmBtn');
    btn.textContent = o.confirmLabel || 'Confirm';
    btn.className = 'btn-nx btn-nx-sm ' + (o.variant === 'primary' ? 'btn-nx-primary' : 'btn-nx-danger');

    const bsModal = window.bootstrap ? window.bootstrap.Modal.getOrCreateInstance(modalEl) : null;
    const newBtn = btn.cloneNode(true);
    btn.parentNode.replaceChild(newBtn, btn);
    newBtn.addEventListener('click', function () {
      if (bsModal) bsModal.hide();
      if (typeof o.onConfirm === 'function') o.onConfirm();
    });
    if (bsModal) bsModal.show();
  }

  /* Scroll Reveal Observer */
  function initScrollReveal() {
    const items = document.querySelectorAll('.reveal');
    if (!items.length) return;
    if (!('IntersectionObserver' in window)) {
      items.forEach(function (el) { el.classList.add('is-visible'); });
      return;
    }
    const io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -30px 0px' });
    items.forEach(function (el) { io.observe(el); });
  }

  /* Subtle GPU-Accelerated 3D Tilt for Hero & Interactive Cards */
  function init3DTilt() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const stage = document.querySelector('[data-tilt-stage]');
    const card = document.querySelector('[data-tilt-card]');
    if (stage && card) {
      let rafId = null;
      stage.addEventListener('mousemove', function (e) {
        if (window.innerWidth < 992) return;
        if (rafId) cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(function () {
          const rect = stage.getBoundingClientRect();
          const x = (e.clientX - rect.left) / rect.width - 0.5;
          const y = (e.clientY - rect.top) / rect.height - 0.5;
          const rx = 5 - y * 9;
          const ry = -10 + x * 13;
          card.style.transform = 'perspective(1200px) rotateY(' + ry.toFixed(2) + 'deg) rotateX(' + rx.toFixed(2) + 'deg) translate3d(0,0,0)';
        });
      });
      stage.addEventListener('mouseleave', function () {
        if (window.innerWidth < 992) return;
        card.style.transform = 'perspective(1200px) rotateY(-10deg) rotateX(6deg) translate3d(0,0,0)';
      });
    }

    // Subtle 3D micro-tilt on interactive cards
    document.querySelectorAll('.career-card, .bento-panel, .stat-tile, .nx-card-hover').forEach(function (el) {
      el.style.transformStyle = 'preserve-3d';
      el.addEventListener('mousemove', function (e) {
        if (window.innerWidth < 992) return;
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        el.style.transform = 'perspective(900px) rotateX(' + (-y * 4).toFixed(2) + 'deg) rotateY(' + (x * 4).toFixed(2) + 'deg) translate3d(0, -3px, 0)';
      });
      el.addEventListener('mouseleave', function () {
        el.style.transform = '';
      });
    });
  }

  /* Counter Animation */
  function initCounters() {
    const els = document.querySelectorAll('[data-count-to]');
    if (!els.length || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const target = parseFloat(el.getAttribute('data-count-to'));
        const suffix = el.getAttribute('data-count-suffix') || '';
        const prefix = el.getAttribute('data-count-prefix') || '';
        const decimals = el.getAttribute('data-count-decimals') ? parseInt(el.getAttribute('data-count-decimals'), 10) : 0;
        const start = performance.now();
        const duration = 1100;
        function tick(now) {
          const t = Math.min(1, (now - start) / duration);
          const eased = 1 - Math.pow(1 - t, 3);
          const val = (target * eased).toFixed(decimals);
          el.textContent = prefix + Number(val).toLocaleString() + suffix;
          if (t < 1) requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
        io.unobserve(el);
      });
    }, { threshold: 0.3 });
    els.forEach(function (el) { io.observe(el); });
  }

  function getQueryParam(key) {
    try {
      return new URLSearchParams(window.location.search).get(key);
    } catch (err) {
      return null;
    }
  }

  function debounce(fn, wait) {
    let timer;
    return function () {
      const ctx = this;
      const args = arguments;
      clearTimeout(timer);
      timer = setTimeout(function () { fn.apply(ctx, args); }, wait || 180);
    };
  }

  function formatDate(iso) {
    if (!iso) return '—';
    const d = new Date(iso + (iso.length === 10 ? 'T00:00:00' : ''));
    if (isNaN(d.getTime())) return iso;
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  }

  function downloadTextFile(filename, content, mime) {
    const blob = new Blob([content], { type: mime || 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 500);
  }

  function wireGlobalControls() {
    document.addEventListener('click', function (e) {
      const tBtn = e.target.closest('[data-theme-toggle]');
      if (tBtn) {
        e.preventDefault();
        toggleTheme();
      }
    });
    const nav = document.querySelector('.nx-navbar');
    if (nav) {
      window.addEventListener('scroll', function () {
        nav.classList.toggle('is-scrolled', window.scrollY > 12);
      }, { passive: true });
    }
  }

  window.NexroleApp = {
    escapeHtml,
    getBasePath,
    getLogoSvg,
    getBrandHtml,
    applyTheme,
    toggleTheme,
    showToast,
    confirmAction,
    getQueryParam,
    debounce,
    formatDate,
    downloadTextFile
  };

  initTheme();
  document.addEventListener('DOMContentLoaded', function () {
    wireGlobalControls();
    initScrollReveal();
    init3DTilt();
    initCounters();
    if (window.NexroleValidation) window.NexroleValidation.wirePasswordToggles();
  });
})(window);
