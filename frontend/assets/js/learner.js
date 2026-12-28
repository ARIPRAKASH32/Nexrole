/* ==========================================================================
   NEXROLE — Learner Workspace Interactive Controller (All 13 Pages)
   Uses centralized NexroleStorage for persistence. Clearly labels demo AI.
   ========================================================================== */

(function (window) {
  'use strict';

  const esc = function (s) { return window.NexroleApp.escapeHtml(s); };
  const S = window.NexroleStorage;

  function calcProfileCompletion(p) {
    const fields = [p.name, p.email, p.headline, p.location, p.education, p.status, p.bio, p.experience, p.certifications, p.github, p.linkedin];
    const filled = fields.filter(function (v) { return String(v || '').trim().length > 0; }).length;
    const skillBonus = (p.technicalSkills || []).length >= 3 ? 1 : 0;
    return Math.round(((filled + skillBonus) / (fields.length + 1)) * 100);
  }

  function calcRoadmapProgress() {
    const stages = S.getRoadmap();
    const total = stages.reduce(function (a, s) { return a + s.lessons.length; }, 0);
    const done = S.get('roadmapDone', []).length;
    return { done, total, pct: total ? Math.round((done / total) * 100) : 0 };
  }

  function initDashboard() {
    const profile = S.getProfile();
    const career = S.getCareerById(S.getSelectedCareer());
    const rm = calcRoadmapProgress();
    const comp = calcProfileCompletion(profile);
    const history = S.get('assessmentHistory', []);
    const avgScore = history.length ? Math.round(history.reduce(function (a, h) { return a + h.score; }, 0) / history.length) : 74;

    const welcomeName = document.getElementById('dashWelcomeName');
    if (welcomeName) welcomeName.textContent = (profile.name || 'Learner').split(' ')[0];
    const careerName = document.getElementById('dashSelectedCareer');
    if (careerName) careerName.textContent = career.title;
    const kpiProfile = document.getElementById('kpiProfilePct');
    if (kpiProfile) kpiProfile.textContent = comp + '%';
    const kpiScore = document.getElementById('kpiSkillScore');
    if (kpiScore) kpiScore.textContent = avgScore + '/100';
    const kpiRoadmap = document.getElementById('kpiRoadmapPct');
    if (kpiRoadmap) kpiRoadmap.textContent = rm.pct + '%';
    const kpiSolved = document.getElementById('kpiSolvedCount');
    if (kpiSolved) kpiSolved.textContent = S.get('solvedChallenges', []).length + ' solved';

    const profileBar = document.getElementById('dashProfileBar');
    if (profileBar) profileBar.style.width = comp + '%';
    const roadmapBar = document.getElementById('dashRoadmapBar');
    if (roadmapBar) roadmapBar.style.width = rm.pct + '%';

    const actEl = document.getElementById('dashRecentActivities');
    if (actEl) {
      const notifs = S.getNotifications().slice(0, 4);
      actEl.innerHTML = notifs.map(function (n) {
        return (
          '<div class="d-flex align-items-start gap-3 py-2 border-bottom">' +
          '<span class="notif-icon-circle bg-soft text-forest"><i class="bi ' + esc(n.icon) + '"></i></span>' +
          '<div class="min-w-0 flex-grow-1">' +
          '<div class="fw-semibold small">' + esc(n.title) + '</div>' +
          '<div class="small text-secondary-tone">' + esc(n.body) + '</div>' +
          '</div><span class="small text-secondary-tone text-nowrap">' + esc(n.time) + '</span></div>'
        );
      }).join('');
    }

    if (window.NexroleCharts) {
      window.NexroleCharts.renderWeeklyActivity('dashWeeklyChart');
      window.NexroleCharts.renderSkillDistribution('dashSkillDistChart');
    }
  }

  function initProfile() {
    const form = document.getElementById('profileForm');
    if (!form) return;
    const p = S.getProfile();

    const map = {
      pfName: 'name', pfEmail: 'email', pfHeadline: 'headline', pfLocation: 'location',
      pfEducation: 'education', pfStatus: 'status', pfBio: 'bio',
      pfExperience: 'experience', pfCertifications: 'certifications',
      pfGithub: 'github', pfLinkedin: 'linkedin'
    };
    Object.keys(map).forEach(function (id) {
      const el = document.getElementById(id);
      if (el) el.value = p[map[id]] || '';
    });
    document.getElementById('pfTechSkills').value = (p.technicalSkills || []).join(', ');
    document.getElementById('pfSoftSkills').value = (p.softSkills || []).join(', ');

    function syncVisuals(cur) {
      const pct = calcProfileCompletion(cur);
      document.getElementById('profileHeroName').textContent = cur.name;
      document.getElementById('profileHeroHeadline').textContent = cur.headline || 'Nexrole Learner';
      document.getElementById('profileHeroAvatar').textContent = (cur.avatarInitials || 'AM').toUpperCase();
      document.getElementById('profileCompletionText').textContent = pct + '% Complete';
      document.getElementById('profileCompletionBar').style.width = pct + '%';
      document.getElementById('profileTechBadges').innerHTML = (cur.technicalSkills || []).map(function (s) {
        return '<span class="skill-pill py-1 px-2" style="font-size:0.75rem;">' + esc(s) + '</span>';
      }).join('');
      document.getElementById('profileSoftBadges').innerHTML = (cur.softSkills || []).map(function (s) {
        return '<span class="nx-badge nx-badge-gold">' + esc(s) + '</span>';
      }).join('');
    }
    syncVisuals(p);

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      const V = window.NexroleValidation;
      if (!V.validateRequired(document.getElementById('pfName'), 'Full name')) return;
      if (!V.validateEmail(document.getElementById('pfEmail'))) return;
      const gh = document.getElementById('pfGithub');
      const li = document.getElementById('pfLinkedin');
      if (gh.value && !V.isValidUrl(gh.value)) return V.setError(gh, 'Include https:// in your GitHub URL.');
      if (li.value && !V.isValidUrl(li.value)) return V.setError(li, 'Include https:// in your LinkedIn URL.');

      const updated = Object.assign({}, p);
      Object.keys(map).forEach(function (id) {
        updated[map[id]] = document.getElementById(id).value.trim();
      });
      updated.technicalSkills = document.getElementById('pfTechSkills').value.split(',').map(function (s) { return s.trim(); }).filter(Boolean);
      updated.softSkills = document.getElementById('pfSoftSkills').value.split(',').map(function (s) { return s.trim(); }).filter(Boolean);
      updated.avatarInitials = updated.name.split(/\s+/).map(function (x) { return x[0]; }).slice(0, 2).join('').toUpperCase() || 'NX';
      S.set('profile', updated);
      syncVisuals(updated);
      window.NexroleApp.showToast('Profile saved locally to your browser.', 'success');
    });
  }

  function initCareerSelection() {
    const grid = document.getElementById('careerSelectGrid');
    if (!grid) return;
    const searchEl = document.getElementById('csSearch');
    const catEl = document.getElementById('csCategory');
    const compareBox = document.getElementById('careerComparePanel');
    const careers = S.getCareers();
    let compareIds = [S.getSelectedCareer()];

    catEl.innerHTML = ['All'].concat(Array.from(new Set(careers.map(function (c) { return c.category; })))).map(function (cat) {
      return '<option value="' + esc(cat) + '">' + esc(cat === 'All' ? 'All Categories' : cat) + '</option>';
    }).join('');

    function renderCompare() {
      if (!compareBox) return;
      const items = compareIds.map(function (id) { return S.getCareerById(id); }).filter(Boolean);
      if (items.length < 2) {
        compareBox.innerHTML = '<div class="small text-secondary-tone">Toggle <strong>Compare</strong> on any two career cards to view them side by side.</div>';
        return;
      }
      compareBox.innerHTML =
        '<div class="nx-table-wrap"><table class="nx-table"><thead><tr><th>Criteria</th>' +
        items.map(function (c) { return '<th>' + esc(c.title) + '</th>'; }).join('') +
        '</tr></thead><tbody>' +
        '<tr><td class="fw-semibold">Demand</td>' + items.map(function (c) { return '<td><span class="nx-badge nx-badge-forest">' + esc(c.demand) + '</span></td>'; }).join('') + '</tr>' +
        '<tr><td class="fw-semibold">Illustrative Salary</td>' + items.map(function (c) { return '<td>' + esc(c.salary) + '</td>'; }).join('') + '</tr>' +
        '<tr><td class="fw-semibold">Readiness Timeline</td>' + items.map(function (c) { return '<td>' + esc(c.timeToReady) + '</td>'; }).join('') + '</tr>' +
        '<tr><td class="fw-semibold">Core Skills</td>' + items.map(function (c) { return '<td class="small">' + esc(c.skills.slice(0, 5).join(', ')) + '</td>'; }).join('') + '</tr>' +
        '</tbody></table></div>';
    }

    function render() {
      const selected = S.getSelectedCareer();
      const q = (searchEl.value || '').toLowerCase();
      const cat = catEl.value;
      const activeObj = S.getCareerById(selected);
      document.getElementById('csCurrentTitle').textContent = activeObj.title;

      const list = careers.filter(function (c) {
        return (cat === 'All' || c.category === cat) &&
          (!q || c.title.toLowerCase().indexOf(q) !== -1 || c.skills.some(function (s) { return s.toLowerCase().indexOf(q) !== -1; }));
      });

      grid.innerHTML = list.map(function (c) {
        const isSel = c.id === selected;
        const isCmp = compareIds.indexOf(c.id) !== -1;
        return (
          '<div class="col-md-6 col-xl-4">' +
          '<div class="career-card' + (isSel ? ' compare-highlight' : '') + '">' +
          '<div class="d-flex justify-content-between align-items-start mb-3">' +
          '<span class="career-icon-box"><i class="bi ' + esc(c.icon) + '"></i></span>' +
          (isSel ? '<span class="nx-badge nx-badge-success"><i class="bi bi-check-lg"></i> Active Path</span>' : '<span class="nx-badge nx-badge-neutral">' + esc(c.level) + '</span>') +
          '</div>' +
          '<h5 class="fw-bold mb-1">' + esc(c.title) + '</h5>' +
          '<p class="small text-secondary-tone flex-grow-1 mb-3">' + esc(c.summary) + '</p>' +
          '<div class="d-flex flex-wrap gap-1 mb-3">' + c.skills.slice(0, 4).map(function (s) { return '<span class="skill-pill py-1 px-2" style="font-size:0.72rem;">' + esc(s) + '</span>'; }).join('') + '</div>' +
          '<div class="d-flex gap-2 mt-auto">' +
          '<button type="button" class="btn-nx btn-nx-sm flex-grow-1 ' + (isSel ? 'btn-nx-outline' : 'btn-nx-primary') + '" data-select-career="' + esc(c.id) + '">' + (isSel ? 'Selected' : 'Select Path') + '</button>' +
          '<button type="button" class="btn-nx btn-nx-sm ' + (isCmp ? 'btn-nx-accent' : 'btn-nx-outline') + '" data-compare-career="' + esc(c.id) + '">Compare</button>' +
          '</div></div></div>'
        );
      }).join('');
      renderCompare();
    }

    grid.addEventListener('click', function (e) {
      const selBtn = e.target.closest('[data-select-career]');
      if (selBtn) {
        const id = selBtn.getAttribute('data-select-career');
        S.set('selectedCareer', id);
        if (window.NexroleNav) window.NexroleNav.syncSidebarCareer();
        window.NexroleApp.showToast('Switched target career to ' + S.getCareerById(id).title + '.', 'success');
        render();
        return;
      }
      const cmpBtn = e.target.closest('[data-compare-career]');
      if (cmpBtn) {
        const id = cmpBtn.getAttribute('data-compare-career');
        if (compareIds.indexOf(id) !== -1) {
          compareIds = compareIds.filter(function (x) { return x !== id; });
        } else {
          if (compareIds.length >= 2) compareIds.shift();
          compareIds.push(id);
        }
        render();
      }
    });

    searchEl.addEventListener('input', window.NexroleApp.debounce(render, 140));
    catEl.addEventListener('change', render);
    render();
  }

  function initResumeAnalyzer() {
    const dropzone = document.getElementById('resumeDropzone');
    if (!dropzone) return;
    const fileInput = document.getElementById('resumeFileInput');
    const fileInfo = document.getElementById('resumeFileInfo');
    const analyzeBtn = document.getElementById('analyzeResumeBtn');
    const resultBox = document.getElementById('resumeResultPanel');
    const dlBtn = document.getElementById('downloadResumeReportBtn');
    let selectedFile = null;

    function showFile(file) {
      const valid = /\.(pdf|docx|doc)$/i.test(file.name);
      if (!valid) {
        window.NexroleApp.showToast('Please select a PDF or DOCX resume file.', 'warning');
        return;
      }
      selectedFile = file;
      const kb = (file.size / 1024).toFixed(1);
      fileInfo.classList.remove('d-none');
      fileInfo.innerHTML =
        '<div class="d-flex align-items-center justify-content-between gap-3 p-3 rounded-3 bg-soft border">' +
        '<div class="d-flex align-items-center gap-3 min-w-0">' +
        '<i class="bi bi-file-earmark-pdf fs-3 text-orange"></i>' +
        '<div class="min-w-0"><div class="fw-bold small text-truncate">' + esc(file.name) + '</div>' +
        '<div class="text-secondary-tone" style="font-size:0.76rem;">' + kb + ' KB · Ready for simulated demo scan</div></div></div>' +
        '<button type="button" class="btn-icon" id="clearResumeFile" aria-label="Remove file"><i class="bi bi-x-lg"></i></button></div>';
      analyzeBtn.disabled = false;
      document.getElementById('clearResumeFile').addEventListener('click', function () {
        selectedFile = null;
        fileInput.value = '';
        fileInfo.classList.add('d-none');
        analyzeBtn.disabled = true;
      });
    }

    dropzone.addEventListener('click', function () { fileInput.click(); });
    fileInput.addEventListener('change', function () { if (fileInput.files[0]) showFile(fileInput.files[0]); });
    ['dragenter', 'dragover'].forEach(function (ev) {
      dropzone.addEventListener(ev, function (e) { e.preventDefault(); dropzone.classList.add('is-dragover'); });
    });
    ['dragleave', 'drop'].forEach(function (ev) {
      dropzone.addEventListener(ev, function (e) { e.preventDefault(); dropzone.classList.remove('is-dragover'); });
    });
    dropzone.addEventListener('drop', function (e) {
      if (e.dataTransfer.files[0]) showFile(e.dataTransfer.files[0]);
    });

    function runDemoAnalysis(fileName) {
      const career = S.getCareerById(S.getSelectedCareer());
      const score = 78;
      const extracted = career.skills.slice(0, 5);
      const missing = career.skills.slice(5);
      document.getElementById('resumeScoreDial').style.setProperty('--score-pct', score + '%');
      document.getElementById('resumeScoreValue').textContent = score;
      document.getElementById('resumeTargetRole').textContent = career.title;
      document.getElementById('resumeExtractedSkills').innerHTML = extracted.map(function (s) { return '<span class="nx-badge nx-badge-success">' + esc(s) + '</span>'; }).join('');
      document.getElementById('resumeMissingSkills').innerHTML = (missing.length ? missing : ['System Design']).map(function (s) { return '<span class="nx-badge nx-badge-orange">' + esc(s) + '</span>'; }).join('');
      document.getElementById('resumeFileLabel').textContent = fileName;
      resultBox.classList.remove('d-none');
    }

    analyzeBtn.addEventListener('click', function () {
      const label = selectedFile ? selectedFile.name : 'Sample_Resume_Demo.pdf';
      analyzeBtn.disabled = true;
      analyzeBtn.innerHTML = '<span class="nx-spinner nx-spinner-light"></span> Running simulated scan...';
      setTimeout(function () {
        runDemoAnalysis(label);
        analyzeBtn.disabled = false;
        analyzeBtn.innerHTML = '<i class="bi bi-sparkles"></i> Analyze Resume (Demo)';
        window.NexroleApp.showToast('Simulated demo analysis completed.', 'success');
      }, 850);
    });

    const sampleBtn = document.getElementById('useSampleResumeBtn');
    if (sampleBtn) {
      sampleBtn.addEventListener('click', function () {
        runDemoAnalysis('Aarav_Menon_Sample_CV.pdf');
        window.NexroleApp.showToast('Loaded sample resume demo result.', 'info');
      });
    }

    if (dlBtn) {
      dlBtn.addEventListener('click', function () {
        const career = S.getCareerById(S.getSelectedCareer());
        const report = [
          'NEXROLE — SIMULATED RESUME ANALYSIS REPORT (DEMO)',
          '==================================================',
          'Note: This is a frontend prototype report using sample logic.',
          'Target Career: ' + career.title,
          'Demo Score: 78 / 100',
          'Matched Skills: ' + career.skills.slice(0, 5).join(', '),
          'Suggested Additions: ' + (career.skills.slice(5).join(', ') || 'System Design'),
          'Recommendations:',
          '- Quantify project impact with clear numbers and outcomes.',
          '- Place core technical skills near the top summary.',
          '- Include GitHub links to 2–3 deployed portfolio builds.'
        ].join('\n');
        window.NexroleApp.downloadTextFile('nexrole-demo-resume-report.txt', report);
        window.NexroleApp.showToast('Demo report downloaded.', 'success');
      });
    }
  }

  function initSkillAssessment() {
    const listWrap = document.getElementById('assessmentListWrap');
    if (!listWrap) return;
    const quizWrap = document.getElementById('assessmentQuizWrap');
    const resultWrap = document.getElementById('assessmentResultWrap');
    const assessments = S.getAssessments();
    let current = null, idx = 0, answers = [], timerId = null, timeLeft = 0;

    function renderCatalog() {
      listWrap.classList.remove('d-none');
      quizWrap.classList.add('d-none');
      resultWrap.classList.add('d-none');
      listWrap.innerHTML = assessments.map(function (a) {
        return (
          '<div class="col-md-6"><div class="nx-card nx-card-hover h-100 d-flex flex-column">' +
          '<div class="d-flex justify-content-between align-items-start mb-3">' +
          '<span class="nx-badge nx-badge-forest">' + esc(a.category) + '</span>' +
          '<span class="nx-badge nx-badge-gold">' + esc(a.difficulty) + '</span></div>' +
          '<h5 class="fw-bold mb-2">' + esc(a.title) + '</h5>' +
          '<p class="small text-secondary-tone mb-4">' + a.questions.length + ' multiple-choice questions · ' + Math.round(a.durationSec / 60) + ' min timer · Instant demo scoring.</p>' +
          '<button type="button" class="btn-nx btn-nx-primary btn-nx-sm mt-auto align-self-start" data-start-asmt="' + esc(a.id) + '">Start Assessment <i class="bi bi-arrow-right"></i></button>' +
          '</div></div>'
        );
      }).join('');
    }

    function stopTimer() { if (timerId) { clearInterval(timerId); timerId = null; } }

    function updateTimer() {
      const m = String(Math.floor(timeLeft / 60)).padStart(2, '0');
      const s = String(timeLeft % 60).padStart(2, '0');
      document.getElementById('quizTimer').textContent = m + ':' + s;
    }

    function renderQuestion() {
      const q = current.questions[idx];
      document.getElementById('quizTitle').textContent = current.title;
      document.getElementById('quizProgressLabel').textContent = 'Question ' + (idx + 1) + ' of ' + current.questions.length;
      document.getElementById('quizProgressBar').style.width = (((idx + 1) / current.questions.length) * 100) + '%';
      document.getElementById('quizQuestionText').textContent = q.q;

      const letters = ['A', 'B', 'C', 'D'];
      document.getElementById('quizOptions').innerHTML = q.opts.map(function (opt, oi) {
        const sel = answers[idx] === oi ? ' is-selected' : '';
        return (
          '<button type="button" class="quiz-option' + sel + '" data-opt-idx="' + oi + '">' +
          '<span class="quiz-option-letter">' + letters[oi] + '</span>' +
          '<span>' + esc(opt) + '</span></button>'
        );
      }).join('');

      document.getElementById('quizNavDots').innerHTML = current.questions.map(function (_, qi) {
        const cls = qi === idx ? ' is-current' : (answers[qi] !== null ? ' is-answered' : '');
        return '<button type="button" class="quiz-nav-dot' + cls + '" data-jump-q="' + qi + '">' + (qi + 1) + '</button>';
      }).join('');

      document.getElementById('quizPrevBtn').disabled = idx === 0;
      const isLast = idx === current.questions.length - 1;
      document.getElementById('quizNextBtn').classList.toggle('d-none', isLast);
      document.getElementById('quizSubmitBtn').classList.toggle('d-none', !isLast);
    }

    function finishQuiz() {
      stopTimer();
      let correct = 0;
      current.questions.forEach(function (q, qi) { if (answers[qi] === q.answer) correct++; });
      const pct = Math.round((correct / current.questions.length) * 100);
      const hist = S.get('assessmentHistory', []);
      hist.unshift({ id: 'h-' + Date.now(), title: current.title, score: pct, correct: correct, total: current.questions.length, date: new Date().toISOString().slice(0, 10) });
      S.set('assessmentHistory', hist.slice(0, 10));

      quizWrap.classList.add('d-none');
      resultWrap.classList.remove('d-none');
      document.getElementById('resScorePct').textContent = pct + '%';
      document.getElementById('resScoreDetail').textContent = correct + ' of ' + current.questions.length + ' answers correct';
      document.getElementById('resReviewList').innerHTML = current.questions.map(function (q, qi) {
        const ok = answers[qi] === q.answer;
        return (
          '<div class="p-3 rounded-3 mb-2 border ' + (ok ? 'bg-soft' : '') + '">' +
          '<div class="d-flex justify-content-between gap-2 fw-semibold small mb-1">' +
          '<span>' + (qi + 1) + '. ' + esc(q.q) + '</span>' +
          '<span class="nx-badge ' + (ok ? 'nx-badge-success' : 'nx-badge-danger') + '">' + (ok ? 'Correct' : 'Review') + '</span></div>' +
          '<div class="small text-secondary-tone">Correct answer: <strong class="text-body">' + esc(q.opts[q.answer]) + '</strong></div></div>'
        );
      }).join('');
      window.NexroleApp.showToast('Assessment submitted! Score: ' + pct + '%', 'success');
    }

    listWrap.addEventListener('click', function (e) {
      const btn = e.target.closest('[data-start-asmt]');
      if (!btn) return;
      current = assessments.find(function (a) { return a.id === btn.getAttribute('data-start-asmt'); });
      idx = 0;
      answers = current.questions.map(function () { return null; });
      timeLeft = current.durationSec || 420;
      listWrap.classList.add('d-none');
      resultWrap.classList.add('d-none');
      quizWrap.classList.remove('d-none');
      renderQuestion();
      updateTimer();
      stopTimer();
      timerId = setInterval(function () {
        timeLeft--;
        updateTimer();
        if (timeLeft <= 0) finishQuiz();
      }, 1000);
    });

    document.getElementById('quizOptions').addEventListener('click', function (e) {
      const btn = e.target.closest('[data-opt-idx]');
      if (!btn) return;
      answers[idx] = parseInt(btn.getAttribute('data-opt-idx'), 10);
      renderQuestion();
    });
    document.getElementById('quizNavDots').addEventListener('click', function (e) {
      const btn = e.target.closest('[data-jump-q]');
      if (!btn) return;
      idx = parseInt(btn.getAttribute('data-jump-q'), 10);
      renderQuestion();
    });
    document.getElementById('quizPrevBtn').addEventListener('click', function () { if (idx > 0) { idx--; renderQuestion(); } });
    document.getElementById('quizNextBtn').addEventListener('click', function () { if (idx < current.questions.length - 1) { idx++; renderQuestion(); } });
    document.getElementById('quizSubmitBtn').addEventListener('click', finishQuiz);
    document.getElementById('resBackCatalogBtn').addEventListener('click', renderCatalog);
    renderCatalog();
  }

  function initSkillGap() {
    const barsEl = document.getElementById('gapSkillBars');
    if (!barsEl) return;
    const career = S.getCareerById(S.getSelectedCareer());
    const profile = S.getProfile();
    const mySkills = (profile.technicalSkills || []).map(function (s) { return s.toLowerCase(); });

    document.getElementById('gapCareerTitle').textContent = career.title;
    const labels = career.skills.slice(0, 6);
    const reqVals = [90, 85, 85, 80, 75, 75];
    const curVals = labels.map(function (skill, i) {
      const has = mySkills.indexOf(skill.toLowerCase()) !== -1;
      return has ? Math.min(92, 68 + ((i * 7) % 22)) : 32 + ((i * 9) % 24);
    });

    const totalGap = Math.round(reqVals.reduce(function (acc, r, i) { return acc + Math.max(0, r - curVals[i]); }, 0) / labels.length);
    const strengths = labels.filter(function (_, i) { return curVals[i] >= reqVals[i] - 12; });
    const missing = labels.filter(function (_, i) { return curVals[i] < reqVals[i] - 12; });

    document.getElementById('gapOverallPct').textContent = totalGap + '% Gap';
    document.getElementById('gapStrengthCount').textContent = strengths.length + ' Strengths';
    document.getElementById('gapMissingCount').textContent = missing.length + ' Focus Areas';

    barsEl.innerHTML = labels.map(function (skill, i) {
      const isGap = curVals[i] < reqVals[i] - 12;
      return (
        '<div class="mb-4">' +
        '<div class="d-flex justify-content-between align-items-center mb-2 small">' +
        '<span class="fw-bold">' + esc(skill) + '</span>' +
        '<span><strong class="' + (isGap ? 'text-orange' : 'text-success-tone') + '">' + curVals[i] + '%</strong> / ' + reqVals[i] + '% target</span></div>' +
        '<div class="gap-bar-track">' +
        '<div class="gap-bar-current' + (isGap ? ' is-gap' : '') + '" style="width:' + curVals[i] + '%"></div>' +
        '<div class="gap-bar-target" style="left:' + reqVals[i] + '%" title="Target: ' + reqVals[i] + '%"></div>' +
        '</div></div>'
      );
    }).join('');

    document.getElementById('gapMissingList').innerHTML = (missing.length ? missing : ['No major gaps!']).map(function (s) {
      return '<span class="nx-badge nx-badge-orange py-2 px-3">' + esc(s) + '</span>';
    }).join('');
    document.getElementById('gapStrengthList').innerHTML = (strengths.length ? strengths : ['Keep practicing']).map(function (s) {
      return '<span class="nx-badge nx-badge-success py-2 px-3">' + esc(s) + '</span>';
    }).join('');

    if (window.NexroleCharts) {
      window.NexroleCharts.renderSkillGapComparison('skillGapChart', labels, curVals, reqVals);
    }
  }

  function initRoadmap() {
    const container = document.getElementById('roadmapStagesWrap');
    if (!container) return;
    const stages = S.getRoadmap();
    const career = S.getCareerById(S.getSelectedCareer());
    document.getElementById('roadmapCareerName').textContent = career.title;

    function render() {
      const done = S.get('roadmapDone', []);
      const total = stages.reduce(function (a, s) { return a + s.lessons.length; }, 0);
      const pct = total ? Math.round((done.length / total) * 100) : 0;
      document.getElementById('roadmapProgressPct').textContent = pct + '%';
      document.getElementById('roadmapProgressBar').style.width = pct + '%';
      document.getElementById('roadmapCountLabel').textContent = done.length + ' of ' + total + ' lessons completed';

      container.innerHTML = stages.map(function (st, si) {
        const stDone = st.lessons.filter(function (l) { return done.indexOf(l.id) !== -1; }).length;
        const stPct = Math.round((stDone / st.lessons.length) * 100);
        const badgeTone = si === 0 ? 'nx-badge-success' : (si === 1 ? 'nx-badge-gold' : 'nx-badge-orange');
        return (
          '<div class="roadmap-phase-card">' +
          '<div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">' +
          '<div><span class="nx-badge ' + badgeTone + ' mb-2">' + esc(st.stage) + ' · ' + esc(st.duration) + '</span>' +
          '<h5 class="fw-bold mb-0">' + esc(st.subtitle) + '</h5></div>' +
          '<div class="text-end"><div class="fw-bold text-forest">' + stPct + '%</div><div class="small text-secondary-tone">' + stDone + '/' + st.lessons.length + ' done</div></div>' +
          '</div>' +
          '<div class="nx-progress mb-3"><div class="nx-progress-bar' + (si === 1 ? ' bar-gold' : si === 2 ? ' bar-orange' : '') + '" style="width:' + stPct + '%"></div></div>' +
          st.lessons.map(function (l) {
            const checked = done.indexOf(l.id) !== -1;
            const isExt = /^https?:/.test(l.url);
            return (
              '<label class="roadmap-lesson-row' + (checked ? ' is-done' : '') + '">' +
              '<input type="checkbox" data-rm-lesson="' + esc(l.id) + '"' + (checked ? ' checked' : '') + '>' +
              '<div class="flex-grow-1 min-w-0">' +
              '<div class="fw-semibold' + (checked ? ' text-decoration-line-through opacity-75' : '') + '">' + esc(l.title) + '</div>' +
              '<div class="small text-secondary-tone">' + esc(l.topic) + ' · ' + esc(l.time) + ' · ' + esc(l.type) + '</div></div>' +
              '<a href="' + esc(l.url) + '"' + (isExt ? ' target="_blank" rel="noopener"' : '') + ' class="btn-nx btn-nx-outline btn-nx-sm" onclick="event.stopPropagation();">Open</a>' +
              '</label>'
            );
          }).join('') +
          '</div>'
        );
      }).join('');
    }

    container.addEventListener('change', function (e) {
      const cb = e.target.closest('[data-rm-lesson]');
      if (!cb) return;
      const id = cb.getAttribute('data-rm-lesson');
      let done = S.get('roadmapDone', []);
      if (cb.checked) {
        if (done.indexOf(id) === -1) done.push(id);
        window.NexroleApp.showToast('Lesson marked complete!', 'success');
      } else {
        done = done.filter(function (x) { return x !== id; });
      }
      S.set('roadmapDone', done);
      render();
    });
    render();
  }

  function initChallenges() {
    const grid = document.getElementById('challengesGrid');
    if (!grid) return;
    const searchEl = document.getElementById('chSearch');
    const diffEl = document.getElementById('chDifficulty');
    const catEl = document.getElementById('chCategory');
    const challenges = S.getChallenges();
    let activeCh = null;

    catEl.innerHTML = ['All'].concat(Array.from(new Set(challenges.map(function (c) { return c.category; })))).map(function (c) {
      return '<option value="' + esc(c) + '">' + esc(c === 'All' ? 'All Categories' : c) + '</option>';
    }).join('');

    function diffBadge(d) {
      if (d === 'Easy') return 'nx-badge-success';
      if (d === 'Medium') return 'nx-badge-warning';
      return 'nx-badge-danger';
    }

    function render() {
      const q = (searchEl.value || '').toLowerCase();
      const d = diffEl.value;
      const cat = catEl.value;
      const solved = S.get('solvedChallenges', []);
      const list = challenges.filter(function (c) {
        return (d === 'All' || c.difficulty === d) && (cat === 'All' || c.category === cat) &&
          (!q || c.title.toLowerCase().indexOf(q) !== -1 || c.category.toLowerCase().indexOf(q) !== -1);
      });
      grid.innerHTML = list.map(function (c) {
        const isSolved = solved.indexOf(c.id) !== -1;
        return (
          '<div class="col-md-6 col-xl-4"><div class="nx-card nx-card-hover h-100 d-flex flex-column">' +
          '<div class="d-flex justify-content-between align-items-center mb-2">' +
          '<span class="nx-badge ' + diffBadge(c.difficulty) + '">' + esc(c.difficulty) + '</span>' +
          (isSolved ? '<span class="nx-badge nx-badge-forest"><i class="bi bi-check2-circle"></i> Solved</span>' : '<span class="small fw-bold text-gold">' + c.points + ' pts</span>') +
          '</div>' +
          '<h6 class="fw-bold mb-1">' + esc(c.title) + '</h6>' +
          '<div class="small text-secondary-tone mb-3">' + esc(c.category) + ' · ' + esc(c.time) + ' · ' + esc(c.language) + '</div>' +
          '<button type="button" class="btn-nx btn-nx-primary btn-nx-sm mt-auto" data-open-ch="' + esc(c.id) + '">' + (isSolved ? 'Review Challenge' : 'Start Challenge') + '</button>' +
          '</div></div>'
        );
      }).join('');
    }

    const modalEl = document.getElementById('challengeModal');
    const modal = window.bootstrap ? window.bootstrap.Modal.getOrCreateInstance(modalEl) : null;
    grid.addEventListener('click', function (e) {
      const btn = e.target.closest('[data-open-ch]');
      if (!btn) return;
      activeCh = challenges.find(function (c) { return c.id === btn.getAttribute('data-open-ch'); });
      document.getElementById('chModalTitle').textContent = activeCh.title;
      document.getElementById('chModalPrompt').textContent = activeCh.prompt;
      document.getElementById('chModalExample').textContent = activeCh.example;
      document.getElementById('chModalHint').textContent = activeCh.hint;
      document.getElementById('chCodeInput').value = activeCh.starter;
      document.getElementById('chFeedbackBox').classList.add('d-none');
      if (modal) modal.show();
    });

    document.getElementById('chSubmitBtn').addEventListener('click', function () {
      if (!activeCh) return;
      const code = document.getElementById('chCodeInput').value.toLowerCase();
      const fb = document.getElementById('chFeedbackBox');
      const matched = activeCh.keywords.filter(function (k) { return code.indexOf(k) !== -1; }).length;
      const pass = code.trim().length >= 30 && matched >= 1;
      fb.classList.remove('d-none');
      if (pass) {
        fb.className = 'p-3 rounded-3 mt-3 small border bg-soft text-success-tone';
        fb.innerHTML = '<strong><i class="bi bi-check-circle-fill"></i> Simulated Check Passed!</strong> Your structure covers key concepts (' + matched + '/' + activeCh.keywords.length + ' heuristic keywords). Note: code execution is simulated locally.';
        const solved = S.get('solvedChallenges', []);
        if (solved.indexOf(activeCh.id) === -1) { solved.push(activeCh.id); S.set('solvedChallenges', solved); }
        render();
      } else {
        fb.className = 'p-3 rounded-3 mt-3 small border bg-soft text-danger-tone';
        fb.innerHTML = '<strong><i class="bi bi-info-circle-fill"></i> Needs more logic.</strong> Write a fuller solution snippet using the hint before submitting.';
      }
    });

    searchEl.addEventListener('input', window.NexroleApp.debounce(render, 140));
    diffEl.addEventListener('change', render);
    catEl.addEventListener('change', render);
    render();
  }

  function initProjects() {
    const grid = document.getElementById('projectsGrid');
    if (!grid) return;
    const searchEl = document.getElementById('prSearch');
    const diffEl = document.getElementById('prDifficulty');
    const savedOnlyEl = document.getElementById('prSavedOnly');
    const projects = S.getProjects();
    const modal = window.bootstrap ? window.bootstrap.Modal.getOrCreateInstance(document.getElementById('projectModal')) : null;

    function render() {
      const q = (searchEl.value || '').toLowerCase();
      const d = diffEl.value;
      const onlySaved = savedOnlyEl.checked;
      const saved = S.get('savedProjects', []);
      const list = projects.filter(function (p) {
        const matchQ = !q || p.title.toLowerCase().indexOf(q) !== -1 || p.career.toLowerCase().indexOf(q) !== -1 || p.stack.some(function (s) { return s.toLowerCase().indexOf(q) !== -1; });
        return matchQ && (d === 'All' || p.difficulty === d) && (!onlySaved || saved.indexOf(p.id) !== -1);
      });

      if (!list.length) {
        grid.innerHTML = '<div class="col-12"><div class="nx-empty-state"><div class="nx-empty-icon"><i class="bi bi-folder2"></i></div><h6 class="fw-bold">No matching projects</h6><p class="small text-secondary-tone mb-0">Try adjusting your filters or unchecking Saved Only.</p></div></div>';
        return;
      }

      grid.innerHTML = list.map(function (p) {
        const isSaved = saved.indexOf(p.id) !== -1;
        return (
          '<div class="col-md-6 col-xl-4"><div class="nx-card nx-card-hover h-100 d-flex flex-column">' +
          '<div class="d-flex justify-content-between align-items-start mb-2">' +
          '<span class="nx-badge nx-badge-forest">' + esc(p.career) + '</span>' +
          '<button type="button" class="btn-icon" style="width:34px;height:34px;" data-save-proj="' + esc(p.id) + '" aria-label="Bookmark project">' +
          '<i class="bi ' + (isSaved ? 'bi-bookmark-fill text-orange' : 'bi-bookmark') + '"></i></button></div>' +
          '<h5 class="fw-bold mb-1">' + esc(p.title) + '</h5>' +
          '<div class="small text-secondary-tone mb-2">' + esc(p.difficulty) + ' · ' + esc(p.duration) + '</div>' +
          '<p class="small text-secondary-tone flex-grow-1 mb-3">' + esc(p.description) + '</p>' +
          '<div class="d-flex flex-wrap gap-1 mb-3">' + p.stack.map(function (s) { return '<span class="skill-pill py-1 px-2" style="font-size:0.72rem;">' + esc(s) + '</span>'; }).join('') + '</div>' +
          '<button type="button" class="btn-nx btn-nx-outline btn-nx-sm w-100" data-view-proj="' + esc(p.id) + '">Project Blueprint</button>' +
          '</div></div>'
        );
      }).join('');
    }

    grid.addEventListener('click', function (e) {
      const saveBtn = e.target.closest('[data-save-proj]');
      if (saveBtn) {
        const id = saveBtn.getAttribute('data-save-proj');
        let saved = S.get('savedProjects', []);
        if (saved.indexOf(id) !== -1) {
          saved = saved.filter(function (x) { return x !== id; });
          window.NexroleApp.showToast('Project removed from saved list.', 'info');
        } else {
          saved.push(id);
          window.NexroleApp.showToast('Project bookmarked!', 'success');
        }
        S.set('savedProjects', saved);
        render();
        return;
      }
      const viewBtn = e.target.closest('[data-view-proj]');
      if (viewBtn) {
        const p = projects.find(function (x) { return x.id === viewBtn.getAttribute('data-view-proj'); });
        document.getElementById('pmTitle').textContent = p.title;
        document.getElementById('pmMeta').textContent = p.career + ' · ' + p.difficulty + ' · ' + p.duration;
        document.getElementById('pmDesc').textContent = p.description;
        document.getElementById('pmOutcomes').innerHTML = p.outcomes.map(function (o) { return '<li>' + esc(o) + '</li>'; }).join('');
        document.getElementById('pmStack').innerHTML = p.stack.map(function (s) { return '<span class="nx-badge nx-badge-gold">' + esc(s) + '</span>'; }).join('');
        if (modal) modal.show();
      }
    });

    searchEl.addEventListener('input', window.NexroleApp.debounce(render, 140));
    diffEl.addEventListener('change', render);
    savedOnlyEl.addEventListener('change', render);
    render();
  }

  function initPortfolio() {
    const grid = document.getElementById('portfolioProjectsGrid');
    if (!grid) return;
    const p = S.getProfile();
    document.getElementById('pfPreviewName').textContent = p.name;
    document.getElementById('pfPreviewHeadline').textContent = p.headline;
    document.getElementById('pfPreviewBio').textContent = p.bio;
    document.getElementById('pfPreviewSkills').innerHTML = (p.technicalSkills || []).map(function (s) {
      return '<span class="nx-badge nx-badge-gold">' + esc(s) + '</span>';
    }).join('');

    const modalEl = document.getElementById('portfolioProjectModal');
    const modal = window.bootstrap ? window.bootstrap.Modal.getOrCreateInstance(modalEl) : null;
    const form = document.getElementById('portfolioProjectForm');

    function render() {
      const items = S.get('portfolioProjects', []);
      if (!items.length) {
        grid.innerHTML = '<div class="col-12"><div class="nx-empty-state"><div class="nx-empty-icon"><i class="bi bi-briefcase"></i></div><h6 class="fw-bold">No portfolio projects yet</h6><p class="small text-secondary-tone mb-0">Click Add Project to showcase your work.</p></div></div>';
        return;
      }
      grid.innerHTML = items.map(function (it) {
        return (
          '<div class="col-md-6"><div class="nx-card h-100 d-flex flex-column">' +
          '<div class="d-flex justify-content-between align-items-start mb-2">' +
          '<span class="nx-badge nx-badge-forest">' + esc(it.category) + ' · ' + esc(it.year || '2026') + '</span>' +
          '<div class="d-flex gap-1">' +
          '<button type="button" class="btn-icon" style="width:32px;height:32px;" data-edit-pf="' + esc(it.id) + '" aria-label="Edit project"><i class="bi bi-pencil"></i></button>' +
          '<button type="button" class="btn-icon" style="width:32px;height:32px;" data-del-pf="' + esc(it.id) + '" aria-label="Delete project"><i class="bi bi-trash text-danger-tone"></i></button>' +
          '</div></div>' +
          '<h5 class="fw-bold mb-2">' + esc(it.title) + '</h5>' +
          '<p class="small text-secondary-tone flex-grow-1">' + esc(it.summary) + '</p>' +
          '<div class="small fw-semibold text-forest mb-2">' + esc(it.stack) + '</div>' +
          (it.link ? '<a href="' + esc(it.link) + '" target="_blank" rel="noopener" class="small fw-bold text-orange">View Repository <i class="bi bi-arrow-up-right"></i></a>' : '') +
          '</div></div>'
        );
      }).join('');
    }

    document.getElementById('addPortfolioProjectBtn').addEventListener('click', function () {
      form.reset();
      document.getElementById('pfProjId').value = '';
      document.getElementById('pfProjModalTitle').textContent = 'Add Portfolio Project';
      if (modal) modal.show();
    });

    grid.addEventListener('click', function (e) {
      const editBtn = e.target.closest('[data-edit-pf]');
      if (editBtn) {
        const it = S.get('portfolioProjects', []).find(function (x) { return x.id === editBtn.getAttribute('data-edit-pf'); });
        if (!it) return;
        document.getElementById('pfProjId').value = it.id;
        document.getElementById('pfProjTitle').value = it.title;
        document.getElementById('pfProjCat').value = it.category;
        document.getElementById('pfProjYear').value = it.year || '2026';
        document.getElementById('pfProjStack').value = it.stack;
        document.getElementById('pfProjLink').value = it.link || '';
        document.getElementById('pfProjSummary').value = it.summary;
        document.getElementById('pfProjModalTitle').textContent = 'Edit Portfolio Project';
        if (modal) modal.show();
        return;
      }
      const delBtn = e.target.closest('[data-del-pf]');
      if (delBtn) {
        const id = delBtn.getAttribute('data-del-pf');
        window.NexroleApp.confirmAction({
          title: 'Delete Project',
          message: 'Remove this project from your demo portfolio?',
          confirmLabel: 'Delete',
          onConfirm: function () {
            S.set('portfolioProjects', S.get('portfolioProjects', []).filter(function (x) { return x.id !== id; }));
            render();
            window.NexroleApp.showToast('Project removed.', 'info');
          }
        });
      }
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      const titleEl = document.getElementById('pfProjTitle');
      if (!window.NexroleValidation.validateRequired(titleEl, 'Project title')) return;
      const items = S.get('portfolioProjects', []);
      const id = document.getElementById('pfProjId').value;
      const payload = {
        id: id || ('pf-' + Date.now()),
        title: titleEl.value.trim(),
        category: document.getElementById('pfProjCat').value,
        year: document.getElementById('pfProjYear').value.trim() || '2026',
        stack: document.getElementById('pfProjStack').value.trim(),
        link: document.getElementById('pfProjLink').value.trim(),
        summary: document.getElementById('pfProjSummary').value.trim()
      };
      if (id) {
        const idx = items.findIndex(function (x) { return x.id === id; });
        if (idx !== -1) items[idx] = payload;
      } else {
        items.unshift(payload);
      }
      S.set('portfolioProjects', items);
      if (modal) modal.hide();
      render();
      window.NexroleApp.showToast('Portfolio saved!', 'success');
    });

    document.getElementById('copyPortfolioLinkBtn').addEventListener('click', function () {
      const url = 'https://nexrole.demo/portfolio/' + encodeURIComponent((p.name || 'learner').toLowerCase().replace(/\s+/g, '-'));
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).catch(function () {});
      }
      window.NexroleApp.showToast('Demo link copied: ' + url, 'success');
    });

    render();
  }

  function initProgress() {
    const rm = calcRoadmapProgress();
    const solved = S.get('solvedChallenges', []).length;
    const hist = S.get('assessmentHistory', []);
    document.getElementById('progRoadmapPct').textContent = rm.pct + '%';
    document.getElementById('progChallengesCount').textContent = solved;
    document.getElementById('progAssessmentsCount').textContent = hist.length;
    document.getElementById('progHistoryBody').innerHTML = hist.map(function (h) {
      return '<tr><td class="fw-semibold">' + esc(h.title) + '</td><td>' + h.correct + '/' + h.total + '</td><td><span class="nx-badge ' + (h.score >= 70 ? 'nx-badge-success' : 'nx-badge-warning') + '">' + h.score + '%</span></td><td class="text-secondary-tone small">' + esc(window.NexroleApp.formatDate(h.date)) + '</td></tr>';
    }).join('');
    if (window.NexroleCharts) {
      window.NexroleCharts.renderMonthlyTrend('progMonthlyChart');
      window.NexroleCharts.renderWeeklyActivity('progWeeklyChart');
    }
  }

  function initNotifications() {
    const listEl = document.getElementById('notificationsList');
    if (!listEl) return;
    let activeFilter = 'All';

    function render() {
      const all = S.getNotifications();
      const filtered = all.filter(function (n) {
        if (activeFilter === 'Unread') return !n.read;
        if (activeFilter === 'Read') return n.read;
        if (activeFilter === 'All') return true;
        return n.category === activeFilter;
      });
      if (!filtered.length) {
        listEl.innerHTML = '<div class="p-5 text-center text-secondary-tone small">No notifications match this filter.</div>';
        return;
      }
      listEl.innerHTML = filtered.map(function (n) {
        return (
          '<div class="notif-row' + (!n.read ? ' is-unread' : '') + '">' +
          '<span class="notif-icon-circle bg-soft text-forest"><i class="bi ' + esc(n.icon) + '"></i></span>' +
          '<div class="flex-grow-1 min-w-0">' +
          '<div class="d-flex flex-wrap align-items-center gap-2 mb-1">' +
          '<strong class="small">' + esc(n.title) + '</strong>' +
          '<span class="nx-badge nx-badge-neutral" style="font-size:0.68rem;">' + esc(n.category) + '</span>' +
          (!n.read ? '<span class="nx-badge nx-badge-orange" style="font-size:0.66rem;">New</span>' : '') +
          '</div><div class="small text-secondary-tone">' + esc(n.body) + '</div>' +
          '<div class="text-secondary-tone mt-1" style="font-size:0.74rem;">' + esc(n.time) + '</div></div>' +
          '<div class="d-flex gap-1">' +
          (!n.read ? '<button type="button" class="btn-nx btn-nx-outline btn-nx-sm" data-read-n="' + esc(n.id) + '">Mark read</button>' : '') +
          '<button type="button" class="btn-icon" style="width:34px;height:34px;" data-del-n="' + esc(n.id) + '" aria-label="Delete notification"><i class="bi bi-trash"></i></button>' +
          '</div></div>'
        );
      }).join('');
      if (window.NexroleNav) window.NexroleNav.refreshNotifBadges();
    }

    document.getElementById('notifFilterChips').addEventListener('click', function (e) {
      const chip = e.target.closest('[data-nf]');
      if (!chip) return;
      activeFilter = chip.getAttribute('data-nf');
      document.querySelectorAll('#notifFilterChips .nx-chip').forEach(function (c) { c.classList.remove('active'); });
      chip.classList.add('active');
      render();
    });

    listEl.addEventListener('click', function (e) {
      const rBtn = e.target.closest('[data-read-n]');
      if (rBtn) {
        const id = rBtn.getAttribute('data-read-n');
        S.set('notifications', S.getNotifications().map(function (n) { return n.id === id ? Object.assign({}, n, { read: true }) : n; }));
        render();
        return;
      }
      const dBtn = e.target.closest('[data-del-n]');
      if (dBtn) {
        const id = dBtn.getAttribute('data-del-n');
        S.set('notifications', S.getNotifications().filter(function (n) { return n.id !== id; }));
        render();
        window.NexroleApp.showToast('Notification deleted.', 'info');
      }
    });

    document.getElementById('markAllReadBtn').addEventListener('click', function () {
      S.set('notifications', S.getNotifications().map(function (n) { return Object.assign({}, n, { read: true }); }));
      render();
      window.NexroleApp.showToast('All notifications marked read.', 'success');
    });
    render();
  }

  function initSettings() {
    const form = document.getElementById('settingsPrefsForm');
    if (!form) return;
    const settings = S.get('settings', {});
    ['emailDigest', 'milestoneAlerts', 'productUpdates', 'publicPortfolio', 'showActivity'].forEach(function (k) {
      const el = document.getElementById('set_' + k);
      if (el) el.checked = !!settings[k];
    });
    const themeSwitch = document.getElementById('setDarkTheme');
    if (themeSwitch) {
      themeSwitch.checked = document.documentElement.getAttribute('data-theme') === 'dark';
      themeSwitch.addEventListener('change', function () {
        window.NexroleApp.applyTheme(themeSwitch.checked ? 'dark' : 'light');
      });
    }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      const next = {};
      ['emailDigest', 'milestoneAlerts', 'productUpdates', 'publicPortfolio', 'showActivity'].forEach(function (k) {
        const el = document.getElementById('set_' + k);
        next[k] = el ? el.checked : false;
      });
      S.set('settings', next);
      window.NexroleApp.showToast('Workspace preferences saved.', 'success');
    });
    document.getElementById('resetDemoDataBtn').addEventListener('click', function () {
      window.NexroleApp.confirmAction({
        title: 'Reset Demo Workspace?',
        message: 'This clears local edits and restores default Nexrole sample data.',
        confirmLabel: 'Reset Data',
        onConfirm: function () {
          S.resetAll();
          window.NexroleApp.showToast('Demo data restored. Reloading...', 'success');
          setTimeout(function () { window.location.reload(); }, 600);
        }
      });
    });
    document.getElementById('deleteAccountBtn').addEventListener('click', function () {
      window.NexroleApp.confirmAction({
        title: 'Delete Demo Account?',
        message: 'This simulated action clears your local Nexrole state and returns you to the public site.',
        confirmLabel: 'Delete Account',
        onConfirm: function () {
          S.resetAll();
          window.location.href = '../index.html';
        }
      });
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    const p = document.body.getAttribute('data-page');
    if (p === 'dashboard') initDashboard();
    if (p === 'profile') initProfile();
    if (p === 'career-selection') initCareerSelection();
    if (p === 'resume-analyzer') initResumeAnalyzer();
    if (p === 'skill-assessment') initSkillAssessment();
    if (p === 'skill-gap') initSkillGap();
    if (p === 'roadmap') initRoadmap();
    if (p === 'challenges') initChallenges();
    if (p === 'projects') initProjects();
    if (p === 'portfolio') initPortfolio();
    if (p === 'progress') initProgress();
    if (p === 'notifications') initNotifications();
    if (p === 'settings') initSettings();
  });
})(window);
