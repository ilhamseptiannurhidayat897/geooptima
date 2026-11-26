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

      // Render Wadah Transparan + Wireframe
      let containerGeo;
      if (container.shape === 'balok') {
        containerGeo = new THREE.BoxGeometry(cW, cH, cD);
      } else {
        containerGeo = new THREE.CylinderGeometry(cW / 2, cW / 2, cH, 40);
      }

      const containerMat = new THREE.MeshPhysicalMaterial({
        color: 0x3b82f6,
        transparent: true,
        opacity: 0.12,
        side: THREE.DoubleSide,
        depthWrite: false
      });
      const containerMesh = new THREE.Mesh(containerGeo, containerMat);
      containerMesh.position.y = cH / 2;
      scene.add(containerMesh);

      const edgesGeo = new THREE.EdgesGeometry(containerGeo);
      const edgesMat = new THREE.LineBasicMaterial({ color: 0x2563eb, linewidth: 2 });
      const wireframe = new THREE.LineSegments(edgesGeo, edgesMat);
      wireframe.position.y = cH / 2;
      scene.add(wireframe);

      // Render Susunan Barang di dalam Wadah
      if (best.total > 0) {
        const itemMat = new THREE.MeshStandardMaterial({
          color: 0x10b981,
          roughness: 0.35,
          metalness: 0.08
        });
        const itemEdgeMat = new THREE.LineBasicMaterial({ color: 0x065f46, transparent: true, opacity: 0.45 });

        // Hitung daftar koordinat tiap barang dalam koordinat lokal wadah (cm)
        let placements = [];
        if (best.positions && best.positions.length > 0) {
          placements = best.positions;
        } else if (container.shape === 'balok') {
          const { length: P, width: L, height: T } = container.dimensions;
          const [cx, cy, cz] = best.cellDims; // [dx, dz, dy] sesuai orientasi
          for (let ix = 0; ix < best.nx; ix++) {
            for (let iy = 0; iy < best.ny; iy++) {
              for (let iz = 0; iz < best.nz; iz++) {
                placements.push({
                  x: -P / 2 + cx / 2 + ix * cx,
                  y: -T / 2 + cz / 2 + iz * cz,
                  z: -L / 2 + cy / 2 + iy * cy,
                  axis: best.axis,
                  dims: best.cellDims
                });
              }
            }
          }
        }

        // Batasi render maksimal 600 mesh demi performa halus di perangkat mobile
        const renderLimit = Math.min(placements.length, 600);
        document.getElementById('sim-3d-render-note').textContent = placements.length > 600
          ? `Menampilkan 600 dari ${placements.length} unit`
          : `Menampilkan ${placements.length} unit tersusun`;

        for (let i = 0; i < renderLimit; i++) {
          const p = placements[i];
          const [dx, dz, dy] = p.dims;
          const gap = 0.94; // Celah tipis agar batas antar barang terlihat jelas
          let geo;
          if (item.shape === 'balok') {
            geo = new THREE.BoxGeometry(dx * scale * gap, dy * scale * gap, dz * scale * gap);
          } else {
            const d = item.dimensions.diameter * scale * gap;
            const t = item.dimensions.height * scale * gap;
            geo = new THREE.CylinderGeometry(d / 2, d / 2, t, 20);
            if (p.axis === 'X') geo.rotateZ(Math.PI / 2);
            else if (p.axis === 'Z') geo.rotateX(Math.PI / 2);
          }

          const mesh = new THREE.Mesh(geo, itemMat);
          mesh.position.set(p.x * scale, cH / 2 + p.y * scale, p.z * scale);
          scene.add(mesh);

          if (renderLimit <= 250) {
            const wire = new THREE.LineSegments(new THREE.EdgesGeometry(geo), itemEdgeMat);
            wire.position.copy(mesh.position);
            scene.add(wire);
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

