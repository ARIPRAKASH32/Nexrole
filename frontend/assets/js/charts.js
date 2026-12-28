/* ==========================================================================
   NEXROLE — Forest Luxury Chart.js Helpers (Theme-Aware)
   Strictly uses Forest Green, Secondary Green, Burnt Orange, Champagne Gold.
   ========================================================================== */

(function (window) {
  'use strict';

  const registry = {};

  function palette() {
    const dark = document.documentElement.getAttribute('data-theme') === 'dark';
    return {
      forest: dark ? '#5AA085' : '#173D32',
      forestSoft: dark ? '#79B69E' : '#315C4C',
      orange: '#C87845',
      gold: '#D6B77A',
      success: '#66866B',
      warning: '#D2A04B',
      danger: '#BD6259',
      text: dark ? '#A9ADA3' : '#77786F',
      heading: dark ? '#F2EFE7' : '#292C27',
      grid: dark ? 'rgba(214, 183, 122, 0.1)' : 'rgba(23, 61, 50, 0.08)',
      fillForest: dark ? 'rgba(90, 160, 133, 0.18)' : 'rgba(23, 61, 50, 0.11)',
      fillGold: dark ? 'rgba(214, 183, 122, 0.2)' : 'rgba(214, 183, 122, 0.22)'
    };
  }

  function makeChart(id, configBuilder) {
    const canvas = document.getElementById(id);
    if (!canvas || typeof window.Chart === 'undefined') return null;
    if (registry[id]) registry[id].destroy();
    const cfg = configBuilder(palette());
    if (cfg.options) {
      cfg.options.responsive = true;
      cfg.options.maintainAspectRatio = false;
    }
    const inst = new window.Chart(canvas, cfg);
    registry[id] = inst;
    return inst;
  }

  function baseFont() {
    return { family: "'Manrope', sans-serif", size: 12 };
  }

  function renderWeeklyActivity(id) {
    return makeChart(id, function (p) {
      return {
        type: 'bar',
        data: {
          labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
          datasets: [{
            label: 'Study Hours',
            data: [1.8, 2.4, 1.5, 3.1, 2.6, 3.8, 2.2],
            backgroundColor: [p.forestSoft, p.forestSoft, p.forestSoft, p.forest, p.forestSoft, p.orange, p.gold],
            borderRadius: 8,
            maxBarThickness: 34
          }]
        },
        options: {
          plugins: {
            legend: { display: false },
            tooltip: { backgroundColor: '#173D32', titleColor: '#D6B77A', bodyColor: '#F7F5EF', padding: 10, cornerRadius: 8 }
          },
          scales: {
            x: { grid: { display: false }, ticks: { color: p.text, font: baseFont() } },
            y: { beginAtZero: true, grid: { color: p.grid }, ticks: { color: p.text, font: baseFont(), callback: function (v) { return v + 'h'; } } }
          }
        }
      };
    });
  }

  function renderSkillDistribution(id) {
    return makeChart(id, function (p) {
      return {
        type: 'doughnut',
        data: {
          labels: ['Technical Core', 'Data & SQL', 'Projects', 'System Thinking', 'Soft Skills'],
          datasets: [{
            data: [34, 20, 18, 13, 15],
            backgroundColor: [p.forest, p.forestSoft, p.orange, p.gold, p.success],
            borderWidth: 2,
            borderColor: document.documentElement.getAttribute('data-theme') === 'dark' ? '#182923' : '#FFFFFF'
          }]
        },
        options: {
          cutout: '66%',
          plugins: {
            legend: { position: 'bottom', labels: { color: p.text, font: baseFont(), padding: 14, usePointStyle: true } },
            tooltip: { backgroundColor: '#173D32', titleColor: '#D6B77A', bodyColor: '#F7F5EF' }
          }
        }
      };
    });
  }

  function renderSkillGapComparison(id, labels, currentVals, requiredVals) {
    return makeChart(id, function (p) {
      return {
        type: 'bar',
        data: {
          labels: labels,
          datasets: [
            { label: 'Your Current Level', data: currentVals, backgroundColor: p.forest, borderRadius: 6, maxBarThickness: 26 },
            { label: 'Target Role Benchmark', data: requiredVals, backgroundColor: p.gold, borderRadius: 6, maxBarThickness: 26 }
          ]
        },
        options: {
          plugins: {
            legend: { position: 'top', labels: { color: p.text, font: baseFont(), usePointStyle: true } },
            tooltip: { backgroundColor: '#173D32', titleColor: '#D6B77A', bodyColor: '#F7F5EF' }
          },
          scales: {
            x: { grid: { display: false }, ticks: { color: p.text, font: baseFont() } },
            y: { beginAtZero: true, max: 100, grid: { color: p.grid }, ticks: { color: p.text, font: baseFont(), callback: function (v) { return v + '%'; } } }
          }
        }
      };
    });
  }

  function renderMonthlyTrend(id) {
    return makeChart(id, function (p) {
      return {
        type: 'line',
        data: {
          labels: ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
          datasets: [
            {
              label: 'Skill Readiness Score',
              data: [44, 51, 58, 66, 73, 79],
              borderColor: p.forest,
              backgroundColor: p.fillForest,
              fill: true,
              tension: 0.38,
              pointBackgroundColor: p.orange,
              pointRadius: 5,
              borderWidth: 2.5
            },
            {
              label: 'Target Pace',
              data: [40, 48, 56, 64, 72, 80],
              borderColor: p.gold,
              borderDash: [6, 5],
              tension: 0.2,
              pointRadius: 0,
              borderWidth: 2
            }
          ]
        },
        options: {
          plugins: {
            legend: { position: 'top', labels: { color: p.text, font: baseFont(), usePointStyle: true } },
            tooltip: { backgroundColor: '#173D32', titleColor: '#D6B77A', bodyColor: '#F7F5EF' }
          },
          scales: {
            x: { grid: { display: false }, ticks: { color: p.text, font: baseFont() } },
            y: { beginAtZero: true, max: 100, grid: { color: p.grid }, ticks: { color: p.text, font: baseFont() } }
          }
        }
      };
    });
  }

  function renderAdminRegistrations(id) {
    return makeChart(id, function (p) {
      return {
        type: 'line',
        data: {
          labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
          datasets: [{
            label: 'New Registrations',
            data: [180, 224, 290, 315, 378, 412, 465, 510, 588, 640, 712, 794],
            borderColor: p.forest,
            backgroundColor: p.fillForest,
            fill: true,
            tension: 0.36,
            borderWidth: 2.5,
            pointRadius: 3.5,
            pointBackgroundColor: p.orange
          }]
        },
        options: {
          plugins: {
            legend: { display: false },
            tooltip: { backgroundColor: '#173D32', titleColor: '#D6B77A', bodyColor: '#F7F5EF' }
          },
          scales: {
            x: { grid: { display: false }, ticks: { color: p.text, font: baseFont() } },
            y: { beginAtZero: true, grid: { color: p.grid }, ticks: { color: p.text, font: baseFont() } }
          }
        }
      };
    });
  }

  function renderAdminEngagement(id) {
    return makeChart(id, function (p) {
      return {
        type: 'bar',
        data: {
          labels: ['W1', 'W2', 'W3', 'W4', 'W5', 'W6'],
          datasets: [
            { label: 'Assessments Taken', data: [420, 510, 480, 620, 690, 745], backgroundColor: p.forest, borderRadius: 6 },
            { label: 'Roadmaps Active', data: [610, 640, 680, 730, 810, 880], backgroundColor: p.gold, borderRadius: 6 }
          ]
        },
        options: {
          plugins: {
            legend: { position: 'top', labels: { color: p.text, font: baseFont(), usePointStyle: true } },
            tooltip: { backgroundColor: '#173D32', titleColor: '#D6B77A', bodyColor: '#F7F5EF' }
          },
          scales: {
            x: { grid: { display: false }, ticks: { color: p.text, font: baseFont() } },
            y: { beginAtZero: true, grid: { color: p.grid }, ticks: { color: p.text, font: baseFont() } }
          }
        }
      };
    });
  }

  function renderCareerPopularity(id) {
    return makeChart(id, function (p) {
      return {
        type: 'doughnut',
        data: {
          labels: ['Full Stack', 'Python Dev', 'Data Analyst', 'Cloud Eng.', 'AI/ML Eng.', 'Others'],
          datasets: [{
            data: [26, 21, 18, 13, 12, 10],
            backgroundColor: [p.forest, p.forestSoft, p.orange, p.gold, p.success, '#9AA196'],
            borderWidth: 2,
            borderColor: document.documentElement.getAttribute('data-theme') === 'dark' ? '#182923' : '#FFFFFF'
          }]
        },
        options: {
          cutout: '62%',
          plugins: {
            legend: { position: 'bottom', labels: { color: p.text, font: baseFont(), padding: 12, usePointStyle: true } },
            tooltip: { backgroundColor: '#173D32', titleColor: '#D6B77A', bodyColor: '#F7F5EF' }
          }
        }
      };
    });
  }

  function renderAIFeatureUsage(id) {
    return makeChart(id, function (p) {
      return {
        type: 'bar',
        data: {
          labels: ['Resume Analyzer', 'Skill Gap', 'Roadmap Gen.', 'Career Match', 'Challenge Hints'],
          datasets: [{
            label: 'Simulated Runs',
            data: [1480, 1210, 990, 1340, 760],
            backgroundColor: [p.orange, p.forest, p.gold, p.forestSoft, p.success],
            borderRadius: 8,
            maxBarThickness: 26
          }]
        },
        options: {
          indexAxis: 'y',
          plugins: {
            legend: { display: false },
            tooltip: { backgroundColor: '#173D32', titleColor: '#D6B77A', bodyColor: '#F7F5EF' }
          },
          scales: {
            x: { beginAtZero: true, grid: { color: p.grid }, ticks: { color: p.text, font: baseFont() } },
            y: { grid: { display: false }, ticks: { color: p.text, font: baseFont() } }
          }
        }
      };
    });
  }

  window.NexroleCharts = {
    renderWeeklyActivity,
    renderSkillDistribution,
    renderSkillGapComparison,
    renderMonthlyTrend,
    renderAdminRegistrations,
    renderAdminEngagement,
    renderCareerPopularity,
    renderAIFeatureUsage
  };

  window.addEventListener('nexrole:themechange', function () {
    Object.keys(registry).forEach(function (id) {
      const p = palette();
      const chart = registry[id];
      if (!chart) return;
      if (chart.options && chart.options.scales) {
        Object.keys(chart.options.scales).forEach(function (axis) {
          if (chart.options.scales[axis].ticks) chart.options.scales[axis].ticks.color = p.text;
          if (chart.options.scales[axis].grid) chart.options.scales[axis].grid.color = p.grid;
        });
      }
      if (chart.options && chart.options.plugins && chart.options.plugins.legend && chart.options.plugins.legend.labels) {
        chart.options.plugins.legend.labels.color = p.text;
      }
      chart.update();
    });
  });
})(window);
