/* ==========================================================================
   NEXROLE — Shared Navigation Chrome (Public, Learner, Admin)
   Renders clean, consistent layout shells without fetch/CORS limitations.
   ========================================================================== */

(function (window) {
  'use strict';

  const LEARNER_NAV = [
    { group: 'Overview', items: [
      { id: 'dashboard', label: 'Dashboard', href: 'dashboard.html', icon: 'bi-grid-1x2' },
      { id: 'profile', label: 'My Profile', href: 'profile.html', icon: 'bi-person-circle' },
      { id: 'career-selection', label: 'Career Selection', href: 'career-selection.html', icon: 'bi-compass' }
    ]},
    { group: 'AI Insights (Demo)', items: [
      { id: 'resume-analyzer', label: 'Resume Analyzer', href: 'resume-analyzer.html', icon: 'bi-file-earmark-check' },
      { id: 'skill-assessment', label: 'Skill Assessment', href: 'skill-assessment.html', icon: 'bi-clipboard2-pulse' },
      { id: 'skill-gap', label: 'Skill Gap Analysis', href: 'skill-gap.html', icon: 'bi-bar-chart-steps' }
    ]},
    { group: 'Growth Studio', items: [
      { id: 'roadmap', label: 'Learning Roadmap', href: 'roadmap.html', icon: 'bi-signpost-split' },
      { id: 'challenges', label: 'Coding Challenges', href: 'challenges.html', icon: 'bi-code-square' },
      { id: 'projects', label: 'Projects', href: 'projects.html', icon: 'bi-folder2-open' },
      { id: 'portfolio', label: 'My Portfolio', href: 'portfolio.html', icon: 'bi-briefcase' },
      { id: 'progress', label: 'Progress Tracker', href: 'progress.html', icon: 'bi-graph-up-arrow' }
    ]},
    { group: 'Account', items: [
      { id: 'notifications', label: 'Notifications', href: 'notifications.html', icon: 'bi-bell', badge: true },
      { id: 'settings', label: 'Settings', href: 'settings.html', icon: 'bi-sliders' }
    ]}
  ];

  const ADMIN_NAV = [
    { group: 'Enterprise Console', items: [
      { id: 'dashboard', label: 'Dashboard', href: 'dashboard.html', icon: 'bi-speedometer2' },
      { id: 'users', label: 'User Management', href: 'users.html', icon: 'bi-people' },
      { id: 'careers', label: 'Career Management', href: 'careers.html', icon: 'bi-briefcase' },
      { id: 'skills', label: 'Skills Management', href: 'skills.html', icon: 'bi-stars' },
      { id: 'content-management', label: 'Content Management', href: 'content-management.html', icon: 'bi-journal-richtext' }
    ]}
  ];

  function renderPublicNavbar() {
    const slot = document.getElementById('nxPublicHeader');
    if (!slot) return;
    const root = window.NexroleApp.getBasePath();
    const active = document.body.getAttribute('data-page') || '';
    const isActive = function (id) { return active === id ? ' active' : ''; };

    slot.innerHTML =
      '<header class="nx-navbar d-flex align-items-center">' +
      '<div class="container d-flex align-items-center justify-content-between gap-3">' +
      window.NexroleApp.getBrandHtml({ href: root + 'index.html' }) +
      '<nav class="d-none d-lg-flex align-items-center gap-1" aria-label="Primary">' +
      '<a class="nx-nav-link' + isActive('home') + '" href="' + root + 'index.html">Home</a>' +
      '<a class="nx-nav-link' + isActive('careers') + '" href="' + root + 'public/careers.html">Explore Careers</a>' +
      '<a class="nx-nav-link' + isActive('features') + '" href="' + root + 'public/features.html">Features</a>' +
      '<a class="nx-nav-link" href="' + root + 'learner/dashboard.html">Learner Demo</a>' +
      '<a class="nx-nav-link" href="' + root + 'admin/dashboard.html">Admin Demo</a>' +
      '</nav>' +
      '<div class="d-flex align-items-center gap-2">' +
      '<button type="button" class="btn-icon" data-theme-toggle aria-label="Toggle color theme"><i class="bi bi-moon-stars"></i></button>' +
      '<a href="' + root + 'public/login.html" class="btn-nx btn-nx-outline btn-nx-sm d-none d-sm-inline-flex">Log In</a>' +
      '<a href="' + root + 'public/register.html" class="btn-nx btn-nx-accent btn-nx-sm d-none d-sm-inline-flex">Get Started</a>' +
      '<button type="button" class="btn-icon d-lg-none" id="nxMobileNavOpen" aria-label="Open menu"><i class="bi bi-list fs-5"></i></button>' +
      '</div></div></header>' +
      '<div class="nx-nav-drawer" id="nxMobileNavDrawer" aria-hidden="true">' +
      '<div class="nx-nav-drawer-backdrop" id="nxMobileNavCloseBg"></div>' +
      '<div class="nx-nav-drawer-panel">' +
      '<div class="d-flex align-items-center justify-content-between mb-3">' +
      window.NexroleApp.getBrandHtml({ href: root + 'index.html' }) +
      '<button type="button" class="btn-icon" id="nxMobileNavClose" aria-label="Close menu"><i class="bi bi-x-lg"></i></button>' +
      '</div>' +
      '<a class="nx-nav-link' + isActive('home') + '" href="' + root + 'index.html">Home</a>' +
      '<a class="nx-nav-link' + isActive('careers') + '" href="' + root + 'public/careers.html">Explore Careers</a>' +
      '<a class="nx-nav-link' + isActive('features') + '" href="' + root + 'public/features.html">Features</a>' +
      '<a class="nx-nav-link" href="' + root + 'learner/dashboard.html">Learner Workspace</a>' +
      '<a class="nx-nav-link" href="' + root + 'admin/dashboard.html">Admin Console</a>' +
      '<hr class="nx-divider my-2">' +
      '<a href="' + root + 'public/login.html" class="btn-nx btn-nx-outline w-100 mb-2">Log In</a>' +
      '<a href="' + root + 'public/register.html" class="btn-nx btn-nx-accent w-100">Get Started Free</a>' +
      '</div></div>';

    const drawer = document.getElementById('nxMobileNavDrawer');
    const toggle = function (open) {
      drawer.classList.toggle('open', open);
      drawer.setAttribute('aria-hidden', open ? 'false' : 'true');
    };
    document.getElementById('nxMobileNavOpen').addEventListener('click', function () { toggle(true); });
    document.getElementById('nxMobileNavClose').addEventListener('click', function () { toggle(false); });
    document.getElementById('nxMobileNavCloseBg').addEventListener('click', function () { toggle(false); });
  }

  function renderPublicFooter() {
    const slot = document.getElementById('nxPublicFooter');
    if (!slot) return;
    const root = window.NexroleApp.getBasePath();
    slot.innerHTML =
      '<footer class="nx-footer">' +
      '<div class="container">' +
      '<div class="row g-5">' +
      '<div class="col-lg-4">' +
      window.NexroleApp.getBrandHtml({ href: root + 'index.html', light: true }) +
      '<p class="mt-3 mb-4 small" style="max-width: 310px; line-height: 1.75;">Navigate Your Skills. Discover Your Future. A unified editorial career workspace helping ambitious learners map skills, close gaps, and build real portfolios.</p>' +
      '<span class="demo-pill" style="background: rgba(214,183,122,0.12); color: #D6B77A; border-color: rgba(214,183,122,0.35);"><i class="bi bi-info-circle"></i> Interactive Frontend Prototype</span>' +
      '</div>' +
      '<div class="col-6 col-md-4 col-lg-2">' +
      '<h6>Explore</h6>' +
      '<ul class="list-unstyled d-grid gap-2 small mb-0">' +
      '<li><a href="' + root + 'index.html">Home</a></li>' +
      '<li><a href="' + root + 'public/careers.html">Career Paths</a></li>' +
      '<li><a href="' + root + 'public/features.html">Platform Features</a></li>' +
      '<li><a href="' + root + 'public/career-details.html?id=python-developer">Career Details</a></li>' +
      '</ul></div>' +
      '<div class="col-6 col-md-4 col-lg-3">' +
      '<h6>Workspaces</h6>' +
      '<ul class="list-unstyled d-grid gap-2 small mb-0">' +
      '<li><a href="' + root + 'learner/dashboard.html">Learner Dashboard</a></li>' +
      '<li><a href="' + root + 'learner/resume-analyzer.html">Resume Analyzer (Demo)</a></li>' +
      '<li><a href="' + root + 'learner/roadmap.html">Learning Roadmap</a></li>' +
      '<li><a href="' + root + 'admin/dashboard.html">Admin Console</a></li>' +
      '</ul></div>' +
      '<div class="col-md-4 col-lg-3">' +
      '<h6>Account</h6>' +
      '<ul class="list-unstyled d-grid gap-2 small mb-0">' +
      '<li><a href="' + root + 'public/login.html">Sign In</a></li>' +
      '<li><a href="' + root + 'public/register.html">Create Account</a></li>' +
      '<li><a href="' + root + 'public/forgot-password.html">Reset Password</a></li>' +
      '</ul>' +
      '<div class="d-flex gap-2 mt-4">' +
      '<a class="btn-icon" style="background:rgba(255,255,255,0.06);border-color:rgba(255,255,255,0.14);color:#F7F5EF;" href="' + root + 'public/features.html" aria-label="Platform"><i class="bi bi-compass"></i></a>' +
      '<a class="btn-icon" style="background:rgba(255,255,255,0.06);border-color:rgba(255,255,255,0.14);color:#F7F5EF;" href="' + root + 'learner/portfolio.html" aria-label="Portfolio"><i class="bi bi-briefcase"></i></a>' +
      '<a class="btn-icon" style="background:rgba(255,255,255,0.06);border-color:rgba(255,255,255,0.14);color:#F7F5EF;" href="' + root + 'public/careers.html" aria-label="Careers"><i class="bi bi-stars"></i></a>' +
      '</div></div></div>' +
      '<div class="nx-footer-bottom d-flex flex-column flex-sm-row justify-content-between align-items-center gap-2">' +
      '<div>&copy; 2026 Nexrole. Frontend prototype with simulated demo data.</div>' +
      '<div class="small" style="color: rgba(247,245,239,0.58);">Crafted with Forest Luxury &amp; Modern Editorial precision.</div>' +
      '</div></div></footer>';
  }

  function renderAppChrome(mode) {
    const sidebarSlot = document.getElementById('nxAppSidebar');
    const topbarSlot = document.getElementById('nxAppTopbar');
    if (!sidebarSlot || !topbarSlot) return;

    const isAdmin = mode === 'admin';
    const root = window.NexroleApp.getBasePath();
    const active = document.body.getAttribute('data-page') || '';
    const pageTitle = document.body.getAttribute('data-title') || (isAdmin ? 'Admin Console' : 'Workspace');
    const navGroups = isAdmin ? ADMIN_NAV : LEARNER_NAV;
    const profile = window.NexroleStorage.getProfile();
    const unread = window.NexroleStorage.getUnreadCount();
    const selectedCareer = window.NexroleStorage.getCareerById(window.NexroleStorage.getSelectedCareer());
    const esc = window.NexroleApp.escapeHtml;

    let navHtml = '';
    navGroups.forEach(function (group) {
      navHtml += '<div class="sidebar-group-title">' + group.group + '</div>';
      group.items.forEach(function (item) {
        const isAct = active === item.id ? ' active' : '';
        const badgeHtml = item.badge && unread > 0 ? '<span class="sidebar-badge" id="nxSidebarNotifCount">' + unread + '</span>' : '';
        navHtml +=
          '<a href="' + item.href + '" class="sidebar-nav-link' + isAct + '" title="' + item.label + '">' +
          '<i class="bi ' + item.icon + '"></i>' +
          '<span class="sidebar-label">' + item.label + '</span>' +
          badgeHtml +
          '</a>';
      });
    });

    const careerCardHtml = !isAdmin
      ? '<div class="sidebar-career-card">' +
        '<div class="small text-uppercase fw-bold" style="color: rgba(214,183,122,0.85); font-size:0.64rem; letter-spacing:0.1em;">Target Pathway</div>' +
        '<div class="fw-bold text-white mt-1 small" id="nxSidebarCareerTitle">' + esc(selectedCareer ? selectedCareer.title : 'Python Developer') + '</div>' +
        '<a href="career-selection.html" class="small d-inline-flex align-items-center gap-1 mt-1" style="color:#D6B77A;">Change path <i class="bi bi-arrow-right"></i></a>' +
        '</div>'
      : '<div class="sidebar-career-card">' +
        '<div class="admin-tag mb-2"><i class="bi bi-shield-lock"></i> Admin Mode</div>' +
        '<div class="small" style="color:rgba(247,245,239,0.75);">Manage careers, skills, users, and learning content.</div>' +
        '</div>';

    sidebarSlot.className = 'app-sidebar' + (isAdmin ? ' admin-sidebar' : '');
    sidebarSlot.innerHTML =
      '<div class="app-sidebar-head">' +
      window.NexroleApp.getBrandHtml({ href: root + 'index.html', light: true }) +
      '<button type="button" class="btn-icon d-lg-none" id="nxSidebarCloseMobile" style="background:transparent;border-color:rgba(255,255,255,0.2);color:#F7F5EF;width:34px;height:34px;" aria-label="Close sidebar"><i class="bi bi-x-lg"></i></button>' +
      '</div>' +
      '<div class="app-sidebar-nav">' + navHtml + '</div>' +
      careerCardHtml +
      '<div class="app-sidebar-foot d-grid gap-1">' +
      (isAdmin
        ? '<a href="../learner/dashboard.html" class="sidebar-nav-link"><i class="bi bi-person-workspace"></i><span class="sidebar-label">Learner View</span></a>'
        : '<a href="../admin/dashboard.html" class="sidebar-nav-link"><i class="bi bi-shield-check"></i><span class="sidebar-label">Admin View</span></a>') +
      '<a href="../public/login.html" class="sidebar-nav-link"><i class="bi bi-box-arrow-left"></i><span class="sidebar-label">Sign Out (Demo)</span></a>' +
      '</div>';

    let backdrop = document.getElementById('nxSidebarBackdrop');
    if (!backdrop) {
      backdrop = document.createElement('div');
      backdrop.id = 'nxSidebarBackdrop';
      backdrop.className = 'app-sidebar-backdrop';
      document.body.appendChild(backdrop);
    }

    const notifs = window.NexroleStorage.getNotifications().slice(0, 3);
    const notifItemsHtml = notifs.map(function (n) {
      return (
        '<a href="' + (isAdmin ? '#' : 'notifications.html') + '" class="dropdown-item flex-column align-items-start py-2">' +
        '<div class="fw-semibold small d-flex align-items-center gap-2">' +
        (!n.read ? '<span style="width:7px;height:7px;border-radius:50%;background:var(--orange);display:inline-block;"></span>' : '') +
        esc(n.title) + '</div>' +
        '<div class="text-secondary-tone" style="font-size:0.75rem;white-space:normal;">' + esc(n.time) + '</div>' +
        '</a>'
      );
    }).join('');

    const initials = isAdmin ? 'PS' : esc((profile.avatarInitials || 'AM').slice(0, 2).toUpperCase());
    const displayName = isAdmin ? 'Priya Sharma' : esc(profile.name || 'Learner');
    const roleLabel = isAdmin ? 'Platform Administrator' : esc(profile.status || 'Learner');

    topbarSlot.className = 'app-topbar';
    topbarSlot.innerHTML =
      '<div class="d-flex align-items-center gap-3 min-w-0">' +
      '<button type="button" class="btn-icon" id="nxSidebarToggle" aria-label="Toggle sidebar"><i class="bi bi-layout-sidebar"></i></button>' +
      '<div class="min-w-0">' +
      '<div class="fw-bold text-truncate" style="font-size:1.02rem;">' + esc(pageTitle) + '</div>' +
      '<div class="small text-secondary-tone d-none d-md-block">' + (isAdmin ? 'Nexrole Enterprise Console · Demo Data' : 'Nexrole Workspace · Local Prototype') + '</div>' +
      '</div></div>' +
      '<div class="d-flex align-items-center gap-2">' +
      '<div class="nx-search-wrap d-none d-xl-block" style="width:230px;">' +
      '<i class="bi bi-search"></i>' +
      '<input type="search" class="nx-input py-2" id="nxGlobalQuickSearch" placeholder="' + (isAdmin ? 'Jump to users, careers...' : 'Quick find pages...') + '">' +
      '</div>' +
      '<button type="button" class="btn-icon" data-theme-toggle aria-label="Toggle theme"><i class="bi bi-moon-stars"></i></button>' +
      '<div class="dropdown">' +
      '<button type="button" class="btn-icon" data-bs-toggle="dropdown" aria-label="Notifications">' +
      '<i class="bi bi-bell"></i>' +
      (unread > 0 ? '<span class="nx-notif-dot" id="nxTopbarNotifDot">' + unread + '</span>' : '') +
      '</button>' +
      '<div class="dropdown-menu dropdown-menu-end" style="width:290px;">' +
      '<div class="px-3 py-2 d-flex justify-content-between align-items-center border-bottom">' +
      '<span class="fw-bold small">Notifications</span>' +
      '<span class="nx-badge nx-badge-gold">' + unread + ' unread</span>' +
      '</div>' +
      notifItemsHtml +
      (isAdmin ? '' : '<div class="p-2 border-top"><a href="notifications.html" class="btn-nx btn-nx-outline btn-nx-sm w-100">View All</a></div>') +
      '</div></div>' +
      '<div class="dropdown">' +
      '<button type="button" class="btn border-0 bg-transparent d-flex align-items-center gap-2 p-1 rounded-pill" data-bs-toggle="dropdown" aria-label="Profile menu">' +
      '<span class="nx-avatar nx-avatar-sm">' + initials + '</span>' +
      '<span class="d-none d-md-flex flex-column text-start lh-sm">' +
      '<span class="fw-semibold small text-body">' + displayName + '</span>' +
      '<span class="text-secondary-tone" style="font-size:0.72rem;">' + roleLabel + '</span>' +
      '</span><i class="bi bi-chevron-down small text-secondary-tone d-none d-md-inline"></i></button>' +
      '<ul class="dropdown-menu dropdown-menu-end" style="min-width:210px;">' +
      (isAdmin
        ? '<li><a class="dropdown-item" href="dashboard.html"><i class="bi bi-speedometer2"></i> Admin Overview</a></li>' +
          '<li><a class="dropdown-item" href="users.html"><i class="bi bi-people"></i> Manage Users</a></li>' +
          '<li><a class="dropdown-item" href="../learner/dashboard.html"><i class="bi bi-person-workspace"></i> Switch to Learner</a></li>'
        : '<li><a class="dropdown-item" href="profile.html"><i class="bi bi-person"></i> My Profile</a></li>' +
          '<li><a class="dropdown-item" href="portfolio.html"><i class="bi bi-briefcase"></i> My Portfolio</a></li>' +
          '<li><a class="dropdown-item" href="settings.html"><i class="bi bi-sliders"></i> Settings</a></li>') +
      '<li><hr class="dropdown-divider"></li>' +
      '<li><a class="dropdown-item" href="../public/login.html"><i class="bi bi-box-arrow-left"></i> Sign Out</a></li>' +
      '</ul></div></div>';

    // Sync active theme icon after render
    const curTheme = document.documentElement.getAttribute('data-theme') || 'light';
    topbarSlot.querySelectorAll('[data-theme-toggle] i').forEach(function (ic) {
      ic.className = curTheme === 'dark' ? 'bi bi-sun' : 'bi bi-moon-stars';
    });

    // Sidebar toggle logic (desktop collapse + mobile drawer)
    const mainEl = document.querySelector('.app-main');
    const toggleBtn = document.getElementById('nxSidebarToggle');
    const closeMobileBtn = document.getElementById('nxSidebarCloseMobile');

    const closeMobile = function () {
      sidebarSlot.classList.remove('is-mobile-open');
      backdrop.classList.remove('open');
    };
    toggleBtn.addEventListener('click', function () {
      if (window.innerWidth < 992) {
        const open = !sidebarSlot.classList.contains('is-mobile-open');
        sidebarSlot.classList.toggle('is-mobile-open', open);
        backdrop.classList.toggle('open', open);
      } else {
        sidebarSlot.classList.toggle('is-collapsed');
        if (mainEl) mainEl.classList.toggle('is-expanded');
      }
    });
    if (closeMobileBtn) closeMobileBtn.addEventListener('click', closeMobile);
    backdrop.addEventListener('click', closeMobile);

    // Quick search jump
    const qs = document.getElementById('nxGlobalQuickSearch');
    if (qs) {
      qs.addEventListener('keydown', function (e) {
        if (e.key !== 'Enter') return;
        const val = qs.value.trim().toLowerCase();
        if (!val) return;
        const flat = navGroups.reduce(function (acc, g) { return acc.concat(g.items); }, []);
        const match = flat.find(function (it) { return it.label.toLowerCase().indexOf(val) !== -1; });
        if (match) {
          window.location.href = match.href;
        } else {
          window.NexroleApp.showToast('No workspace section matched "' + val + '".', 'info');
        }
      });
    }
  }

  function refreshNotifBadges() {
    const unread = window.NexroleStorage.getUnreadCount();
    const sideBadge = document.getElementById('nxSidebarNotifCount');
    const topDot = document.getElementById('nxTopbarNotifDot');
    if (sideBadge) {
      sideBadge.textContent = unread;
      sideBadge.style.display = unread > 0 ? '' : 'none';
    }
    if (topDot) {
      topDot.textContent = unread;
      topDot.style.display = unread > 0 ? '' : 'none';
    }
  }

  window.NexroleNav = {
    refreshNotifBadges,
    syncSidebarCareer: function () {
      const el = document.getElementById('nxSidebarCareerTitle');
      if (!el) return;
      const c = window.NexroleStorage.getCareerById(window.NexroleStorage.getSelectedCareer());
      if (c) el.textContent = c.title;
    }
  };

  document.addEventListener('DOMContentLoaded', function () {
    const layout = document.body.getAttribute('data-layout');
    if (layout === 'public') {
      renderPublicNavbar();
      renderPublicFooter();
    } else if (layout === 'learner') {
      renderAppChrome('learner');
    } else if (layout === 'admin') {
      renderAppChrome('admin');
    }
  });
})(window);
