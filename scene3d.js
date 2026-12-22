'use strict';
/* Mundo 3D estilo Animal Crossing / Hello Kitty Island Adventure usando Three.js */
const Scene3D = (() => {
  let renderer, scene, camera, raycaster, groundPlane;
  let islandGroup, actorsGroup, fxGroup, smokePuffs = [];
  let meMesh = null, friendMeshes = [], shellMeshes = [], treeMeshes = [], waterMesh = null;
  let targetPos = new THREE.Vector3(0, 0, 0.6);
  let curPos = new THREE.Vector3(0, 0, 0.6);
  let curRot = 0, lastKey = '', clock = new THREE.Clock(), started = false;
  let onCharTap = null, onShellTap = null, onGroundTap = null;

  const col = hex => new THREE.Color(hex);
  const mat = (hex, rough = 0.78, metal = 0.02, extra = {}) =>
    new THREE.MeshStandardMaterial(Object.assign({ color: col(hex), roughness: rough, metalness: metal }, extra));

  function init(container, handlers) {
    if (started || typeof THREE === 'undefined') return false;
    onCharTap = handlers.onCharTap;
    onShellTap = handlers.onShellTap;
    onGroundTap = handlers.onGroundTap;

    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.92;
    renderer.domElement.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;';
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(40, 1, 0.1, 120);
    camera.position.set(0, 13.8, 13.8);
    camera.lookAt(0, 0.2, 2.0);

    // Luzes claras e vibrantes estilo Hello Kitty Island Adventure
    const hemi = new THREE.HemisphereLight(0xffffff, 0x98d488, 0.72);
    scene.add(hemi);
    const sun = new THREE.DirectionalLight(0xfff8ea, 0.62);
    sun.position.set(8, 16, 10);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.camera.near = 2;
    sun.shadow.camera.far = 40;
    const d = 10;
    sun.shadow.camera.left = -d; sun.shadow.camera.right = d;
    sun.shadow.camera.top = d; sun.shadow.camera.bottom = -d;
    sun.shadow.bias = -0.001;
    scene.add(sun);

    raycaster = new THREE.Raycaster();
    groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

    islandGroup = new THREE.Group();
    actorsGroup = new THREE.Group();
    fxGroup = new THREE.Group();
    scene.add(islandGroup, actorsGroup, fxGroup);

    resize(container);
    window.addEventListener('resize', () => resize(container));
    renderer.domElement.addEventListener('pointerdown', handleTap);

    started = true;
    animate();
    return true;
  }

  function resize(container) {
    if (!renderer || !container) return;
    const w = container.clientWidth || 400, h = container.clientHeight || 700;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // Ajusta distância para telas estreitas (iPhone) vs largas (Windows)
    const zoom = w / h < 0.62 ? 1.1 : 1.0;
    camera.position.set(0, 13.8 * zoom, 13.8 * zoom);
    camera.lookAt(0, 0.2, 2.0);
    camera.updateProjectionMatrix();
  }

  function handleTap(ev) {
    const rect = renderer.domElement.getBoundingClientRect();
    const ndc = new THREE.Vector2(
      ((ev.clientX - rect.left) / rect.width) * 2 - 1,
      -((ev.clientY - rect.top) / rect.height) * 2 + 1
    );
    raycaster.setFromCamera(ndc, camera);

    // 1. Tocou em conchinha/estrela?
    const shHits = raycaster.intersectObjects(shellMeshes, true);
    if (shHits.length) {
      let o = shHits[0].object;
      while (o && o.userData.shellIndex === undefined) o = o.parent;
      if (o && onShellTap) { onShellTap(o.userData.shellIndex, ev); return; }
    }

    // 2. Tocou em personagem?
    const chHits = raycaster.intersectObjects([meMesh, ...friendMeshes].filter(Boolean), true);
    if (chHits.length) {
      let o = chHits[0].object;
      while (o && !o.userData.charId) o = o.parent;
      if (o && onCharTap) { onCharTap(o.userData.charId, o); return; }
    }

    // 3. Tocou no chão da ilha -> andar!
    const pt = new THREE.Vector3();
    if (raycaster.ray.intersectPlane(groundPlane, pt)) {
      if (pt.length() <= 6.3 && pt.z > -2.6 && pt.z < 6.4) {
        targetPos.set(pt.x, 0, pt.z);
        if (onGroundTap) onGroundTap(pt);
      }
    }
  }

  /* ============ CONSTRUÇÃO DA ILHA ============ */
  function buildTree(x, z, scale, crownColor, flowerColor) {
    const g = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.3, 1.3, 10), mat('#c2916a', 0.9));
    trunk.position.y = 0.65; trunk.castShadow = true; trunk.receiveShadow = true;
    g.add(trunk);

    const cm = mat(crownColor, 0.72);
    const blobs = [[0, 1.85, 0, 1.05], [-0.55, 1.45, 0.25, 0.72], [0.55, 1.48, 0.2, 0.72], [0, 1.5, -0.48, 0.72], [0, 1.45, 0.48, 0.68]];
    blobs.forEach(([bx, by, bz, r]) => {
      const s = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 14), cm);
      s.position.set(bx, by, bz); s.castShadow = true; s.receiveShadow = true;
      g.add(s);
    });
    // Florzinhas na copa
    const fm = mat(flowerColor, 0.5);
    [[-0.4, 2.05, 0.65], [0.5, 1.9, 0.55], [0.1, 2.55, 0.35]].forEach(([fx, fy, fz]) => {
      const f = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), fm);
      f.position.set(fx, fy, fz); g.add(f);
    });
    g.position.set(x, 0, z);
    g.scale.setScalar(scale);
    g.userData.phase = Math.random() * 6.28;
    treeMeshes.push(g);
    return g;
  }

  function buildHouse(pal, events) {
    const ids = new Set(events.map(e => e.id));
    const xmas = ids.has('natal') || ids.has('anonovo') || ids.has('reveillon');
    const bday = ids.has('aniversario');
    const g = new THREE.Group();

    // Base da casinha
    const wall = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.9, 1.55, 24), mat(pal.wall, 0.75));
    wall.position.y = 0.78; wall.castShadow = true; wall.receiveShadow = true;
    g.add(wall);

    // Telhado de cogumelo rosa com escamas 3D fofas
    const roof = new THREE.Mesh(new THREE.SphereGeometry(2.15, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.52), mat('#eb8dad', 0.68));
    roof.position.y = 1.38; roof.scale.set(1.04, 0.88, 1.04); roof.castShadow = true;
    g.add(roof);

    // Escamas/telhas arredondadas no telhado rosa (igual ao print!)
    const tileM = mat('#f5a3be', 0.62);
    for (let row = 0; row < 3; row++) {
      const y = 1.55 + row * 0.48, rad = 2.05 - row * 0.45, cnt = 10 - row * 2;
      for (let i = 0; i < cnt; i++) {
        const a = (i / cnt) * Math.PI * 2 + row * 0.3;
        const sc = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8), tileM);
        sc.position.set(Math.sin(a) * rad, y, Math.cos(a) * rad);
        sc.scale.set(1.1, 0.45, 0.8); g.add(sc);
      }
    }

    // Janelinha redonda no sótão
    const attic = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.06, 10, 18), mat('#fff6ea', 0.6));
    attic.position.set(0, 1.72, 1.88); g.add(attic);
    const atticGlass = new THREE.Mesh(new THREE.CircleGeometry(0.23, 16), new THREE.MeshBasicMaterial({ color: 0xfff0b8 }));
    atticGlass.position.set(0, 1.72, 1.87); g.add(atticGlass);

    // Chaminé
    const chim = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.25, 0.85, 10), mat('#d4906e', 0.8));
    chim.position.set(1.0, 2.75, -0.4); chim.castShadow = true;
    g.add(chim);

    // Porta azul-turquesa com coração rosa (igual ao print!)
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.76, 1.05, 0.16), mat('#74c7d8', 0.55));
    door.position.set(0, 0.54, 1.8);
    g.add(door);
    const doorTop = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.16, 16), mat('#74c7d8', 0.55));
    doorTop.rotation.x = Math.PI / 2; doorTop.position.set(0, 1.06, 1.8);
    g.add(doorTop);
    const heartRing = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.04, 16), mat('#ffffff', 0.5));
    heartRing.rotation.x = Math.PI / 2; heartRing.position.set(0, 0.82, 1.89); g.add(heartRing);
    const heart = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 10), mat('#ff85b3', 0.45));
    heart.position.set(0, 0.82, 1.92); heart.scale.set(1.1, 1, 0.4);
    g.add(heart);

    // Janelinhas redondas iluminadas
    [-1.1, 1.1].forEach(wx => {
      const frame = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.06, 10, 18), mat(pal.roof, 0.6));
      frame.position.set(wx, 0.88, 1.48); frame.rotation.y = wx > 0 ? 0.55 : -0.55;
      g.add(frame);
      const glass = new THREE.Mesh(new THREE.CircleGeometry(0.25, 16), new THREE.MeshBasicMaterial({ color: 0xffeeb8 }));
      glass.position.set(wx * 1.01, 0.88, 1.49); glass.rotation.y = wx > 0 ? 0.55 : -0.55;
      g.add(glass);
    });

    // Luzinhas de Natal no telhado
    if (xmas) {
      const cols = ['#ff5d7a', '#ffd84d', '#5db8ff', '#7fdc8a'];
      for (let i = -5; i <= 5; i++) {
        const ang = i * 0.22;
        const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), new THREE.MeshBasicMaterial({ color: col(cols[Math.abs(i) % 4]) }));
        bulb.position.set(Math.sin(ang) * 2.15, 1.42, Math.cos(ang) * 2.15);
        g.add(bulb);
      }
    }

    // Balões de aniversário
    if (bday) {
      [[-2.2, 2.3, 0.8, '#ff7fa6'], [2.2, 2.5, 0.7, '#7fc9ff'], [-2.0, 2.6, 1.1, '#ffd84d']].forEach(([bx, by, bz, bc]) => {
        const b = new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 12), mat(bc, 0.35));
        b.position.set(bx, by, bz); b.scale.y = 1.2; g.add(b);
      });
    }

    // Cerca branquinha
    const fenceM = mat('#ffffff', 0.7);
    [-3.1, -2.7, -2.3, 2.3, 2.7, 3.1].forEach(fx => {
      const p = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.55, 0.1), fenceM);
      p.position.set(fx, 0.28, 1.5); p.castShadow = true; g.add(p);
    });
    [-2.7, 2.7].forEach(rx => {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.09, 0.08), fenceM);
      bar.position.set(rx, 0.35, 1.5); g.add(bar);
    });

    // Caixinha de correio fofa
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.65, 8), mat('#c2916a'));
    post.position.set(1.75, 0.32, 2.15); g.add(post);
    const mbox = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.3, 0.52), mat(pal.roof, 0.55));
    mbox.position.set(1.75, 0.68, 2.15); mbox.castShadow = true; g.add(mbox);

    g.position.set(0, 0, -3.2);
    return g;
  }

  function buildXmasTree(x, z) {
    const g = new THREE.Group();
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 0.5, 8), mat('#9e6d47'));
    tr.position.y = 0.25; g.add(tr);
    [[0.75, 0.85, 0.9], [1.3, 0.68, 0.8], [1.75, 0.48, 0.7]].forEach(([y, r, h]) => {
      const c = new THREE.Mesh(new THREE.ConeGeometry(r, h, 14), mat('#3fae7a', 0.7));
      c.position.y = y; c.castShadow = true; g.add(c);
    });
    const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), new THREE.MeshBasicMaterial({ color: 0xffd84d }));
    star.position.y = 2.25; g.add(star);
    [['#ff5d7a', 0.42, 0.7, 0.42], ['#ffd84d', -0.4, 0.8, 0.45], ['#5db8ff', 0.2, 1.35, 0.42], ['#ff5d7a', -0.25, 1.4, 0.38]].forEach(([c, ox, oy, oz]) => {
      const o = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), new THREE.MeshBasicMaterial({ color: col(c) }));
      o.position.set(ox, oy, oz); g.add(o);
    });
    g.position.set(x, 0, z);
    return g;
  }

  function buildIsland(island, events) {
    while (islandGroup.children.length) islandGroup.remove(islandGroup.children[0]);
    treeMeshes = [];
    const p = island.pal;
    scene.background = col(p.sky1);
    scene.fog = new THREE.Fog(col(p.sky2), 18, 42);

    // Oceano animado
    const seaGeo = new THREE.PlaneGeometry(70, 70, 20, 20);
    seaGeo.rotateX(-Math.PI / 2);
    waterMesh = new THREE.Mesh(seaGeo, new THREE.MeshStandardMaterial({ color: col(p.sea), roughness: 0.25, metalness: 0.1 }));
    waterMesh.position.y = -0.35;
    waterMesh.receiveShadow = true;
    islandGroup.add(waterMesh);

    // Praia (areia arredondada)
    const sand = new THREE.Mesh(new THREE.CylinderGeometry(7.2, 7.6, 0.5, 40), mat(p.sand, 0.92));
    sand.position.y = -0.24; sand.receiveShadow = true;
    islandGroup.add(sand);

    // Grama da ilha (mound suave estilo Animal Crossing)
    const grass = new THREE.Mesh(new THREE.CylinderGeometry(6.35, 6.65, 0.45, 40), mat(p.ground, 0.88));
    grass.position.y = -0.18; grass.receiveShadow = true;
    islandGroup.add(grass);

    // Caminho sinuoso principal + caminho para a direita (igual ao print!)
    const pathM = mat(p.path, 0.9);
    for (let i = 0; i < 16; i++) {
      const t = i / 15;
      const pz = -0.8 + t * 7.0;
      const px = Math.sin(t * 3.8) * 0.25;
      const st = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.72, 0.06, 16), pathM);
      st.position.set(px, 0.02, pz); st.receiveShadow = true;
      islandGroup.add(st);
    }
    for (let i = 0; i < 8; i++) {
      const st = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.58, 0.06, 14), pathM);
      st.position.set(0.6 + i * 0.72, 0.02, 0.55 + Math.sin(i * 0.5) * 0.2); st.receiveShadow = true;
      islandGroup.add(st);
    }

    // Píer de madeira na frente
    const pier = new THREE.Group();
    const woodM = mat('#d49e6a', 0.85);
    for (let i = 0; i < 5; i++) {
      const plank = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.12, 0.42), woodM);
      plank.position.set(0, -0.05, 6.7 + i * 0.46); plank.castShadow = true; plank.receiveShadow = true;
      pier.add(plank);
    }
    islandGroup.add(pier);

    // Casinha fofa
    islandGroup.add(buildHouse(p, events));

    // Árvores fofas
    islandGroup.add(buildTree(-3.8, -2.5, 1.15, p.tree1, p.flower));
    islandGroup.add(buildTree(3.9, -2.4, 1.2, p.tree2, p.flower));
    islandGroup.add(buildTree(-4.3, 0.9, 1.0, p.tree2, p.flower));
    islandGroup.add(buildTree(4.4, 1.1, 0.95, p.tree1, p.flower));
    islandGroup.add(buildTree(-2.4, -4.3, 0.9, p.tree2, p.flower));
    islandGroup.add(buildTree(2.5, -4.2, 0.92, p.tree1, p.flower));

    // Árvore de Natal / eventos
    const ids = new Set(events.map(e => e.id));
    if (ids.has('natal') || ids.has('anonovo') || ids.has('reveillon')) {
      islandGroup.add(buildXmasTree(-2.2, -1.6));
    }

    // Florzinhas espalhadas na grama
    const fCols = [p.flower, '#ffffff', '#ffd1e3', '#fff3a8'];
    for (let i = 0; i < 24; i++) {
      const ang = i * 2.39996;
      const rad = 2.2 + (i % 5) * 0.8;
      const fx = Math.cos(ang) * rad, fz = Math.sin(ang) * rad * 0.85 + 0.5;
      if (Math.abs(fx) < 1.0 && fz > -0.6) continue;
      const fl = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), mat(fCols[i % 4], 0.5));
      fl.position.set(fx, 0.08, fz); fl.scale.y = 0.5;
      islandGroup.add(fl);
    }
  }

  /* ============ PERSONAGENS 3D ============ */
  const gltfLoader = (typeof THREE !== 'undefined' && THREE.GLTFLoader) ? new THREE.GLTFLoader() : null;
  const glbCache = {}, thumbCache = {};
  const GLB_CHARS = new Set(['cinnamoroll','hellokitty','mymelody','kuromi','pompompurin','pochacco','keroppi','chococat','badtzmaru','tuxedosam']);
  let thumbRenderer = null, thumbScene = null, thumbCam = null;

  function renderThumbFromGLB(raw, id) {
    if (!thumbRenderer) {
      thumbRenderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
      thumbRenderer.setSize(180, 180, false);
      thumbRenderer.toneMapping = THREE.ACESFilmicToneMapping;
      thumbRenderer.toneMappingExposure = 0.95;
      thumbScene = new THREE.Scene();
      thumbScene.add(new THREE.HemisphereLight(0xffffff, 0xc8d8c0, 0.9));
      const dl = new THREE.DirectionalLight(0xfff8ea, 0.7); dl.position.set(3, 5, 5); thumbScene.add(dl);
      thumbCam = new THREE.PerspectiveCamera(34, 1, 0.1, 30);
      thumbCam.position.set(0, 1.05, 3.4);
      thumbCam.lookAt(0, 0.8, 0);
    }
    const m = raw.clone(true);
    if (id === 'keroppi') m.rotation.y = -Math.PI / 2;
    m.updateMatrixWorld(true);
    const b1 = new THREE.Box3().setFromObject(m), s1 = b1.getSize(new THREE.Vector3());
    const sc = 1.55 / (Math.max(s1.x, s1.y, s1.z) || 1);
    m.scale.setScalar(sc); m.updateMatrixWorld(true);
    const b2 = new THREE.Box3().setFromObject(m), c2 = b2.getCenter(new THREE.Vector3());
    m.position.x -= c2.x; m.position.y -= b2.min.y; m.position.z -= c2.z;
    thumbScene.add(m);
    thumbRenderer.render(thumbScene, thumbCam);
    const url = thumbRenderer.domElement.toDataURL('image/png');
    thumbScene.remove(m);
    return url;
  }

  function getThumb(id, cb) {
    if (!GLB_CHARS.has(id) || !gltfLoader) return;
    if (thumbCache[id]) { cb(thumbCache[id]); return; }
    const done = (raw) => {
      try { thumbCache[id] = renderThumbFromGLB(raw, id); cb(thumbCache[id]); } catch (e) {}
    };
    if (glbCache[id]) { done(glbCache[id]); return; }
    gltfLoader.load(`assets/models/${id}.glb?v=25`, gltf => { glbCache[id] = gltf.scene; done(gltf.scene); }, undefined, () => {});
  }

  function attachOutfitsToGLB(g, b2, eq) {
    const pTop = eq.top ? pieceById(eq.top) : null;
    const pHat = eq.hat ? pieceById(eq.hat) : null;
    const pAcc = eq.acc ? pieceById(eq.acc) : null;
    const pShoes = eq.shoes ? pieceById(eq.shoes) : null;
    const topY = b2.max.y, midY = topY * 0.42;

    if (pHat) {
      const hatG = new THREE.Group();
      const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.34, 0.06, 16), mat(pHat.color, 0.55));
      const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.25, 0.22, 16), mat(pHat.color, 0.55));
      crown.position.y = 0.11;
      const band = new THREE.Mesh(new THREE.CylinderGeometry(0.255, 0.255, 0.06, 16), mat(pHat.trim, 0.5));
      band.position.y = 0.05;
      hatG.add(brim, crown, band);
      hatG.position.set(0, topY - 0.06, 0);
      g.add(hatG);
    }
    if (pTop) {
      const cape = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.38, 0.34, 16, 1, true), mat(pTop.color, 0.6, 0.02, { side: THREE.DoubleSide }));
      cape.position.set(0, midY - 0.12, 0); g.add(cape);
      const trim = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.045, 8, 16), mat(pTop.trim, 0.55));
      trim.rotation.x = Math.PI / 2; trim.position.set(0, midY + 0.04, 0); g.add(trim);
    }
    if (pAcc) {
      const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.055, 8, 16), mat(pAcc.color, 0.55));
      scarf.rotation.x = Math.PI / 2; scarf.position.set(0, midY + 0.06, 0); g.add(scarf);
    }
    if (pShoes) {
      [-0.18, 0.18].forEach(fx => {
        const sh = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 10), mat(pShoes.color, 0.45));
        sh.position.set(fx, 0.09, 0.08); sh.scale.set(1.05, 0.65, 1.35); g.add(sh);
      });
    }
  }

  function mountGLB(g, id, fallbackGroup, eq = {}) {
    const place = (raw) => {
      const m = raw.clone(true);
      if (id === 'keroppi') m.rotation.y = -Math.PI / 2;
      m.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
      m.updateMatrixWorld(true);
      const b1 = new THREE.Box3().setFromObject(m);
      const s1 = b1.getSize(new THREE.Vector3());
      const sc = 1.65 / (Math.max(s1.x, s1.y, s1.z) || 1);
      m.scale.setScalar(sc);
      m.updateMatrixWorld(true);
      const b2 = new THREE.Box3().setFromObject(m);
      const c2 = b2.getCenter(new THREE.Vector3());
      m.position.x -= c2.x;
      m.position.y -= b2.min.y;
      m.position.z -= c2.z;
      m.updateMatrixWorld(true);
      const b3 = new THREE.Box3().setFromObject(m);
      if (fallbackGroup.parent === g) g.remove(fallbackGroup);
      g.add(m);
      attachOutfitsToGLB(g, b3, eq);
    };
    if (glbCache[id]) { place(glbCache[id]); return; }
    gltfLoader.load(`assets/models/${id}.glb?v=25`, gltf => {
      glbCache[id] = gltf.scene;
      place(gltf.scene);
    }, undefined, () => {});
  }

  function buildChar3D(c, eq = {}) {
    const g = new THREE.Group();
    const bm = mat(c.body, 0.62);
    const em = mat(c.earColor || c.body, 0.62);
    const eyeM = mat(c.eye || '#3d4a86', 0.2);
    const pTop = eq.top ? pieceById(eq.top) : null;
    const pHat = eq.hat ? pieceById(eq.hat) : null;
    const pAcc = eq.acc ? pieceById(eq.acc) : null;
    const pShoes = eq.shoes ? pieceById(eq.shoes) : null;

    // Sombra suave no chão
    const sh = new THREE.Mesh(new THREE.CircleGeometry(0.46, 18), new THREE.MeshBasicMaterial({ color: 0x503c50, transparent: true, opacity: 0.2 }));
    sh.rotation.x = -Math.PI / 2; sh.position.y = 0.03; g.add(sh);

    const fb = new THREE.Group();
    g.add(fb);
    if (GLB_CHARS.has(c.id) && gltfLoader) {
      mountGLB(g, c.id, fb, eq);
    }

    // Corpo fofinho (roupa equipada ou padrão do personagem)
    const bodyCol = pTop ? pTop.color : (c.overalls || c.body);
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.36, 18, 14), mat(bodyCol, 0.62));
    body.position.y = 0.42; body.scale.set(1, 1.05, 0.9); body.castShadow = true;
    fb.add(body);
    if (pTop) {
      const collar = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.055, 8, 16), mat(pTop.trim, 0.55));
      collar.rotation.x = Math.PI / 2; collar.position.y = 0.7; fb.add(collar);
    } else if (c.overalls) {
      [-0.12, 0.12].forEach(bx => {
        const btn = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 8), mat('#ffd147', 0.3));
        btn.position.set(bx, 0.56, 0.31); fb.add(btn);
      });
    }

    // Rabinho enrolado do Cinnamoroll atrás
    if (c.id === 'cinnamoroll' || c.id === 'floquinho') {
      const tail = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.06, 8, 14), bm);
      tail.position.set(0, 0.34, -0.34); tail.castShadow = true; fb.add(tail);
    }

    // Pézinhos / sapatos equipados
    [-0.15, 0.15].forEach(fx => {
      const foot = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 10), pShoes ? mat(pShoes.color, 0.45) : bm);
      foot.position.set(fx, 0.11, 0.06); foot.scale.set(1.05, 0.72, 1.28); foot.castShadow = true;
      fb.add(foot);
    });

    // Bracinhos
    [-0.36, 0.36].forEach((ax, idx) => {
      const arm = new THREE.Mesh(new THREE.SphereGeometry(0.115, 10, 10), bm);
      arm.position.set(ax, 0.45, 0.05); arm.scale.set(0.9, 1.2, 0.9);
      arm.rotation.z = idx === 0 ? 0.25 : -0.25; arm.castShadow = true;
      fb.add(arm);
    });

    // Cabeça chibi larga estilo Sanrio
    const head = new THREE.Group();
    head.position.y = 1.02;
    const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.54, 22, 18), bm);
    cranium.scale.set(1.22, 0.92, 0.96); cranium.castShadow = true;
    head.add(cranium);

    // Olhos + brilho + bochechas + nariz/bigodes
    if (c.bigEyes) { // Keroppi
      [-0.22, 0.22].forEach(ex => {
        const wEye = new THREE.Mesh(new THREE.SphereGeometry(0.17, 14, 12), mat('#ffffff', 0.3));
        wEye.position.set(ex, 0.44, 0.18); head.add(wEye);
        const p = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 10), eyeM);
        p.position.set(ex, 0.44, 0.32); head.add(p);
      });
    } else {
      const exOff = c.id === 'cinnamoroll' || c.id === 'floquinho' ? 0.24 : 0.21;
      [-exOff, exOff].forEach(ex => {
        const eye = new THREE.Mesh(new THREE.SphereGeometry(0.068, 12, 10), eyeM);
        eye.position.set(ex, -0.02, 0.49); eye.scale.set(0.88, 1.25, 0.5);
        head.add(eye);
        const spec = new THREE.Mesh(new THREE.SphereGeometry(0.022, 6, 6), new THREE.MeshBasicMaterial({ color: 0xffffff }));
        spec.position.set(ex + 0.02, 0.01, 0.525);
        head.add(spec);
        if (c.id !== 'hellokitty' && c.id !== 'xodo') {
          const blush = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 8), mat(c.blush || '#ff9ec4', 0.8));
          blush.position.set(ex * 1.62, -0.13, 0.44); blush.scale.set(1.25, 0.72, 0.3);
          head.add(blush);
        }
      });
    }
    if (c.nose) {
      const nose = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 8), mat(c.nose, 0.4));
      nose.position.set(0, -0.09, 0.51); nose.scale.set(1.2, 0.85, 0.6); head.add(nose);
    }
    if (c.whiskers) {
      const wm = mat('#2d2530', 0.5);
      [-1, 1].forEach(side => {
        [-0.08, -0.02, 0.04].forEach((wy, idx) => {
          const w = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.22, 6), wm);
          w.rotation.z = Math.PI / 2 + side * (idx - 1) * 0.14;
          w.position.set(side * 0.56, wy - 0.04, 0.3); head.add(w);
        });
      });
    }

    // Orelhas e capuzes
    if (c.ears === 'floppylong') {
      [-0.86, 0.86].forEach((ox, idx) => {
        const ear = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 12), em);
        ear.position.set(ox, -0.03, 0); ear.scale.set(1.85, 0.55, 0.52);
        ear.rotation.z = idx === 0 ? 0.34 : -0.34; ear.castShadow = true;
        head.add(ear);
      });
    } else if (c.ears === 'hoodrabbit' || c.ears === 'jester') {
      const hood = new THREE.Mesh(new THREE.SphereGeometry(0.57, 18, 14), mat(c.hood || '#ff9ec4', 0.68));
      hood.position.set(0, 0.02, -0.05); hood.scale.set(1.22, 0.96, 0.95); head.add(hood);
      [-0.24, 0.24].forEach((ox, idx) => {
        const ear = new THREE.Mesh(new THREE.SphereGeometry(0.15, 12, 10), em);
        ear.position.set(ox, 0.62, 0); ear.scale.set(0.8, 2.0, 0.55);
        ear.rotation.z = c.ears === 'jester' ? (idx === 0 ? 0.35 : -0.35) : (idx === 1 ? -0.25 : 0.05);
        ear.castShadow = true; head.add(ear);
        if (c.ears === 'jester') {
          const pom = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), mat('#ff85b3', 0.5));
          pom.position.set(ox * 1.45, 0.88, 0); head.add(pom);
        }
      });
    } else if (c.ears === 'pointy' || c.ears === 'tufts') {
      [-0.36, 0.36].forEach((ox, idx) => {
        const ear = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.34, 12), em);
        ear.position.set(ox, 0.46, 0); ear.rotation.z = idx === 0 ? 0.28 : -0.28;
        ear.castShadow = true; head.add(ear);
      });
    } else if (c.ears === 'floppy' || c.ears === 'cloud') {
      [-0.58, 0.58].forEach((ox, idx) => {
        const ear = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), em);
        ear.position.set(ox, 0.02, 0); ear.scale.set(0.7, 1.4, 0.55);
        ear.rotation.z = idx === 0 ? 0.42 : -0.42; ear.castShadow = true;
        head.add(ear);
      });
    } else if (c.ears === 'round') {
      [-0.38, 0.38].forEach(ox => {
        const ear = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 10), em);
        ear.position.set(ox, 0.42, 0); ear.scale.z = 0.6; ear.castShadow = true;
        head.add(ear);
      });
    }

    // Chapéu / acessório equipado no guarda-roupa
    if (pHat) {
      const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.34, 0.06, 16), mat(pHat.color, 0.55));
      brim.position.set(0, 0.48, 0); head.add(brim);
      const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.25, 0.22, 16), mat(pHat.color, 0.55));
      crown.position.set(0, 0.59, 0); head.add(crown);
      const band = new THREE.Mesh(new THREE.CylinderGeometry(0.255, 0.255, 0.06, 16), mat(pHat.trim, 0.5));
      band.position.set(0, 0.53, 0); head.add(band);
    } else if (c.acc === 'sailor') {
      const hat = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 0.16, 14), mat('#ffffff', 0.55));
      hat.position.set(0, 0.54, 0); head.add(hat);
      const band = new THREE.Mesh(new THREE.CylinderGeometry(0.265, 0.265, 0.05, 14), mat(c.accColor || '#7ec8e3', 0.55));
      band.position.set(0, 0.49, 0); head.add(band);
    } else if (c.acc === 'bow') {
      [-0.12, 0.12].forEach(bx => {
        const b = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 10), mat(c.accColor || '#ff4d6d', 0.45));
        b.position.set(0.36 + bx, 0.38, 0.2); b.scale.set(1.1, 0.85, 0.6); head.add(b);
      });
    } else if (c.acc === 'beret') {
      const ber = new THREE.Mesh(new THREE.SphereGeometry(0.3, 14, 10), mat(c.accColor || '#7a523c', 0.7));
      ber.position.set(0, 0.54, 0); ber.scale.set(1.2, 0.42, 1.1); head.add(ber);
    } else if (c.acc === 'santa') {
      const hat = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.55, 14), mat('#ff4d6d', 0.6));
      hat.position.set(0, 0.58, 0); head.add(hat);
      const pom = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 8), mat('#ffffff'));
      pom.position.set(0, 0.86, 0); head.add(pom);
    }

    if (pAcc) {
      const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.065, 8, 16), mat(pAcc.color, 0.55));
      scarf.rotation.x = Math.PI / 2; scarf.position.set(0, 0.72, 0); fb.add(scarf);
    }

    fb.add(head);
    g.userData.charId = c.id;
    return g;
  }

  function buildShell3D(idx) {
    const g = new THREE.Group();
    const cols = ['#ffd1e3', '#ffe57f', '#a8e6cf', '#ffd84d', '#ff8fa3'];
    const m = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 1), mat(cols[idx % cols.length], 0.3));
    m.scale.y = 0.65; m.position.y = 0.22; m.castShadow = true;
    g.add(m);
    g.userData.shellIndex = idx;
    return g;
  }

  /* ============ ATUALIZAÇÃO ============ */
  function syncState(island, events, owned, companion, shellsTaken, unlocked, equipped = {}) {
    if (!started) return;
    const key = island.id + '|' + events.map(e => e.id).join(',');
    if (key !== lastKey) { buildIsland(island, events); lastKey = key; }

    while (actorsGroup.children.length) actorsGroup.remove(actorsGroup.children[0]);
    friendMeshes = []; shellMeshes = []; meMesh = null;

    if (!unlocked) return;

    // Companheiro principal com suas roupas equipadas
    meMesh = buildChar3D(charById(companion), equipped);
    meMesh.position.copy(curPos);
    meMesh.rotation.y = curRot;
    actorsGroup.add(meMesh);

    // Amigos desbloqueados na ilha (visíveis acima do cartão de missões)
    const spots = [[-2.5, 0.5], [2.5, 0.6], [-3.3, 1.5], [3.2, 1.4], [-1.8, 2.0], [1.9, 2.0]];
    owned.filter(id => id !== companion).slice(0, 6).forEach((id, i) => {
      const fm = buildChar3D(charById(id));
      const [sx, sz] = spots[i % spots.length];
      fm.position.set(sx, 0, sz);
      fm.rotation.y = sx > 0 ? -0.45 : 0.45;
      fm.scale.setScalar(0.84);
      fm.userData.phase = i * 1.4;
      actorsGroup.add(fm);
      friendMeshes.push(fm);
    });

    // Conchinhas / estrelas colecionáveis
    const shSpots = [[-3.8, 2.6], [3.7, 2.8], [1.4, 5.2]];
    for (let i = 0; i < 3; i++) {
      if (shellsTaken.includes(i)) continue;
      const sh = buildShell3D(i);
      sh.position.set(shSpots[i][0], 0, shSpots[i][1]);
      actorsGroup.add(sh);
      shellMeshes.push(sh);
    }
  }

  function animate() {
    if (!started) return;
    requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;

    // Balanço suave das árvores
    treeMeshes.forEach(tr => { tr.rotation.z = Math.sin(t * 1.4 + tr.userData.phase) * 0.025; });

    // Movimento suave do personagem principal
    if (meMesh) {
      const dist = curPos.distanceTo(targetPos);
      if (dist > 0.05) {
        const dir = new THREE.Vector3().subVectors(targetPos, curPos);
        const step = Math.min(dist, dt * 3.4);
        curPos.addScaledVector(dir.normalize(), step);
        const wantRot = Math.atan2(dir.x, dir.z);
        curRot += (wantRot - curRot) * Math.min(1, dt * 10);
        meMesh.position.set(curPos.x, Math.abs(Math.sin(t * 14)) * 0.18, curPos.z);
        meMesh.rotation.y = curRot;
      } else {
        meMesh.position.set(curPos.x, Math.sin(t * 2.8) * 0.04, curPos.z);
      }
    }

    // Idle dos amigos e conchinhas
    friendMeshes.forEach(f => { f.position.y = Math.sin(t * 2.5 + f.userData.phase) * 0.04; });
    shellMeshes.forEach((s, i) => { s.rotation.y = t * 1.6 + i; s.position.y = Math.sin(t * 2.8 + i) * 0.08; });

    if (waterMesh) waterMesh.position.y = -0.35 + Math.sin(t * 1.2) * 0.04;
    renderer.render(scene, camera);
  }

  function screenPosFor(mesh) {
    if (!mesh || !camera || !renderer) return { x: 50, y: 45 };
    const v = mesh.position.clone().add(new THREE.Vector3(0, 1.8, 0)).project(camera);
    return { x: (v.x * 0.5 + 0.5) * 100, y: (-v.y * 0.5 + 0.5) * 100 };
  }

  return { init, syncState, screenPosFor, getMe: () => meMesh, getThumb, hasGLB: id => GLB_CHARS.has(id), cachedThumb: id => thumbCache[id] || '' };
})();
