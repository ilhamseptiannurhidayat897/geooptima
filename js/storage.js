// =========================================================================
// GeoOptima - js/storage.js
// Pengelolaan State & Penyimpanan Browser (localStorage) serta Seed Data
// =========================================================================
    // =========================================================================
    // 1. KONSTANTA STORAGE & SEED DATA BAWAAN
    // =========================================================================
    const STORAGE_KEYS = {
      CONTAINERS: 'geooptima_containers',
      ITEMS: 'geooptima_items',
      HISTORY: 'geooptima_history'
    };

    const SEED_CONTAINERS = [
      {
        id: 'cnt_001',
        name: 'Kardus A',
        shape: 'balok',
        dimensions: { length: 40, width: 30, height: 25 },
        volume: 30000,
        createdAt: '2026-11-26T10:00:00Z'
      }
    ];

    const SEED_ITEMS = [
      {
        id: 'itm_001',
        name: 'Botol Minum',
        shape: 'tabung',
        dimensions: { diameter: 6, radius: 3, height: 20 },
        volume: Number((Math.PI * 3 * 3 * 20).toFixed(2)), // 565.49
        createdAt: '2026-11-26T10:05:00Z'
      }
    ];

    const SEED_HISTORY = [
      {
        id: 'his_001',
        type: 'optimasi',
        title: 'Optimasi Kardus Tanpa Tutup (40×30 cm)',
        summary: 'x optimal = 5,66 cm | V max = 3.032,30 cm³',
        details: {
          kasus: 'Kardus Tanpa Tutup',
          panjangKarton: '40 cm',
          lebarKarton: '30 cm',
          xOptimal: '5,66 cm',
          dimensiAkhir: '28,69 × 18,69 × 5,66 cm',
          volumeMaksimum: '3.032,30 cm³',
          ujiTurunanKedua: "V''(5,66) = -144,22 < 0 (Terbukti Maksimum)"
        },
        timestamp: '2026-11-26T10:15:00Z'
      }
    ];

    // =========================================================================
    // 2. UTILITAS FORMAT ANGKA, NOTIFIKASI TOAST & MODAL KONFIRMASI
    // =========================================================================
    function formatNum(num, decimals = 2) {
      if (num === null || num === undefined || isNaN(num)) return '0,00';
      return Number(num).toLocaleString('id-ID', {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals
      });
    }

    function formatDateID(isoString) {
      try {
        const date = new Date(isoString);
        return date.toLocaleString('id-ID', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        });
      } catch (e) {
        return isoString;
      }
    }

    function showToast(message, type = 'success') {
      const container = document.getElementById('toast-container');
      const toast = document.createElement('div');
      const styles = {
        success: 'bg-emerald-600 text-white border-emerald-700',
        info: 'bg-brand-600 text-white border-brand-700',
        error: 'bg-rose-600 text-white border-rose-700'
      };
      toast.className = `pointer-events-auto flex items-center justify-between gap-3 px-4 py-3 rounded-xl shadow-lg border text-xs sm:text-sm font-semibold transition-all duration-300 transform translate-y-0 opacity-100 ${styles[type] || styles.info}`;
      toast.innerHTML = `<span>${message}</span>`;
      container.appendChild(toast);
      setTimeout(() => {
        toast.classList.add('opacity-0', '-translate-y-2');
        setTimeout(() => toast.remove(), 300);
      }, 3200);
    }

    let confirmCallback = null;
    function showConfirmModal(title, message, onConfirm) {
      document.getElementById('confirm-title').textContent = title;
      document.getElementById('confirm-message').textContent = message;
      confirmCallback = onConfirm;
      const modal = document.getElementById('confirm-modal');
      modal.classList.remove('hidden');
      modal.classList.add('flex');
    }

    function closeConfirmModal() {
      const modal = document.getElementById('confirm-modal');
      modal.classList.add('hidden');
      modal.classList.remove('flex');
      confirmCallback = null;
    }

    document.getElementById('confirm-cancel-btn').addEventListener('click', closeConfirmModal);
    document.getElementById('confirm-ok-btn').addEventListener('click', () => {
      if (typeof confirmCallback === 'function') confirmCallback();
      closeConfirmModal();
    });

    function openDetailModal(title, detailsObj) {
      document.getElementById('detail-modal-title').textContent = title;
      const body = document.getElementById('detail-modal-body');
      body.innerHTML = Object.entries(detailsObj).map(([key, val]) => {
        const label = key.replace(/([A-Z])/g, ' $1').replace(/^./, s => s.toUpperCase());
        return `
          <div class="flex justify-between items-start gap-4 py-2 border-b border-slate-100 last:border-0">
            <span class="text-slate-500 font-medium text-xs">${label}</span>
            <span class="text-slate-900 font-semibold text-xs text-right font-mono">${val}</span>
          </div>
        `;
      }).join('');
      const modal = document.getElementById('detail-modal');
      modal.classList.remove('hidden');
      modal.classList.add('flex');
    }

    function closeDetailModal() {
      const modal = document.getElementById('detail-modal');
      modal.classList.add('hidden');
      modal.classList.remove('flex');
    }

    function renderKaTeXInElement(el) {
      if (window.renderMathInElement && el) {
        renderMathInElement(el, {
          delimiters: [
            { left: '$$', right: '$$', display: true },
            { left: '$', right: '$', display: false }
          ],
          throwOnError: false
        });
      }
    }

    // =========================================================================
    // 3. MODUL PENYIMPANAN (localStorage)
    // =========================================================================
    function initStorage() {
      if (!localStorage.getItem(STORAGE_KEYS.CONTAINERS)) {
        localStorage.setItem(STORAGE_KEYS.CONTAINERS, JSON.stringify(SEED_CONTAINERS));
      }
      if (!localStorage.getItem(STORAGE_KEYS.ITEMS)) {
        localStorage.setItem(STORAGE_KEYS.ITEMS, JSON.stringify(SEED_ITEMS));
      }
      if (!localStorage.getItem(STORAGE_KEYS.HISTORY)) {
        localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(SEED_HISTORY));
      }
    }

    function getContainers() {
      try { return JSON.parse(localStorage.getItem(STORAGE_KEYS.CONTAINERS)) || []; }
      catch { return []; }
    }
    function saveContainers(list) {
      localStorage.setItem(STORAGE_KEYS.CONTAINERS, JSON.stringify(list));
      updateDashboardStats();
    }

    function getItems() {
      try { return JSON.parse(localStorage.getItem(STORAGE_KEYS.ITEMS)) || []; }
      catch { return []; }
    }
    function saveItems(list) {
      localStorage.setItem(STORAGE_KEYS.ITEMS, JSON.stringify(list));
      updateDashboardStats();
    }

    function getHistory() {
      try { return JSON.parse(localStorage.getItem(STORAGE_KEYS.HISTORY)) || []; }
      catch { return []; }
    }
    function saveHistory(list) {
      localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(list));
      updateDashboardStats();
    }
    function addHistoryEntry(entry) {
      const list = getHistory();
      list.unshift({
        id: 'his_' + Date.now(),
        timestamp: new Date().toISOString(),
        ...entry
      });
      saveHistory(list);
    }
