/**
 * Interactive Charts Engine - Divisional Secretariat Digital Toolkit
 * ප්‍රජා සංවර්ධන සභා මගින් සිදු කරන ලද වැඩසටහන් - අක්මීමන ප්‍රාදේශීය ලේකම් කොට්ඨාසය
 * 
 * Premium Multi-Color Visualizations System:
 * - Deep navy, Royal blue, Teal, Emerald, Violet, Indigo, Cyan, Amber & Coral palettes
 * - Smooth canvas gradient fills
 * - Modern dark glass tooltips
 * - Highly responsive, high contrast Sinhala typography
 */
if (typeof Chart !== "undefined") { Chart.defaults.animation = false; }

class PssCharts {
  constructor() {
    this.data = (typeof window !== "undefined" && window.PSS_DATA) ? window.PSS_DATA : {};

    // Standard Charts
    this.monthlyChart = null;
    this.categoryChart = null;
    this.gnRankingChart = null;

    // Advanced Progress Analytics Charts (Tab 5)
    this.anCumulativeChart = null;
    this.anMonthlyTrendChart = null;
    this.anTopDivisionsChart = null;
    this.anSectorDoughnutChart = null;
    this.anSectorBarChart = null;
    this.anWeekdayChart = null;
    this.anWeekendChart = null;
    this.anDiversityDistChart = null;
    this.anCompareChart = null;
    this.anDeepdiveFinChart = null;

    this.defaultFont = "'Noto Sans Sinhala', 'Inter', sans-serif";

    // Curated Premium Light Palette
    this.palette = ["#1565d8","#1db954","#ff8a1e","#e91e7a","#7b3fe4","#00a3a3","#e53935","#0d3b96","#f2b705","#26a6d8"];
  }

