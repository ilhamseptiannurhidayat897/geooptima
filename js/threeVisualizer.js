// =========================================================================
// GeoOptima - js/threeVisualizer.js
// Visualisasi 3D Interaktif (Three.js + OrbitControls + Memory Cleanup)
// =========================================================================
    // =========================================================================
    // 10. VISUALISASI 3D INTERAKTIF (THREE.JS + ORBITCONTROLS + MEMORY CLEANUP)
    // =========================================================================
    const threeScenes = {
      sim: null,
      optBox: null,
      optCyl: null
    };

    function disposeThreeInstance(key) {
      const inst = threeScenes[key];
      if (!inst) return;
      if (inst.animId) cancelAnimationFrame(inst.animId);
      if (inst.resizeObserver) inst.resizeObserver.disconnect();
      if (inst.controls) inst.controls.dispose();
      if (inst.scene) {
        inst.scene.traverse(obj => {
          if (obj.geometry) obj.geometry.dispose();
          if (obj.material) {
            if (Array.isArray(obj.material)) obj.material.forEach(m => m.dispose());
            else obj.material.dispose();
          }
        });
      }
      if (inst.renderer) {
        inst.renderer.dispose();
        if (inst.renderer.domElement && inst.renderer.domElement.parentNode) {
          inst.renderer.domElement.parentNode.removeChild(inst.renderer.domElement);
        }
      }
      threeScenes[key] = null;
    }

    function createThreeContext(key, containerId) {
      disposeThreeInstance(key);
      const container = document.getElementById(containerId);
      if (!container) return null;

      const width = container.clientWidth || 500;
      const height = container.clientHeight || 350;

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 1000);
      camera.position.set(16, 14, 18);

      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      renderer.setSize(width, height);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      container.innerHTML = '';
      container.appendChild(renderer.domElement);

      // Pencahayaan studio bersih
      const ambientLight = new THREE.AmbientLight(0xffffff, 0.72);
      scene.add(ambientLight);

      const dirLight1 = new THREE.DirectionalLight(0xffffff, 0.65);
      dirLight1.position.set(15, 25, 20);
      scene.add(dirLight1);

      const dirLight2 = new THREE.DirectionalLight(0xdbeafe, 0.35);
      dirLight2.position.set(-15, 10, -15);
      scene.add(dirLight2);

      // Grid lantai
      const gridHelper = new THREE.GridHelper(24, 24, 0xcbd5e1, 0xe2e8f0);
      gridHelper.position.y = -0.01;
      scene.add(gridHelper);

      const controls = new THREE.OrbitControls(camera, renderer.domElement);
      controls.enableDamping = true;
      controls.dampingFactor = 0.06;
      controls.minDistance = 4;
      controls.maxDistance = 60;

      const resizeObserver = new ResizeObserver(() => {
        if (!container.clientWidth || !container.clientHeight) return;
        camera.aspect = container.clientWidth / container.clientHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(container.clientWidth, container.clientHeight);
      });
      resizeObserver.observe(container);

      const instance = { scene, camera, renderer, controls, resizeObserver, animId: null };
      threeScenes[key] = instance;

      function animate() {
        if (!threeScenes[key]) return;
        instance.animId = requestAnimationFrame(animate);
        controls.update();
        renderer.render(scene, camera);
      }
      animate();

      return instance;
    }

    function resetSimCamera() {
      const inst = threeScenes.sim;
      if (!inst) return;
      inst.camera.position.set(16, 14, 18);
      inst.controls.target.set(0, 4, 0);
      inst.controls.update();
    }

    // --- DETEKSI & PEMBUATAN MODEL VISUAL 3D SESUAI JENIS WADAH & BARANG ---
    function detectContainerPreset(name, shape) {
      const n = (name || '').toLowerCase();
      if (shape === 'balok') {
        if (/koper|kopor|suitcase|luggage|trolley/.test(n)) return 'koper';
        if (/kardus|karton|dus|boks|box|paket/.test(n)) return 'kardus';
        if (/peti|kontainer|container|crate|rak|lemari|brankas/.test(n)) return 'peti';
        if (/tas|ransel|bag|backpack|kantong/.test(n)) return 'tas';
        return 'default_balok';
      } else {
        if (/galon|botol|jerigen/.test(n)) return 'galon';
        if (/drum|tong|kaleng|ember|toples/.test(n)) return 'drum';
        return 'default_tabung';
      }
    }

    function detectItemPreset(name, shape) {
      const n = (name || '').toLowerCase();
      if (shape === 'tabung') {
        if (/botol|minum|aqua|sirup|tumbler/.test(n)) return 'botol';
        if (/kaleng|soda|sarden|can/.test(n)) return 'kaleng';
        return 'default_tabung';
      } else {
        if (/koper|kopor|suitcase|luggage/.test(n)) return 'koper';
        if (/kardus|karton|dus|paket/.test(n)) return 'kardus';
        if (/buku|kitab|book/.test(n)) return 'buku';
        return 'default_balok';
      }
    }

    function buildContainerVisual(scene, container, cW, cH, cD) {
      const preset = detectContainerPreset(container.name, container.shape);

      // Warna & material dasar wadah tetap semi-transparan agar isi barang di dalam terlihat
      const styleMap = {
        koper: { fill: 0x334155, edge: 0x0f172a, opacity: 0.16, label: 'Koper' },
        kardus: { fill: 0xd97706, edge: 0x92400e, opacity: 0.16, label: 'Kardus' },
        peti: { fill: 0x475569, edge: 0x1e293b, opacity: 0.14, label: 'Peti / Kontainer' },
        tas: { fill: 0x4f46e5, edge: 0x312e81, opacity: 0.15, label: 'Tas' },
        galon: { fill: 0x0ea5e9, edge: 0x0369a1, opacity: 0.15, label: 'Galon / Botol' },
        drum: { fill: 0x64748b, edge: 0x1e293b, opacity: 0.17, label: 'Drum / Tong' },
        default_balok: { fill: 0x3b82f6, edge: 0x2563eb, opacity: 0.12, label: 'Balok' },
        default_tabung: { fill: 0x3b82f6, edge: 0x2563eb, opacity: 0.12, label: 'Tabung' }
      };
      const st = styleMap[preset] || styleMap.default_balok;

      let containerGeo;
      if (container.shape === 'balok') {
        containerGeo = new THREE.BoxGeometry(cW, cH, cD);
      } else {
        containerGeo = new THREE.CylinderGeometry(cW / 2, cW / 2, cH, 40);
      }

      const containerMat = new THREE.MeshPhysicalMaterial({
        color: st.fill,
        transparent: true,
        opacity: st.opacity,
        side: THREE.DoubleSide,
        depthWrite: false
      });
      const containerMesh = new THREE.Mesh(containerGeo, containerMat);
      containerMesh.position.y = cH / 2;
      scene.add(containerMesh);

      const edgesGeo = new THREE.EdgesGeometry(containerGeo);
      const edgesMat = new THREE.LineBasicMaterial({ color: st.edge, linewidth: 2 });
      const wireframe = new THREE.LineSegments(edgesGeo, edgesMat);
      wireframe.position.y = cH / 2;
      scene.add(wireframe);

      // Aksen detail 3D spesifik sesuai jenis wadah
      const darkSolidMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5, metalness: 0.35 });
      const accentMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4, metalness: 0.5 });

      if (preset === 'koper') {
        const minSide = Math.min(cW, cH, cD);
        const isStanding = cH >= Math.max(cW, cD) * 0.85;

        // 1. Garis resleting pembagi koper (mengelilingi tengah)
        if (isStanding) {
          const zipGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(cW * 1.005, cH * 1.005, 0.04));
          const zipLine = new THREE.LineSegments(zipGeo, new THREE.LineBasicMaterial({ color: 0x0f172a }));
          zipLine.position.y = cH / 2;
          scene.add(zipLine);
        } else {
          const zipGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(cW * 1.005, 0.04, cD * 1.005));
          const zipLine = new THREE.LineSegments(zipGeo, new THREE.LineBasicMaterial({ color: 0x0f172a }));
          zipLine.position.y = cH / 2;
          scene.add(zipLine);
        }

        // 2. Pegangan tarik (telescopic handle)
        const handleSpan = Math.min(cW, cD) * 0.42;
        const rodR = Math.max(0.06, minSide * 0.025);
        const handleExt = Math.max(0.8, minSide * 0.35);

        if (isStanding) {
          // Handle di atas koper berdiri
          const rodGeo = new THREE.CylinderGeometry(rodR, rodR, handleExt, 10);
          [-handleSpan / 2, handleSpan / 2].forEach(ox => {
            const rod = new THREE.Mesh(rodGeo, darkSolidMat);
            rod.position.set(ox, cH + handleExt / 2, -cD * 0.25);
            scene.add(rod);
          });
          const grip = new THREE.Mesh(new THREE.BoxGeometry(handleSpan + rodR * 4, rodR * 2.2, rodR * 2.6), accentMat);
          grip.position.set(0, cH + handleExt, -cD * 0.25);
          scene.add(grip);

          // Pegangan jinjing kecil di tengah atas
          const topGrip = new THREE.Mesh(new THREE.BoxGeometry(handleSpan * 0.65, rodR * 2, rodR * 2.2), accentMat);
          topGrip.position.set(0, cH + rodR, cD * 0.05);
          scene.add(topGrip);
        } else {
          // Koper posisi tidur: pegangan jinjing di sisi depan, pegangan tarik di ujung kiri (-X)
          const sideGrip = new THREE.Mesh(new THREE.BoxGeometry(cW * 0.24, rodR * 2.2, rodR * 2.5), accentMat);
          sideGrip.position.set(0, cH / 2, cD / 2 + rodR * 1.2);
          scene.add(sideGrip);

          const rodGeo = new THREE.CylinderGeometry(rodR, rodR, handleExt, 10);
          rodGeo.rotateZ(Math.PI / 2);
          [-handleSpan / 2, handleSpan / 2].forEach(oz => {
            const rod = new THREE.Mesh(rodGeo, darkSolidMat);
            rod.position.set(-cW / 2 - handleExt / 2, cH / 2, oz);
            scene.add(rod);
          });
          const grip = new THREE.Mesh(new THREE.BoxGeometry(rodR * 2.5, rodR * 2.5, handleSpan + rodR * 4), accentMat);
          grip.position.set(-cW / 2 - handleExt, cH / 2, 0);
          scene.add(grip);
        }

        // 3. 4 Roda di sudut bawah (y = 0)
        const wheelR = Math.max(0.12, minSide * 0.06);
        const wheelGeo = new THREE.CylinderGeometry(wheelR, wheelR, wheelR * 1.1, 14);
        wheelGeo.rotateZ(Math.PI / 2);
        const wx = cW / 2 - wheelR * 1.5;
        const wz = cD / 2 - wheelR * 1.5;
        [[-wx, -wz], [wx, -wz], [-wx, wz], [wx, wz]].forEach(([x, z]) => {
          const wheel = new THREE.Mesh(wheelGeo, accentMat);
          wheel.position.set(x, wheelR * 0.5, z);
          scene.add(wheel);
        });
      } else if (preset === 'kardus') {
        // 4 Flap / tutup kardus terbuka miring di tepi atas
        const flapMat = new THREE.MeshPhysicalMaterial({
          color: 0xd97706,
          transparent: true,
          opacity: 0.24,
          side: THREE.DoubleSide,
          depthWrite: false
        });
        const flapEdgeMat = new THREE.LineBasicMaterial({ color: 0x92400e });
        const flapLen = Math.min(cW, cD) * 0.35;

        const addFlap = (w, d, px, pz, rx, rz) => {
          const g = new THREE.PlaneGeometry(w, d);
          g.rotateX(-Math.PI / 2);
          const pivot = new THREE.Group();
          pivot.position.set(px, cH, pz);
          const m = new THREE.Mesh(g, flapMat);
          const e = new THREE.LineSegments(new THREE.EdgesGeometry(g), flapEdgeMat);
          if (rx !== 0) {
            const offset = rx > 0 ? d / 2 : -d / 2;
            m.position.z = offset;
            e.position.z = offset;
            pivot.rotation.x = rx;
          } else {
            const offset = rz > 0 ? -w / 2 : w / 2;
            m.position.x = offset;
            e.position.x = offset;
            pivot.rotation.z = rz;
          }
          pivot.add(m);
          pivot.add(e);
          scene.add(pivot);
        };

        addFlap(cW, flapLen, 0, cD / 2, 0.38, 0);
        addFlap(cW, flapLen, 0, -cD / 2, -0.38, 0);
        addFlap(flapLen, cD, cW / 2, 0, 0, -0.38);
        addFlap(flapLen, cD, -cW / 2, 0, 0, 0.38);
      } else if (preset === 'peti') {
        // 4 Pilar sudut tegas untuk peti / kontainer
        const postSize = Math.max(0.08, Math.min(cW, cD) * 0.04);
        const postGeo = new THREE.BoxGeometry(postSize, cH, postSize);
        [
          [-cW / 2, -cD / 2],
          [cW / 2, -cD / 2],
          [-cW / 2, cD / 2],
          [cW / 2, cD / 2]
        ].forEach(([px, pz]) => {
          const post = new THREE.Mesh(postGeo, darkSolidMat);
          post.position.set(px, cH / 2, pz);
          scene.add(post);
        });
      } else if (preset === 'tas') {
        // Pegangan lengkung atas + saku depan
        const archR = Math.min(cW, cD) * 0.22;
        const handleGeo = new THREE.TorusGeometry(archR, Math.max(0.05, archR * 0.14), 10, 24, Math.PI);
        const handle = new THREE.Mesh(handleGeo, darkSolidMat);
        handle.position.set(0, cH, 0);
        scene.add(handle);

        const pocketGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(cW * 0.72, cH * 0.48, 0.04));
        const pocket = new THREE.LineSegments(pocketGeo, new THREE.LineBasicMaterial({ color: 0x312e81 }));
        pocket.position.set(0, cH * 0.34, cD / 2 + 0.03);
        scene.add(pocket);
      } else if (preset === 'galon') {
        // Leher & tutup galon di puncak tabung
        const r = cW / 2;
        const neckH = Math.max(0.3, cH * 0.1);
        const neckGeo = new THREE.CylinderGeometry(r * 0.25, r * 0.45, neckH, 24);
        const neck = new THREE.Mesh(neckGeo, containerMat);
        neck.position.y = cH + neckH / 2;
        scene.add(neck);

        const capGeo = new THREE.CylinderGeometry(r * 0.28, r * 0.28, neckH * 0.55, 24);
        const cap = new THREE.Mesh(capGeo, new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.3 }));
        cap.position.y = cH + neckH + neckH * 0.2;
        scene.add(cap);
      } else if (preset === 'drum') {
        // 3 Ring penguat melingkar untuk drum / tong
        const r = cW / 2;
        const ringGeo = new THREE.TorusGeometry(r * 1.01, Math.max(0.05, r * 0.035), 10, 40);
        ringGeo.rotateX(Math.PI / 2);
        [cH * 0.12, cH * 0.5, cH * 0.88].forEach(ry => {
          const ring = new THREE.Mesh(ringGeo, darkSolidMat);
          ring.position.y = ry;
          scene.add(ring);
        });
      }

      return st.label;
    }

    // --- 3D SIMULASI KAPASITAS ---
    function renderSimulation3D(container, item, best) {
      const inst = createThreeContext('sim', 'sim-3d-container');
      if (!inst) return;
      const { scene, camera, controls } = inst;

      // Normalisasi skala agar objek selalu pas di viewport (~10 unit)
      const cDims = container.shape === 'balok'
        ? [container.dimensions.length, container.dimensions.height, container.dimensions.width]
        : [container.dimensions.diameter, container.dimensions.height, container.dimensions.diameter];
      const maxDim = Math.max(...cDims, 1);
      const scale = 10 / maxDim;

      const cW = cDims[0] * scale;
      const cH = cDims[1] * scale;
      const cD = cDims[2] * scale;

      controls.target.set(0, cH / 2, 0);
      camera.position.set(cW * 1.45, cH * 1.35 + 4, cD * 1.55);
      controls.update();

      // Render Wadah sesuai jenis/nama yang diinput user
      const containerLabel = buildContainerVisual(scene, container, cW, cH, cD);

      // Render Susunan Barang di dalam Wadah
      if (best.total > 0) {
        const itemPreset = detectItemPreset(item.name, item.shape);
        const itemColorMap = {
          botol: 0x10b981,
          kaleng: 0x06b6d4,
          koper: 0x475569,
          kardus: 0xf59e0b,
          buku: 0x3b82f6,
          default_balok: 0x10b981,
          default_tabung: 0x10b981
        };
        const itemMat = new THREE.MeshStandardMaterial({
          color: itemColorMap[itemPreset] || 0x10b981,
          roughness: 0.35,
          metalness: itemPreset === 'kaleng' ? 0.35 : 0.08
        });
        const itemEdgeMat = new THREE.LineBasicMaterial({ color: 0x065f46, transparent: true, opacity: 0.45 });

        const MAX_INSTANCES = 20000;
        let placements = [];
        let renderDimsScale = [1, 1, 1]; // Faktor skala sel jika dilakukan downsampling untuk > 20.000 unit
        let isSampled = false;

        if (best.positions && best.positions.length > 0) {
          if (best.positions.length <= MAX_INSTANCES) {
            placements = best.positions;
          } else {
            isSampled = true;
            const step = Math.ceil(best.positions.length / MAX_INSTANCES);
            for (let i = 0; i < best.positions.length; i += step) {
              placements.push(best.positions[i]);
            }
          }
        } else if (container.shape === 'balok') {
          const { length: P, width: L, height: T } = container.dimensions;
          const [cx, cy, cz] = best.cellDims; // [dx, dz, dy] sesuai orientasi
          const total = best.nx * best.ny * best.nz;

          // Jika total <= 20.000, render SEMUA unit secara penuh dengan InstancedMesh
          let sx = 1, sy = 1, sz = 1;
          if (total > MAX_INSTANCES) {
            isSampled = true;
            const ratio = Math.cbrt(total / MAX_INSTANCES);
            sx = Math.max(1, Math.ceil(ratio));
            sy = Math.max(1, Math.ceil(ratio));
            sz = Math.max(1, Math.ceil(ratio));
            while (Math.ceil(best.nx / sx) * Math.ceil(best.ny / sy) * Math.ceil(best.nz / sz) > MAX_INSTANCES) {
              if (sx <= sy && sx <= sz) sx++;
              else if (sy <= sz) sy++;
              else sz++;
            }
            renderDimsScale = [sx, sy, sz];
          }

          for (let ix = 0; ix < best.nx; ix += sx) {
            const countX = Math.min(sx, best.nx - ix);
            const posX = -P / 2 + (ix + countX / 2) * cx;
            for (let iy = 0; iy < best.ny; iy += sy) {
              const countY = Math.min(sy, best.ny - iy);
              const posZ = -L / 2 + (iy + countY / 2) * cy;
              for (let iz = 0; iz < best.nz; iz += sz) {
                const countZ = Math.min(sz, best.nz - iz);
                const posY = -T / 2 + (iz + countZ / 2) * cz;
                placements.push({
                  x: posX,
                  y: posY,
                  z: posZ,
                  axis: best.axis,
                  dims: [cx * countX, cy * countY, cz * countZ]
                });
              }
            }
          }
        }

        const renderCount = placements.length;
        document.getElementById('sim-3d-render-note').textContent = isSampled
          ? `Wadah: ${containerLabel} • Representasi penuh (${best.total.toLocaleString('id-ID')} unit)`
          : `Wadah: ${containerLabel} • ${best.total.toLocaleString('id-ID')} unit tersusun`;

        if (renderCount > 0) {
          const gap = 0.94; // Celah tipis agar batas antar barang terlihat jelas
          const dummy = new THREE.Object3D();

          // Untuk kasus normal (dimensi seragam), gunakan 1 InstancedMesh (1 draw call)
          if (!isSampled || item.shape === 'tabung') {
            const sampleP = placements[0];
            const [dx, dz, dy] = sampleP.dims;
            let geo;
            if (item.shape === 'balok') {
              geo = new THREE.BoxGeometry(dx * scale * gap, dy * scale * gap, dz * scale * gap);
            } else {
              const d = item.dimensions.diameter * scale * gap;
              const t = item.dimensions.height * scale * gap;
              const bodyT = itemPreset === 'botol' ? t * 0.84 : t;
              geo = new THREE.CylinderGeometry(d / 2, d / 2, bodyT, 18);
              if (itemPreset === 'botol') geo.translate(0, -t * 0.08, 0);
              if (sampleP.axis === 'X') geo.rotateZ(Math.PI / 2);
              else if (sampleP.axis === 'Z') geo.rotateX(Math.PI / 2);
            }

            const instMesh = new THREE.InstancedMesh(geo, itemMat, renderCount);
            for (let i = 0; i < renderCount; i++) {
              const p = placements[i];
              dummy.position.set(p.x * scale, cH / 2 + p.y * scale, p.z * scale);
              dummy.updateMatrix();
              instMesh.setMatrixAt(i, dummy.matrix);
            }
            instMesh.instanceMatrix.needsUpdate = true;
            scene.add(instMesh);

            // Aksen tutup botol atau ring kaleng via InstancedMesh kedua (tetap ringan)
            if (item.shape === 'tabung' && renderCount <= 2500 && (itemPreset === 'botol' || itemPreset === 'kaleng')) {
              const d = item.dimensions.diameter * scale * gap;
              const t = item.dimensions.height * scale * gap;
              let capGeo, capMat;
              if (itemPreset === 'botol') {
                capGeo = new THREE.CylinderGeometry(d * 0.18, d * 0.24, t * 0.16, 14);
                capGeo.translate(0, t * 0.42, 0);
                capMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.3 });
              } else {
                capGeo = new THREE.CylinderGeometry(d * 0.48, d * 0.48, Math.max(0.04, t * 0.06), 18);
                capGeo.translate(0, t * 0.48, 0);
                capMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.25, metalness: 0.7 });
              }
              if (sampleP.axis === 'X') capGeo.rotateZ(Math.PI / 2);
              else if (sampleP.axis === 'Z') capGeo.rotateX(Math.PI / 2);

              const capInst = new THREE.InstancedMesh(capGeo, capMat, renderCount);
              for (let i = 0; i < renderCount; i++) {
                const p = placements[i];
                dummy.position.set(p.x * scale, cH / 2 + p.y * scale, p.z * scale);
                dummy.updateMatrix();
                capInst.setMatrixAt(i, dummy.matrix);
              }
              capInst.instanceMatrix.needsUpdate = true;
              scene.add(capInst);
            }

            // Tambahkan garis tepi tipis jika jumlah unit tidak terlalu padat
            if (renderCount <= 300) {
              const edgesGeo = new THREE.EdgesGeometry(geo);
              for (let i = 0; i < renderCount; i++) {
                const p = placements[i];
                const wire = new THREE.LineSegments(edgesGeo, itemEdgeMat);
                wire.position.set(p.x * scale, cH / 2 + p.y * scale, p.z * scale);
                scene.add(wire);
              }
            }
          } else {
            // Untuk balok > 20.000 unit yang di-downsample, gunakan 1 unit box geometry yang di-scale per instance
            const baseGeo = new THREE.BoxGeometry(1, 1, 1);
            const instMesh = new THREE.InstancedMesh(baseGeo, itemMat, renderCount);
            for (let i = 0; i < renderCount; i++) {
              const p = placements[i];
              const [dx, dz, dy] = p.dims;
              dummy.position.set(p.x * scale, cH / 2 + p.y * scale, p.z * scale);
              dummy.scale.set(dx * scale * gap, dy * scale * gap, dz * scale * gap);
              dummy.updateMatrix();
              instMesh.setMatrixAt(i, dummy.matrix);
            }
            instMesh.instanceMatrix.needsUpdate = true;
            scene.add(instMesh);
          }
        }
      } else {
        document.getElementById('sim-3d-render-note').textContent = '0 unit muat';
      }
    }

    // --- 3D OPTIMASI KARDUS TANPA TUTUP (5 SISI TERBUKA ATAS) ---
    function renderBoxFold3D(P, L, x) {
      let inst = threeScenes.optBox;
      if (!inst) {
        inst = createThreeContext('optBox', 'opt-box-3d-container');
      }
      if (!inst) return;
      const { scene, controls } = inst;

      // Bersihkan mesh kardus lama tanpa menghapus lampu & grid
      const toRemove = [];
      scene.traverse(obj => { if (obj.userData && obj.userData.isCardboard) toRemove.push(obj); });
      toRemove.forEach(obj => {
        if (obj.geometry) obj.geometry.dispose();
        scene.remove(obj);
      });

      const p = Math.max(0.2, P - 2 * x);
      const l = Math.max(0.2, L - 2 * x);
      const t = Math.max(0.1, x);

      const scale = 10 / Math.max(P, L, 1);
      const sP = p * scale;
      const sL = l * scale;
      const sT = t * scale;
      const thick = 0.08;

      const group = new THREE.Group();
      group.userData.isCardboard = true;

      const cardboardMat = new THREE.MeshStandardMaterial({
        color: 0xd97706,
        roughness: 0.65,
        metalness: 0.05
      });
      const innerVolMat = new THREE.MeshPhysicalMaterial({
        color: 0x10b981,
        transparent: true,
        opacity: 0.25,
        depthWrite: false
      });
      const edgeMat = new THREE.LineBasicMaterial({ color: 0x78350f });

      function addPanel(w, h, d, px, py, pz) {
        const geo = new THREE.BoxGeometry(w, h, d);
        const mesh = new THREE.Mesh(geo, cardboardMat);
        mesh.position.set(px, py, pz);
        group.add(mesh);
        const wire = new THREE.LineSegments(new THREE.EdgesGeometry(geo), edgeMat);
        wire.position.copy(mesh.position);
        group.add(wire);
      }

      // Alas kardus
      addPanel(sP, thick, sL, 0, thick / 2, 0);
      // 4 Dinding lipatan samping (tanpa tutup atas)
      addPanel(sP, sT, thick, 0, sT / 2 + thick, sL / 2 - thick / 2);
      addPanel(sP, sT, thick, 0, sT / 2 + thick, -sL / 2 + thick / 2);
      addPanel(thick, sT, sL, sP / 2 - thick / 2, sT / 2 + thick, 0);
      addPanel(thick, sT, sL, -sP / 2 + thick / 2, sT / 2 + thick, 0);

      // Visualisasi isi volume di dalam kardus terbuka
      const volGeo = new THREE.BoxGeometry(Math.max(0.05, sP - thick * 2), Math.max(0.05, sT), Math.max(0.05, sL - thick * 2));
      const volMesh = new THREE.Mesh(volGeo, innerVolMat);
      volMesh.position.set(0, sT / 2 + thick, 0);
      group.add(volMesh);

      scene.add(group);
      controls.target.set(0, sT / 2, 0);
      controls.update();
    }

    // --- 3D OPTIMASI TABUNG TERTUTUP ---
    function renderCylinderOpt3D(r, t) {
      let inst = threeScenes.optCyl;
      if (!inst) {
        inst = createThreeContext('optCyl', 'opt-cyl-3d-container');
      }
      if (!inst) return;
      const { scene, controls } = inst;

      const toRemove = [];
      scene.traverse(obj => { if (obj.userData && obj.userData.isOptCyl) toRemove.push(obj); });
      toRemove.forEach(obj => {
        if (obj.geometry) obj.geometry.dispose();
        scene.remove(obj);
      });

      const scale = 8 / Math.max(r * 2, t, 1);
      const sR = Math.max(0.2, r * scale);
      const sT = Math.max(0.2, t * scale);

      const group = new THREE.Group();
      group.userData.isOptCyl = true;

      const geo = new THREE.CylinderGeometry(sR, sR, sT, 48);
      const mat = new THREE.MeshPhysicalMaterial({
        color: 0x2563eb,
        transparent: true,
        opacity: 0.35,
        roughness: 0.25
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.y = sT / 2;
      group.add(mesh);

      const wire = new THREE.LineSegments(new THREE.EdgesGeometry(geo), new THREE.LineBasicMaterial({ color: 0x1e40af }));
      wire.position.copy(mesh.position);
      group.add(wire);

      scene.add(group);
      controls.target.set(0, sT / 2, 0);
      controls.update();
    }

