// =========================================================================
// GeoOptima - js/mathEngine.js
// Perhitungan Volume, Algoritma Grid Packing Fisik, dan Optimasi Kalkulus
// =========================================================================

/**
 * Perhitungan Volume Bangun Ruang
 */
function calculateBoxVolume(length, width, height) {
  return Number((length * width * height).toFixed(2));
}

function calculateCylinderVolume(radius, height) {
  return Number((Math.PI * radius * radius * height).toFixed(2));
}

    /**
     * Mesin Perhitungan Grid Packing Fisik sesuai spesifikasi PRD:
     * 1. Wadah Balok (P, L, T) & Barang Balok (p, l, t): Uji 6 permutasi rotasi ortogonal
     * 2. Wadah Balok (P, L, T) & Barang Tabung (d, t): Uji orientasi Berdiri, Rebah A, Rebah B
     * 3. Wadah Tabung (D, T) & Barang Tabung/Balok: Lapisan vertikal * kapasitas penampang lingkaran
     */
    function computeGridPacking(container, item) {
      const orientations = [];

      // KASUS A: Wadah Balok & Barang Balok
      if (container.shape === 'balok' && item.shape === 'balok') {
        const { length: P, width: L, height: T } = container.dimensions;
        const { length: p, width: l, height: t } = item.dimensions;
        const perms = [
          { label: `Orientasi 1 (${p}×${l}×${t} cm)`, dims: [p, l, t] },
          { label: `Orientasi 2 (${p}×${t}×${l} cm)`, dims: [p, t, l] },
          { label: `Orientasi 3 (${l}×${p}×${t} cm)`, dims: [l, p, t] },
          { label: `Orientasi 4 (${l}×${t}×${p} cm)`, dims: [l, t, p] },
          { label: `Orientasi 5 (${t}×${p}×${l} cm)`, dims: [t, p, l] },
          { label: `Orientasi 6 (${t}×${l}×${p} cm)`, dims: [t, l, p] }
        ];

        perms.forEach(perm => {
          const [a, b, c] = perm.dims;
          const nx = Math.floor(P / a);
          const ny = Math.floor(L / b);
          const nz = Math.floor(T / c);
          const total = nx * ny * nz;
          orientations.push({
            label: perm.label,
            nx, ny, nz,
            cellDims: [a, b, c],
            axis: 'Y',
            total,
            positions: null
          });
        });
      }
      // KASUS B: Wadah Balok & Barang Tabung
      else if (container.shape === 'balok' && item.shape === 'tabung') {
        const { length: P, width: L, height: T } = container.dimensions;
        const { diameter: d, height: t } = item.dimensions;

        const configs = [
          {
            label: `Berdiri (Sumbu Y: ${Math.floor(P/d)}×${Math.floor(L/d)}×${Math.floor(T/t)})`,
            nx: Math.floor(P / d),
            ny: Math.floor(L / d),
            nz: Math.floor(T / t),
            cellDims: [d, d, t],
            axis: 'Y'
          },
          {
            label: `Rebah Sepanjang Panjang P (Sumbu X: ${Math.floor(P/t)}×${Math.floor(L/d)}×${Math.floor(T/d)})`,
            nx: Math.floor(P / t),
            ny: Math.floor(L / d),
            nz: Math.floor(T / d),
            cellDims: [t, d, d],
            axis: 'X'
          },
          {
            label: `Rebah Sepanjang Lebar L (Sumbu Z: ${Math.floor(P/d)}×${Math.floor(L/t)}×${Math.floor(T/d)})`,
            nx: Math.floor(P / d),
            ny: Math.floor(L / t),
            nz: Math.floor(T / d),
            cellDims: [d, t, d],
            axis: 'Z'
          }
        ];

        configs.forEach(cfg => {
          orientations.push({
            label: cfg.label,
            nx: cfg.nx,
            ny: cfg.ny,
            nz: cfg.nz,
            cellDims: cfg.cellDims,
            axis: cfg.axis,
            total: cfg.nx * cfg.ny * cfg.nz,
            positions: null
          });
        });
      }
      // KASUS C: Wadah Tabung & Barang Tabung
      else if (container.shape === 'tabung' && item.shape === 'tabung') {
        const { diameter: D, height: T } = container.dimensions;
        const { diameter: d, height: t } = item.dimensions;
        const R = D / 2;
        const r = d / 2;

        // Orientasi Berdiri: cek grid sel d x d di dalam lingkaran berjari-jari R
        const layersStand = Math.floor(T / t);
        const standPts2D = [];
        if (d <= D && layersStand > 0) {
          const maxSteps = Math.ceil(R / d);
          for (let ix = -maxSteps; ix <= maxSteps; ix++) {
            for (let iz = -maxSteps; iz <= maxSteps; iz++) {
              const cx = ix * d;
              const cz = iz * d;
              if (Math.hypot(cx, cz) + r <= R + 1e-6) {
                standPts2D.push([cx, cz]);
              }
            }
          }
        }
        const totalStand = standPts2D.length * layersStand;
        const posStand = [];
        for (let iy = 0; iy < layersStand; iy++) {
          const cy = -T / 2 + t / 2 + iy * t;
          standPts2D.forEach(([cx, cz]) => posStand.push({ x: cx, y: cy, z: cz, axis: 'Y', dims: [d, d, t] }));
        }
        orientations.push({
          label: `Berdiri (${standPts2D.length} per lapisan × ${layersStand} tingkat)`,
          nx: standPts2D.length, ny: 1, nz: layersStand,
          cellDims: [d, d, t],
          axis: 'Y',
          total: totalStand,
          positions: posStand
        });

        // Orientasi Rebah di dalam Wadah Tabung
        const layersLie = Math.floor(T / d);
        const liePts2D = [];
        if (Math.hypot(t / 2, d / 2) <= R + 1e-6 && layersLie > 0) {
          const nxMax = Math.floor(D / t);
          const nzMax = Math.floor(D / d);
          for (let ix = 0; ix < nxMax; ix++) {
            for (let iz = 0; iz < nzMax; iz++) {
              const cx = -((nxMax - 1) * t) / 2 + ix * t;
              const cz = -((nzMax - 1) * d) / 2 + iz * d;
              if (Math.hypot(Math.abs(cx) + t / 2, Math.abs(cz) + d / 2) <= R + 1e-6) {
                liePts2D.push([cx, cz]);
              }
            }
          }
        }
        const totalLie = liePts2D.length * layersLie;
        const posLie = [];
        for (let iy = 0; iy < layersLie; iy++) {
          const cy = -T / 2 + d / 2 + iy * d;
          liePts2D.forEach(([cx, cz]) => posLie.push({ x: cx, y: cy, z: cz, axis: 'X', dims: [t, d, d] }));
        }
        orientations.push({
          label: `Rebah (${liePts2D.length} per lapisan × ${layersLie} tingkat)`,
          nx: liePts2D.length, ny: 1, nz: layersLie,
          cellDims: [t, d, d],
          axis: 'X',
          total: totalLie,
          positions: posLie
        });
      }
      // KASUS D: Wadah Tabung & Barang Balok
      else if (container.shape === 'tabung' && item.shape === 'balok') {
        const { diameter: D, height: T } = container.dimensions;
        const { length: p, width: l, height: t } = item.dimensions;
        const R = D / 2;

        const perms = [
          { label: `Alas ${p}×${l} cm, Tinggi ${t} cm`, dims: [p, l, t] },
          { label: `Alas ${p}×${t} cm, Tinggi ${l} cm`, dims: [p, t, l] },
          { label: `Alas ${l}×${t} cm, Tinggi ${p} cm`, dims: [l, t, p] }
        ];

        perms.forEach(perm => {
          const [a, b, c] = perm.dims;
          const layers = Math.floor(T / c);
          const pts2D = [];
          // Pengecekan syarat geometris diagonal alas sqrt(a^2 + b^2) <= D
          if (Math.hypot(a, b) <= D + 1e-6 && layers > 0) {
            const nxMax = Math.floor(D / a);
            const nzMax = Math.floor(D / b);
            for (let ix = 0; ix < nxMax; ix++) {
              for (let iz = 0; iz < nzMax; iz++) {
                const cx = -((nxMax - 1) * a) / 2 + ix * a;
                const cz = -((nzMax - 1) * b) / 2 + iz * b;
                if (Math.hypot(Math.abs(cx) + a / 2, Math.abs(cz) + b / 2) <= R + 1e-6) {
                  pts2D.push([cx, cz]);
                }
              }
            }
          }
          const pos = [];
          for (let iy = 0; iy < layers; iy++) {
            const cy = -T / 2 + c / 2 + iy * c;
            pts2D.forEach(([cx, cz]) => pos.push({ x: cx, y: cy, z: cz, axis: 'Y', dims: [a, b, c] }));
          }
          orientations.push({
            label: `${perm.label} (${pts2D.length}/lapis × ${layers} tingkat)`,
            nx: pts2D.length, ny: 1, nz: layers,
            cellDims: [a, b, c],
            axis: 'Y',
            total: pts2D.length * layers,
            positions: pos
          });
        });
      }

      // Urutkan dari kapasitas terbesar
      orientations.sort((a, b) => b.total - a.total);
      const best = orientations[0] || { label: 'Tidak Muat', nx: 0, ny: 0, nz: 0, cellDims: [0, 0, 0], axis: 'Y', total: 0, positions: [] };
      return { best, orientations };
    }