  // Canvas Gradient Helpers
  getVerticalGrad(ctx, c1, c2, h = 320) {
    if (!ctx) return c1;
    try {
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, c1);
      g.addColorStop(1, c2);
      return g;
    } catch {
      return c1;
    }
  }

  getHorizontalGrad(ctx, c1, c2, w = 450) {
    if (!ctx) return c1;
    try {
      const g = ctx.createLinearGradient(0, 0, w, 0);
      g.addColorStop(0, c1);
      g.addColorStop(1, c2);
      return g;
    } catch {
      return c1;
    }
  }

  getTooltipConfig() {
    return {
      backgroundColor: "#0a2a6b",
      titleColor: "#FFFFFF",
      bodyColor: "#F1F5F9",
      borderColor: "rgba(34, 211, 238, 0.45)",
      borderWidth: 1,
      padding: 12,
      cornerRadius: 10,
      titleFont: { family: this.defaultFont, size: 12.5, weight: "700" },
      bodyFont: { family: this.defaultFont, size: 12 },
      usePointStyle: true,
      boxPadding: 6
    };
  }

  // Chart.js created in a display:none panel gets a 0x0 bitmap and can
  // stay blank when the panel opens. Never create/destroy hidden charts;
  // the app re-renders the active sub-tab once it is actually visible.
  isCanvasVisible(canvas) {
    if (!canvas || !canvas.isConnected) return false;
    const rect = canvas.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0;
  }

  ensureChartJs(done) {
    if (typeof Chart !== "undefined") { done(); return; }
    if (this._chartJsLoading) { this._chartJsWaiters.push(done); return; }
    this._chartJsLoading = true; this._chartJsWaiters = [done];
    const finish = () => { this._chartJsLoading = false; (this._chartJsWaiters || []).splice(0).forEach(fn => { try { fn(); } catch (e) {} }); };
    const el = document.createElement("script");
    el.src = "https://cdnjs.cloudflare.com/ajax/libs/Chart.js/4.4.1/chart.umd.min.js";
    el.onload = finish; el.onerror = finish;
    document.head.appendChild(el);
  }

  init(data) {
    this.data = data || ((typeof window !== "undefined" && window.PSS_DATA) ? window.PSS_DATA : {});
    if (typeof Chart === "undefined") {
      console.warn("Chart.js library is not available yet. Charts will initialize when ready.");
      return;
    }
    try {
      const reduceMotion = typeof window !== "undefined" && window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (typeof Chart !== "undefined") { Chart.defaults.animation = false; }
      this.renderAll();
    } catch (e) {
      console.warn("Chart rendering warning:", e);
    }
  }

  renderAll() {
    if (typeof Chart === "undefined") { console.warn("Chart.js not loaded. Skipping renderAll"); return; }
    if (typeof Chart === "undefined") return;
    try { this.renderMonthlyChart(); } catch (e) { console.warn("Monthly chart error:", e); }
    try { this.renderCategoryChart(); } catch (e) { console.warn("Category chart error:", e); }
    try { this.renderGNRankingChart(); } catch (e) { console.warn("GN ranking chart error:", e); }
    try { this.renderAllAnalyticsCharts(); } catch (e) { console.warn("Analytics charts error:", e); }
  }

  resizeAll() {
    setTimeout(() => {
      const charts = [
        this.monthlyChart, this.categoryChart, this.gnRankingChart,
        this.anCumulativeChart, this.anMonthlyTrendChart, this.anTopDivisionsChart,
        this.anSectorDoughnutChart, this.anSectorBarChart, this.anWeekdayChart,
        this.anWeekendChart, this.anDiversityDistChart, this.anCompareChart,
        this.anDeepdiveFinChart, this.anMonthlyBarOnlyChart
      ];
      charts.forEach(c => {
        if (c && typeof c.resize === "function" && this.isCanvasVisible(c.canvas)) { c.resize(); c.update("none"); }
      });
    }, 100);
  }

  /**
   * 1. Tab 1 & 2: Monthly Progress Bar & Line Chart
   * Royal Blue / Cyan Gradient Bars + Emerald Line
   */
  renderMonthlyChart() {
    if (typeof Chart === "undefined") { console.warn("Chart.js not loaded. Skipping renderMonthlyChart"); return; }
    const canvas = document.getElementById("monthlyProgressChart");
    if (!canvas) return;
    if (this.monthlyChart) this.monthlyChart.destroy();

    const ctx = canvas.getContext("2d");
    const stats = this.data?.monthlyStats || this.data?.monthlySummary || [];
    if (!stats.length) return;

    const labels = stats.map(m => m.nameSi ? m.nameSi.replace(" මාසික වාර්තාව", "") : (m.monthSi || m.month));
    const completedData = stats.map(m => m.count || m.totalProjects || 0);
    const activeDaysData = stats.map(m => m.activeDays || 0);

    const barGrad = this.getVerticalGrad(ctx, "rgba(37, 99, 235, 0.95)", "rgba(8, 145, 178, 0.75)", 340);
    const lineFillGrad = this.getVerticalGrad(ctx, "rgba(5, 150, 105, 0.28)", "rgba(5, 150, 105, 0.0)", 340);

    this.monthlyChart = new Chart(canvas, {
      type: "bar",
      data: {
        labels: labels,
        datasets: [
          {
            label: "සිදුකළ වැඩසටහන් සංඛ්‍යාව",
            data: completedData,
            backgroundColor: barGrad,
            borderColor: "#60A5FA",
            borderWidth: 1.5,
            borderRadius: 8,
            hoverBackgroundColor: "#38BDF8",
            yAxisID: "y"
          },
          {
            label: "සක්‍රිය දින ගණන",
            data: activeDaysData,
            type: "line",
            yAxisID: "y1",
            borderColor: "#10B981",
            backgroundColor: lineFillGrad,
            borderWidth: 3,
            pointBackgroundColor: "#34D399",
            pointBorderColor: "#FFFFFF",
            pointBorderWidth: 2,
            pointRadius: 5,
            pointHoverRadius: 8,
            tension: 0.38,
            fill: true
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: "index", intersect: false },
        plugins: {
          legend: {
            position: "top",
            labels: {
              color: "#12233f",
              font: { family: this.defaultFont, size: 12, weight: "600" },
              usePointStyle: true,
              boxWidth: 8,
              padding: 16
            }
          },
          tooltip: this.getTooltipConfig()
        },
        scales: {
          x: {
            grid: { color: "rgba(18, 35, 63, 0.10)" },
            ticks: { color: "#5b6b85", font: { family: this.defaultFont, size: 11 } }
          },
          y: {
            title: { display: true, text: "වැඩසටහන් ගණන", color: "#60A5FA", font: { family: this.defaultFont, size: 11, weight: "600" } },
            grid: { color: "rgba(18, 35, 63, 0.10)" },
            ticks: { color: "#5b6b85" }
          },
          y1: {
            type: "linear",
            display: true,
            position: "right",
            title: { display: true, text: "සක්‍රිය දින", color: "#34D399", font: { family: this.defaultFont, size: 11, weight: "600" } },
            grid: { drawOnChartArea: false },
            ticks: { color: "#34D399" }
          }
        }
      }
    });
  }

  /**
   * 2. Tab 1: Category Breakdown Doughnut Chart
   * 10-Color Multi-Palette with Cutout Depth
   */
  renderCategoryChart() {
    if (typeof Chart === "undefined") { console.warn("Chart.js not loaded. Skipping renderCategoryChart"); return; }
    const canvas = document.getElementById("categoryBreakdownChart");
    if (!canvas) return;
    if (this.categoryChart) this.categoryChart.destroy();

    const cats = this.data?.categories || this.data?.analyticalCategories || [];
    if (!cats.length) return;

    const labels = cats.map(c => `${c.nameSi} (${c.count})`);
    const dataValues = cats.map(c => c.count);
    const colors = cats.map((c, i) => c.color || this.palette[i % this.palette.length]);

    this.categoryChart = new Chart(canvas, {
      type: "doughnut",
      data: {
        labels: labels,
        datasets: [{
          data: dataValues,
          backgroundColor: colors,
          borderColor: "#ffffff",
          borderWidth: 2,
          hoverOffset: 12
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: "66%",
        animation: { animateRotate: true, animateScale: true, duration: 1250, easing: "easeOutQuart" },
        plugins: {
          legend: {
            position: "bottom",
            labels: {
              color: "#12233f",
              font: { family: this.defaultFont, size: 10.5 },
              usePointStyle: true,
              padding: 10
            }
          },
          tooltip: {
            ...this.getTooltipConfig(),
            callbacks: {
              label: (ctx) => {
                const val = ctx.raw || 0;
                const total = ctx.chart._metasets[ctx.datasetIndex].total || 1;
                const pct = ((val / total) * 100).toFixed(1);
                return ` ${ctx.label}: ${val} (${pct}%)`;
              }
            }
          }
        }
      }
    });
  }

  /**
   * 3. Tab 1: Top 8 GN Divisions Ranking Horizontal Bar Chart
   * Violet to Royal Blue Gradient
   */
  renderGNRankingChart() {
    if (typeof Chart === "undefined") { console.warn("Chart.js not loaded. Skipping renderGNRankingChart"); return; }
    const canvas = document.getElementById("gnProgressChart");
    if (!canvas) return;
    if (this.gnRankingChart) this.gnRankingChart.destroy();

    const ctx = canvas.getContext("2d");
    const rawDivs = this.data?.gnDivisions || [];
    if (!rawDivs.length) return;

    const sorted = [...rawDivs].sort((a, b) => b.totalProjects - a.totalProjects).slice(0, 8);
    const labels = sorted.map(g => g.nameSi);
    const projects = sorted.map(g => g.totalProjects);

    const grad = this.getHorizontalGrad(ctx, "rgba(124, 58, 237, 0.95)", "rgba(37, 99, 235, 0.85)", 400);

    this.gnRankingChart = new Chart(canvas, {
      type: "bar",
      data: {
        labels: labels,
        datasets: [
          {
            label: "ක්‍රියාත්මක කළ මුළු වැඩසටහන්",
            data: projects,
            backgroundColor: grad,
            borderColor: "#C084FC",
            borderWidth: 1,
            borderRadius: 6,
            hoverBackgroundColor: "#38BDF8"
          }
        ]
      },
      options: {
        indexAxis: "y",
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: "top",
            labels: { color: "#12233f", font: { family: this.defaultFont, size: 11.5, weight: "600" }, usePointStyle: true }
          },
          tooltip: this.getTooltipConfig()
        },
        scales: {
          x: { grid: { color: "rgba(18, 35, 63, 0.10)" }, ticks: { color: "#5b6b85" } },
          y: {
            grid: { display: false },
            ticks: { color: "#12233f", font: { family: this.defaultFont, size: 11.5, weight: "500" } }
          }
        }
      }
    });
  }

  // =========================================================================
  // ADVANCED PROGRESS ANALYTICS CHARTS (TAB 5)
  // =========================================================================

  renderAllAnalyticsCharts() {
    if (typeof Chart === "undefined") { console.warn("Chart.js not loaded. Skipping renderAllAnalyticsCharts"); return; }
    this.renderAnCumulativeChart();
    this.renderAnMonthlyTrendChart();
    this.renderAnTopDivisionsChart();
    this.renderAnSectorCharts();
    this.renderAnTimelineCharts();
    this.renderAnDiversityChart();
    this.renderAnDeepdiveFinChart();
  }

  /**
   * 4. Analytics: Cumulative Growth Curve
   * Royal Blue Bars + Glowing Amber/Gold Cumulative Area Curve
   */
  renderAnCumulativeChart(monthlyData) {
    if (typeof Chart === "undefined") { console.warn("Chart.js not loaded. Skipping renderAnCumulativeChart"); return; }
    const barCanvas = document.getElementById("anMonthlyBarOnlyChart");
    const canvas = document.getElementById("anCumulativeChart");
    if (!this.isCanvasVisible(barCanvas || canvas)) return;
    const data = monthlyData || this.data?.monthlyStats || this.data?.monthlySummary || [];
    if (!data.length) return;

  const _siM = { "01": "ජනවාරි", "02": "පෙබරවාරි", "03": "මාර්තු", "04": "අප්‍රේල්", "05": "මැයි", "06": "ජූනි", "07": "ජූලි", "08": "අගෝස්තු", "09": "සැප්තැම්බර්", "10": "ඔක්තෝම්බර්", "11": "නොවැම්බර්", "12": "දෙසැම්බර්" };
    const labels = data.map(m => {
      if (m.nameSi) return m.nameSi.replace(" මාසික වාර්තාව", "");
      if (m.monthSi) return m.monthSi;
      const mk = String(m.monthKey || m.month || "");
      const p = mk.split("-");
      return p.length === 2 ? `${p[0]} ${_siM[p[1]] || p[1]}` : mk;
    });
    const monthlyCounts = data.map(m => m.count || m.totalProjects || 0);
    let _runCum = 0;
    const cumulativeCounts = data.map((m, i) => {
      _runCum += monthlyCounts[i];
      return _runCum;
    });

    if (barCanvas) {
      if (this.anMonthlyBarOnlyChart) this.anMonthlyBarOnlyChart.destroy();
      const barCtx = barCanvas.getContext("2d");
      const barGrad = this.getVerticalGrad(barCtx, "rgba(79, 70, 229, 0.85)", "rgba(37, 99, 235, 0.5)", 340);
      this.anMonthlyBarOnlyChart = new Chart(barCanvas, {
        type: "bar",
        data: {
          labels: labels,
          datasets: [
            {
              label: "මාසික වැඩසටහන් සංඛ්‍යාව",
              data: monthlyCounts,
              backgroundColor: barGrad,
              borderColor: "#818CF8",
              borderWidth: 1.5,
              borderRadius: 7
            }
          ]
        },
        options: {
          responsive: true, animation: false,
          layout: { padding: { top: 6, right: 10, bottom: 14, left: 6 } },
          maintainAspectRatio: false,
          interaction: { mode: "index", intersect: false },
          plugins: {
            legend: {
              position: "top",
              labels: { color: "#12233f", font: { family: this.defaultFont, size: 11.5, weight: "600" }, usePointStyle: true }
            },
            tooltip: this.getTooltipConfig()
          },
          scales: {
            x: { grid: { color: "rgba(18, 35, 63, 0.10)" }, ticks: { color: "#5b6b85", font: { family: this.defaultFont, size: 10.5 } } },
            y: {
              grid: { color: "rgba(18, 35, 63, 0.10)" },
              ticks: { color: "#5b6b85" }
            }
          }
        }
      });
    }

    if (canvas) {
      if (this.anCumulativeChart) this.anCumulativeChart.destroy();
      const ctx = canvas.getContext("2d");
      const lineGrad = this.getVerticalGrad(ctx, "rgba(217, 119, 6, 0.35)", "rgba(217, 119, 6, 0.02)", 340);
      this.anCumulativeChart = new Chart(canvas, {
        type: "line",
        data: {
          labels: labels,
          datasets: [
            {
            label: "සමුච්චිත ප්‍රගති වක්‍රය (මුළු එකතුව)",
            data: cumulativeCounts,
            borderColor: "#F59E0B",
            backgroundColor: lineGrad,
            borderWidth: 3,
            pointBackgroundColor: "#c26100",
            pointBorderColor: "#FFFFFF",
            pointBorderWidth: 2,
            pointRadius: 5.5,
            pointHoverRadius: 8,
            tension: 0.35,
            fill: true
          }
        ]
      },
      options: {
        responsive: true, animation: false,
        layout: { padding: { top: 6, right: 10, bottom: 14, left: 6 } },
        maintainAspectRatio: false,
        interaction: { mode: "index", intersect: false },
        plugins: {
          legend: {
            position: "top",
            labels: { color: "#12233f", font: { family: this.defaultFont, size: 11.5, weight: "600" }, usePointStyle: true }
          },
          tooltip: this.getTooltipConfig()
        },
        scales: {
          x: { grid: { color: "rgba(18, 35, 63, 0.10)" }, ticks: { color: "#5b6b85", font: { family: this.defaultFont, size: 10.5 } } },
          y: {
            title: { display: true, text: "සමුච්චිත එකතුව", color: "#F59E0B", font: { family: this.defaultFont, size: 11, weight: "600" } },
            grid: { color: "rgba(18, 35, 63, 0.10)" },
            ticks: { color: "#c26100" }
          }
        }
      }
    });
    }
  }

  /**
   * 5. Analytics: Monthly Trend & MoM Change % Chart
   * Cyan/Teal Bars + Coral Trend Line
   */
  renderAnMonthlyTrendChart(monthlyData) {
    if (typeof Chart === "undefined") { console.warn("Chart.js not loaded. Skipping renderAnMonthlyTrendChart"); return; }
    const canvas = document.getElementById("anMonthlyTrendChart");
    if (!this.isCanvasVisible(canvas)) return;
    if (this.anMonthlyTrendChart) this.anMonthlyTrendChart.destroy();

    const ctx = canvas.getContext("2d");
    const data = monthlyData || this.data?.monthlyStats || this.data?.monthlySummary || [];
    if (!data.length) return;

    const _siM2 = { "01": "ජනවාරි", "02": "පෙබරවාරි", "03": "මාර්තු", "04": "අප්‍රේල්", "05": "මැයි", "06": "ජූනි", "07": "ජූලි", "08": "අගෝස්තු", "09": "සැප්තැම්බර්", "10": "ඔක්තෝම්බර්", "11": "නොවැම්බර්", "12": "දෙසැම්බර්" };
    const labels = data.map(m => {
      if (m.nameSi) return m.nameSi.replace(" මාසික වාර්තාව", "");
      if (m.monthSi) return m.monthSi;
      const mk = String(m.monthKey || m.month || "");
      const p = mk.split("-");
      return p.length === 2 ? `${p[0]} ${_siM2[p[1]] || p[1]}` : mk;
    });
    const counts = data.map(m => m.count || m.totalProjects || 0);

    // Calculate real MoM pct
    const momPcts = [];
    for (let i = 0; i < counts.length; i++) {
      if (i === 0 || counts[i - 1] === 0) {
        momPcts.push(0);
      } else {
        const pct = Math.round(((counts[i] - counts[i - 1]) / counts[i - 1]) * 100);
        momPcts.push(pct);
      }
    }

    const tealGrad = this.getVerticalGrad(ctx, "rgba(13, 148, 136, 0.9)", "rgba(8, 145, 178, 0.65)", 340);

    this.anMonthlyTrendChart = new Chart(canvas, {
      type: "bar",
      data: {
        labels: labels,
        datasets: [
          {
            label: "වැඩසටහන් සංඛ්‍යාව",
            data: counts,
            backgroundColor: tealGrad,
            borderColor: "#2DD4BF",
            borderWidth: 1.5,
            borderRadius: 7,
            yAxisID: "y"
          },
          {
            label: "MoM වර්ධනය / අඩුවීම (%)",
            data: momPcts,
            type: "line",
            yAxisID: "y1",
            borderColor: "#EA580C",
            backgroundColor: "rgba(234, 88, 12, 0.15)",
            borderWidth: 2.8,
            pointBackgroundColor: momPcts.map(p => p < 0 ? "#EF4444" : "#10B981"),
            pointBorderColor: "#FFFFFF",
            pointRadius: 5.5,
            tension: 0.3
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: "index", intersect: false },
        plugins: {
          legend: {
            position: "top",
            labels: { color: "#12233f", font: { family: this.defaultFont, size: 11.5, weight: "600" }, usePointStyle: true }
          },
          tooltip: this.getTooltipConfig()
        },
        scales: {
          x: { grid: { color: "rgba(18, 35, 63, 0.10)" }, ticks: { color: "#5b6b85" } },
          y: {
            title: { display: true, text: "වැඩසටහන් සංඛ්‍යාව", color: "#2DD4BF", font: { family: this.defaultFont, size: 11, weight: "600" } },
            grid: { color: "rgba(18, 35, 63, 0.10)" },
            ticks: { color: "#5b6b85" }
          },
          y1: {
            position: "right",
            title: { display: true, text: "MoM වෙනස (%)", color: "#EA580C", font: { family: this.defaultFont, size: 11, weight: "600" } },
            grid: { drawOnChartArea: false },
            ticks: {
              color: "#FB923C",
              callback: (v) => v + "%"
            }
          }
        }
      }
    });
  }

  /**
   * 6. Analytics: Top 15 GN Divisions Horizontal Bar Chart
   * Rank-based Palette (Gold, Blue, Violet tiers)
   */
  renderAnTopDivisionsChart(divisionsData) {
    if (typeof Chart === "undefined") { console.warn("Chart.js not loaded. Skipping renderAnTopDivisionsChart"); return; }
    const canvas = document.getElementById("anTopDivisionsChart");
    if (!this.isCanvasVisible(canvas)) return;
    if (this.anTopDivisionsChart) this.anTopDivisionsChart.destroy();

    const data = divisionsData || this.data?.gnDivisions || [];
    if (!data.length) return;

    const sorted = [...data].sort((a, b) => b.totalProjects - a.totalProjects).slice(0, 15);
    const labels = sorted.map(d => d.nameSi);
    if (canvas.parentElement) canvas.parentElement.style.height = Math.max(320, labels.length * 32 + 60) + "px";
    const completed = sorted.map(d => d.totalProjects);

    const colors = sorted.map((d, idx) => {
      if (idx < 3) return "#D97706"; // Top 3 in Amber/Gold
      if (idx < 8) return "#2563EB"; // 4-8 in Royal Blue
      return "#7C3AED";            // 9-15 in Violet
    });

    this.anTopDivisionsChart = new Chart(canvas, {
      type: "bar",
      data: {
        labels: labels,
        datasets: [
          {
            label: "සම්පූර්ණ වූ වැඩසටහන්",
            data: completed,
            backgroundColor: colors,
            borderRadius: 6
          }
        ]
      },
      options: {
        indexAxis: "y",
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: "top",
            labels: { color: "#12233f", font: { family: this.defaultFont, size: 11.5, weight: "600" }, usePointStyle: true }
          },
          tooltip: this.getTooltipConfig()
        },
        scales: {
          x: { grid: { color: "rgba(18, 35, 63, 0.10)" }, ticks: { color: "#5b6b85" } },
          y: {
            grid: { display: false },
            ticks: { autoSkip: false, color: "#12233f", font: { family: this.defaultFont, size: 11.5, weight: "500" } }
          }
        }
      }
    });
  }

  /**
   * 7. Analytics: 10 Sectors Charts (Doughnut & Horizontal Bar)
   */
  renderAnSectorCharts(categoriesData) {
    if (typeof Chart === "undefined") { console.warn("Chart.js not loaded. Skipping renderAnSectorCharts"); return; }
    if (!this.isCanvasVisible(document.getElementById("anSectorDoughnutChart"))) return;
    const cats = categoriesData || this.data?.categories || this.data?.analyticalCategories || [];
    if (!cats.length) return;

    // Doughnut
    const dCanvas = document.getElementById("anSectorDoughnutChart");
    if (dCanvas) {
      if (this.anSectorDoughnutChart) this.anSectorDoughnutChart.destroy();
      this.anSectorDoughnutChart = new Chart(dCanvas, {
        type: "doughnut",
        data: {
          labels: cats.map(c => c.nameSi),
          datasets: [{
            data: cats.map(c => c.count),
            backgroundColor: cats.map((c, i) => c.color || this.palette[i % this.palette.length]),
            borderColor: "#ffffff",
            borderWidth: 2.5,
            hoverOffset: 10
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: "62%",
          plugins: {
            legend: {
              position: "bottom",
              labels: { color: "#12233f", font: { family: this.defaultFont, size: 9.5 }, usePointStyle: true, padding: 8 }
            },
            tooltip: {
              ...this.getTooltipConfig(),
              callbacks: {
                label: (ctx) => {
                  const val = ctx.raw || 0;
                  const total = ctx.chart._metasets[ctx.datasetIndex].total || 1;
                  const pct = ((val / total) * 100).toFixed(1);
                  return ` ${ctx.label}: ${val} (${pct}%)`;
                }
              }
            }
          }
        }
      });
    }

    // Horizontal Bar
    const bCanvas = document.getElementById("anSectorBarChart");
    if (bCanvas) {
      if (this.anSectorBarChart) this.anSectorBarChart.destroy();
      const sorted = [...cats].sort((a, b) => b.count - a.count);
      this.anSectorBarChart = new Chart(bCanvas, {
        type: "bar",
        data: {
          labels: sorted.map(c => c.nameSi),
          datasets: [{
            label: "වැඩසටහන් ගණන",
            data: sorted.map(c => c.count),
            backgroundColor: sorted.map((c, i) => c.color || this.palette[i % this.palette.length]),
            borderRadius: 6
          }]
        },
        options: {
          indexAxis: "y",
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
            tooltip: this.getTooltipConfig()
          },
          scales: {
            x: { grid: { color: "rgba(18, 35, 63, 0.10)" }, ticks: { color: "#5b6b85" } },
            y: {
              grid: { display: false },
              ticks: { autoSkip: false, color: "#12233f", font: { family: this.defaultFont, size: 10.5 } }
            }
          }
        }
      });
    }
  }

  /**
   * 8. Analytics: Weekday & Weekend Analysis Charts
   */
  renderAnTimelineCharts(weekdaysArg = null) {
    if (typeof Chart === "undefined") { console.warn("Chart.js not loaded. Skipping renderAnTimelineCharts"); return; }
    if (!this.isCanvasVisible(document.getElementById("anWeekdayChart"))) return;
 let daysList;
    if (Array.isArray(weekdaysArg) && weekdaysArg.length === 7) daysList = weekdaysArg; else {
      const rawActs = this.data?.activities || [];
    const weekdayMap = {
      0: { daySi: "ඉරිදා", count: 0, isWeekend: true, color: "#EA580C" },
      1: { daySi: "සඳුදා", count: 0, isWeekend: false, color: "#2563EB" },
      2: { daySi: "අඟහරුවාදා", count: 0, isWeekend: false, color: "#0891B2" },
      3: { daySi: "බදාදා", count: 0, isWeekend: false, color: "#0D9488" },
      4: { daySi: "බ්‍රහස්පතින්දා", count: 0, isWeekend: false, color: "#059669" },
      5: { daySi: "සිකුරාදා", count: 0, isWeekend: false, color: "#7C3AED" },
      6: { daySi: "සෙනසුරාදා", count: 0, isWeekend: true, color: "#D97706" }
    };

    rawActs.forEach(a => {
      try {
      const parts = String(a.date || "").trim().slice(0, 10).split(/[-/]/); const [yy, mm, dd] = parts.map(Number); const dayIdx = (parts.length === 3 && parts[0].length === 4 && !isNaN(yy) && !isNaN(mm) && !isNaN(dd)) ? new Date(Date.UTC(yy, mm - 1, dd)).getUTCDay() : new Date(a.date).getUTCDay();;
        if (weekdayMap[dayIdx]) weekdayMap[dayIdx].count++;
      } catch {}
    });

     daysList = [weekdayMap[1], weekdayMap[2], weekdayMap[3], weekdayMap[4], weekdayMap[5], weekdayMap[6], weekdayMap[0]];}
    const weekdaysTotal = daysList.filter(d => !d.isWeekend).reduce((acc, d) => acc + d.count, 0);
    const weekendsTotal = daysList.filter(d => d.isWeekend).reduce((acc, d) => acc + d.count, 0);
    const grandTotal = Math.max(1, weekdaysTotal + weekendsTotal);

    // Weekday Bar Chart
    const wCanvas = document.getElementById("anWeekdayChart");
    if (wCanvas) {
      if (this.anWeekdayChart) this.anWeekdayChart.destroy();
      this.anWeekdayChart = new Chart(wCanvas, {
        type: "bar",
        data: {
          labels: daysList.map(d => d.daySi),
          datasets: [{
            label: "වැඩසටහන් ගණන",
            data: daysList.map(d => d.count),
            backgroundColor: daysList.map(d => d.color),
            borderRadius: 7
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
            tooltip: {
              ...this.getTooltipConfig(),
              callbacks: {
                label: (ctx) => ` ${ctx.raw} වැඩසටහන් (${((ctx.raw / grandTotal) * 100).toFixed(1)}%)`
              }
            }
          },
          scales: {
            x: { grid: { color: "rgba(18, 35, 63, 0.10)" }, ticks: { color: "#12233f", font: { family: this.defaultFont, size: 11.5, weight: "600" } } },
            y: { grid: { color: "rgba(18, 35, 63, 0.10)" }, ticks: { color: "#5b6b85" } }
          }
        }
      });
    }

    // Weekend vs Weekday Doughnut
    const eCanvas = document.getElementById("anWeekendChart");
    if (eCanvas) {
      if (this.anWeekendChart) this.anWeekendChart.destroy();
      const wDayPct = ((weekdaysTotal / grandTotal) * 100).toFixed(1);
      const wEndPct = ((weekendsTotal / grandTotal) * 100).toFixed(1);

      this.anWeekendChart = new Chart(eCanvas, {
        type: "doughnut",
        data: {
          labels: [`සතියේ වැඩ කරන දින (${wDayPct}%)`, `සති අන්ත දින (${wEndPct}%)`],
          datasets: [{
            data: [weekdaysTotal, weekendsTotal],
            backgroundColor: ["#2563EB", "#EA580C"],
            borderColor: "#FFFFFF",
            borderWidth: 3,
            hoverOffset: 10
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: "64%",
          plugins: {
            legend: {
              position: "bottom",
              labels: { color: "#12233f", font: { family: this.defaultFont, size: 11, weight: "600" }, usePointStyle: true, padding: 12 }
            },
            tooltip: this.getTooltipConfig()
          }
        }
      });
    }
  }

  /**
   * 9. Analytics: Diversity Distribution Histogram Chart
   * 4-Tier Colorful Breakdown
   */
  renderAnDiversityChart(divisionsData) {
    if (typeof Chart === "undefined") { console.warn("Chart.js not loaded. Skipping renderAnDiversityChart"); return; }
    const canvas = document.getElementById("anDiversityDistChart");
    if (!this.isCanvasVisible(canvas)) return;
    if (this.anDiversityDistChart) this.anDiversityDistChart.destroy();

    const data = divisionsData || this.data?.gnDivisions || [];
    if (!data.length) return;

    const tiers = {
      "7+ ක්ෂේත්‍ර (ඉහළම)": 0,
      "5 - 6 ක්ෂේත්‍ර (මධ්‍යස්ථ)": 0,
      "3 - 4 ක්ෂේත්‍ර (සාමාන්‍ය)": 0,
      "1 - 2 ක්ෂේත්‍ර (අවධානය)": 0
    };
    const acts = this.data?.activities || [];
    const divCatMap = {};
    acts.forEach(a => {
      const name = a.gnNameSi || a.gnDivision || a.gnName || "";
      if (!name) return;
      if (!divCatMap[name]) divCatMap[name] = new Set();
      if (a.category) divCatMap[name].add(a.category);
      });
    
    data.forEach(d => {
      const name = d.nameSi || d.name || "";
      const v = (typeof d.diversity === "number" && d.diversity > 0)
          ? d.diversity
        : (divCatMap[name] ? divCatMap[name].size : 0);
      if (v >= 7) tiers["7+ ක්ෂේත්‍ර (ඉහළම)"]++;
      else if (v >= 5) tiers["5 - 6 ක්ෂේත්‍ර (මධ්‍යස්ථ)"]++;
      else if (v >= 3) tiers["3 - 4 ක්ෂේත්‍ර (සාමාන්‍ය)"]++;
      else tiers["1 - 2 ක්ෂේත්‍ර (අවධානය)"]++;
    });

    this.anDiversityDistChart = new Chart(canvas, {
      type: "bar",
      data: {
        labels: Object.keys(tiers),
        datasets: [{
          label: "වසම් සංඛ්‍යාව",
          data: Object.values(tiers),
          backgroundColor: ["#059669", "#2563EB", "#D97706", "#EA580C"],
          borderRadius: 8
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            ...this.getTooltipConfig(),
            callbacks: {
              label: (ctx) => ` වසම් ${ctx.raw} ක් (${((ctx.raw / 63) * 100).toFixed(1)}%)`
            }
          }
        },
        scales: {
          x: { grid: { color: "rgba(18, 35, 63, 0.10)" }, ticks: { color: "#12233f", font: { family: this.defaultFont, size: 11.5, weight: "600" } } },
          y: { grid: { color: "rgba(18, 35, 63, 0.10)" }, ticks: { color: "#5b6b85", stepSize: 5 } }
        }
      }
    });
  }

  /**
   * 10. Analytics: Dual Entity Head-to-Head Comparison Chart
   * Royal Blue vs Amber Dual Bars
   */
  renderAnCompareChart(itemA, itemB, mode) {
    if (typeof Chart === "undefined") { console.warn("Chart.js not loaded. Skipping renderAnCompareChart"); return; }
    const canvas = document.getElementById("anCompareChart");
    if (!this.isCanvasVisible(canvas) || !itemA || !itemB) return;
    if (this.anCompareChart) this.anCompareChart.destroy();

    let labels = [];
    let dataA = [];
    let dataB = [];

    if (mode === "division") {
      labels = ["මුළු වැඩසටහන්", "සක්‍රිය දින", "සත්‍ය ඡායාරූප"];
      dataA = [itemA.totalProjects || 0, itemA.activeDays || 0, itemA.totalPhotos || 0];
      dataB = [itemB.totalProjects || 0, itemB.activeDays || 0, itemB.totalPhotos || 0];
    } else if (mode === "month") {
      labels = ["වැඩසටහන්", "සක්‍රිය දින", "වාර්තා කළ වසම්", "ඡායාරූප"];
      dataA = [itemA.count || 0, itemA.activeDays || 0, itemA.reportingDivisions || 0, itemA.photos || 0];
      dataB = [itemB.count || 0, itemB.activeDays || 0, itemB.reportingDivisions || 0, itemB.photos || 0];
    } else {
      labels = ["වැඩසටහන් ගණන"];
      dataA = [itemA.count || 0];
      dataB = [itemB.count || 0];
    }

    this.anCompareChart = new Chart(canvas, {
      type: "bar",
      data: {
        labels: labels,
        datasets: [
          {
            label: itemA.nameSi || itemA.monthSi || "පළමු ඒකකය",
            data: dataA,
            backgroundColor: "rgba(37, 99, 235, 0.9)",
            borderColor: "#60A5FA",
            borderWidth: 1.5,
            borderRadius: 7
          },
          {
            label: itemB.nameSi || itemB.monthSi || "දෙවන ඒකකය",
            data: dataB,
            backgroundColor: "rgba(217, 119, 6, 0.9)",
            borderColor: "#FBBF24",
            borderWidth: 1.5,
            borderRadius: 7
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: "top",
            labels: { color: "#12233f", font: { family: this.defaultFont, size: 12, weight: "bold" }, usePointStyle: true }
          },
          tooltip: this.getTooltipConfig()
        },
        scales: {
          x: { grid: { color: "rgba(18, 35, 63, 0.10)" }, ticks: { color: "#12233f", font: { family: this.defaultFont, size: 11 } } },
          y: { grid: { color: "rgba(18, 35, 63, 0.10)" }, ticks: { color: "#5b6b85" } }
        }
      }
    });
  }

  /**
   * 11. Analytics Deep Dive: Top Divisions Activity & Active Days
   * Royal Blue & Teal Grouped Bars
   */
  renderAnDeepdiveFinChart(divisionsData) {
    if (typeof Chart === "undefined") { console.warn("Chart.js not loaded. Skipping renderAnDeepdiveFinChart"); return; }
    const canvas = document.getElementById("anDeepdiveFinChart");
    if (!this.isCanvasVisible(canvas)) return;
    if (this.anDeepdiveFinChart) this.anDeepdiveFinChart.destroy();

    const data = divisionsData || this.data?.gnDivisions || [];
    if (!data.length) return;

    const sorted = [...data].sort((a, b) => b.totalProjects - a.totalProjects).slice(0, 10);
    const labels = sorted.map(d => d.nameSi);
    const projects = sorted.map(d => d.totalProjects);
    const activeDays = sorted.map(d => d.activeDays || 0);

    this.anDeepdiveFinChart = new Chart(canvas, {
      type: "bar",
      data: {
        labels: labels,
        datasets: [
          {
            label: "ක්‍රියාත්මක කළ වැඩසටහන්",
            data: projects,
            backgroundColor: "rgba(37, 99, 235, 0.9)",
            borderColor: "#60A5FA",
            borderWidth: 1.5,
            borderRadius: 6
          },
          {
            label: "සක්‍රිය දින ගණන",
            data: activeDays,
            backgroundColor: "rgba(13, 148, 136, 0.9)",
            borderColor: "#2DD4BF",
            borderWidth: 1.5,
            borderRadius: 6
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: "top", labels: { color: "#12233f", font: { family: this.defaultFont, size: 11.5, weight: "600" }, usePointStyle: true } },
          tooltip: this.getTooltipConfig()
        },
        scales: {
          x: { grid: { color: "rgba(18, 35, 63, 0.10)" }, ticks: { color: "#12233f", font: { family: this.defaultFont, size: 10.5 } } },
          y: {
            grid: { color: "rgba(18, 35, 63, 0.10)" },
            ticks: { autoSkip: false, color: "#5b6b85" }
          }
        }
      }
    });
  }
}

window.pssCharts = new PssCharts();

/* ==========================================================================
   3D EXTRUDED + CONTINUOUS LIVE ANIMATED CHARTS ENGINE (v1.0)
   Presentation-only Chart.js v4 Plugin — Zero changes to data or calculations
   ========================================================================== */
(function () {
  if (typeof Chart === "undefined") return;

  const reduceMotion = () =>
    typeof window !== "undefined" &&
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const activeLiveCharts = new Set();
  let rafId = null;
  let lastFrame = 0;

  function liveTick(now) {
    rafId = requestAnimationFrame(liveTick);
    if (document.hidden || reduceMotion()) return;
    if (now - lastFrame < 34) return;
    lastFrame = now;
    activeLiveCharts.forEach((chart) => {
      if (!chart || !chart.ctx || !chart.canvas || !chart.canvas.isConnected) {
        activeLiveCharts.delete(chart);
        return;
      }
      const rect = chart.canvas.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0 || rect.bottom < 0 || rect.top > window.innerHeight) {
        return;
      }
      try {
        chart._pssLiveTime = now * 0.001;
        chart.draw();
      } catch (e) {}
    });
  }

  function ensureLoop() {
    if (!rafId && !reduceMotion()) {
      rafId = requestAnimationFrame(liveTick);
    }
  }

  const pss3dLivePlugin = {
    id: "pss3dLivePlugin",

    afterInit(chart) {
      chart._pssLiveTime = performance.now() * 0.001;
      activeLiveCharts.add(chart);
      // ensureLoop();
    },

    beforeDestroy(chart) {
      activeLiveCharts.delete(chart);
    },

    beforeDatasetsDraw(chart) {
      const ctx = chart.ctx;
      const chartType = chart.config.type;
      const isHorizontal = chart.options && chart.options.indexAxis === "y";

      chart.data.datasets.forEach((ds, dsIndex) => {
        const meta = chart.getDatasetMeta(dsIndex);
        if (!meta || meta.hidden) return;
        const type = ds.type || chartType;

        if (type === "bar") {
          const depthX = isHorizontal ? 6 : 7;
          const depthY = isHorizontal ? 6 : 5;
          ctx.save();
          meta.data.forEach((bar) => {
            if (!bar || typeof bar.getProps !== "function") return;
            const { x, y, base, width, height } = bar.getProps(["x", "y", "base", "width", "height"], false);
            if (!isFinite(x) || !isFinite(y) || !isFinite(base)) return;

            if (!isHorizontal) {
              const halfW = (width || 16) / 2;
              const topY = Math.min(y, base);
              const botY = Math.max(y, base);
              const h = botY - topY;
              if (h < 2) return;

              ctx.fillStyle = "rgba(0, 0, 0, 0.28)";
              ctx.fillRect(x - halfW + depthX + 2, topY + 3, width, h);

              ctx.beginPath();
              ctx.moveTo(x + halfW, topY);
              ctx.lineTo(x + halfW + depthX, topY - depthY);
              ctx.lineTo(x + halfW + depthX, botY - depthY);
              ctx.lineTo(x + halfW, botY);
              ctx.closePath();
              ctx.fillStyle = "rgba(8, 16, 28, 0.58)";
              ctx.fill();
              ctx.strokeStyle = "rgba(255, 255, 255, 0.14)";
              ctx.lineWidth = 0.8;
              ctx.stroke();

              ctx.beginPath();
              ctx.moveTo(x - halfW, topY);
              ctx.lineTo(x - halfW + depthX, topY - depthY);
              ctx.lineTo(x + halfW + depthX, topY - depthY);
              ctx.lineTo(x + halfW, topY);
              ctx.closePath();
              ctx.fillStyle = "rgba(255, 255, 255, 0.26)";
              ctx.fill();
            } else {
              const halfH = (height || 14) / 2;
              const leftX = Math.min(x, base);
              const rightX = Math.max(x, base);
              const w = rightX - leftX;
              if (w < 2) return;

              ctx.beginPath();
              ctx.moveTo(leftX, y + halfH);
              ctx.lineTo(leftX + depthX, y + halfH + depthY);
              ctx.lineTo(rightX + depthX, y + halfH + depthY);
              ctx.lineTo(rightX, y + halfH);
              ctx.closePath();
              ctx.fillStyle = "rgba(6, 12, 22, 0.56)";
              ctx.fill();

              ctx.beginPath();
              ctx.moveTo(rightX, y - halfH);
              ctx.lineTo(rightX + depthX, y - halfH + depthY);
              ctx.lineTo(rightX + depthX, y + halfH + depthY);
              ctx.lineTo(rightX, y + halfH);
              ctx.closePath();
              ctx.fillStyle = "rgba(255, 255, 255, 0.22)";
              ctx.fill();
            }
          });
          ctx.restore();
        }

        if (type === "doughnut" || type === "pie") {
          ctx.save();
          const layers = 9;
          for (let d = layers; d >= 1; d--) {
            meta.data.forEach((arc) => {
              if (!arc || typeof arc.getProps !== "function") return;
              const { x, y, startAngle, endAngle, innerRadius, outerRadius } = arc.getProps(
                ["x", "y", "startAngle", "endAngle", "innerRadius", "outerRadius"],
                false
              );
              if (!isFinite(outerRadius) || outerRadius <= 0 || endAngle <= startAngle) return;
              ctx.beginPath();
              ctx.arc(x, y + d * 1.35, outerRadius, startAngle, endAngle);
              if (innerRadius > 0) {
                ctx.arc(x, y + d * 1.35, innerRadius, endAngle, startAngle, true);
              } else {
                ctx.lineTo(x, y + d * 1.35);
              }
              ctx.closePath();
              ctx.fillStyle = d === layers ? "rgba(0, 0, 0, 0.36)" : "rgba(10, 18, 28, 0.42)";
              ctx.fill();
            });
          }
          ctx.restore();
        }
      });
    },

    afterDatasetsDraw(chart) {
      const ctx = chart.ctx;
      const t = chart._pssLiveTime || performance.now() * 0.001;
      const chartType = chart.config.type;
      const isHorizontal = chart.options && chart.options.indexAxis === "y";

      chart.data.datasets.forEach((ds, dsIndex) => {
        const meta = chart.getDatasetMeta(dsIndex);
        if (!meta || meta.hidden) return;
        const type = ds.type || chartType;

        if (type === "bar") {
          ctx.save();
          const count = meta.data.length || 1;
          const spotlightIdx = Math.floor((t * 0.55) % count);
          meta.data.forEach((bar, i) => {
            if (!bar || typeof bar.getProps !== "function") return;
            const { x, y, base, width, height } = bar.getProps(["x", "y", "base", "width", "height"], false);
            if (!isFinite(x) || !isFinite(y) || !isFinite(base)) return;

            if (!isHorizontal) {
              const halfW = (width || 16) / 2;
              const topY = Math.min(y, base);
              const botY = Math.max(y, base);
              const h = botY - topY;
              if (h < 4) return;

              const phase = (t * 0.75 - i * 0.14) % 1;
              const p = phase < 0 ? phase + 1 : phase;
              const bandY = botY - p * h;
              const grad = ctx.createLinearGradient(0, bandY - 22, 0, bandY + 22);
              grad.addColorStop(0, "rgba(255, 255, 255, 0)");
              grad.addColorStop(0.5, "rgba(255, 255, 255, 0.22)");
              grad.addColorStop(1, "rgba(255, 255, 255, 0)");
              ctx.save();
              ctx.beginPath();
              ctx.rect(x - halfW, topY, width, h);
              ctx.clip();
              ctx.fillStyle = grad;
              ctx.fillRect(x - halfW, bandY - 22, width, 44);
              ctx.restore();

              if (i === spotlightIdx) {
                const glowAlpha = 0.45 + 0.35 * Math.sin(t * 4);
                ctx.fillStyle = `rgba(73, 197, 214, ${glowAlpha.toFixed(2)})`;
                ctx.fillRect(x - halfW, topY, width, 3);
              }
            } else {
              const halfH = (height || 14) / 2;
              const leftX = Math.min(x, base);
              const rightX = Math.max(x, base);
              const w = rightX - leftX;
              if (w < 6) return;

              const phase = (t * 0.65 - i * 0.12) % 1;
              const p = phase < 0 ? phase + 1 : phase;
              const bandX = leftX + p * w;
              const grad = ctx.createLinearGradient(bandX - 24, 0, bandX + 24, 0);
              grad.addColorStop(0, "rgba(255, 255, 255, 0)");
              grad.addColorStop(0.5, "rgba(255, 255, 255, 0.22)");
              grad.addColorStop(1, "rgba(255, 255, 255, 0)");
              ctx.save();
              ctx.beginPath();
              ctx.rect(leftX, y - halfH, w, height);
              ctx.clip();
              ctx.fillStyle = grad;
              ctx.fillRect(bandX - 24, y - halfH, 48, height);
              ctx.restore();
            }
          });
          ctx.restore();
        }

        if (type === "line" && meta.data.length >= 2) {
          const pts = meta.data.filter((pt) => pt && isFinite(pt.x) && isFinite(pt.y));
          if (pts.length >= 2) {
            ctx.save();
            const progress = (t * 0.22) % 1;
            const totalSegs = pts.length - 1;
            const exact = progress * totalSegs;
            const idx = Math.min(Math.floor(exact), totalSegs - 1);
            const localT = exact - idx;
            const px = pts[idx].x + (pts[idx + 1].x - pts[idx].x) * localT;
            const py = pts[idx].y + (pts[idx + 1].y - pts[idx].y) * localT;

            const cometGrad = ctx.createRadialGradient(px, py, 1, px, py, 12);
            cometGrad.addColorStop(0, "rgba(248, 250, 252, 0.98)");
            cometGrad.addColorStop(0.45, "rgba(73, 197, 214, 0.72)");
            cometGrad.addColorStop(1, "rgba(73, 197, 214, 0)");
            ctx.fillStyle = cometGrad;
            ctx.beginPath();
            ctx.arc(px, py, 12, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = "#12233f";
            ctx.beginPath();
            ctx.arc(px, py, 3.6, 0, Math.PI * 2);
            ctx.fill();

            const lastPt = pts[pts.length - 1];
            const ringPhase = (t * 0.85) % 1;
            const ringR = 5 + ringPhase * 14;
            const ringAlpha = (1 - ringPhase) * 0.65;
            ctx.strokeStyle = `rgba(32, 164, 119, ${ringAlpha.toFixed(2)})`;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(lastPt.x, lastPt.y, ringR, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
          }
        }

        if ((type === "doughnut" || type === "pie") && meta.data.length > 0) {
          const firstArc = meta.data[0];
          if (firstArc && typeof firstArc.getProps === "function") {
            const { x, y, innerRadius, outerRadius } = firstArc.getProps(
              ["x", "y", "innerRadius", "outerRadius"],
              false
            );
            if (isFinite(outerRadius) && outerRadius > 10) {
              ctx.save();
              const sweepStart = (t * 0.65) % (Math.PI * 2);
              const sweepLen = 0.75;
              const midR = innerRadius > 0 ? (innerRadius + outerRadius) * 0.5 : outerRadius * 0.72;
              const bandW = innerRadius > 0 ? Math.max(4, (outerRadius - innerRadius) * 0.28) : 10;

              ctx.beginPath();
              ctx.arc(x, y, midR, sweepStart, sweepStart + sweepLen);
              ctx.strokeStyle = "rgba(255, 255, 255, 0.24)";
              ctx.lineWidth = bandW;
              ctx.lineCap = "round";
              ctx.stroke();

              ctx.beginPath();
              ctx.arc(x, y, outerRadius - 1.5, -Math.PI * 0.82, -Math.PI * 0.18);
              ctx.strokeStyle = "rgba(255, 255, 255, 0.34)";
              ctx.lineWidth = 2;
              ctx.lineCap = "round";
              ctx.stroke();
              ctx.restore();
            }
          }
        }
      });
    }
  };

  // Chart.register(pss3dLivePlugin);
})();
