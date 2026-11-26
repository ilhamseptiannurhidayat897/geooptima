// =========================================================================
// GeoOptima - js/app.js
// Alur Navigasi SPA, Pengendali UI, dan Event Handlers
// =========================================================================


    // =========================================================================
    // 4. NAVIGASI SPA & SIDEBAR RESPONSIF
    // =========================================================================
    let currentPage = 'dashboard';

    function toggleSidebar(open) {
      const sidebar = document.getElementById('sidebar');
      const backdrop = document.getElementById('sidebar-backdrop');
      if (open) {
        sidebar.classList.remove('-translate-x-full');
        backdrop.classList.remove('hidden');
      } else {
        sidebar.classList.add('-translate-x-full');
        backdrop.classList.add('hidden');
      }
    }

    document.getElementById('mobile-menu-btn').addEventListener('click', () => toggleSidebar(true));

    function navigateTo(pageId) {
      // Bersihkan Three.js scene dari halaman sebelumnya agar tidak terjadi memory leak
      if (currentPage === 'simulation' && pageId !== 'simulation') {
        disposeThreeInstance('sim');
      }
      if (currentPage === 'optimization' && pageId !== 'optimization') {
        disposeThreeInstance('optBox');
        disposeThreeInstance('optCyl');
      }

      currentPage = pageId;

      // Sembunyikan semua section, tampilkan yang aktif
      document.querySelectorAll('.page-section').forEach(sec => sec.classList.add('hidden'));
      const target = document.getElementById(`page-${pageId}`);
      if (target) target.classList.remove('hidden');

      // Update style menu aktif
      document.querySelectorAll('.nav-item').forEach(btn => {
        const isActive = btn.dataset.page === pageId;
        btn.className = isActive
          ? 'nav-item w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition text-left bg-brand-50 text-brand-700 border border-brand-100'
          : 'nav-item w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition text-left text-slate-600 hover:bg-slate-100 hover:text-slate-900';
      });

      toggleSidebar(false);

      // Inisialisasi konten spesifik halaman
      if (pageId === 'dashboard') {
        updateDashboardStats();
        renderKaTeXInElement(target);
      } else if (pageId === 'containers') {
        renderContainersList();
        renderKaTeXInElement(target);
      } else if (pageId === 'items') {
        renderItemsList();
        renderKaTeXInElement(target);
      } else if (pageId === 'simulation') {
        populateSimulationDropdowns();
        runCapacitySimulation();
      } else if (pageId === 'optimization') {
        if (activeOptCase === 'box') {
          calculateBoxOptimization();
        } else {
          calculateCylinderOptimization();
        }
      } else if (pageId === 'history') {
        renderHistoryList();
      }
    }

    document.querySelectorAll('.nav-item').forEach(btn => {
      btn.addEventListener('click', () => navigateTo(btn.dataset.page));
    });

    function updateDashboardStats() {
      document.getElementById('stat-containers').textContent = getContainers().length;
      document.getElementById('stat-items').textContent = getItems().length;
      document.getElementById('stat-history').textContent = getHistory().length;
    }

    // =========================================================================
    // 5. MANAJEMEN WADAH (CRUD)
    // =========================================================================
    function toggleContainerFields() {
      const shape = document.querySelector('input[name="container-shape"]:checked').value;
      const balokDiv = document.getElementById('container-balok-fields');
      const tabungDiv = document.getElementById('container-tabung-fields');
      if (shape === 'balok') {
        balokDiv.classList.remove('hidden');
        balokDiv.classList.add('grid');
        tabungDiv.classList.add('hidden');
        tabungDiv.classList.remove('grid');
      } else {
        tabungDiv.classList.remove('hidden');
        tabungDiv.classList.add('grid');
        balokDiv.classList.add('hidden');
        balokDiv.classList.remove('grid');
      }
      updateContainerPreview();
    }

    function updateContainerPreview() {
      const shape = document.querySelector('input[name="container-shape"]:checked').value;
      let vol = 0;
      if (shape === 'balok') {
        const p = parseFloat(document.getElementById('container-length').value) || 0;
        const l = parseFloat(document.getElementById('container-width').value) || 0;
        const t = parseFloat(document.getElementById('container-height-balok').value) || 0;
        if (p > 0 && l > 0 && t > 0) vol = p * l * t;
      } else {
        const d = parseFloat(document.getElementById('container-diameter').value) || 0;
        const t = parseFloat(document.getElementById('container-height-tabung').value) || 0;
        const r = d > 0 ? d / 2 : 0;
        document.getElementById('container-radius-hint').textContent = `${formatNum(r)} cm`;
        if (r > 0 && t > 0) vol = Math.PI * r * r * t;
      }
      document.getElementById('container-volume-preview').textContent = `${formatNum(vol)} cm³`;
    }

    document.getElementById('container-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const id = document.getElementById('container-id').value;
      const name = document.getElementById('container-name').value.trim();
      const shape = document.querySelector('input[name="container-shape"]:checked').value;

      if (!name) {
        showToast('Nama wadah wajib diisi.', 'error');
        return;
      }

      let dimensions = {};
      let volume = 0;

      if (shape === 'balok') {
        const length = parseFloat(document.getElementById('container-length').value);
        const width = parseFloat(document.getElementById('container-width').value);
        const height = parseFloat(document.getElementById('container-height-balok').value);
        if (!(length > 0 && width > 0 && height > 0)) {
          showToast('Semua dimensi balok harus angka positif lebih dari 0.', 'error');
          return;
        }
        dimensions = { length, width, height };
        volume = Number((length * width * height).toFixed(2));
      } else {
        const diameter = parseFloat(document.getElementById('container-diameter').value);
        const height = parseFloat(document.getElementById('container-height-tabung').value);
        if (!(diameter > 0 && height > 0)) {
          showToast('Diameter dan tinggi tabung harus angka positif lebih dari 0.', 'error');
          return;
        }
        const radius = Number((diameter / 2).toFixed(4));
        dimensions = { diameter, radius, height };
        volume = Number((Math.PI * radius * radius * height).toFixed(2));
      }

      const list = getContainers();
      if (id) {
        const idx = list.findIndex(c => c.id === id);
        if (idx !== -1) {
          list[idx] = { ...list[idx], name, shape, dimensions, volume };
          showToast(`Wadah "${name}" berhasil diperbarui.`);
        }
      } else {
        list.push({
          id: 'cnt_' + Date.now(),
          name,
          shape,
          dimensions,
          volume,
          createdAt: new Date().toISOString()
        });
        showToast(`Wadah "${name}" berhasil ditambahkan.`);
      }

      saveContainers(list);
      resetContainerForm();
      renderContainersList();
    });

    function editContainer(id) {
      const c = getContainers().find(item => item.id === id);
      if (!c) return;
      document.getElementById('container-id').value = c.id;
      document.getElementById('container-name').value = c.name;
      document.querySelector(`input[name="container-shape"][value="${c.shape}"]`).checked = true;
      toggleContainerFields();

      if (c.shape === 'balok') {
        document.getElementById('container-length').value = c.dimensions.length;
        document.getElementById('container-width').value = c.dimensions.width;
        document.getElementById('container-height-balok').value = c.dimensions.height;
      } else {
        document.getElementById('container-diameter').value = c.dimensions.diameter;
        document.getElementById('container-height-tabung').value = c.dimensions.height;
      }
      updateContainerPreview();
      document.getElementById('container-form-title').textContent = 'Edit Data Wadah';
      document.getElementById('container-submit-btn').textContent = 'Perbarui Wadah';
      document.getElementById('container-cancel-edit').classList.remove('hidden');
    }

    function resetContainerForm() {
      document.getElementById('container-form').reset();
      document.getElementById('container-id').value = '';
      document.querySelector('input[name="container-shape"][value="balok"]').checked = true;
      toggleContainerFields();
      document.getElementById('container-form-title').textContent = 'Tambah Wadah Baru';
      document.getElementById('container-submit-btn').textContent = 'Simpan Wadah';
      document.getElementById('container-cancel-edit').classList.add('hidden');
    }

    function deleteContainer(id) {
      const c = getContainers().find(item => item.id === id);
      if (!c) return;
      showConfirmModal('Hapus Wadah', `Apakah Anda yakin ingin menghapus wadah "${c.name}"?`, () => {
        const filtered = getContainers().filter(item => item.id !== id);
        saveContainers(filtered);
        renderContainersList();
        showToast(`Wadah "${c.name}" dihapus.`, 'info');
      });
    }

    function renderContainersList() {
      const containerEl = document.getElementById('containers-list');
      const list = getContainers();
      if (list.length === 0) {
        containerEl.innerHTML = `
          <div class="bg-white rounded-2xl border border-dashed border-slate-300 p-8 text-center">
            <p class="text-sm font-semibold text-slate-700">Belum ada data wadah tersimpan.</p>
            <p class="text-xs text-slate-500 mt-1">Gunakan formulir di samping untuk menambahkan wadah Balok atau Tabung.</p>
          </div>`;
        return;
      }

      containerEl.innerHTML = list.map(c => {
        const isBalok = c.shape === 'balok';
        const dimText = isBalok
          ? `Panjang: ${formatNum(c.dimensions.length)} cm × Lebar: ${formatNum(c.dimensions.width)} cm × Tinggi: ${formatNum(c.dimensions.height)} cm`
          : `Diameter: ${formatNum(c.dimensions.diameter)} cm (r = ${formatNum(c.dimensions.radius)} cm) × Tinggi: ${formatNum(c.dimensions.height)} cm`;
        return `
          <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-brand-300 transition">
            <div class="space-y-1">
              <div class="flex items-center gap-2">
                <h4 class="font-bold text-slate-900 text-base">${c.name}</h4>
                <span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase ${isBalok ? 'bg-blue-50 text-brand-700' : 'bg-indigo-50 text-indigo-700'}">${c.shape}</span>
              </div>
              <p class="text-xs text-slate-500">${dimText}</p>
              <p class="text-xs font-semibold text-slate-700 pt-1">Volume Total: <span class="font-mono text-brand-600 font-bold">${formatNum(c.volume)} cm³</span></p>
            </div>
            <div class="flex items-center gap-2 self-end sm:self-center">
              <button onclick="editContainer('${c.id}')" class="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition">Edit</button>
              <button onclick="deleteContainer('${c.id}')" class="px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-semibold transition">Hapus</button>
            </div>
          </div>
        `;
      }).join('');
    }

    // =========================================================================
    // 6. MANAJEMEN BARANG (CRUD)
    // =========================================================================
    function toggleItemFields() {
      const shape = document.querySelector('input[name="item-shape"]:checked').value;
      const balokDiv = document.getElementById('item-balok-fields');
      const tabungDiv = document.getElementById('item-tabung-fields');
      if (shape === 'balok') {
        balokDiv.classList.remove('hidden');
        balokDiv.classList.add('grid');
        tabungDiv.classList.add('hidden');
        tabungDiv.classList.remove('grid');
      } else {
        tabungDiv.classList.remove('hidden');
        tabungDiv.classList.add('grid');
        balokDiv.classList.add('hidden');
        balokDiv.classList.remove('grid');
      }
      updateItemPreview();
    }

    function updateItemPreview() {
      const shape = document.querySelector('input[name="item-shape"]:checked').value;
      let vol = 0;
      if (shape === 'balok') {
        const p = parseFloat(document.getElementById('item-length').value) || 0;
        const l = parseFloat(document.getElementById('item-width').value) || 0;
        const t = parseFloat(document.getElementById('item-height-balok').value) || 0;
        if (p > 0 && l > 0 && t > 0) vol = p * l * t;
      } else {
        const d = parseFloat(document.getElementById('item-diameter').value) || 0;
        const t = parseFloat(document.getElementById('item-height-tabung').value) || 0;
        const r = d > 0 ? d / 2 : 0;
        document.getElementById('item-radius-hint').textContent = `${formatNum(r)} cm`;
        if (r > 0 && t > 0) vol = Math.PI * r * r * t;
      }
      document.getElementById('item-volume-preview').textContent = `${formatNum(vol)} cm³`;
    }

    document.getElementById('item-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const id = document.getElementById('item-id').value;
      const name = document.getElementById('item-name').value.trim();
      const shape = document.querySelector('input[name="item-shape"]:checked').value;

      if (!name) {
        showToast('Nama barang wajib diisi.', 'error');
        return;
      }

      let dimensions = {};
      let volume = 0;

      if (shape === 'balok') {
        const length = parseFloat(document.getElementById('item-length').value);
        const width = parseFloat(document.getElementById('item-width').value);
        const height = parseFloat(document.getElementById('item-height-balok').value);
        if (!(length > 0 && width > 0 && height > 0)) {
          showToast('Semua dimensi barang balok harus angka positif lebih dari 0.', 'error');
          return;
        }
        dimensions = { length, width, height };
        volume = Number((length * width * height).toFixed(2));
      } else {
        const diameter = parseFloat(document.getElementById('item-diameter').value);
        const height = parseFloat(document.getElementById('item-height-tabung').value);
        if (!(diameter > 0 && height > 0)) {
          showToast('Diameter dan tinggi barang tabung harus angka positif lebih dari 0.', 'error');
          return;
        }
        const radius = Number((diameter / 2).toFixed(4));
        dimensions = { diameter, radius, height };
        volume = Number((Math.PI * radius * radius * height).toFixed(2));
      }

      const list = getItems();
      if (id) {
        const idx = list.findIndex(i => i.id === id);
        if (idx !== -1) {
          list[idx] = { ...list[idx], name, shape, dimensions, volume };
          showToast(`Barang "${name}" berhasil diperbarui.`);
        }
      } else {
        list.push({
          id: 'itm_' + Date.now(),
          name,
          shape,
          dimensions,
          volume,
          createdAt: new Date().toISOString()
        });
        showToast(`Barang "${name}" berhasil ditambahkan.`);
      }

      saveItems(list);
      resetItemForm();
      renderItemsList();
    });

    function editItem(id) {
      const itm = getItems().find(item => item.id === id);
      if (!itm) return;
      document.getElementById('item-id').value = itm.id;
      document.getElementById('item-name').value = itm.name;
      document.querySelector(`input[name="item-shape"][value="${itm.shape}"]`).checked = true;
      toggleItemFields();

      if (itm.shape === 'balok') {
        document.getElementById('item-length').value = itm.dimensions.length;
        document.getElementById('item-width').value = itm.dimensions.width;
        document.getElementById('item-height-balok').value = itm.dimensions.height;
      } else {
        document.getElementById('item-diameter').value = itm.dimensions.diameter;
        document.getElementById('item-height-tabung').value = itm.dimensions.height;
      }
      updateItemPreview();
      document.getElementById('item-form-title').textContent = 'Edit Data Barang';
      document.getElementById('item-submit-btn').textContent = 'Perbarui Barang';
      document.getElementById('item-cancel-edit').classList.remove('hidden');
    }

    function resetItemForm() {
      document.getElementById('item-form').reset();
      document.getElementById('item-id').value = '';
      document.querySelector('input[name="item-shape"][value="tabung"]').checked = true;
      toggleItemFields();
      document.getElementById('item-form-title').textContent = 'Tambah Barang Baru';
      document.getElementById('item-submit-btn').textContent = 'Simpan Barang';
      document.getElementById('item-cancel-edit').classList.add('hidden');
    }

    function deleteItem(id) {
      const itm = getItems().find(item => item.id === id);
      if (!itm) return;
      showConfirmModal('Hapus Barang', `Apakah Anda yakin ingin menghapus barang "${itm.name}"?`, () => {
        const filtered = getItems().filter(item => item.id !== id);
        saveItems(filtered);
        renderItemsList();
        showToast(`Barang "${itm.name}" dihapus.`, 'info');
      });
    }

    function renderItemsList() {
      const listEl = document.getElementById('items-list');
      const list = getItems();
      if (list.length === 0) {
        listEl.innerHTML = `
          <div class="bg-white rounded-2xl border border-dashed border-slate-300 p-8 text-center">
            <p class="text-sm font-semibold text-slate-700">Belum ada data barang tersimpan.</p>
            <p class="text-xs text-slate-500 mt-1">Gunakan formulir di samping untuk menambahkan unit barang.</p>
          </div>`;
        return;
      }

      listEl.innerHTML = list.map(itm => {
        const isBalok = itm.shape === 'balok';
        const dimText = isBalok
          ? `Panjang: ${formatNum(itm.dimensions.length)} cm × Lebar: ${formatNum(itm.dimensions.width)} cm × Tinggi: ${formatNum(itm.dimensions.height)} cm`
          : `Diameter: ${formatNum(itm.dimensions.diameter)} cm (r = ${formatNum(itm.dimensions.radius)} cm) × Tinggi: ${formatNum(itm.dimensions.height)} cm`;
        return `
          <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-indigo-300 transition">
            <div class="space-y-1">
              <div class="flex items-center gap-2">
                <h4 class="font-bold text-slate-900 text-base">${itm.name}</h4>
                <span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase ${isBalok ? 'bg-blue-50 text-brand-700' : 'bg-indigo-50 text-indigo-700'}">${itm.shape}</span>
              </div>
              <p class="text-xs text-slate-500">${dimText}</p>
              <p class="text-xs font-semibold text-slate-700 pt-1">Volume Unit: <span class="font-mono text-indigo-600 font-bold">${formatNum(itm.volume)} cm³</span></p>
            </div>
            <div class="flex items-center gap-2 self-end sm:self-center">
              <button onclick="editItem('${itm.id}')" class="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition">Edit</button>
              <button onclick="deleteItem('${itm.id}')" class="px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-semibold transition">Hapus</button>
            </div>
          </div>
        `;
      }).join('');
    }

    // =========================================================================
    // 7. ALGORITMA SIMULASI KAPASITAS (GRID PACKING) & VISUALISASI 3D
    // =========================================================================
    let lastSimulationResult = null;

    function populateSimulationDropdowns() {
      const containers = getContainers();
      const items = getItems();
      const cSel = document.getElementById('sim-container-select');
      const iSel = document.getElementById('sim-item-select');

      cSel.innerHTML = containers.length
        ? containers.map(c => `<option value="${c.id}">${c.name} (${c.shape.toUpperCase()} — ${formatNum(c.volume)} cm³)</option>`).join('')
        : '<option value="">-- Tidak ada wadah --</option>';

      iSel.innerHTML = items.length
        ? items.map(i => `<option value="${i.id}">${i.name} (${i.shape.toUpperCase()} — ${formatNum(i.volume)} cm³)</option>`).join('')
        : '<option value="">-- Tidak ada barang --</option>';
    }



    function runCapacitySimulation() {
      const cId = document.getElementById('sim-container-select').value;
      const iId = document.getElementById('sim-item-select').value;
      const container = getContainers().find(c => c.id === cId);
      const item = getItems().find(i => i.id === iId);

      if (!container || !item) {
        showToast('Silakan pastikan data wadah dan barang tersedia.', 'error');
        return;
      }

      const { best, orientations } = computeGridPacking(container, item);
      const count = best.total;
      const vContainer = container.volume;
      const vItem = item.volume;
      const vUsed = Number((count * vItem).toFixed(2));
      const vEmpty = Math.max(0, Number((vContainer - vUsed).toFixed(2)));
      const efficiency = vContainer > 0 ? Math.min(100, (vUsed / vContainer) * 100) : 0;

      lastSimulationResult = {
        container,
        item,
        best,
        orientations,
        count,
        vContainer,
        vItem,
        vUsed,
        vEmpty,
        efficiency
      };

      // Update DOM Output
      document.getElementById('sim-res-count').textContent = count;
      document.getElementById('sim-res-efficiency-badge').textContent = `${formatNum(efficiency)}% Terpakai`;
      document.getElementById('sim-res-orientation').textContent = best.total > 0
        ? `${best.label} → ${best.total} unit`
        : 'Barang tidak muat secara geometris di dalam wadah ini.';

      document.getElementById('sim-res-v-container').textContent = `${formatNum(vContainer)} cm³`;
      document.getElementById('sim-res-v-item').textContent = `${formatNum(vItem)} cm³`;
      document.getElementById('sim-res-v-used').textContent = `${formatNum(vUsed)} cm³`;
      document.getElementById('sim-res-v-empty').textContent = `${formatNum(vEmpty)} cm³`;
      document.getElementById('sim-res-percent-text').textContent = `${formatNum(efficiency)}%`;
      document.getElementById('sim-res-progress-bar').style.width = `${efficiency.toFixed(1)}%`;

      // Render Daftar Perbandingan Orientasi
      document.getElementById('sim-orientations-list').innerHTML = orientations.map((o, idx) => `
        <div class="flex items-center justify-between px-3 py-2 rounded-lg ${idx === 0 && o.total > 0 ? 'bg-emerald-50 border border-emerald-200 text-emerald-900 font-bold' : 'bg-slate-50 text-slate-600'}">
          <span class="truncate pr-2">${o.label}</span>
          <span class="font-mono shrink-0">${o.total} unit</span>
        </div>
      `).join('');

      // Render Visualisasi 3D Susunan Barang dalam Wadah
      renderSimulation3D(container, item, best);
    }

    function saveSimulationToHistory() {
      if (!lastSimulationResult) return;
      const r = lastSimulationResult;
      addHistoryEntry({
        type: 'simulasi',
        title: `Simulasi: ${r.item.name} → ${r.container.name}`,
        summary: `Muat ${r.count} unit | Efisiensi ${formatNum(r.efficiency)}% (${r.best.label})`,
        details: {
          wadah: `${r.container.name} (${r.container.shape})`,
          volumeWadah: `${formatNum(r.vContainer)} cm³`,
          barang: `${r.item.name} (${r.item.shape})`,
          volumeUnit: `${formatNum(r.vItem)} cm³`,
          jumlahMuat: `${r.count} unit`,
          orientasiTerbaik: r.best.label,
          volumeTerpakai: `${formatNum(r.vUsed)} cm³`,
          sisaRuang: `${formatNum(r.vEmpty)} cm³`,
          efisiensiRuang: `${formatNum(r.efficiency)}%`
        }
      });
      showToast('Hasil simulasi kapasitas disimpan ke Riwayat.');
    }

    // =========================================================================
    // 8. MODUL OPTIMASI KALKULUS (KARDUS TANPA TUTUP & TABUNG LUAS TETAP)
    // =========================================================================
    let activeOptCase = 'box';
    let currentBoxOpt = null;
    let currentCylOpt = null;
    let boxChartInstance = null;
    let cylChartInstance = null;

    function switchOptimizationCase(caseName) {
      activeOptCase = caseName;
      const boxDiv = document.getElementById('opt-case-box');
      const cylDiv = document.getElementById('opt-case-cylinder');
      const tabBox = document.getElementById('opt-tab-box');
      const tabCyl = document.getElementById('opt-tab-cyl');

      if (caseName === 'box') {
        disposeThreeInstance('optCyl');
        boxDiv.classList.remove('hidden');
        cylDiv.classList.add('hidden');
        tabBox.className = 'px-4 py-2 rounded-lg text-xs sm:text-sm font-bold transition bg-white text-brand-600 shadow-sm';
        tabCyl.className = 'px-4 py-2 rounded-lg text-xs sm:text-sm font-bold transition text-slate-600 hover:text-slate-900';
        calculateBoxOptimization();
      } else {
        disposeThreeInstance('optBox');
        cylDiv.classList.remove('hidden');
        boxDiv.classList.add('hidden');
        tabCyl.className = 'px-4 py-2 rounded-lg text-xs sm:text-sm font-bold transition bg-white text-brand-600 shadow-sm';
        tabBox.className = 'px-4 py-2 rounded-lg text-xs sm:text-sm font-bold transition text-slate-600 hover:text-slate-900';
        calculateCylinderOptimization();
      }
    }

    // --- STUDI KASUS 1: KARDUS TANPA TUTUP ---
    function calculateBoxOptimization() {
      const P = parseFloat(document.getElementById('opt-box-P').value);
      const L = parseFloat(document.getElementById('opt-box-L').value);

      if (!(P > 0 && L > 0)) return;

      const xMaxDomain = Math.min(P, L) / 2;
      // Koefisien V(x) = 4x^3 - 2(P+L)x^2 + PLx
      // Turunan pertama V'(x) = 12x^2 - 4(P+L)x + PL = 0
      const a = 12;
      const b = -4 * (P + L);
      const c = P * L;
      const discriminant = b * b - 4 * a * c;
      const sqrtD = Math.sqrt(Math.max(0, discriminant));

      const x1 = (-b - sqrtD) / (2 * a);
      const x2 = (-b + sqrtD) / (2 * a);

      // Pilih akar yang berada dalam domain 0 < x < min(P,L)/2
      const xOpt = (x1 > 0 && x1 < xMaxDomain) ? x1 : x2;
      const xRej = (xOpt === x1) ? x2 : x1;

      const pAkhir = P - 2 * xOpt;
      const lAkhir = L - 2 * xOpt;
      const tAkhir = xOpt;
      const vMax = xOpt * pAkhir * lAkhir;

      // Uji Turunan Kedua: V''(x) = 24x - 4(P+L)
      const vDoublePrime = 24 * xOpt - 4 * (P + L);

      currentBoxOpt = { P, L, xMaxDomain, x1, x2, xOpt, xRej, pAkhir, lAkhir, tAkhir, vMax, vDoublePrime };

      // Update UI Ringkasan
      document.getElementById('opt-box-domain').textContent = `0 < x < ${formatNum(xMaxDomain)} cm`;
      document.getElementById('opt-box-xopt').textContent = `${formatNum(xOpt)} cm`;
      document.getElementById('opt-box-vmax').textContent = `${formatNum(vMax)} cm³`;
      document.getElementById('opt-box-dims').textContent = `${formatNum(pAkhir)} × ${formatNum(lAkhir)} × ${formatNum(tAkhir)} cm`;
      document.getElementById('opt-box-xrej').textContent = `x₂ = ${formatNum(xRej)} cm`;

      // Update Slider 3D
      const slider = document.getElementById('opt-box-slider');
      slider.min = (xMaxDomain * 0.02).toFixed(2);
      slider.max = (xMaxDomain * 0.98).toFixed(2);
      slider.step = Math.max(0.01, xMaxDomain / 200).toFixed(2);
      slider.value = xOpt.toFixed(2);
      document.getElementById('opt-box-slider-val').textContent = `${formatNum(xOpt)} cm`;
      document.getElementById('opt-box-slider-vol').textContent = `${formatNum(vMax)} cm³`;

      // Render Langkah Matematis dengan KaTeX
      const coef2 = 2 * (P + L);
      const coef1 = P * L;
      const d1Coef1 = 4 * (P + L);
      const mathEl = document.getElementById('opt-box-math-steps');
      mathEl.innerHTML = `
        <div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
          <div class="font-bold text-slate-900 text-xs uppercase tracking-wider mb-1">1. Pemodelan Dimensi & Fungsi Volume $V(x)$</div>
          <p class="text-xs text-slate-600">Alas panjang $p(x) = ${formatNum(P)} - 2x$, lebar $l(x) = ${formatNum(L)} - 2x$, tinggi $t(x) = x$ dengan domain $0 < x < ${formatNum(xMaxDomain)}$.</p>
          $$V(x) = x(${formatNum(P)} - 2x)(${formatNum(L)} - 2x) = 4x^3 - ${formatNum(coef2)}x^2 + ${formatNum(coef1)}x$$
        </div>

        <div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
          <div class="font-bold text-slate-900 text-xs uppercase tracking-wider mb-1">2. Turunan Pertama & Titik Stasioner ($V'(x) = 0$)</div>
          $$V'(x) = 12x^2 - ${formatNum(d1Coef1)}x + ${formatNum(coef1)} = 0$$
          <p class="text-xs text-slate-600 mt-1">Dengan rumus kuadratik (ABC) diperoleh dua akar kritis:</p>
          $$x_{1,2} = \\frac{${formatNum(d1Coef1)} \\pm \\sqrt{(${formatNum(d1Coef1)})^2 - 4(12)(${formatNum(coef1)})}}{24}$$
          <p class="text-xs text-slate-700 font-medium">Diperoleh $x_1 = ${formatNum(x1)}\\text{ cm}$ dan $x_2 = ${formatNum(x2)}\\text{ cm}$. Karena syarat domain $0 < x < ${formatNum(xMaxDomain)}$, maka dipilih <strong>$x_{\\text{opt}} = ${formatNum(xOpt)}\\text{ cm}$</strong>.</p>
        </div>

        <div class="p-3.5 rounded-xl bg-emerald-50/70 border border-emerald-200">
          <div class="font-bold text-emerald-900 text-xs uppercase tracking-wider mb-1">3. Uji Turunan Kedua (Verifikasi Maksimum)</div>
          $$V''(x) = 24x - ${formatNum(d1Coef1)}$$
          $$V''(${formatNum(xOpt)}) = 24(${formatNum(xOpt)}) - ${formatNum(d1Coef1)} = ${formatNum(vDoublePrime)} < 0$$
          <p class="text-xs text-emerald-800 font-semibold">Karena $V''(${formatNum(xOpt)}) < 0$, kurva cekung ke bawah sehingga terbukti menghasilkan <strong>Volume Maksimum $V_{\\max} = ${formatNum(vMax)}\\text{ cm}^3$</strong>.</p>
        </div>
      `;
      renderKaTeXInElement(mathEl);

      // Render Grafik 2D Chart.js & Model 3D
      renderBoxOptimizationChart(currentBoxOpt);
      renderBoxFold3D(P, L, xOpt);
    }

    function onBoxSliderChange(val) {
      if (!currentBoxOpt) return;
      const x = parseFloat(val);
      const { P, L } = currentBoxOpt;
      const vol = Math.max(0, x * (P - 2 * x) * (L - 2 * x));
      document.getElementById('opt-box-slider-val').textContent = `${formatNum(x)} cm`;
      document.getElementById('opt-box-slider-vol').textContent = `${formatNum(vol)} cm³`;
      renderBoxFold3D(P, L, x);
    }

    function setBoxSliderToOptimal() {
      if (!currentBoxOpt) return;
      const slider = document.getElementById('opt-box-slider');
      slider.value = currentBoxOpt.xOpt.toFixed(2);
      onBoxSliderChange(currentBoxOpt.xOpt);
      showToast(`Potongan diset ke nilai optimal x = ${formatNum(currentBoxOpt.xOpt)} cm.`);
    }

    function saveBoxOptToHistory() {
      if (!currentBoxOpt) return;
      const o = currentBoxOpt;
      addHistoryEntry({
        type: 'optimasi',
        title: `Optimasi Kardus Tanpa Tutup (${formatNum(o.P)}×${formatNum(o.L)} cm)`,
        summary: `x optimal = ${formatNum(o.xOpt)} cm | V max = ${formatNum(o.vMax)} cm³`,
        details: {
          kasus: 'Kardus Tanpa Tutup dari Lembaran Karton',
          ukuranKarton: `${formatNum(o.P)} × ${formatNum(o.L)} cm`,
          potonganOptimal: `${formatNum(o.xOpt)} cm`,
          akarDitolak: `${formatNum(o.xRej)} cm (di luar domain)`,
          dimensiWadah: `${formatNum(o.pAkhir)} × ${formatNum(o.lAkhir)} × ${formatNum(o.tAkhir)} cm`,
          volumeMaksimum: `${formatNum(o.vMax)} cm³`,
          ujiTurunanKedua: `V''(${formatNum(o.xOpt)}) = ${formatNum(o.vDoublePrime)} < 0`
        }
      });
      showToast('Hasil optimasi kardus disimpan ke Riwayat.');
    }

    function saveBoxOptAsContainer() {
      if (!currentBoxOpt) return;
      const o = currentBoxOpt;
      const list = getContainers();
      const name = `Kardus Optimal (${formatNum(o.P)}×${formatNum(o.L)})`;
      list.push({
        id: 'cnt_' + Date.now(),
        name,
        shape: 'balok',
        dimensions: {
          length: Number(o.pAkhir.toFixed(2)),
          width: Number(o.lAkhir.toFixed(2)),
          height: Number(o.tAkhir.toFixed(2))
        },
        volume: Number(o.vMax.toFixed(2)),
        createdAt: new Date().toISOString()
      });
      saveContainers(list);
      showToast(`"${name}" ditambahkan ke daftar Wadah Saya!`, 'success');
    }

    // --- STUDI KASUS 2: TABUNG TERTUTUP LUAS PERMUKAAN TETAP ---
    function calculateCylinderOptimization() {
      const A = parseFloat(document.getElementById('opt-cyl-A').value);
      if (!(A > 0)) return;

      // Kendala: A = 2*pi*r^2 + 2*pi*r*t => t > 0 jika 2*pi*r^2 < A => r < sqrt(A / (2*pi))
      const rMaxDomain = Math.sqrt(A / (2 * Math.PI));
      // V(r) = (A*r)/2 - pi*r^3
      // V'(r) = A/2 - 3*pi*r^2 = 0 => r_opt = sqrt(A / (6*pi))
      const rOpt = Math.sqrt(A / (6 * Math.PI));
      const tOpt = (A - 2 * Math.PI * rOpt * rOpt) / (2 * Math.PI * rOpt); // = 2 * rOpt
      const vMax = Math.PI * rOpt * rOpt * tOpt;
      const vDoublePrime = -6 * Math.PI * rOpt;

      currentCylOpt = { A, rMaxDomain, rOpt, tOpt, vMax, vDoublePrime };

      document.getElementById('opt-cyl-domain').textContent = `0 < r < ${formatNum(rMaxDomain)} cm`;
      document.getElementById('opt-cyl-ropt').textContent = `${formatNum(rOpt)} cm`;
      document.getElementById('opt-cyl-dopt').textContent = `Diameter d = ${formatNum(rOpt * 2)} cm`;
      document.getElementById('opt-cyl-vmax').textContent = `${formatNum(vMax)} cm³`;
      document.getElementById('opt-cyl-topt').textContent = `${formatNum(tOpt)} cm`;
      document.getElementById('opt-cyl-v2').textContent = `V''(${formatNum(rOpt)}) = ${formatNum(vDoublePrime)} < 0`;

      // Update Slider 3D Tabung
      const slider = document.getElementById('opt-cyl-slider');
      slider.min = (rMaxDomain * 0.12).toFixed(2);
      slider.max = (rMaxDomain * 0.92).toFixed(2);
      slider.step = Math.max(0.01, rMaxDomain / 200).toFixed(2);
      slider.value = rOpt.toFixed(2);
      document.getElementById('opt-cyl-slider-val').textContent = `${formatNum(rOpt)} cm`;
      document.getElementById('opt-cyl-slider-vol').textContent = `${formatNum(vMax)} cm³`;

      const halfA = A / 2;
      const mathEl = document.getElementById('opt-cyl-math-steps');
      mathEl.innerHTML = `
        <div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
          <div class="font-bold text-slate-900 text-xs uppercase tracking-wider mb-1">1. Persamaan Kendala & Fungsi Volume $V(r)$</div>
          <p class="text-xs text-slate-600">Dari luas permukaan tetap $A = ${formatNum(A)}\\text{ cm}^2 = 2\\pi r^2 + 2\\pi rt$, diperoleh $t = \\frac{${formatNum(A)} - 2\\pi r^2}{2\\pi r}$.</p>
          $$V(r) = \\pi r^2 t = ${formatNum(halfA)}r - \\pi r^3, \\quad 0 < r < ${formatNum(rMaxDomain)}$$
        </div>

        <div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
          <div class="font-bold text-slate-900 text-xs uppercase tracking-wider mb-1">2. Turunan Pertama & Titik Stasioner ($V'(r) = 0$)</div>
          $$V'(r) = ${formatNum(halfA)} - 3\\pi r^2 = 0 \\implies r^2 = \\frac{${formatNum(A)}}{6\\pi}$$
          $$r_{\\text{opt}} = \\sqrt{\\frac{${formatNum(A)}}{6\\pi}} = ${formatNum(rOpt)}\\text{ cm}, \\quad t_{\\text{opt}} = 2r_{\\text{opt}} = ${formatNum(tOpt)}\\text{ cm}$$
        </div>

        <div class="p-3.5 rounded-xl bg-emerald-50/70 border border-emerald-200">
          <div class="font-bold text-emerald-900 text-xs uppercase tracking-wider mb-1">3. Uji Turunan Kedua (Verifikasi Maksimum)</div>
          $$V''(r) = -6\\pi r$$
          $$V''(${formatNum(rOpt)}) = -6\\pi(${formatNum(rOpt)}) = ${formatNum(vDoublePrime)} < 0$$
          <p class="text-xs text-emerald-800 font-semibold">Karena $V''(${formatNum(rOpt)}) < 0$, terbukti menghasilkan <strong>Volume Maksimum $V_{\\max} = ${formatNum(vMax)}\\text{ cm}^3$</strong>.</p>
        </div>
      `;
      renderKaTeXInElement(mathEl);

      renderCylinderOptimizationChart(currentCylOpt);
      renderCylinderOpt3D(rOpt, tOpt);
    }

    function onCylSliderChange(val) {
      if (!currentCylOpt) return;
      const r = parseFloat(val);
      const { A } = currentCylOpt;
      const t = Math.max(0.1, (A - 2 * Math.PI * r * r) / (2 * Math.PI * r));
      const vol = Math.PI * r * r * t;
      document.getElementById('opt-cyl-slider-val').textContent = `${formatNum(r)} cm`;
      document.getElementById('opt-cyl-slider-vol').textContent = `${formatNum(vol)} cm³`;
      renderCylinderOpt3D(r, t);
    }

    function setCylSliderToOptimal() {
      if (!currentCylOpt) return;
      const slider = document.getElementById('opt-cyl-slider');
      slider.value = currentCylOpt.rOpt.toFixed(2);
      onCylSliderChange(currentCylOpt.rOpt);
      showToast(`Jari-jari diset ke nilai optimal r = ${formatNum(currentCylOpt.rOpt)} cm.`);
    }

    function saveCylOptToHistory() {
      if (!currentCylOpt) return;
      const o = currentCylOpt;
      addHistoryEntry({
        type: 'optimasi',
        title: `Optimasi Tabung Tertutup (A = ${formatNum(o.A)} cm²)`,
        summary: `r optimal = ${formatNum(o.rOpt)} cm, t = ${formatNum(o.tOpt)} cm | V max = ${formatNum(o.vMax)} cm³`,
        details: {
          kasus: 'Tabung Tertutup dengan Luas Permukaan Tetap',
          luasPermukaan: `${formatNum(o.A)} cm²`,
          jariJariOptimal: `${formatNum(o.rOpt)} cm`,
          tinggiOptimal: `${formatNum(o.tOpt)} cm`,
          volumeMaksimum: `${formatNum(o.vMax)} cm³`,
          ujiTurunanKedua: `V''(${formatNum(o.rOpt)}) = ${formatNum(o.vDoublePrime)} < 0`
        }
      });
      showToast('Hasil optimasi tabung disimpan ke Riwayat.');
    }

    function saveCylOptAsContainer() {
      if (!currentCylOpt) return;
      const o = currentCylOpt;
      const list = getContainers();
      const name = `Tabung Optimal (A=${formatNum(o.A)} cm²)`;
      list.push({
        id: 'cnt_' + Date.now(),
        name,
        shape: 'tabung',
        dimensions: {
          diameter: Number((o.rOpt * 2).toFixed(2)),
          radius: Number(o.rOpt.toFixed(2)),
          height: Number(o.tOpt.toFixed(2))
        },
        volume: Number(o.vMax.toFixed(2)),
        createdAt: new Date().toISOString()
      });
      saveContainers(list);
      showToast(`"${name}" ditambahkan ke daftar Wadah Saya!`, 'success');
    }



    // =========================================================================
    // 11. HALAMAN RIWAYAT (FILTER, DETAIL, HAPUS)
    // =========================================================================
    let currentHistoryFilter = 'all';

    function filterHistory(category) {
      currentHistoryFilter = category;
      document.querySelectorAll('.hist-filter-btn').forEach(btn => {
        const isSelected = btn.id === `hist-filter-${category}`;
        btn.className = isSelected
          ? 'hist-filter-btn px-3 py-1.5 rounded-lg text-xs font-bold bg-white text-brand-600 shadow-sm'
          : 'hist-filter-btn px-3 py-1.5 rounded-lg text-xs font-bold text-slate-600 hover:text-slate-900';
      });
      renderHistoryList();
    }

    function deleteHistoryItem(id) {
      showConfirmModal('Hapus Catatan Riwayat', 'Hapus catatan ini dari riwayat Anda?', () => {
        const filtered = getHistory().filter(h => h.id !== id);
        saveHistory(filtered);
        renderHistoryList();
        showToast('Catatan riwayat dihapus.', 'info');
      });
    }

    function confirmClearAllHistory() {
      if (getHistory().length === 0) {
        showToast('Riwayat sudah kosong.', 'info');
        return;
      }
      showConfirmModal('Bersihkan Semua Riwayat', 'Seluruh log simulasi dan optimasi akan dihapus permanen. Lanjutkan?', () => {
        saveHistory([]);
        renderHistoryList();
        showToast('Semua riwayat berhasil dibersihkan.', 'info');
      });
    }

    function viewHistoryDetail(id) {
      const item = getHistory().find(h => h.id === id);
      if (!item) return;
      openDetailModal(item.title, {
        jenisAktivitas: item.type.toUpperCase(),
        waktuTersimpan: formatDateID(item.timestamp),
        ...(item.details || { ringkasan: item.summary })
      });
    }

    function renderHistoryList() {
      const listEl = document.getElementById('history-list');
      let list = getHistory();
      if (currentHistoryFilter !== 'all') {
        list = list.filter(h => h.type === currentHistoryFilter);
      }

      if (list.length === 0) {
        listEl.innerHTML = `
          <div class="bg-white rounded-2xl border border-dashed border-slate-300 p-10 text-center">
            <p class="text-sm font-semibold text-slate-700">Tidak ada catatan riwayat pada kategori ini.</p>
            <p class="text-xs text-slate-500 mt-1">Jalankan Simulasi Kapasitas atau Optimasi Kalkulus lalu tekan tombol Simpan ke Riwayat.</p>
          </div>`;
        return;
      }

      listEl.innerHTML = list.map(h => {
        const isOpt = h.type === 'optimasi';
        return `
          <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-slate-300 transition">
            <div class="space-y-1">
              <div class="flex flex-wrap items-center gap-2">
                <span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase ${isOpt ? 'bg-emerald-100 text-emerald-800' : 'bg-blue-100 text-brand-800'}">
                  ${isOpt ? 'Optimasi Kalkulus' : 'Simulasi Kapasitas'}
                </span>
                <span class="text-xs text-slate-400">${formatDateID(h.timestamp)}</span>
              </div>
              <h4 class="font-bold text-slate-900 text-base">${h.title}</h4>
              <p class="text-xs font-mono font-semibold text-slate-600">${h.summary}</p>
            </div>
            <div class="flex items-center gap-2 self-end sm:self-center shrink-0">
              <button onclick="viewHistoryDetail('${h.id}')" class="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition">Detail</button>
              <button onclick="deleteHistoryItem('${h.id}')" class="px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-semibold transition">Hapus</button>
            </div>
          </div>
        `;
      }).join('');
    }

    // =========================================================================
    // 12. INISIALISASI SAAT HALAMAN SELESAI DIMUAT
    // =========================================================================
    window.addEventListener('DOMContentLoaded', () => {
      initStorage();
      updateDashboardStats();
      navigateTo('dashboard');
    });