/**
 * Penyelesaian Optimasi Kalkulus Kardus Tanpa Tutup
 * V(x) = x(P - 2x)(L - 2x) = 4x^3 - 2(P+L)x^2 + PLx
 * V'(x) = 12x^2 - 4(P+L)x + PL = 0
 * V''(x) = 24x - 4(P+L)
 */
function solveBoxOptimizationMath(P, L) {
  const xMaxDomain = Math.min(P, L) / 2;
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
  const vDoublePrime = 24 * xOpt - 4 * (P + L);

  return { P, L, xMaxDomain, x1, x2, xOpt, xRej, pAkhir, lAkhir, tAkhir, vMax, vDoublePrime };
}

/**
 * Penyelesaian Optimasi Kalkulus Tabung Tertutup Luas Permukaan Tetap
 * A = 2*pi*r^2 + 2*pi*r*t => t = (A - 2*pi*r^2)/(2*pi*r)
 * V(r) = (A*r)/2 - pi*r^3
 * V'(r) = A/2 - 3*pi*r^2 = 0 => r_opt = sqrt(A / (6*pi))
 * V''(r) = -6*pi*r < 0
 */
function solveCylinderOptimizationMath(A) {
  const rMaxDomain = Math.sqrt(A / (2 * Math.PI));
  const rOpt = Math.sqrt(A / (6 * Math.PI));
  const tOpt = (A - 2 * Math.PI * rOpt * rOpt) / (2 * Math.PI * rOpt); // = 2 * rOpt
  const vMax = Math.PI * rOpt * rOpt * tOpt;
  const vDoublePrime = -6 * Math.PI * rOpt;

  return { A, rMaxDomain, rOpt, tOpt, vMax, vDoublePrime };
}
