/* ==========================================================================
   NEXROLE — Admin Enterprise Console Controller (All 5 Pages)
   CRUD operations persist locally in NexroleStorage.
   ========================================================================== */

(function (window) {
  'use strict';

  const esc = function (s) { return window.NexroleApp.escapeHtml(s); };
  const S = window.NexroleStorage;

  function initDashboard() {
    const users = S.get('adminUsers', []);
    const careers = S.getCareers();
    const skills = S.getSkills();
    const asmts = S.getAssessments();
    const acts = S.get('adminActivities', []);

    document.getElementById('admTotalUsers').textContent = (4812 + users.length).toLocaleString();
    document.getElementById('admActiveLearners').textContent = users.filter(function (u) { return u.role === 'Learner' && u.status === 'Active'; }).length * 412;
    document.getElementById('admCareers').textContent = careers.length;
    document.getElementById('admSkills').textContent = skills.length;
    document.getElementById('admAssessments').textContent = asmts.length + 14;

    const actWrap = document.getElementById('admActivityFeed');
    if (actWrap) {
      const toneMap = { success: 'var(--success)', orange: 'var(--orange)', gold: 'var(--gold-deep)', forest: 'var(--forest)' };
      actWrap.innerHTML = acts.map(function (a) {
        return (
          '<div class="admin-activity-item">' +
          '<span class="admin-activity-dot" style="background:' + (toneMap[a.tone] || 'var(--forest)') + '"></span>' +
          '<div class="small flex-grow-1"><strong>' + esc(a.actor) + '</strong> ' + esc(a.action) +
          '<div class="text-secondary-tone" style="font-size:0.74rem;">' + esc(a.time) + '</div></div></div>'
        );
      }).join('');
    }

    const regBody = document.getElementById('admRecentUsersBody');
    if (regBody) {
      regBody.innerHTML = users.slice(0, 5).map(function (u) {
        return (
          '<tr><td class="fw-semibold">' + esc(u.name) + '<div class="small text-secondary-tone fw-normal">' + esc(u.email) + '</div></td>' +
          '<td>' + esc(u.career) + '</td>' +
          '<td><span class="nx-badge ' + (u.status === 'Active' ? 'nx-badge-success' : 'nx-badge-neutral') + '">' + esc(u.status) + '</span></td>' +
          '<td class="small text-secondary-tone">' + esc(window.NexroleApp.formatDate(u.joined)) + '</td></tr>'
        );
      }).join('');
    }

    if (window.NexroleCharts) {
      window.NexroleCharts.renderAdminRegistrations('admRegChart');
      window.NexroleCharts.renderAdminEngagement('admEngChart');
      window.NexroleCharts.renderCareerPopularity('admCareerChart');
      window.NexroleCharts.renderAIFeatureUsage('admAiUsageChart');
    }

    const exportBtn = document.getElementById('admExportReportBtn');
    if (exportBtn) {
      exportBtn.addEventListener('click', function () {
        const csv = ['Name,Email,Role,Career,Status,Joined,Progress']
          .concat(users.map(function (u) { return [u.name, u.email, u.role, u.career, u.status, u.joined, u.progress + '%'].join(','); }))
          .join('\n');
        window.NexroleApp.downloadTextFile('nexrole-demo-users-report.csv', csv, 'text/csv');
        window.NexroleApp.showToast('Demo analytics report exported as CSV.', 'success');
      });
    }
  }

  function initUsers() {
    const tbody = document.getElementById('usersTableBody');
    if (!tbody) return;
    const searchEl = document.getElementById('uSearch');
    const roleEl = document.getElementById('uRoleFilter');
    const statusEl = document.getElementById('uStatusFilter');
    const pagWrap = document.getElementById('usersPagination');
    const editModal = window.bootstrap ? window.bootstrap.Modal.getOrCreateInstance(document.getElementById('userEditModal')) : null;
    const viewModal = window.bootstrap ? window.bootstrap.Modal.getOrCreateInstance(document.getElementById('userViewModal')) : null;

    let page = 1, pageSize = 6, sortKey = 'name', sortDir = 1;

    function filtered() {
      const q = (searchEl.value || '').toLowerCase();
      const r = roleEl.value;
      const st = statusEl.value;
      return S.get('adminUsers', []).filter(function (u) {
        return (r === 'All' || u.role === r) && (st === 'All' || u.status === st) &&
          (!q || u.name.toLowerCase().indexOf(q) !== -1 || u.email.toLowerCase().indexOf(q) !== -1 || u.career.toLowerCase().indexOf(q) !== -1);
      }).sort(function (a, b) {
        return String(a[sortKey]).localeCompare(String(b[sortKey]), undefined, { numeric: true }) * sortDir;
      });
    }

    function render() {
      const list = filtered();
      const totalPages = Math.max(1, Math.ceil(list.length / pageSize));
      if (page > totalPages) page = totalPages;
      const slice = list.slice((page - 1) * pageSize, page * pageSize);

      if (!slice.length) {
        tbody.innerHTML = '<tr><td colspan="6" class="text-center py-4 text-secondary-tone small">No users match your filters.</td></tr>';
      } else {
        tbody.innerHTML = slice.map(function (u) {
          return (
            '<tr>' +
            '<td><div class="d-flex align-items-center gap-2"><span class="nx-avatar nx-avatar-sm">' + esc(u.name.split(/\s+/).map(function (p) { return p[0]; }).slice(0, 2).join('')) + '</span>' +
            '<div><div class="fw-semibold">' + esc(u.name) + '</div><div class="small text-secondary-tone">' + esc(u.email) + '</div></div></div></td>' +
            '<td><span class="nx-badge ' + (u.role === 'Administrator' ? 'nx-badge-gold' : 'nx-badge-forest') + '">' + esc(u.role) + '</span></td>' +
            '<td class="small">' + esc(u.career) + '</td>' +
            '<td><span class="status-indicator ' + (u.status === 'Active' ? 'text-success-tone' : 'text-secondary-tone') + '">' + esc(u.status) + '</span></td>' +
            '<td class="small text-secondary-tone">' + esc(window.NexroleApp.formatDate(u.joined)) + '</td>' +
            '<td class="text-end"><div class="d-inline-flex gap-1">' +
            '<button type="button" class="btn-icon" style="width:32px;height:32px;" data-u-view="' + esc(u.id) + '" title="View"><i class="bi bi-eye"></i></button>' +
            '<button type="button" class="btn-icon" style="width:32px;height:32px;" data-u-edit="' + esc(u.id) + '" title="Edit"><i class="bi bi-pencil"></i></button>' +
            '<button type="button" class="btn-icon" style="width:32px;height:32px;" data-u-toggle="' + esc(u.id) + '" title="Toggle status"><i class="bi bi-toggle-' + (u.status === 'Active' ? 'on text-success-tone' : 'off') + '"></i></button>' +
            '<button type="button" class="btn-icon" style="width:32px;height:32px;" data-u-del="' + esc(u.id) + '" title="Delete"><i class="bi bi-trash text-danger-tone"></i></button>' +
            '</div></td></tr>'
          );
        }).join('');
      }

      pagWrap.innerHTML =
        '<span class="small text-secondary-tone me-2">' + list.length + ' total</span>' +
        Array.from({ length: totalPages }, function (_, i) {
          return '<button type="button" class="nx-page-btn' + (i + 1 === page ? ' active' : '') + '" data-pg="' + (i + 1) + '">' + (i + 1) + '</button>';
        }).join('');
    }

    document.querySelectorAll('[data-sort-user]').forEach(function (th) {
      th.addEventListener('click', function () {
        const k = th.getAttribute('data-sort-user');
        if (sortKey === k) sortDir *= -1; else { sortKey = k; sortDir = 1; }
        render();
      });
    });
    pagWrap.addEventListener('click', function (e) {
      const b = e.target.closest('[data-pg]');
      if (b) { page = parseInt(b.getAttribute('data-pg'), 10); render(); }
    });
    tbody.addEventListener('click', function (e) {
      const users = S.get('adminUsers', []);
      const vBtn = e.target.closest('[data-u-view]');
      if (vBtn) {
        const u = users.find(function (x) { return x.id === vBtn.getAttribute('data-u-view'); });
        document.getElementById('uvName').textContent = u.name;
        document.getElementById('uvMeta').textContent = u.email + ' · ' + u.role;
        document.getElementById('uvCareer').textContent = u.career;
        document.getElementById('uvStatus').textContent = u.status;
        document.getElementById('uvProgress').textContent = u.progress + '%';
        document.getElementById('uvJoined').textContent = window.NexroleApp.formatDate(u.joined);
        if (viewModal) viewModal.show();
        return;
      }
      const edBtn = e.target.closest('[data-u-edit]');
      if (edBtn) {
        const u = users.find(function (x) { return x.id === edBtn.getAttribute('data-u-edit'); });
        document.getElementById('ueId').value = u.id;
        document.getElementById('ueName').value = u.name;
        document.getElementById('ueEmail').value = u.email;
        document.getElementById('ueRole').value = u.role;
        document.getElementById('ueCareer').value = u.career;
        document.getElementById('ueStatus').value = u.status;
        if (editModal) editModal.show();
        return;
      }
      const tgBtn = e.target.closest('[data-u-toggle]');
      if (tgBtn) {
        const id = tgBtn.getAttribute('data-u-toggle');
        S.set('adminUsers', users.map(function (u) { return u.id === id ? Object.assign({}, u, { status: u.status === 'Active' ? 'Inactive' : 'Active' }) : u; }));
        window.NexroleApp.showToast('User status updated.', 'success');
        render();
        return;
      }
      const dlBtn = e.target.closest('[data-u-del]');
      if (dlBtn) {
        const id = dlBtn.getAttribute('data-u-del');
        window.NexroleApp.confirmAction({
          title: 'Delete User',
          message: 'Remove this demo user record?',
          confirmLabel: 'Delete',
          onConfirm: function () {
            S.set('adminUsers', users.filter(function (u) { return u.id !== id; }));
            window.NexroleApp.showToast('User deleted.', 'info');
            render();
          }
        });
      }
    });

    document.getElementById('userEditForm').addEventListener('submit', function (e) {
      e.preventDefault();
      const id = document.getElementById('ueId').value;
      const users = S.get('adminUsers', []);
      const idx = users.findIndex(function (x) { return x.id === id; });
      if (idx !== -1) {
        users[idx].name = document.getElementById('ueName').value.trim();
        users[idx].email = document.getElementById('ueEmail').value.trim();
        users[idx].role = document.getElementById('ueRole').value;
        users[idx].career = document.getElementById('ueCareer').value.trim();
        users[idx].status = document.getElementById('ueStatus').value;
        S.set('adminUsers', users);
      }
      if (editModal) editModal.hide();
      window.NexroleApp.showToast('User updated.', 'success');
      render();
    });

    searchEl.addEventListener('input', window.NexroleApp.debounce(function () { page = 1; render(); }, 140));
    roleEl.addEventListener('change', function () { page = 1; render(); });
    statusEl.addEventListener('change', function () { page = 1; render(); });
    render();
  }

  function initCareers() {
    const tbody = document.getElementById('adminCareersBody');
    if (!tbody) return;
    const searchEl = document.getElementById('acSearch');
    const catEl = document.getElementById('acCategory');
    const modal = window.bootstrap ? window.bootstrap.Modal.getOrCreateInstance(document.getElementById('careerModal')) : null;
    const form = document.getElementById('careerForm');

    function render() {
      const q = (searchEl.value || '').toLowerCase();
      const cat = catEl.value;
      const list = S.getCareers().filter(function (c) {
        return (cat === 'All' || c.category === cat) && (!q || c.title.toLowerCase().indexOf(q) !== -1);
      });
      tbody.innerHTML = list.map(function (c) {
        return (
          '<tr><td><div class="fw-bold">' + esc(c.title) + '</div><div class="small text-secondary-tone">' + esc(c.level) + '</div></td>' +
          '<td><span class="nx-badge nx-badge-forest">' + esc(c.category) + '</span></td>' +
          '<td class="small">' + esc(c.salary) + '</td>' +
          '<td class="small">' + c.skills.slice(0, 3).map(esc).join(', ') + '</td>' +
          '<td><span class="nx-badge nx-badge-success">' + esc(c.status || 'Active') + '</span></td>' +
          '<td class="text-end"><div class="d-inline-flex gap-1">' +
          '<button type="button" class="btn-icon" style="width:32px;height:32px;" data-c-edit="' + esc(c.id) + '"><i class="bi bi-pencil"></i></button>' +
          '<button type="button" class="btn-icon" style="width:32px;height:32px;" data-c-del="' + esc(c.id) + '"><i class="bi bi-trash text-danger-tone"></i></button>' +
          '</div></td></tr>'
        );
      }).join('');
    }

    document.getElementById('addCareerBtn').addEventListener('click', function () {
      form.reset();
      document.getElementById('cfId').value = '';
      document.getElementById('careerModalTitle').textContent = 'Add Career Path';
      if (modal) modal.show();
    });

    tbody.addEventListener('click', function (e) {
      const list = S.getCareers();
      const ed = e.target.closest('[data-c-edit]');
      if (ed) {
        const c = list.find(function (x) { return x.id === ed.getAttribute('data-c-edit'); });
        document.getElementById('cfId').value = c.id;
        document.getElementById('cfTitle').value = c.title;
        document.getElementById('cfCategory').value = c.category;
        document.getElementById('cfLevel').value = c.level;
        document.getElementById('cfSalary').value = c.salary;
        document.getElementById('cfStatus').value = c.status || 'Active';
        document.getElementById('cfSkills').value = c.skills.join(', ');
        document.getElementById('cfSummary').value = c.summary;
        document.getElementById('careerModalTitle').textContent = 'Edit Career Path';
        if (modal) modal.show();
        return;
      }
      const dl = e.target.closest('[data-c-del]');
      if (dl) {
        const id = dl.getAttribute('data-c-del');
        window.NexroleApp.confirmAction({
          title: 'Delete Career',
          message: 'Remove this career pathway from demo records?',
          confirmLabel: 'Delete',
          onConfirm: function () {
            S.set('adminCareers', list.filter(function (x) { return x.id !== id; }));
            window.NexroleApp.showToast('Career deleted.', 'info');
            render();
          }
        });
      }
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      const t = document.getElementById('cfTitle');
      if (!window.NexroleValidation.validateRequired(t, 'Career title')) return;
      const list = S.getCareers();
      const id = document.getElementById('cfId').value;
      const slug = id || t.value.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-');
      const payload = {
        id: slug,
        title: t.value.trim(),
        category: document.getElementById('cfCategory').value,
        level: document.getElementById('cfLevel').value.trim() || 'Intermediate',
        salary: document.getElementById('cfSalary').value.trim() || '₹7L – ₹15L',
        status: document.getElementById('cfStatus').value,
        demand: 'High Demand',
        growth: '+22%',
        icon: 'bi-briefcase',
        summary: document.getElementById('cfSummary').value.trim() || 'Modern career track inside Nexrole.',
        overview: document.getElementById('cfSummary').value.trim() || 'Modern career track inside Nexrole.',
        skills: document.getElementById('cfSkills').value.split(',').map(function (s) { return s.trim(); }).filter(Boolean),
        softSkills: ['Problem Solving', 'Communication'],
        learningPath: ['Foundations', 'Applied Practice', 'Capstone Portfolio'],
        relatedProjects: ['Starter Portfolio Build'],
        timeToReady: '5–7 Months'
      };
      if (id) {
        const idx = list.findIndex(function (x) { return x.id === id; });
        if (idx !== -1) list[idx] = Object.assign({}, list[idx], payload);
      } else {
        list.unshift(payload);
      }
      S.set('adminCareers', list);
      if (modal) modal.hide();
      window.NexroleApp.showToast('Career saved.', 'success');
      render();
    });

    searchEl.addEventListener('input', window.NexroleApp.debounce(render, 140));
    catEl.addEventListener('change', render);
    render();
  }

  function initSkills() {
    const tbody = document.getElementById('adminSkillsBody');
    if (!tbody) return;
    const searchEl = document.getElementById('skSearch');
    const catEl = document.getElementById('skCategory');
    const modal = window.bootstrap ? window.bootstrap.Modal.getOrCreateInstance(document.getElementById('skillModal')) : null;
    const form = document.getElementById('skillForm');

    function syncCats() {
      const cats = ['All'].concat(Array.from(new Set(S.getSkills().map(function (s) { return s.category; }))));
      catEl.innerHTML = cats.map(function (c) { return '<option value="' + esc(c) + '">' + esc(c === 'All' ? 'All Categories' : c) + '</option>'; }).join('');
    }
    syncCats();

    function render() {
      const q = (searchEl.value || '').toLowerCase();
      const cat = catEl.value;
      const list = S.getSkills().filter(function (s) {
        return (cat === 'All' || s.category === cat) && (!q || s.name.toLowerCase().indexOf(q) !== -1);
      });
      tbody.innerHTML = list.map(function (s) {
        return (
          '<tr><td class="fw-bold">' + esc(s.name) + '</td>' +
          '<td><span class="nx-badge nx-badge-forest">' + esc(s.category) + '</span></td>' +
          '<td><span class="nx-badge nx-badge-gold">' + esc(s.level) + '</span></td>' +
          '<td class="small">' + esc((s.careers || []).join(', ')) + '</td>' +
          '<td class="text-end"><div class="d-inline-flex gap-1">' +
          '<button type="button" class="btn-icon" style="width:32px;height:32px;" data-sk-edit="' + esc(s.id) + '"><i class="bi bi-pencil"></i></button>' +
          '<button type="button" class="btn-icon" style="width:32px;height:32px;" data-sk-del="' + esc(s.id) + '"><i class="bi bi-trash text-danger-tone"></i></button>' +
          '</div></td></tr>'
        );
      }).join('');
    }

    document.getElementById('addSkillBtn').addEventListener('click', function () {
      form.reset();
      document.getElementById('sfId').value = '';
      document.getElementById('skillModalTitle').textContent = 'Add Skill';
      if (modal) modal.show();
    });

    tbody.addEventListener('click', function (e) {
      const list = S.getSkills();
      const ed = e.target.closest('[data-sk-edit]');
      if (ed) {
        const s = list.find(function (x) { return x.id === ed.getAttribute('data-sk-edit'); });
        document.getElementById('sfId').value = s.id;
        document.getElementById('sfName').value = s.name;
        document.getElementById('sfCategory').value = s.category;
        document.getElementById('sfLevel').value = s.level;
        document.getElementById('sfCareers').value = (s.careers || []).join(', ');
        document.getElementById('sfDesc').value = s.desc || '';
        document.getElementById('skillModalTitle').textContent = 'Edit Skill';
        if (modal) modal.show();
        return;
      }
      const dl = e.target.closest('[data-sk-del]');
      if (dl) {
        const id = dl.getAttribute('data-sk-del');
        window.NexroleApp.confirmAction({
          title: 'Delete Skill',
          message: 'Remove this skill from demo records?',
          confirmLabel: 'Delete',
          onConfirm: function () {
            S.set('adminSkills', list.filter(function (x) { return x.id !== id; }));
            window.NexroleApp.showToast('Skill deleted.', 'info');
            render();
          }
        });
      }
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      const n = document.getElementById('sfName');
      if (!window.NexroleValidation.validateRequired(n, 'Skill name')) return;
      const list = S.getSkills();
      const id = document.getElementById('sfId').value;
      const payload = {
        id: id || ('sk-' + Date.now()),
        name: n.value.trim(),
        category: document.getElementById('sfCategory').value.trim() || 'Programming',
        level: document.getElementById('sfLevel').value,
        careers: document.getElementById('sfCareers').value.split(',').map(function (x) { return x.trim(); }).filter(Boolean),
        desc: document.getElementById('sfDesc').value.trim()
      };
      if (id) {
        const idx = list.findIndex(function (x) { return x.id === id; });
        if (idx !== -1) list[idx] = payload;
      } else {
        list.unshift(payload);
      }
      S.set('adminSkills', list);
      if (modal) modal.hide();
      syncCats();
      window.NexroleApp.showToast('Skill saved.', 'success');
      render();
    });

    searchEl.addEventListener('input', window.NexroleApp.debounce(render, 140));
    catEl.addEventListener('change', render);
    render();
  }

  function initContentManagement() {
    const tabAsmt = document.getElementById('tabAssessmentsBtn');
    if (!tabAsmt) return;
    const tabRes = document.getElementById('tabResourcesBtn');
    const panelAsmt = document.getElementById('panelAssessments');
    const panelRes = document.getElementById('panelResources');

    function setTab(which) {
      const isA = which === 'assessments';
      tabAsmt.classList.toggle('active', isA);
      tabRes.classList.toggle('active', !isA);
      panelAsmt.classList.toggle('d-none', !isA);
      panelRes.classList.toggle('d-none', isA);
    }
    tabAsmt.addEventListener('click', function () { setTab('assessments'); });
    tabRes.addEventListener('click', function () { setTab('resources'); });

    const asmtModal = window.bootstrap ? window.bootstrap.Modal.getOrCreateInstance(document.getElementById('asmtModal')) : null;
    const resModal = window.bootstrap ? window.bootstrap.Modal.getOrCreateInstance(document.getElementById('resourceModal')) : null;

    function renderAssessments() {
      const list = S.getAssessments();
      document.getElementById('cmAssessmentsBody').innerHTML = list.map(function (a) {
        return (
          '<tr><td class="fw-bold">' + esc(a.title) + '</td>' +
          '<td><span class="nx-badge nx-badge-forest">' + esc(a.category) + '</span></td>' +
          '<td><span class="nx-badge nx-badge-gold">' + esc(a.difficulty) + '</span></td>' +
          '<td class="small">' + a.questions.length + ' questions</td>' +
          '<td class="text-end"><div class="d-inline-flex gap-1">' +
          '<button type="button" class="btn-icon" style="width:32px;height:32px;" data-a-edit="' + esc(a.id) + '"><i class="bi bi-pencil"></i></button>' +
          '<button type="button" class="btn-icon" style="width:32px;height:32px;" data-a-del="' + esc(a.id) + '"><i class="bi bi-trash text-danger-tone"></i></button>' +
          '</div></td></tr>'
        );
      }).join('');
    }

    function renderResources() {
      const list = S.getResources();
      document.getElementById('cmResourcesBody').innerHTML = list.map(function (r) {
        return (
          '<tr><td><div class="fw-bold">' + esc(r.title) + '</div><div class="small text-secondary-tone">' + esc(r.skill) + '</div></td>' +
          '<td><span class="nx-badge nx-badge-neutral">' + esc(r.type) + '</span></td>' +
          '<td class="small">' + esc(r.career) + '</td>' +
          '<td><span class="nx-badge nx-badge-gold">' + esc(r.level) + '</span></td>' +
          '<td class="text-end"><div class="d-inline-flex gap-1">' +
          '<button type="button" class="btn-icon" style="width:32px;height:32px;" data-r-edit="' + esc(r.id) + '"><i class="bi bi-pencil"></i></button>' +
          '<button type="button" class="btn-icon" style="width:32px;height:32px;" data-r-del="' + esc(r.id) + '"><i class="bi bi-trash text-danger-tone"></i></button>' +
          '</div></td></tr>'
        );
      }).join('');
    }

    document.getElementById('addAsmtBtn').addEventListener('click', function () {
      document.getElementById('asmtForm').reset();
      document.getElementById('afId').value = '';
      document.getElementById('asmtModalTitle').textContent = 'Add Assessment';
      if (asmtModal) asmtModal.show();
    });
    document.getElementById('addResourceBtn').addEventListener('click', function () {
      document.getElementById('resourceForm').reset();
      document.getElementById('rfId').value = '';
      document.getElementById('resModalTitle').textContent = 'Add Learning Resource';
      if (resModal) resModal.show();
    });

    document.getElementById('cmAssessmentsBody').addEventListener('click', function (e) {
      const list = S.getAssessments();
      const ed = e.target.closest('[data-a-edit]');
      if (ed) {
        const a = list.find(function (x) { return x.id === ed.getAttribute('data-a-edit'); });
        document.getElementById('afId').value = a.id;
        document.getElementById('afTitle').value = a.title;
        document.getElementById('afCategory').value = a.category;
        document.getElementById('afDifficulty').value = a.difficulty;
        const firstQ = a.questions[0] || { q: '', opts: ['', '', '', ''], answer: 0 };
        document.getElementById('afSampleQ').value = firstQ.q;
        document.getElementById('afCorrectOpt').value = firstQ.answer;
        document.getElementById('asmtModalTitle').textContent = 'Edit Assessment';
        if (asmtModal) asmtModal.show();
        return;
      }
      const dl = e.target.closest('[data-a-del]');
      if (dl) {
        const id = dl.getAttribute('data-a-del');
        window.NexroleApp.confirmAction({
          title: 'Delete Assessment',
          message: 'Remove this assessment from demo catalog?',
          confirmLabel: 'Delete',
          onConfirm: function () {
            S.set('adminAssessments', list.filter(function (x) { return x.id !== id; }));
            window.NexroleApp.showToast('Assessment deleted.', 'info');
            renderAssessments();
          }
        });
      }
    });

    document.getElementById('asmtForm').addEventListener('submit', function (e) {
      e.preventDefault();
      const t = document.getElementById('afTitle');
      if (!window.NexroleValidation.validateRequired(t, 'Assessment title')) return;
      const list = S.getAssessments();
      const id = document.getElementById('afId').value;
      const qText = document.getElementById('afSampleQ').value.trim() || 'Sample question checking core proficiency?';
      const corr = parseInt(document.getElementById('afCorrectOpt').value, 10) || 0;
      const baseQ = { q: qText, opts: ['Option A', 'Option B', 'Option C', 'Option D'], answer: corr };
      if (id) {
        const idx = list.findIndex(function (x) { return x.id === id; });
        if (idx !== -1) {
          list[idx].title = t.value.trim();
          list[idx].category = document.getElementById('afCategory').value.trim();
          list[idx].difficulty = document.getElementById('afDifficulty').value;
          if (list[idx].questions[0]) { list[idx].questions[0].q = qText; list[idx].questions[0].answer = corr; }
        }
      } else {
        list.unshift({ id: 'asmt-' + Date.now(), title: t.value.trim(), category: document.getElementById('afCategory').value.trim() || 'General', difficulty: document.getElementById('afDifficulty').value, durationSec: 360, questions: [baseQ] });
      }
      S.set('adminAssessments', list);
      if (asmtModal) asmtModal.hide();
      window.NexroleApp.showToast('Assessment saved.', 'success');
      renderAssessments();
    });

    document.getElementById('cmResourcesBody').addEventListener('click', function (e) {
      const list = S.getResources();
      const ed = e.target.closest('[data-r-edit]');
      if (ed) {
        const r = list.find(function (x) { return x.id === ed.getAttribute('data-r-edit'); });
        document.getElementById('rfId').value = r.id;
        document.getElementById('rfTitle').value = r.title;
        document.getElementById('rfType').value = r.type;
        document.getElementById('rfCareer').value = r.career;
        document.getElementById('rfSkill').value = r.skill;
        document.getElementById('rfLevel').value = r.level;
        document.getElementById('rfUrl').value = r.url;
        document.getElementById('resModalTitle').textContent = 'Edit Learning Resource';
        if (resModal) resModal.show();
        return;
      }
      const dl = e.target.closest('[data-r-del]');
      if (dl) {
        const id = dl.getAttribute('data-r-del');
        window.NexroleApp.confirmAction({
          title: 'Delete Resource',
          message: 'Remove this learning resource?',
          confirmLabel: 'Delete',
          onConfirm: function () {
            S.set('adminResources', list.filter(function (x) { return x.id !== id; }));
            window.NexroleApp.showToast('Resource deleted.', 'info');
            renderResources();
          }
        });
      }
    });

    document.getElementById('resourceForm').addEventListener('submit', function (e) {
      e.preventDefault();
      const t = document.getElementById('rfTitle');
      if (!window.NexroleValidation.validateRequired(t, 'Resource title')) return;
      const list = S.getResources();
      const id = document.getElementById('rfId').value;
      const payload = {
        id: id || ('res-' + Date.now()),
        title: t.value.trim(),
        type: document.getElementById('rfType').value,
        career: document.getElementById('rfCareer').value.trim(),
        skill: document.getElementById('rfSkill').value.trim(),
        level: document.getElementById('rfLevel').value,
        url: document.getElementById('rfUrl').value.trim() || 'https://developer.mozilla.org/',
        desc: 'Curated Nexrole learning resource.'
      };
      if (id) {
        const idx = list.findIndex(function (x) { return x.id === id; });
        if (idx !== -1) list[idx] = payload;
      } else {
        list.unshift(payload);
      }
      S.set('adminResources', list);
      if (resModal) resModal.hide();
      window.NexroleApp.showToast('Learning resource saved.', 'success');
      renderResources();
    });

    renderAssessments();
    renderResources();
  }

  document.addEventListener('DOMContentLoaded', function () {
    const p = document.body.getAttribute('data-page');
    if (p === 'dashboard') initDashboard();
    if (p === 'users') initUsers();
    if (p === 'careers') initCareers();
    if (p === 'skills') initSkills();
    if (p === 'content-management') initContentManagement();
  });
})(window);
