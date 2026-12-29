/* ==========================================================================
   NEXROLE — Public Pages Interactive Controller
   ========================================================================== */

(function (window) {
  'use strict';

  const esc = function (s) { return window.NexroleApp.escapeHtml(s); };

  function initHome() {
    const grid = document.getElementById('homePopularCareers');
    if (!grid) return;
    const careers = window.NexroleStorage.getCareers().slice(0, 6);
    grid.innerHTML = careers.map(function (c, i) {
      return (
        '<div class="col-md-6 col-lg-4 reveal reveal-delay-' + ((i % 3) + 1) + '">' +
        '<article class="career-card">' +
        '<div class="d-flex justify-content-between align-items-start mb-3">' +
        '<span class="career-icon-box"><i class="bi ' + esc(c.icon) + '"></i></span>' +
        '<span class="nx-badge nx-badge-gold">' + esc(c.growth) + ' outlook</span>' +
        '</div>' +
        '<div class="small text-uppercase fw-bold text-orange mb-1" style="letter-spacing:0.08em;font-size:0.68rem;">' + esc(c.category) + '</div>' +
        '<h3 class="h5 fw-bold mb-2">' + esc(c.title) + '</h3>' +
        '<p class="small text-secondary-tone mb-3 flex-grow-1">' + esc(c.summary) + '</p>' +
        '<div class="d-flex flex-wrap gap-1 mb-3">' +
        c.skills.slice(0, 3).map(function (s) { return '<span class="skill-pill py-1 px-2" style="font-size:0.74rem;">' + esc(s) + '</span>'; }).join('') +
        '</div>' +
        '<div class="d-flex justify-content-between align-items-center pt-3 border-top mt-auto">' +
        '<span class="small fw-semibold">' + esc(c.salary) + ' <span class="text-secondary-tone fw-normal">(est.)</span></span>' +
        '<a href="public/career-details.html?id=' + encodeURIComponent(c.id) + '" class="small fw-bold text-forest d-inline-flex align-items-center gap-1">Explore <i class="bi bi-arrow-right"></i></a>' +
        '</div></article></div>'
      );
    }).join('');
    // Re-observe dynamically injected reveal elements
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-visible'); io.unobserve(e.target); } });
      }, { threshold: 0.1 });
      grid.querySelectorAll('.reveal').forEach(function (el) { io.observe(el); });
    }
  }

  function initCareersList() {
    const grid = document.getElementById('careersCatalogGrid');
    if (!grid) return;
    const searchEl = document.getElementById('careerSearchInput');
    const catEl = document.getElementById('careerCategoryFilter');
    const lvlEl = document.getElementById('careerLevelFilter');
    const sortEl = document.getElementById('careerSortFilter');
    const countEl = document.getElementById('careerResultsCount');

    const careers = window.NexroleStorage.getCareers();
    const categories = ['All'].concat(Array.from(new Set(careers.map(function (c) { return c.category; }))));
    catEl.innerHTML = categories.map(function (cat) {
      return '<option value="' + esc(cat) + '">' + esc(cat === 'All' ? 'All Categories' : cat) + '</option>';
    }).join('');

    function render() {
      const q = (searchEl.value || '').trim().toLowerCase();
      const cat = catEl.value;
      const lvl = lvlEl.value;
      const sort = sortEl.value;

      let list = careers.filter(function (c) {
        const matchQ = !q || c.title.toLowerCase().indexOf(q) !== -1 ||
          c.summary.toLowerCase().indexOf(q) !== -1 ||
          c.skills.some(function (s) { return s.toLowerCase().indexOf(q) !== -1; });
        const matchCat = cat === 'All' || c.category === cat;
        const matchLvl = lvl === 'All' || c.level.toLowerCase().indexOf(lvl.toLowerCase()) !== -1;
        return matchQ && matchCat && matchLvl;
      });

      if (sort === 'growth') {
        list.sort(function (a, b) { return parseInt(b.growth, 10) - parseInt(a.growth, 10); });
      } else if (sort === 'title') {
        list.sort(function (a, b) { return a.title.localeCompare(b.title); });
      }

      if (countEl) countEl.textContent = list.length + ' career path' + (list.length === 1 ? '' : 's') + ' shown';

      if (!list.length) {
        grid.innerHTML =
          '<div class="col-12"><div class="nx-empty-state">' +
          '<div class="nx-empty-icon"><i class="bi bi-compass"></i></div>' +
          '<h5 class="fw-bold">No matching careers found</h5>' +
          '<p class="small text-secondary-tone mb-3">Try clearing a filter or searching by a different skill.</p>' +
          '<button type="button" class="btn-nx btn-nx-outline btn-nx-sm" id="resetCareerFilters">Reset Filters</button>' +
          '</div></div>';
        const r = document.getElementById('resetCareerFilters');
        if (r) r.addEventListener('click', function () { searchEl.value = ''; catEl.value = 'All'; lvlEl.value = 'All'; render(); });
        return;
      }

      grid.innerHTML = list.map(function (c) {
        return (
          '<div class="col-md-6 col-xl-4">' +
          '<article class="career-card">' +
          '<div class="d-flex justify-content-between align-items-start gap-2 mb-3">' +
          '<span class="career-icon-box"><i class="bi ' + esc(c.icon) + '"></i></span>' +
          '<span class="nx-badge ' + (c.demand === 'Very High' ? 'nx-badge-orange' : 'nx-badge-forest') + '">' + esc(c.demand) + '</span>' +
          '</div>' +
          '<div class="d-flex align-items-center gap-2 mb-1">' +
          '<span class="small fw-bold text-gold">' + esc(c.category) + '</span>' +
          '<span class="text-secondary-tone small">·</span>' +
          '<span class="small text-secondary-tone">' + esc(c.level) + '</span>' +
          '</div>' +
          '<h3 class="h5 fw-bold mb-2">' + esc(c.title) + '</h3>' +
          '<p class="small text-secondary-tone mb-3 flex-grow-1">' + esc(c.summary) + '</p>' +
          '<div class="d-flex flex-wrap gap-1 mb-3">' +
          c.skills.slice(0, 4).map(function (s) { return '<span class="skill-pill py-1 px-2" style="font-size:0.73rem;">' + esc(s) + '</span>'; }).join('') +
          '</div>' +
          '<div class="p-2 px-3 rounded-3 bg-soft d-flex justify-content-between align-items-center mb-3 small">' +
          '<span class="text-secondary-tone">Illustrative Salary</span>' +
          '<strong class="text-forest">' + esc(c.salary) + '</strong>' +
          '</div>' +
          '<a href="career-details.html?id=' + encodeURIComponent(c.id) + '" class="btn-nx btn-nx-primary btn-nx-sm w-100">View Details <i class="bi bi-arrow-right"></i></a>' +
          '</article></div>'
        );
      }).join('');
    }

    searchEl.addEventListener('input', window.NexroleApp.debounce(render, 140));
    catEl.addEventListener('change', render);
    lvlEl.addEventListener('change', render);
    sortEl.addEventListener('change', render);
    render();
  }

  function initCareerDetails() {
    const titleEl = document.getElementById('detailCareerTitle');
    if (!titleEl) return;
    const id = window.NexroleApp.getQueryParam('id') || 'python-developer';
    const career = window.NexroleStorage.getCareerById(id);
    const allCareers = window.NexroleStorage.getCareers();
    if (!career) return;

    document.title = career.title + ' — Nexrole Careers';
    titleEl.textContent = career.title;
    document.getElementById('detailBreadcrumb').textContent = career.title;
    document.getElementById('detailCategory').textContent = career.category;
    document.getElementById('detailLevel').textContent = career.level;
    document.getElementById('detailDemand').textContent = career.demand;
    document.getElementById('detailSummary').textContent = career.summary;
    document.getElementById('detailOverview').textContent = career.overview;
    document.getElementById('detailSalary').textContent = career.salary;
    document.getElementById('detailGrowth').textContent = career.growth;
    document.getElementById('detailTime').textContent = career.timeToReady;

    document.getElementById('detailTechSkills').innerHTML = career.skills.map(function (s) {
      return '<span class="skill-pill"><i class="bi bi-check2-circle text-success-tone"></i>' + esc(s) + '</span>';
    }).join('');
    document.getElementById('detailSoftSkills').innerHTML = career.softSkills.map(function (s) {
      return '<span class="nx-badge nx-badge-gold py-2 px-3">' + esc(s) + '</span>';
    }).join('');
    document.getElementById('detailPathSteps').innerHTML = career.learningPath.map(function (step, idx) {
      return (
        '<div class="roadmap-preview-node' + (idx === 0 ? ' is-active' : '') + '">' +
        '<div class="small fw-bold text-orange text-uppercase" style="font-size:0.68rem;letter-spacing:0.08em;">Stage 0' + (idx + 1) + '</div>' +
        '<div class="fw-bold mt-1">' + esc(step) + '</div>' +
        '</div>'
      );
    }).join('');
    document.getElementById('detailProjects').innerHTML = career.relatedProjects.map(function (p) {
      return (
        '<div class="col-md-4"><div class="nx-card h-100">' +
        '<div class="career-icon-box mb-3" style="width:40px;height:40px;font-size:1.1rem;"><i class="bi bi-folder2-open"></i></div>' +
        '<h6 class="fw-bold mb-1">' + esc(p) + '</h6>' +
        '<p class="small text-secondary-tone mb-0">Hands-on portfolio build aligned to ' + esc(career.title) + ' hiring skills.</p>' +
        '</div></div>'
      );
    }).join('');

    const related = allCareers.filter(function (c) { return c.id !== career.id; }).slice(0, 3);
    document.getElementById('detailRelatedCareers').innerHTML = related.map(function (c) {
      return (
        '<div class="col-md-4"><a href="career-details.html?id=' + encodeURIComponent(c.id) + '" class="nx-card nx-card-hover d-block h-100">' +
        '<div class="d-flex justify-content-between align-items-center mb-2">' +
        '<span class="nx-badge nx-badge-forest">' + esc(c.category) + '</span>' +
        '<i class="bi bi-arrow-up-right text-orange"></i></div>' +
        '<h6 class="fw-bold mb-1">' + esc(c.title) + '</h6>' +
        '<div class="small text-secondary-tone">' + esc(c.salary) + ' · ' + esc(c.growth) + '</div>' +
        '</a></div>'
      );
    }).join('');

    const startBtn = document.getElementById('detailStartCareerBtn');
    if (startBtn) {
      startBtn.addEventListener('click', function () {
        window.NexroleStorage.set('selectedCareer', career.id);
        window.NexroleApp.showToast(career.title + ' saved as your target career path.', 'success');
        setTimeout(function () { window.location.href = '../learner/dashboard.html'; }, 700);
      });
    }
  }

  function initLogin() {
    const form = document.getElementById('loginForm');
    if (!form) return;
    const V = window.NexroleValidation;
    const emailEl = document.getElementById('loginEmail');
    const pwEl = document.getElementById('loginPassword');
    const roleEl = document.getElementById('loginRole');

    const demoLearnerBtn = document.getElementById('fillDemoLearner');
    const demoAdminBtn = document.getElementById('fillDemoAdmin');
    if (demoLearnerBtn) {
      demoLearnerBtn.addEventListener('click', function () {
        emailEl.value = 'aarav.menon@example.com';
        pwEl.value = 'Nexrole@2026';
        roleEl.value = 'learner';
        window.NexroleApp.showToast('learner credentials filled.', 'info');
      });
    }
    if (demoAdminBtn) {
      demoAdminBtn.addEventListener('click', function () {
        emailEl.value = 'priya.sharma@example.com';
        pwEl.value = 'AdminDemo@2026';
        roleEl.value = 'admin';
        window.NexroleApp.showToast('admin credentials filled.', 'info');
      });
    }

    form.addEventListener('submit', async function (e) {
      e.preventDefault();
      const okEmail = V.validateEmail(emailEl);
      const okPw = V.validatePassword(pwEl, 1);
      if (!okEmail || !okPw) return;

      const btn = form.querySelector('button[type="submit"]');
      const originalHtml = btn.innerHTML;
      btn.disabled = true;
      btn.innerHTML = '<span class="nx-spinner nx-spinner-light"></span> Signing in...';

      try {
        const data = await window.NexroleAPI.post('/api/auth/login', {
          email: emailEl.value.trim(),
          password: pwEl.value,
        });
        window.NexroleApp.showToast('Signed in to Nexrole workspace.', 'success');
        const target = data.user && data.user.role === 'admin'
          ? '../admin/dashboard.html'
          : '../learner/dashboard.html';
        window.location.href = target;
      } catch (err) {
        btn.disabled = false;
        btn.innerHTML = originalHtml;
        window.NexroleApp.showToast(err.message || 'Sign in failed.', 'error');
      }
    });
  }

  function initRegister() {
    const form = document.getElementById('registerForm');
    if (!form) return;
    const V = window.NexroleValidation;
    const pwEl = document.getElementById('regPassword');
    const barEl = document.getElementById('pwStrengthFill');
    const lblEl = document.getElementById('pwStrengthLabel');
    const careerSel = document.getElementById('regCareer');

    if (careerSel) {
      careerSel.innerHTML = '<option value="">Select a career interest...</option>' +
        window.NexroleStorage.getCareers().map(function (c) {
          return '<option value="' + esc(c.id) + '">' + esc(c.title) + '</option>';
        }).join('');
    }

    if (pwEl && barEl) {
      pwEl.addEventListener('input', function () {
        const res = V.evaluatePasswordStrength(pwEl.value);
        barEl.style.width = res.pct + '%';
        barEl.style.backgroundColor = res.color;
        if (lblEl) lblEl.textContent = res.label;
      });
    }

    form.addEventListener('submit', async function (e) {
      e.preventDefault();
      const nameEl = document.getElementById('regName');
      const emailEl = document.getElementById('regEmail');
      const confirmEl = document.getElementById('regConfirmPassword');
      const eduEl = document.getElementById('regEducation');
      const statusEl = document.getElementById('regStatus');
      const termsEl = document.getElementById('regTerms');

      const v1 = V.validateRequired(nameEl, 'Full name');
      const v2 = V.validateEmail(emailEl);
      const v3 = V.validatePassword(pwEl, 10);
      const v4 = V.validateConfirmPassword(pwEl, confirmEl);
      const v5 = V.validateRequired(eduEl, 'Education level');
      const v6 = V.validateRequired(statusEl, 'Current status');
      const v7 = V.validateRequired(careerSel, 'Career interest');
      const termsErr = document.querySelector('[data-error-for="regTerms"]');
      const v8 = termsEl.checked;
      if (termsErr) termsErr.textContent = v8 ? '' : 'Please accept the terms to continue.';
      if (!(v1 && v2 && v3 && v4 && v5 && v6 && v7 && v8)) return;

      const btn = form.querySelector('button[type="submit"]');
      const originalHtml = btn.innerHTML;
      btn.disabled = true;
      btn.innerHTML = '<span class="nx-spinner nx-spinner-light"></span> Creating account...';

      try {
        await window.NexroleAPI.post('/api/auth/register', {
          full_name: nameEl.value.trim(),
          email: emailEl.value.trim(),
          password: pwEl.value,
        });
        window.NexroleApp.showToast('Account created! Redirecting to dashboard...', 'success');
        window.location.href = '../learner/dashboard.html';
      } catch (err) {
        btn.disabled = false;
        btn.innerHTML = originalHtml;
        window.NexroleApp.showToast(err.message || 'Registration failed.', 'error');
      }
    });

      window.NexroleApp.showToast('account created! Redirecting to your workspace...', 'success');
      setTimeout(function () { window.location.href = '../learner/dashboard.html'; }, 750);
    });
  }

  function initForgotPassword() {
    const form = document.getElementById('forgotForm');
    if (!form) return;
    const emailEl = document.getElementById('forgotEmail');
    const successBox = document.getElementById('forgotSuccessBox');
    const sentEmail = document.getElementById('forgotSentEmail');

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!window.NexroleValidation.validateEmail(emailEl)) return;
      sentEmail.textContent = emailEl.value.trim();
      form.classList.add('d-none');
      successBox.classList.remove('d-none');
      window.NexroleApp.showToast('Simulated password reset instructions displayed.', 'info');
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    const page = document.body.getAttribute('data-page');
    if (page === 'home') initHome();
    if (page === 'careers') initCareersList();
    if (page === 'career-details') initCareerDetails();
    if (page === 'login') initLogin();
    if (page === 'register') initRegister();
    if (page === 'forgot-password') initForgotPassword();
  });
})(window);
