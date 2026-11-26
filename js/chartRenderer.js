// =========================================================================
// GeoOptima - js/chartRenderer.js
// Visualisasi Grafik 2D Kurva Optimasi Berbasis Chart.js
// =========================================================================
    // =========================================================================
    // 9. VISUALISASI GRAFIK 2D (CHART.JS)
    // =========================================================================
    function renderBoxOptimizationChart(opt) {
      const ctx = document.getElementById('opt-box-chart').getContext('2d');
      if (boxChartInstance) boxChartInstance.destroy();

      const steps = 60;
      const labels = [];
      const dataCurve = [];
      const dataOptPoint = [];

      let closestIdx = 0;
      let minDiff = Infinity;

      for (let i = 0; i <= steps; i++) {
        const x = (opt.xMaxDomain * i) / steps;
        const v = Math.max(0, x * (opt.P - 2 * x) * (opt.L - 2 * x));
        labels.push(x.toFixed(2));
        dataCurve.push(v);
        if (Math.abs(x - opt.xOpt) < minDiff) {
          minDiff = Math.abs(x - opt.xOpt);
          closestIdx = i;
        }
      }

      for (let i = 0; i <= steps; i++) {
        dataOptPoint.push(i === closestIdx ? opt.vMax : null);
      }
      labels[closestIdx] = opt.xOpt.toFixed(2);

      boxChartInstance = new Chart(ctx, {
        type: 'line',
        data: {
          labels,
          datasets: [
            {
              label: 'Titik Maksimum Optimal',
              data: dataOptPoint,
              borderColor: '#10B981',
              backgroundColor: '#10B981',
              pointRadius: 7,
              pointHoverRadius: 9,
              showLine: false
            },
            {
              label: 'Volume V(x) (cm³)',
              data: dataCurve,
              borderColor: '#2563EB',
              backgroundColor: 'rgba(37, 99, 235, 0.1)',
              borderWidth: 2.5,
              fill: true,
              tension: 0.35,
              pointRadius: 0
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          interaction: { mode: 'index', intersect: false },
          plugins: {
            legend: { position: 'top', labels: { boxWidth: 12, font: { size: 11, family: 'Inter' } } },
            tooltip: {
              callbacks: {
                title: (items) => `Potongan x = ${items[0].label} cm`,
                label: (item) => `${item.dataset.label}: ${formatNum(item.parsed.y)} cm³`
              }
            }
          },
          scales: {
            x: {
              title: { display: true, text: 'Ukuran Potongan x (cm)', font: { size: 11, weight: 'bold' } },
              ticks: { maxTicksLimit: 8, font: { size: 10 } },
              grid: { display: false }
            },
            y: {
              title: { display: true, text: 'Volume V(x) (cm³)', font: { size: 11, weight: 'bold' } },
              ticks: { font: { size: 10 } },
              beginAtZero: true
            }
          }
        }
      });
    }

    function renderCylinderOptimizationChart(opt) {
      const ctx = document.getElementById('opt-cyl-chart').getContext('2d');
      if (cylChartInstance) cylChartInstance.destroy();

      const steps = 60;
      const labels = [];
      const dataCurve = [];
      const dataOptPoint = [];

      let closestIdx = 0;
      let minDiff = Infinity;

      for (let i = 0; i <= steps; i++) {
        const r = (opt.rMaxDomain * i) / steps;
        const v = Math.max(0, (opt.A * r) / 2 - Math.PI * Math.pow(r, 3));
        labels.push(r.toFixed(2));
        dataCurve.push(v);
        if (Math.abs(r - opt.rOpt) < minDiff) {
          minDiff = Math.abs(r - opt.rOpt);
          closestIdx = i;
        }
      }

      for (let i = 0; i <= steps; i++) {
        dataOptPoint.push(i === closestIdx ? opt.vMax : null);
      }
      labels[closestIdx] = opt.rOpt.toFixed(2);

      cylChartInstance = new Chart(ctx, {
        type: 'line',
        data: {
          labels,
          datasets: [
            {
              label: 'Titik Maksimum Optimal',
              data: dataOptPoint,
              borderColor: '#10B981',
              backgroundColor: '#10B981',
              pointRadius: 7,
              pointHoverRadius: 9,
              showLine: false
            },
            {
              label: 'Volume V(r) (cm³)',
              data: dataCurve,
              borderColor: '#2563EB',
              backgroundColor: 'rgba(37, 99, 235, 0.1)',
              borderWidth: 2.5,
              fill: true,
              tension: 0.35,
              pointRadius: 0
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          interaction: { mode: 'index', intersect: false },
          plugins: {
            legend: { position: 'top', labels: { boxWidth: 12, font: { size: 11, family: 'Inter' } } },
            tooltip: {
              callbacks: {
                title: (items) => `Jari-jari r = ${items[0].label} cm`,
                label: (item) => `${item.dataset.label}: ${formatNum(item.parsed.y)} cm³`
              }
            }
          },
          scales: {
            x: {
              title: { display: true, text: 'Jari-jari Tabung r (cm)', font: { size: 11, weight: 'bold' } },
              ticks: { maxTicksLimit: 8, font: { size: 10 } },
              grid: { display: false }
            },
            y: {
              title: { display: true, text: 'Volume V(r) (cm³)', font: { size: 11, weight: 'bold' } },
              ticks: { font: { size: 10 } },
              beginAtZero: true
            }
          }
        }
      });
    }

