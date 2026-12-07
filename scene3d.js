(() => {
  'use strict';

  function initChristmas3D() {
    const canvas = document.getElementById('threeCanvas');
    if (!canvas || typeof window.THREE === 'undefined') {
      return;
    }

    const THREE = window.THREE;

    /* =========================================================
       SCENE, RENDERER & STUDIO WINTER ENVIRONMENT MAP
       ========================================================= */
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x0a1c34, 0.0138);

    const camera = new THREE.PerspectiveCamera(
      40,
      window.innerWidth / window.innerHeight,
      0.2,
      190
    );

    const renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance'
    });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    renderer.outputEncoding = THREE.sRGBEncoding;

    // Generate Studio Winter Night + Aurora + Warm Village Environment Map (PMREM)
    // Gives realistic reflections on metallic ornaments, frozen pond, icicles, brass & snow!
    function buildEnvironmentMap() {
      const c = document.createElement('canvas');
      c.width = 512;
      c.height = 256;
      const ctx = c.getContext('2d');

      const sky = ctx.createLinearGradient(0, 0, 0, 256);
      sky.addColorStop(0, '#040a18');
      sky.addColorStop(0.32, '#0d2b45');
      sky.addColorStop(0.5, '#1d4a6e');
      sky.addColorStop(0.58, '#283c52');
      sky.addColorStop(1, '#0e1b2a');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, 512, 256);

      // Aurora emerald band in reflections
      const aur = ctx.createLinearGradient(0, 40, 512, 110);
      aur.addColorStop(0, 'rgba(38, 224, 178, 0)');
      aur.addColorStop(0.35, 'rgba(56, 232, 186, 0.42)');
      aur.addColorStop(0.65, 'rgba(92, 180, 255, 0.35)');
      aur.addColorStop(1, 'rgba(38, 224, 178, 0)');
      ctx.fillStyle = aur;
      ctx.fillRect(0, 32, 512, 76);

      // Luminous moon reflection spot
      const moonG = ctx.createRadialGradient(130, 62, 2, 130, 62, 54);
      moonG.addColorStop(0, 'rgba(255, 252, 228, 1)');
      moonG.addColorStop(0.35, 'rgba(255, 238, 182, 0.5)');
      moonG.addColorStop(1, 'rgba(255, 238, 182, 0)');
      ctx.fillStyle = moonG;
      ctx.fillRect(70, 5, 120, 120);

      // Warm golden village lights near horizon for realistic metallic ornament glints
      [90, 210, 315, 425].forEach((lx) => {
        const wg = ctx.createRadialGradient(lx, 136, 2, lx, 136, 44);
        wg.addColorStop(0, 'rgba(255, 218, 118, 0.92)');
        wg.addColorStop(0.45, 'rgba(255, 168, 56, 0.32)');
        wg.addColorStop(1, 'rgba(255, 168, 56, 0)');
        ctx.fillStyle = wg;
        ctx.fillRect(lx - 48, 88, 96, 96);
      });

      const tex = new THREE.CanvasTexture(c);
      tex.mapping = THREE.EquirectangularReflectionMapping;
      tex.encoding = THREE.sRGBEncoding;

      const pmrem = new THREE.PMREMGenerator(renderer);
      pmrem.compileEquirectangularShader();
      const envRT = pmrem.fromEquirectangular(tex);
      scene.environment = envRT.texture;
      tex.dispose();
      pmrem.dispose();
    }
    buildEnvironmentMap();

    // Multi-Point Cinematic Winter Lighting
    const hemiLight = new THREE.HemisphereLight(0xa3cef5, 0x1a3048, 0.68);
    scene.add(hemiLight);

    const moonLight = new THREE.DirectionalLight(0xd9efff, 1.18);
    moonLight.position.set(-19, 26, 15);
    moonLight.castShadow = true;
    moonLight.shadow.mapSize.width = 2048;
    moonLight.shadow.mapSize.height = 2048;
    moonLight.shadow.camera.near = 2;
    moonLight.shadow.camera.far = 75;
    const d = 23;
    moonLight.shadow.camera.left = -d;
    moonLight.shadow.camera.right = d;
    moonLight.shadow.camera.top = d;
    moonLight.shadow.camera.bottom = -d;
    moonLight.shadow.bias = -0.0004;
    moonLight.shadow.normalBias = 0.02;
    scene.add(moonLight);

    const auroraRim = new THREE.DirectionalLight(0x52dfb8, 0.38);
    auroraRim.position.set(12, 15, -24);
    scene.add(auroraRim);

    /* =========================================================
       PROCEDURAL PBR TEXTURES (DIFFUSE + BUMP + ROUGHNESS)
       ========================================================= */
    function drawRoundRect(ctx, x, y, w, h, r) {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + w - r, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + r);
      ctx.lineTo(x + w, y + h - r);
      ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      ctx.lineTo(x + r, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();
    }

    function createWoodTextures() {
      const c = document.createElement('canvas');
      const b = document.createElement('canvas');
      c.width = b.width = 512;
      c.height = b.height = 512;
      const ctx = c.getContext('2d');
      const btx = b.getContext('2d');

      ctx.fillStyle = '#5c341f';
      ctx.fillRect(0, 0, 512, 512);
      btx.fillStyle = '#808080';
      btx.fillRect(0, 0, 512, 512);

      const plankCount = 10;
      const ph = 512 / plankCount;
      for (let i = 0; i < plankCount; i++) {
        const y = i * ph;
        const shade = ((i * 17) % 15) - 7;
        const gGrad = ctx.createLinearGradient(0, y, 0, y + ph);
        gGrad.addColorStop(0, `rgb(${112 + shade}, ${66 + Math.floor(shade * 0.6)}, ${40 + Math.floor(shade * 0.4)})`);
        gGrad.addColorStop(0.45, `rgb(${94 + shade}, ${54 + Math.floor(shade * 0.6)}, ${32 + Math.floor(shade * 0.4)})`);
        gGrad.addColorStop(1, `rgb(${68 + shade}, ${38 + Math.floor(shade * 0.5)}, ${22 + Math.floor(shade * 0.4)})`);
        ctx.fillStyle = gGrad;
        ctx.fillRect(0, y, 512, ph - 3);

        // Raised rounded log profile on bump map
        const bGrad = btx.createLinearGradient(0, y, 0, y + ph);
        bGrad.addColorStop(0, '#555555');
        bGrad.addColorStop(0.25, '#dcdcdc');
        bGrad.addColorStop(0.75, '#c8c8c8');
        bGrad.addColorStop(0.94, '#3a3a3a');
        bGrad.addColorStop(1, '#101010');
        btx.fillStyle = bGrad;
        btx.fillRect(0, y, 512, ph);

        // Organic wood grain fibers
        for (let g = 0; g < 22; g++) {
          const gy = y + (g / 22) * (ph - 4);
          ctx.fillStyle = g % 2 === 0 ? 'rgba(34, 15, 7, 0.16)' : 'rgba(170, 114, 72, 0.11)';
          ctx.fillRect(0, gy, 512, 1.4);
          btx.fillStyle = g % 2 === 0 ? 'rgba(0,0,0,0.08)' : 'rgba(255,255,255,0.06)';
          btx.fillRect(0, gy, 512, 1.2);
        }

        // Deep bevel seam
        ctx.fillStyle = 'rgba(22, 10, 5, 0.8)';
        ctx.fillRect(0, y + ph - 3.5, 512, 3.5);
      }

      const map = new THREE.CanvasTexture(c);
      const bumpMap = new THREE.CanvasTexture(b);
      [map, bumpMap].forEach((t) => {
        t.wrapS = THREE.RepeatWrapping;
        t.wrapT = THREE.RepeatWrapping;
      });
      map.encoding = THREE.sRGBEncoding;
      return { map, bumpMap };
    }

    function createStoneTextures() {
      const c = document.createElement('canvas');
      const b = document.createElement('canvas');
      c.width = b.width = 512;
      c.height = b.height = 512;
      const ctx = c.getContext('2d');
      const btx = b.getContext('2d');

      ctx.fillStyle = '#252c38';
      ctx.fillRect(0, 0, 512, 512);
      btx.fillStyle = '#1c1c1c';
      btx.fillRect(0, 0, 512, 512);

      const rows = 10;
      const rh = 512 / rows;
      for (let r = 0; r < rows; r++) {
        const offset = (r % 2) * 40;
        let x = -offset;
        while (x < 512) {
          const w = 52 + ((r * 19 + Math.floor(x)) % 38);
          const v = 74 + ((r * 31 + Math.floor(x) * 7) % 42);
          const warmShift = ((r + Math.floor(x)) % 3 === 0) ? 8 : 0;

          ctx.fillStyle = `rgb(${v + warmShift}, ${v + 4}, ${v + 12 - warmShift})`;
          drawRoundRect(ctx, x + 3, r * rh + 3, w - 6, rh - 6, 7);
          ctx.fill();
          ctx.strokeStyle = 'rgba(18, 22, 30, 0.72)';
          ctx.lineWidth = 2.4;
          ctx.stroke();

          // Subtle top bevel highlight on each stone
          ctx.fillStyle = 'rgba(215, 232, 250, 0.12)';
          drawRoundRect(ctx, x + 6, r * rh + 5, w - 12, (rh - 10) * 0.35, 4);
          ctx.fill();

          btx.fillStyle = `rgb(${175 + (v % 65)}, ${175 + (v % 65)}, ${175 + (v % 65)})`;
          drawRoundRect(btx, x + 4, r * rh + 4, w - 8, rh - 8, 7);
          btx.fill();
          x += w;
        }
      }

      const map = new THREE.CanvasTexture(c);
      const bumpMap = new THREE.CanvasTexture(b);
      [map, bumpMap].forEach((t) => {
        t.wrapS = THREE.RepeatWrapping;
        t.wrapT = THREE.RepeatWrapping;
      });
      map.encoding = THREE.sRGBEncoding;
      return { map, bumpMap };
    }

    function createSnowMicroTextures() {
      const b = document.createElement('canvas');
      const r = document.createElement('canvas');
      b.width = r.width = 256;
      b.height = r.height = 256;
      const btx = b.getContext('2d');
      const rtx = r.getContext('2d');

      btx.fillStyle = '#808080';
      btx.fillRect(0, 0, 256, 256);
      rtx.fillStyle = '#bcbcbc';
      rtx.fillRect(0, 0, 256, 256);

      // Soft snow powder ripples
      for (let i = 0; i < 65; i++) {
        const x = Math.random() * 256;
        const y = Math.random() * 256;
        const rad = 12 + Math.random() * 28;
        const g = btx.createRadialGradient(x, y, 0, x, y, rad);
        const lum = Math.random() > 0.5 ? 210 : 65;
        g.addColorStop(0, `rgba(${lum},${lum},${lum},0.18)`);
        g.addColorStop(1, 'rgba(128,128,128,0)');
        btx.fillStyle = g;
        btx.fillRect(x - rad, y - rad, rad * 2, rad * 2);
      }

      // Crystalline ice micro-glint speckles in roughness map (dark = shiny sparkle!)
      for (let i = 0; i < 950; i++) {
        const x = Math.random() * 256;
        const y = Math.random() * 256;
        rtx.fillStyle = Math.random() > 0.86 ? '#262626' : '#dcdcdc';
        rtx.fillRect(x, y, 1.8, 1.8);
      }

      const bumpMap = new THREE.CanvasTexture(b);
      const roughnessMap = new THREE.CanvasTexture(r);
      [bumpMap, roughnessMap].forEach((t) => {
        t.wrapS = THREE.RepeatWrapping;
        t.wrapT = THREE.RepeatWrapping;
        t.repeat.set(16, 16);
      });
      return { bumpMap, roughnessMap };
    }

    function createStuccoTexture() {
      const c = document.createElement('canvas');
      c.width = 256;
      c.height = 256;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#ebe1ce';
      ctx.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 2200; i++) {
        const x = Math.random() * 256;
        const y = Math.random() * 256;
        const a = Math.random() * 0.085;
        ctx.fillStyle = Math.random() > 0.5 ? `rgba(116, 92, 68, ${a})` : `rgba(255, 252, 242, ${a})`;
        ctx.fillRect(x, y, 2, 2);
      }
      const tex = new THREE.CanvasTexture(c);
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.encoding = THREE.sRGBEncoding;
      return tex;
    }

    function createWarmWindowTexture() {
      const c = document.createElement('canvas');
      c.width = 256;
      c.height = 256;
      const ctx = c.getContext('2d');

      const grad = ctx.createRadialGradient(128, 146, 10, 128, 128, 168);
      grad.addColorStop(0, '#fffef0');
      grad.addColorStop(0.36, '#ffdc7d');
      grad.addColorStop(0.75, '#ec9424');
      grad.addColorStop(1, '#9e4209');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 256, 256);

      // Warm cozy interior drapery silhouette
      ctx.fillStyle = 'rgba(118, 34, 14, 0.28)';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(72, 54, 24, 178);
      ctx.lineTo(0, 178);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(256, 0);
      ctx.quadraticCurveTo(184, 54, 232, 178);
      ctx.lineTo(256, 178);
      ctx.closePath();
      ctx.fill();

      // Tiny silhouette of a glowing candle/mini wreath inside window
      ctx.fillStyle = 'rgba(255, 255, 235, 0.65)';
      ctx.beginPath();
      ctx.arc(128, 184, 14, 0, Math.PI * 2);
      ctx.fill();

      // Delicate frosted winter glass corners
      const frost = ctx.createRadialGradient(128, 128, 72, 128, 128, 178);
      frost.addColorStop(0, 'rgba(255,255,255,0)');
      frost.addColorStop(1, 'rgba(225,244,255,0.34)');
      ctx.fillStyle = frost;
      ctx.fillRect(0, 0, 256, 256);

      // Mullion lattice crossbars
      ctx.fillStyle = '#2d170f';
      ctx.fillRect(121, 0, 14, 256);
      ctx.fillRect(0, 121, 256, 14);
      ctx.fillRect(0, 0, 256, 8);
      ctx.fillRect(0, 248, 256, 8);

      const tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      return tex;
    }

    function createGlowSpriteTexture(innerColor, midColor) {
      const c = document.createElement('canvas');
      c.width = 128;
      c.height = 128;
      const ctx = c.getContext('2d');
      const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
      g.addColorStop(0, innerColor);
      g.addColorStop(0.32, midColor);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 128, 128);
      const tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      return tex;
    }

    function createSmokeTexture() {
      const c = document.createElement('canvas');
      c.width = 128;
      c.height = 128;
      const ctx = c.getContext('2d');
      const g = ctx.createRadialGradient(64, 64, 6, 64, 64, 62);
      g.addColorStop(0, 'rgba(232, 244, 255, 0.5)');
      g.addColorStop(0.55, 'rgba(205, 226, 246, 0.22)');
      g.addColorStop(1, 'rgba(205, 226, 246, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 128, 128);
      const tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      return tex;
    }

    function createSnowflakeSpriteTexture() {
      const c = document.createElement('canvas');
      c.width = 64;
      c.height = 64;
      const ctx = c.getContext('2d');
      const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 30);
      g.addColorStop(0, 'rgba(255, 255, 255, 1)');
      g.addColorStop(0.42, 'rgba(225, 244, 255, 0.85)');
      g.addColorStop(1, 'rgba(225, 244, 255, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 64, 64);
      return new THREE.CanvasTexture(c);
    }

    const woodMaps = createWoodTextures();
    const stoneMaps = createStoneTextures();
    const snowMaps = createSnowMicroTextures();
    const stuccoTex = createStuccoTexture();
    const winTex = createWarmWindowTexture();
    const warmGlowTex = createGlowSpriteTexture('rgba(255, 250, 222, 1)', 'rgba(255, 196, 80, 0.44)');
    const groundSpillTex = createGlowSpriteTexture('rgba(255, 210, 112, 0.52)', 'rgba(255, 166, 56, 0.16)');
    const starGlowTex = createGlowSpriteTexture('rgba(255, 255, 242, 1)', 'rgba(255, 220, 106, 0.5)');
    const smokeTex = createSmokeTexture();
    const snowDotTex = createSnowflakeSpriteTexture();

    /* =========================================================
       STUDIO PBR MATERIALS
       ========================================================= */
    const matSnowGround = new THREE.MeshStandardMaterial({
      color: 0xeef6ff,
      bumpMap: snowMaps.bumpMap,
      bumpScale: 0.08,
      roughnessMap: snowMaps.roughnessMap,
      roughness: 0.72,
      metalness: 0.06,
      envMapIntensity: 0.9
    });

    const matSnowRoof = new THREE.MeshStandardMaterial({
      color: 0xf7fbff,
      bumpMap: snowMaps.bumpMap,
      bumpScale: 0.04,
      roughness: 0.58,
      metalness: 0.05,
      envMapIntensity: 0.85
    });

    const matWoodWall = new THREE.MeshStandardMaterial({
      map: woodMaps.map,
      bumpMap: woodMaps.bumpMap,
      bumpScale: 0.1,
      roughness: 0.8,
      metalness: 0.04
    });

    const matDarkTimber = new THREE.MeshStandardMaterial({
      color: 0x2e1910,
      bumpMap: woodMaps.bumpMap,
      bumpScale: 0.04,
      roughness: 0.82,
      metalness: 0.06
    });

    const matRoofShingle = new THREE.MeshStandardMaterial({
      color: 0x221716,
      roughness: 0.86,
      metalness: 0.08
    });

    const matStone = new THREE.MeshStandardMaterial({
      map: stoneMaps.map,
      bumpMap: stoneMaps.bumpMap,
      bumpScale: 0.12,
      roughness: 0.88,
      metalness: 0.05
    });

    const matStucco = new THREE.MeshStandardMaterial({
      map: stuccoTex,
      roughness: 0.9,
      metalness: 0.02
    });

    const matShutter = new THREE.MeshStandardMaterial({
      color: 0x154d35,
      roughness: 0.68,
      metalness: 0.08
    });

    const matCrimson = new THREE.MeshStandardMaterial({
      color: 0xc81d2f,
      roughness: 0.45,
      metalness: 0.14
    });

    const matWarmGlass = new THREE.MeshStandardMaterial({
      map: winTex,
      emissive: new THREE.Color(0xffb648),
      emissiveMap: winTex,
      emissiveIntensity: 1.65,
      roughness: 0.18,
      metalness: 0.18,
      envMapIntensity: 1.1
    });

    const matIcicle = new THREE.MeshStandardMaterial({
      color: 0xdff5ff,
      emissive: 0x52b0e0,
      emissiveIntensity: 0.28,
      roughness: 0.08,
      metalness: 0.35,
      transparent: true,
      opacity: 0.84,
      envMapIntensity: 1.6
    });

    const matGold = new THREE.MeshStandardMaterial({
      color: 0xf7cb54,
      emissive: 0xd4961a,
      emissiveIntensity: 0.38,
      roughness: 0.18,
      metalness: 0.92,
      envMapIntensity: 1.6
    });

    /* =========================================================
       HELPER: ORGANIC SCULPTED PINE TIER GEOMETRY (NO FLAT CONES!)
       ========================================================= */
    function createOrganicPineTierGeo(radius, height, lobes = 9) {
      const geo = new THREE.ConeGeometry(radius, height, lobes * 3, 4, false);
      const pos = geo.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        let x = pos.getX(i);
        let y = pos.getY(i);
        let z = pos.getZ(i);
        const tFromTop = (height * 0.5 - y) / height; // 0 at peak, 1 at bottom rim
        if (tFromTop > 0.12) {
          const ang = Math.atan2(z, x);
          const wave = Math.sin(ang * lobes) * 0.14 + Math.cos(ang * lobes * 2) * 0.05;
          const radialBoost = 1 + wave * tFromTop;
          x *= radialBoost;
          z *= radialBoost;
          // Droop branch tips gently under weight of snow
          y -= Math.max(0, wave) * height * 0.24 * tFromTop;
          pos.setXYZ(i, x, y, z);
        }
      }
      geo.computeVertexNormals();
      return geo;
    }

    function addGroundWarmSpill(x, z, size = 4.6, opacity = 0.72) {
      const plane = new THREE.Mesh(
        new THREE.PlaneGeometry(size, size),
        new THREE.MeshBasicMaterial({
          map: groundSpillTex,
          transparent: true,
          opacity,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        })
      );
      plane.rotation.x = -Math.PI / 2;
      plane.position.set(x, terrainHeight(x, z) + 0.04, z);
      scene.add(plane);
    }

    /* =========================================================
       SCULPTED SNOW TERRAIN + REFLECTIVE FROZEN ICE POND
       ========================================================= */
    function terrainHeight(x, z) {
      // Keep main chalet, porch, snowman, streetlamp & hero tree yard smoothly level
      const distCenter = Math.hypot((x - 0.5) * 0.82, (z - 1.2) * 0.92);
      const flatMask = Math.min(1, Math.max(0, (distCenter - 9.4) / 9.2));
      const smooth = flatMask * flatMask * (3 - 2 * flatMask);

      const gentleWaves =
        Math.sin(x * 0.09) * Math.cos(z * 0.088) * 1.7 +
        Math.sin((x + z) * 0.055) * 0.9;
      const backSlope = z < -6.5 ? Math.pow((-6.5 - z) * 0.108, 1.48) * 1.45 : 0;

      // Subtle shallow basin for frozen mirror ice pond on front-right (x: 8.2, z: 6.2)
      const pondDist = Math.hypot((x - 8.2) / 3.9, (z - 6.2) / 2.6);
      const pondDip = pondDist < 1.35 ? -0.26 * Math.pow(Math.max(0, 1 - pondDist / 1.35), 2) : 0;

      return (gentleWaves + backSlope) * smooth + pondDip;
    }

    function buildSnowTerrainAndPond() {
      const geo = new THREE.PlaneGeometry(140, 120, 110, 96);
      geo.rotateX(-Math.PI / 2);
      const pos = geo.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i);
        const z = pos.getZ(i);
        pos.setY(i, terrainHeight(x, z));
      }
      geo.computeVertexNormals();

      const mesh = new THREE.Mesh(geo, matSnowGround);
      mesh.receiveShadow = true;
      scene.add(mesh);

      // Glistening Reflective Frozen Ice Pond (Right Foreground)
      const pondMat = new THREE.MeshStandardMaterial({
        color: 0x4b87b3,
        emissive: 0x0b2238,
        emissiveIntensity: 0.35,
        roughness: 0.07,
        metalness: 0.72,
        envMapIntensity: 1.75
      });
      const pond = new THREE.Mesh(new THREE.CircleGeometry(3.45, 36), pondMat);
      pond.rotation.x = -Math.PI / 2;
      pond.scale.set(1.12, 0.74, 1);
      pond.position.set(8.2, -0.04, 6.2);
      pond.receiveShadow = true;
      scene.add(pond);

      // Snow-capped river stones framing the frozen pond edge
      for (let i = 0; i < 14; i++) {
        const ang = (i / 14) * Math.PI * 2;
        const rx = 8.2 + Math.cos(ang) * (3.7 + (i % 3) * 0.2);
        const rz = 6.2 + Math.sin(ang) * (2.45 + (i % 2) * 0.22);
        const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.32 + (i % 3) * 0.1, 0), matStone);
        rock.position.set(rx, terrainHeight(rx, rz) + 0.08, rz);
        rock.scale.set(1.3, 0.68, 1.1);
        rock.rotation.y = i * 0.8;
        scene.add(rock);

        const cap = new THREE.Mesh(new THREE.SphereGeometry(0.24 + (i % 3) * 0.07, 8, 6), matSnowRoof);
        cap.position.set(rx, terrainHeight(rx, rz) + 0.24, rz);
        cap.scale.set(1.2, 0.42, 1.0);
        scene.add(cap);
      }

      // Curving Cobblestone Pathway from Chalet Front Steps
      const stonePathMat = new THREE.MeshStandardMaterial({ color: 0x5c6b7b, roughness: 0.88 });
      const pathPts = [
        [-1.32, 4.9], [-0.88, 5.7], [-0.3, 6.55], [0.38, 7.35],
        [1.18, 8.15], [2.08, 8.85], [3.05, 9.45]
      ];
      pathPts.forEach(([sx, sz], idx) => {
        const st = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.52, 0.12, 9), stonePathMat);
        st.position.set(sx, terrainHeight(sx, sz) + 0.03, sz);
        st.rotation.y = idx * 0.65;
        st.scale.set(1.18, 1, 0.8);
        st.receiveShadow = true;
        scene.add(st);
      });
    }

    /* =========================================================
       ARCHITECTURAL HELPERS (WINDOWS, GARLANDS, POTTED PINES)
       ========================================================= */
    function createWindow3D(w = 1.28, h = 1.32, withShutters = true) {
      const grp = new THREE.Group();

      const pane = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.08), matWarmGlass);
      grp.add(pane);

      const frameT = 0.1;
      const topBar = new THREE.Mesh(new THREE.BoxGeometry(w + 0.26, frameT, 0.22), matDarkTimber);
      topBar.position.set(0, h / 2 + frameT / 2, 0.05);
      grp.add(topBar);

      // Decorative mini cornice snow on top of window
      const topSnow = new THREE.Mesh(new THREE.BoxGeometry(w + 0.22, 0.07, 0.18), matSnowRoof);
      topSnow.position.set(0, h / 2 + frameT + 0.03, 0.07);
      grp.add(topSnow);

      const botBar = new THREE.Mesh(new THREE.BoxGeometry(w + 0.36, 0.15, 0.34), matDarkTimber);
      botBar.position.set(0, -h / 2 - 0.07, 0.09);
      grp.add(botBar);

      const sillSnow = new THREE.Mesh(new THREE.BoxGeometry(w + 0.3, 0.12, 0.26), matSnowRoof);
      sillSnow.position.set(0, -h / 2 + 0.03, 0.13);
      grp.add(sillSnow);

      const leftBar = new THREE.Mesh(new THREE.BoxGeometry(frameT, h + 0.12, 0.19), matDarkTimber);
      leftBar.position.set(-w / 2 - frameT / 2, 0, 0.05);
      grp.add(leftBar);

      const rightBar = leftBar.clone();
      rightBar.position.x = w / 2 + frameT / 2;
      grp.add(rightBar);

      if (withShutters) {
        const sw = w * 0.39;
        const shGeo = new THREE.BoxGeometry(sw, h + 0.06, 0.07);
        const leftSh = new THREE.Mesh(shGeo, matShutter);
        leftSh.position.set(-w / 2 - frameT - sw / 2 - 0.02, 0, 0.06);
        leftSh.castShadow = true;
        grp.add(leftSh);

        const rightSh = new THREE.Mesh(shGeo, matShutter);
        rightSh.position.set(w / 2 + frameT + sw / 2 + 0.02, 0, 0.06);
        rightSh.castShadow = true;
        grp.add(rightSh);
      }

      return grp;
    }

    function createPineGarlandSwag(width, droop = 0.22) {
      const grp = new THREE.Group();
      const pineMat = new THREE.MeshStandardMaterial({ color: 0x135937, roughness: 0.8 });
      const segs = 9;
      for (let i = 0; i <= segs; i++) {
        const t = i / segs;
        const x = (t - 0.5) * width;
        const y = -Math.sin(t * Math.PI) * droop;
        const puff = new THREE.Mesh(new THREE.SphereGeometry(0.11, 7, 7), pineMat);
        puff.position.set(x, y, 0);
        puff.scale.set(1.25, 0.85, 0.85);
        grp.add(puff);

        if (i > 0 && i < segs && i % 2 === 0) {
          const led = new THREE.Mesh(
            new THREE.SphereGeometry(0.042, 6, 6),
            new THREE.MeshStandardMaterial({ color: 0xfff0aa, emissive: 0xffcf4d, emissiveIntensity: 2.0 })
          );
          led.position.set(x, y - 0.04, 0.08);
          grp.add(led);
        }
      }
      // Red bows at both ends
      [-width / 2, width / 2].forEach((bx) => {
        const bow = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.12, 0.08), matCrimson);
        bow.position.set(bx, 0, 0.07);
        grp.add(bow);
      });
      return grp;
    }

    function createMiniPottedPine() {
      const grp = new THREE.Group();
      const pot = new THREE.Mesh(
        new THREE.CylinderGeometry(0.22, 0.16, 0.32, 10),
        new THREE.MeshStandardMaterial({ color: 0x7c2d23, roughness: 0.72 })
      );
      pot.position.y = 0.16;
      grp.add(pot);

      const foliageMat = new THREE.MeshStandardMaterial({ color: 0x145a3a, roughness: 0.82 });
      const t1 = new THREE.Mesh(createOrganicPineTierGeo(0.36, 0.58, 7), foliageMat);
      t1.position.y = 0.55;
      grp.add(t1);
      const t2 = new THREE.Mesh(createOrganicPineTierGeo(0.26, 0.48, 7), foliageMat);
      t2.position.y = 0.88;
      grp.add(t2);
      const cap = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.16, 7), matSnowRoof);
      cap.position.y = 1.04;
      grp.add(cap);
      return grp;
    }

    function createVintageWoodenSled() {
      const sled = new THREE.Group();
      const runnerMat = new THREE.MeshStandardMaterial({ color: 0x9aa5b1, roughness: 0.25, metalness: 0.85 });
      [-0.22, 0.22].forEach((rx) => {
        const runner = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 1.35), runnerMat);
        runner.position.set(rx, 0.04, 0);
        sled.add(runner);
        const curl = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.024, 6, 10, Math.PI * 0.75), runnerMat);
        curl.rotation.y = Math.PI / 2;
        curl.position.set(rx, 0.14, 0.66);
        sled.add(curl);
      });
      for (let i = 0; i < 4; i++) {
        const slat = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.035, 1.05), matCrimson);
        slat.position.set(-0.2 + i * 0.133, 0.18, -0.05);
        sled.add(slat);
      }
      return sled;
    }

    /* =========================================================
       HERO 3D EUROPEAN CHRISTMAS CHALET HOUSE (ARCHITECTURAL EDITION)
       ========================================================= */
    const animatedHouseBulbs = [];
    const chimneySmokePuffs = [];
    let chimneyWorldOrigin = new THREE.Vector3(1.5, 8.6, 0);
    let porchPointLight = null;
    let hangingLanternGroup = null;

    function buildHeroChalet() {
      const house = new THREE.Group();

      // 1. Stone Foundation Plinth + Organic Snow Drifts Banking Against Base
      const plinth = new THREE.Mesh(new THREE.BoxGeometry(7.38, 0.8, 6.18), matStone);
      plinth.position.y = 0.4;
      plinth.castShadow = true;
      plinth.receiveShadow = true;
      house.add(plinth);

      // Soft sculpted snow mounds nestled naturally around the chalet base
      const driftPositions = [
        [-3.6, 0.18, 2.8, 1.4, 0.42, 1.1],
        [3.6, 0.18, 2.8, 1.3, 0.38, 1.1],
        [-3.7, 0.16, -2.5, 1.3, 0.45, 1.4],
        [3.9, 0.2, -1.2, 1.2, 0.45, 1.5],
        [-2.2, 0.14, 3.25, 1.35, 0.34, 0.85],
        [2.3, 0.14, 3.25, 1.25, 0.34, 0.85]
      ];
      driftPositions.forEach(([dx, dy, dz, sx, sy, sz]) => {
        const drift = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), matSnowRoof);
        drift.position.set(dx, dy, dz);
        drift.scale.set(sx, sy, sz);
        drift.receiveShadow = true;
        house.add(drift);
      });

      // 2. Ground-Floor Beveled Timber Log Walls
      const bodyW = 6.9;
      const bodyH = 3.18;
      const bodyD = 5.72;
      const wallBaseY = 0.8;
      const body = new THREE.Mesh(new THREE.BoxGeometry(bodyW, bodyH, bodyD), matWoodWall);
      body.position.y = wallBaseY + bodyH / 2;
      body.castShadow = true;
      body.receiveShadow = true;
      house.add(body);

      // Heavy Corner Timber Pilasters
      const cornerGeo = new THREE.BoxGeometry(0.3, bodyH + 0.14, 0.3);
      [
        [-bodyW / 2, -bodyD / 2],
        [bodyW / 2, -bodyD / 2],
        [-bodyW / 2, bodyD / 2],
        [bodyW / 2, bodyD / 2]
      ].forEach(([cx, cz]) => {
        const post = new THREE.Mesh(cornerGeo, matDarkTimber);
        post.position.set(cx, wallBaseY + bodyH / 2, cz);
        post.castShadow = true;
        house.add(post);
      });

      const beltBeam = new THREE.Mesh(new THREE.BoxGeometry(bodyW + 0.38, 0.26, bodyD + 0.38), matDarkTimber);
      beltBeam.position.y = wallBaseY + bodyH;
      beltBeam.castShadow = true;
      house.add(beltBeam);

      // 3. Second-Floor Swiss Alpine Gable with Exposed Fachwerk Timber Framing
      const gableBaseY = wallBaseY + bodyH;
      const gableH = 3.15;
      const gableShape = new THREE.Shape();
      gableShape.moveTo(-bodyW / 2, 0);
      gableShape.lineTo(bodyW / 2, 0);
      gableShape.lineTo(0, gableH);
      gableShape.closePath();

      const gableGeo = new THREE.ExtrudeGeometry(gableShape, {
        depth: bodyD,
        bevelEnabled: false
      });
      gableGeo.translate(0, 0, -bodyD / 2);
      const gableMesh = new THREE.Mesh(gableGeo, matStucco);
      gableMesh.position.y = gableBaseY;
      gableMesh.castShadow = true;
      gableMesh.receiveShadow = true;
      house.add(gableMesh);

      [bodyD / 2 + 0.05, -bodyD / 2 - 0.05].forEach((gz) => {
        const midCross = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.17, 0.13), matDarkTimber);
        midCross.position.set(0, gableBaseY + 1.54, gz);
        house.add(midCross);

        const kingPost = new THREE.Mesh(new THREE.BoxGeometry(0.17, 1.58, 0.13), matDarkTimber);
        kingPost.position.set(0, gableBaseY + 2.3, gz);
        house.add(kingPost);

        [-1, 1].forEach((dir) => {
          const brace = new THREE.Mesh(new THREE.BoxGeometry(0.15, 1.68, 0.13), matDarkTimber);
          brace.position.set(dir * 1.48, gableBaseY + 0.8, gz);
          brace.rotation.z = dir * 0.56;
          house.add(brace);
        });
      });

      // Exposed Purlin Beam Ends protruding under Front Gable Overhang (Authentic Swiss Craft!)
      const roofSlopeAngle = Math.atan2(gableH, bodyW / 2);
      const roofHalfSpan = Math.hypot(bodyW / 2, gableH) + 1.12;
      const roofDepth = bodyD + 1.85;
      const ridgeY = gableBaseY + gableH + 0.18;

      [-1, 1].forEach((side) => {
        [0.28, 0.58, 0.88].forEach((f) => {
          const px = side * f * (bodyW / 2);
          const py = ridgeY - f * gableH - 0.24;
          const purlin = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.22, roofDepth + 0.18), matDarkTimber);
          purlin.position.set(px, py, 0);
          house.add(purlin);
        });
      });

      // Carved Wooden Finial Spire on Front Roof Peak
      const finial = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.1, 0.72, 8), matDarkTimber);
      finial.position.set(0, ridgeY + 0.55, roofDepth / 2 - 0.1);
      house.add(finial);
      const finialBall = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), matGold);
      finialBall.position.set(0, ridgeY + 0.94, roofDepth / 2 - 0.1);
      house.add(finialBall);

      // 4. Sculpted Overhanging Pitched Roof, Thick Snow Blanket & Icicles
      [-1, 1].forEach((side) => {
        const slopeGrp = new THREE.Group();
        slopeGrp.position.set(0, ridgeY, 0);
        slopeGrp.rotation.z = -side * roofSlopeAngle;

        const slab = new THREE.Mesh(
          new THREE.BoxGeometry(roofHalfSpan, 0.24, roofDepth),
          matRoofShingle
        );
        slab.position.set(side * (roofHalfSpan / 2 - 0.05), -0.09, 0);
        slab.castShadow = true;
        slab.receiveShadow = true;
        slopeGrp.add(slab);

        const snowSlab = new THREE.Mesh(
          new THREE.BoxGeometry(roofHalfSpan + 0.16, 0.36, roofDepth + 0.16),
          matSnowRoof
        );
        snowSlab.position.set(side * (roofHalfSpan / 2 - 0.02), 0.19, 0);
        snowSlab.castShadow = true;
        snowSlab.receiveShadow = true;
        slopeGrp.add(snowSlab);

        const eaveEdgeX = side * (roofHalfSpan - 0.01);
        const eaveRoll = new THREE.Mesh(
          new THREE.CylinderGeometry(0.23, 0.25, roofDepth + 0.14, 12),
          matSnowRoof
        );
        eaveRoll.rotation.x = Math.PI / 2;
        eaveRoll.position.set(eaveEdgeX, 0.15, 0);
        slopeGrp.add(eaveRoll);

        // Glistening Icicles hanging cleanly downward
        const icicleCount = 11;
        for (let i = 0; i < icicleCount; i++) {
          const zPos = -roofDepth / 2 + 0.4 + (i / (icicleCount - 1)) * (roofDepth - 0.8);
          const len = 0.26 + ((i * 41) % 11) * 0.046;
          const icicle = new THREE.Mesh(new THREE.ConeGeometry(0.055, len, 6), matIcicle);
          icicle.position.set(eaveEdgeX - side * 0.08, -0.18 - len / 2, zPos);
          icicle.rotation.z = side * roofSlopeAngle + Math.PI;
          slopeGrp.add(icicle);
        }

        house.add(slopeGrp);
      });

      const ridgeSnow = new THREE.Mesh(
        new THREE.CylinderGeometry(0.29, 0.29, roofDepth + 0.2, 12),
        matSnowRoof
      );
      ridgeSnow.rotation.x = Math.PI / 2;
      ridgeSnow.position.set(0, ridgeY + 0.29, 0);
      house.add(ridgeSnow);

      // 5. CHARMING 3D ROOF DORMER WINDOW (Left Roof Slope — True Architectural Craft!)
      const dormer = new THREE.Group();
      dormer.position.set(-2.02, gableBaseY + 1.38, 0.55);
      dormer.rotation.y = -Math.PI / 2;

      const dBox = new THREE.Mesh(new THREE.BoxGeometry(1.55, 1.35, 1.55), matStucco);
      dBox.castShadow = true;
      dormer.add(dBox);

      const dWin = createWindow3D(0.95, 0.92, false);
      dWin.position.set(0, -0.02, 0.78);
      dormer.add(dWin);

      // Dormer Mini Gable Roof + Snow Cap
      [-1, 1].forEach((ds) => {
        const dRoof = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.14, 1.92), matRoofShingle);
        dRoof.position.set(ds * 0.48, 0.95, 0.08);
        dRoof.rotation.z = -ds * 0.62;
        dormer.add(dRoof);

        const dSnow = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.18, 1.98), matSnowRoof);
        dSnow.position.set(ds * 0.48, 1.09, 0.08);
        dSnow.rotation.z = -ds * 0.62;
        dormer.add(dSnow);
      });
      house.add(dormer);

      // 6. Twinkling 3D Fairy-Light Bulbs along Front Roof Gable Edge
      const bulbColors = [0xffe070, 0xff4659, 0x4ae3a8, 0x52ccff, 0xffa63b];
      const bulbGeo = new THREE.SphereGeometry(0.095, 10, 10);
      const frontRoofZ = roofDepth / 2 + 0.05;
      const bulbsPerSlope = 9;

      [-1, 1].forEach((side) => {
        for (let i = 0; i <= bulbsPerSlope; i++) {
          const frac = i / bulbsPerSlope;
          const bx = side * frac * (bodyW / 2 + 0.76);
          const by = ridgeY - frac * (gableH + 0.72) - 0.05;
          const col = bulbColors[(i + (side > 0 ? 2 : 0)) % bulbColors.length];
          const bMat = new THREE.MeshStandardMaterial({
            color: col,
            emissive: col,
            emissiveIntensity: 1.9,
            roughness: 0.18
          });
          const bulb = new THREE.Mesh(bulbGeo, bMat);
          bulb.position.set(bx, by, frontRoofZ);
          house.add(bulb);
          animatedHouseBulbs.push({ mat: bMat, phase: i * 0.62 + (side > 0 ? 1.4 : 0) });
        }
      });

      // 7. Welcoming Covered Front Porch + Balusters + Garlands + Potted Pines + Hanging Lantern
      const porchW = 3.36;
      const porchD = 1.78;
      const porchZ = bodyD / 2 + porchD / 2;

      const deck = new THREE.Mesh(new THREE.BoxGeometry(porchW, 0.24, porchD), matDarkTimber);
      deck.position.set(0, wallBaseY - 0.12, porchZ);
      deck.castShadow = true;
      deck.receiveShadow = true;
      house.add(deck);

      const porchBase = new THREE.Mesh(
        new THREE.BoxGeometry(porchW - 0.2, wallBaseY - 0.24, porchD - 0.18),
        matStone
      );
      porchBase.position.set(0, (wallBaseY - 0.24) / 2, porchZ);
      porchBase.receiveShadow = true;
      house.add(porchBase);

      // 3 Wide Wooden Porch Steps with subtle snow dusting on step corners
      for (let s = 0; s < 3; s++) {
        const step = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.2, 0.44), matDarkTimber);
        step.position.set(0, wallBaseY - 0.22 - s * 0.22, bodyD / 2 + porchD + 0.18 + s * 0.38);
        step.castShadow = true;
        step.receiveShadow = true;
        house.add(step);
      }

      // Flanking Mini Potted Christmas Pines at Bottom of Porch Steps!
      [-1.18, 1.18].forEach((px) => {
        const pPine = createMiniPottedPine();
        pPine.position.set(px, 0, bodyD / 2 + porchD + 0.72);
        house.add(pPine);
      });

      // Turned Porch Columns, Carved Capitals, Side Balusters & Snow Rails
      [-porchW / 2 + 0.18, porchW / 2 - 0.18].forEach((px) => {
        const col = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.68, 0.18), matDarkTimber);
        col.position.set(px, wallBaseY + 1.34, bodyD / 2 + porchD - 0.18);
        col.castShadow = true;
        house.add(col);

        const colCap = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.14, 0.28), matDarkTimber);
        colCap.position.set(px, wallBaseY + 2.62, bodyD / 2 + porchD - 0.18);
        house.add(colCap);

        const sideRail = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.1, porchD - 0.2), matDarkTimber);
        sideRail.position.set(px, wallBaseY + 0.86, porchZ);
        house.add(sideRail);

        const railSnow = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.08, porchD - 0.24), matSnowRoof);
        railSnow.position.set(px, wallBaseY + 0.93, porchZ);
        house.add(railSnow);

        // Vertical Porch Balusters along side rail
        for (let b = 0; b < 4; b++) {
          const bal = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.84, 0.06), matDarkTimber);
          bal.position.set(px, wallBaseY + 0.42, bodyD / 2 + 0.3 + b * 0.38);
          house.add(bal);
        }
      });

      // Snow-Covered Porch Awning + Draped Evergreen Garland Swag!
      const awning = new THREE.Mesh(new THREE.BoxGeometry(porchW + 0.56, 0.16, porchD + 0.54), matRoofShingle);
      awning.position.set(0, wallBaseY + 2.78, porchZ + 0.12);
      awning.rotation.x = 0.24;
      awning.castShadow = true;
      house.add(awning);

      const awningSnow = new THREE.Mesh(new THREE.BoxGeometry(porchW + 0.62, 0.24, porchD + 0.58), matSnowRoof);
      awningSnow.position.set(0, wallBaseY + 2.95, porchZ + 0.15);
      awningSnow.rotation.x = 0.24;
      awningSnow.castShadow = true;
      awningSnow.receiveShadow = true;
      house.add(awningSnow);

      const porchGarland = createPineGarlandSwag(porchW - 0.36, 0.26);
      porchGarland.position.set(0, wallBaseY + 2.52, bodyD / 2 + porchD - 0.12);
      house.add(porchGarland);

      // Front Door Frame, Panel Door, Brass Knob & Lush 3D Wreath
      const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(1.42, 2.4, 0.2), matDarkTimber);
      doorFrame.position.set(0, wallBaseY + 1.2, bodyD / 2 + 0.04);
      house.add(doorFrame);

      const doorMat = new THREE.MeshStandardMaterial({ color: 0x732d1c, roughness: 0.68, metalness: 0.06 });
      const door = new THREE.Mesh(new THREE.BoxGeometry(1.18, 2.24, 0.12), doorMat);
      door.position.set(0, wallBaseY + 1.13, bodyD / 2 + 0.1);
      house.add(door);

      // Small Glowing Window Pane inlaid at top of wooden door
      const doorGlass = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.46, 0.06), matWarmGlass);
      doorGlass.position.set(0, wallBaseY + 1.66, bodyD / 2 + 0.15);
      house.add(doorGlass);

      const knob = new THREE.Mesh(new THREE.SphereGeometry(0.068, 10, 10), matGold);
      knob.position.set(0.4, wallBaseY + 1.04, bodyD / 2 + 0.2);
      house.add(knob);

      // 3D Christmas Wreath on Front Door
      const wreathGrp = new THREE.Group();
      wreathGrp.position.set(0, wallBaseY + 1.62, bodyD / 2 + 0.22);
      const wreathRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.34, 0.095, 10, 24),
        new THREE.MeshStandardMaterial({ color: 0x166840, roughness: 0.78 })
      );
      wreathGrp.add(wreathRing);

      for (let b = 0; b < 7; b++) {
        const ang = (b / 7) * Math.PI * 2;
        const berry = new THREE.Mesh(new THREE.SphereGeometry(0.046, 8, 8), matCrimson);
        berry.position.set(Math.cos(ang) * 0.34, Math.sin(ang) * 0.34, 0.08);
        wreathGrp.add(berry);
      }
      const bow = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.13, 0.08), matCrimson);
      bow.position.set(0, -0.34, 0.1);
      wreathGrp.add(bow);
      house.add(wreathGrp);

      // Gently Swaying Hanging Brass Porch Lantern + Warm PointLight
      hangingLanternGroup = new THREE.Group();
      hangingLanternGroup.position.set(0.95, wallBaseY + 2.44, bodyD / 2 + 0.56);

      const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.36, 6), matDarkTimber);
      chain.position.y = -0.18;
      hangingLanternGroup.add(chain);

      const lanternCage = new THREE.Mesh(
        new THREE.CylinderGeometry(0.13, 0.095, 0.28, 6),
        new THREE.MeshStandardMaterial({ color: 0xfff2ba, emissive: 0xffc654, emissiveIntensity: 2.5 })
      );
      lanternCage.position.y = -0.48;
      hangingLanternGroup.add(lanternCage);

      const lanternCap = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.12, 6), matDarkTimber);
      lanternCap.position.y = -0.3;
      hangingLanternGroup.add(lanternCap);

      const lanternGlowSprite = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: warmGlowTex,
          blending: THREE.AdditiveBlending,
          transparent: true,
          opacity: 0.9,
          depthWrite: false
        })
      );
      lanternGlowSprite.position.y = -0.48;
      lanternGlowSprite.scale.set(1.85, 1.85, 1);
      hangingLanternGroup.add(lanternGlowSprite);
      house.add(hangingLanternGroup);

      porchPointLight = new THREE.PointLight(0xffb44c, 3.0, 18, 1.75);
      porchPointLight.position.set(0.4, wallBaseY + 2.35, bodyD / 2 + 2.2);
      house.add(porchPointLight);

      // 8. Second-Floor Alpine Balcony + Garland + Glowing Attic Window
      const balcony = new THREE.Mesh(new THREE.BoxGeometry(2.45, 0.16, 0.88), matDarkTimber);
      balcony.position.set(0, gableBaseY + 0.08, bodyD / 2 + 0.44);
      balcony.castShadow = true;
      house.add(balcony);

      const balRail = new THREE.Mesh(new THREE.BoxGeometry(2.45, 0.1, 0.1), matDarkTimber);
      balRail.position.set(0, gableBaseY + 0.72, bodyD / 2 + 0.82);
      house.add(balRail);
      const balSnow = new THREE.Mesh(new THREE.BoxGeometry(2.48, 0.08, 0.14), matSnowRoof);
      balSnow.position.set(0, gableBaseY + 0.79, bodyD / 2 + 0.82);
      house.add(balSnow);

      for (let i = -3; i <= 3; i++) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.64, 0.08), matDarkTimber);
        post.position.set(i * 0.38, gableBaseY + 0.4, bodyD / 2 + 0.82);
        house.add(post);
      }

      const balGarland = createPineGarlandSwag(2.25, 0.18);
      balGarland.position.set(0, gableBaseY + 0.66, bodyD / 2 + 0.88);
      house.add(balGarland);

      const atticWin = createWindow3D(1.22, 1.26, false);
      atticWin.position.set(0, gableBaseY + 0.94, bodyD / 2 + 0.03);
      house.add(atticWin);

      // 9. Ground-Floor Glowing Windows (All 4 Sides!) + Firewood + Vintage Sled
      const frontWinL = createWindow3D(1.18, 1.24, true);
      frontWinL.position.set(-2.38, wallBaseY + 1.66, bodyD / 2 + 0.03);
      house.add(frontWinL);

      const frontWinR = createWindow3D(1.18, 1.24, true);
      frontWinR.position.set(2.38, wallBaseY + 1.66, bodyD / 2 + 0.03);
      house.add(frontWinR);

      // Vintage Red Wooden Sled resting charmingly near the left porch corner!
      const sled = createVintageWoodenSled();
      sled.position.set(-2.55, 0.1, bodyD / 2 + 0.95);
      sled.rotation.y = 0.58;
      house.add(sled);

      // Left Side Wall Windows + Firewood Woodshed
      const leftWin1 = createWindow3D(1.25, 1.25, true);
      leftWin1.rotation.y = -Math.PI / 2;
      leftWin1.position.set(-bodyW / 2 - 0.03, wallBaseY + 1.68, 1.2);
      house.add(leftWin1);

      const leftWin2 = createWindow3D(1.25, 1.25, true);
      leftWin2.rotation.y = -Math.PI / 2;
      leftWin2.position.set(-bodyW / 2 - 0.03, wallBaseY + 1.68, -1.2);
      house.add(leftWin2);

      // Cozy Firewood Log Stack + Mini Snow Lean-to Shelter
      const logMat = new THREE.MeshStandardMaterial({ color: 0x5c361e, roughness: 0.92 });
      const logGeo = new THREE.CylinderGeometry(0.11, 0.11, 0.68, 7);
      logGeo.rotateZ(Math.PI / 2);
      for (let row = 0; row < 3; row++) {
        for (let col = 0; col < 5 - row; col++) {
          const log = new THREE.Mesh(logGeo, logMat);
          log.position.set(
            -bodyW / 2 - 0.36,
            0.14 + row * 0.19,
            -0.45 + col * 0.22 + row * 0.11
          );
          house.add(log);
        }
      }
      const shedRoof = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.12, 1.55), matSnowRoof);
      shedRoof.position.set(-bodyW / 2 - 0.4, 0.96, 0);
      shedRoof.rotation.z = 0.22;
      house.add(shedRoof);

      // Back Wall Windows (Complete 360-degree architectural finish)
      const backWinL = createWindow3D(1.3, 1.25, true);
      backWinL.rotation.y = Math.PI;
      backWinL.position.set(-1.6, wallBaseY + 1.66, -bodyD / 2 - 0.03);
      house.add(backWinL);

      const backWinR = createWindow3D(1.3, 1.25, true);
      backWinR.rotation.y = Math.PI;
      backWinR.position.set(1.6, wallBaseY + 1.66, -bodyD / 2 - 0.03);
      house.add(backWinR);

      const backAtticWin = createWindow3D(1.08, 1.08, false);
      backAtticWin.rotation.y = Math.PI;
      backAtticWin.position.set(0, gableBaseY + 1.06, -bodyD / 2 - 0.03);
      house.add(backAtticWin);

      // Right Side Wall Window + Tall Stepped Stone Chimney
      const rightWin = createWindow3D(1.25, 1.25, true);
      rightWin.rotation.y = Math.PI / 2;
      rightWin.position.set(bodyW / 2 + 0.03, wallBaseY + 1.68, 1.25);
      house.add(rightWin);

      const chimX = bodyW / 2 + 0.26;
      const chimZ = -1.15;
      const chimBase = new THREE.Mesh(new THREE.BoxGeometry(1.18, 4.45, 1.38), matStone);
      chimBase.position.set(chimX, 2.22, chimZ);
      chimBase.castShadow = true;
      chimBase.receiveShadow = true;
      house.add(chimBase);

      const chimShaft = new THREE.Mesh(new THREE.BoxGeometry(0.94, 4.15, 1.06), matStone);
      chimShaft.position.set(chimX - 0.06, 6.25, chimZ);
      chimShaft.castShadow = true;
      house.add(chimShaft);

      const chimCrown = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.28, 1.28), matStone);
      chimCrown.position.set(chimX - 0.06, 8.38, chimZ);
      house.add(chimCrown);

      const chimSnow = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.16, 1.32), matSnowRoof);
      chimSnow.position.set(chimX - 0.06, 8.56, chimZ);
      house.add(chimSnow);

      const sideGlow = new THREE.PointLight(0xffaa44, 1.45, 12, 2);
      sideGlow.position.set(bodyW / 2 + 1.6, 2.4, 1.3);
      house.add(sideGlow);

      // Position Hero Chalet & cast warm ground light pools on the snow outside!
      house.position.set(-2.35, 0, 0.4);
      house.rotation.y = 0.24;
      scene.add(house);

      addGroundWarmSpill(-1.6, 4.6, 8.2, 0.78);
      addGroundWarmSpill(1.5, 1.6, 5.4, 0.45);

      house.updateMatrixWorld(true);
      chimneyWorldOrigin = new THREE.Vector3(chimX - 0.06, 8.72, chimZ).applyMatrix4(house.matrixWorld);

      for (let i = 0; i < 16; i++) {
        const sMat = new THREE.SpriteMaterial({
          map: smokeTex,
          transparent: true,
          opacity: 0,
          depthWrite: false
        });
        const puff = new THREE.Sprite(sMat);
        scene.add(puff);
        chimneySmokePuffs.push({
          sprite: puff,
          age: i / 16,
          speed: 0.11 + Math.random() * 0.04,
          sway: Math.random() * Math.PI * 2
        });
      }
    }

    /* =========================================================
       GRAND SCULPTED 3D CHRISTMAS TREE (ORGANIC BOUGHS + PBR BAUBLES)
       ========================================================= */
    const treeLedMaterials = [];
    let heroStarGroup = null;
    let treePointLight = null;

    function buildHeroTree3D() {
      const tree = new THREE.Group();
      const tx = 5.4;
      const tz = 1.45;
      tree.position.set(tx, terrainHeight(tx, tz), tz);

      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.46, 1.55, 10), matDarkTimber);
      trunk.position.y = 0.72;
      trunk.castShadow = true;
      tree.add(trunk);

      const foliageMat = new THREE.MeshStandardMaterial({
        color: 0x0f4d32,
        roughness: 0.82,
        metalness: 0.05
      });

      const tiers = [
        { y: 2.1, r: 2.52, h: 2.45, lobes: 11 },
        { y: 3.45, r: 2.08, h: 2.2, lobes: 10 },
        { y: 4.72, r: 1.62, h: 1.92, lobes: 9 },
        { y: 5.86, r: 1.18, h: 1.68, lobes: 8 },
        { y: 6.85, r: 0.72, h: 1.4, lobes: 7 }
      ];

      tiers.forEach((tier, idx) => {
        const cone = new THREE.Mesh(createOrganicPineTierGeo(tier.r, tier.h, tier.lobes), foliageMat);
        cone.position.y = tier.y;
        cone.rotation.y = idx * 0.62;
        cone.castShadow = true;
        cone.receiveShadow = true;
        tree.add(cone);

        const snowCap = new THREE.Mesh(
          createOrganicPineTierGeo(tier.r * 0.94, tier.h * 0.28, tier.lobes),
          matSnowRoof
        );
        snowCap.position.y = tier.y + tier.h * 0.35;
        snowCap.rotation.y = idx * 0.62;
        tree.add(snowCap);
      });

      // Spiraling Glowing Warm Golden Fairy LEDs
      const ledCount = 60;
      const ledGeo = new THREE.SphereGeometry(0.068, 8, 8);
      for (let i = 0; i < ledCount; i++) {
        const t = i / (ledCount - 1);
        const y = 1.22 + t * 5.98;
        const radius = (1 - t) * 2.32 + 0.22;
        const angle = t * Math.PI * 11.2;
        const warmCol = i % 3 === 0 ? 0xfff6c4 : i % 3 === 1 ? 0xffd166 : 0xffb74d;
        const lMat = new THREE.MeshStandardMaterial({
          color: warmCol,
          emissive: warmCol,
          emissiveIntensity: 2.2,
          roughness: 0.18
        });
        const led = new THREE.Mesh(ledGeo, lMat);
        led.position.set(Math.cos(angle) * radius, y, Math.sin(angle) * radius);
        tree.add(led);
        treeLedMaterials.push({ mat: lMat, phase: i * 0.42 });
      }

      // Mirror-Gloss 3D Metallic Glass Baubles reflecting Environment Map!
      const baubleColors = [0xd92638, 0xf2c14e, 0x38bdf8, 0xec4899, 0xffe066];
      const baubleGeo = new THREE.SphereGeometry(0.175, 16, 16);
      const baubleCount = 28;
      for (let i = 0; i < baubleCount; i++) {
        const t = (i + 0.5) / baubleCount;
        const y = 1.42 + t * 5.3;
        const radius = (1 - t) * 2.24 + 0.32;
        const angle = i * 2.39996;
        const col = baubleColors[i % baubleColors.length];
        const bMat = new THREE.MeshStandardMaterial({
          color: col,
          emissive: col,
          emissiveIntensity: 0.25,
          roughness: 0.1,
          metalness: 0.92,
          envMapIntensity: 1.7
        });
        const bauble = new THREE.Mesh(baubleGeo, bMat);
        bauble.position.set(Math.cos(angle) * radius, y, Math.sin(angle) * radius);
        tree.add(bauble);
      }

      // Radiant 3D Extruded Bethlehem Star Topper
      heroStarGroup = new THREE.Group();
      heroStarGroup.position.set(0, 7.86, 0);

      const starShape = new THREE.Shape();
      const spikes = 5;
      const outerR = 0.58;
      const innerR = 0.25;
      for (let i = 0; i < spikes * 2; i++) {
        const r = i % 2 === 0 ? outerR : innerR;
        const a = (i * Math.PI) / spikes - Math.PI / 2;
        const sx = Math.cos(a) * r;
        const sy = -Math.sin(a) * r;
        if (i === 0) starShape.moveTo(sx, sy);
        else starShape.lineTo(sx, sy);
      }
      starShape.closePath();

      const starGeo = new THREE.ExtrudeGeometry(starShape, {
        depth: 0.15,
        bevelEnabled: true,
        bevelThickness: 0.05,
        bevelSize: 0.04,
        bevelSegments: 2
      });
      starGeo.center();

      const starMat = new THREE.MeshStandardMaterial({
        color: 0xfff5b8,
        emissive: 0xffd04d,
        emissiveIntensity: 2.3,
        roughness: 0.14,
        metalness: 0.85,
        envMapIntensity: 1.8
      });
      const starMesh = new THREE.Mesh(starGeo, starMat);
      heroStarGroup.add(starMesh);

      const starHalo = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: starGlowTex,
          blending: THREE.AdditiveBlending,
          transparent: true,
          opacity: 0.96,
          depthWrite: false
        })
      );
      starHalo.scale.set(3.0, 3.0, 1);
      heroStarGroup.add(starHalo);
      tree.add(heroStarGroup);

      treePointLight = new THREE.PointLight(0xffcb5c, 2.6, 17, 1.75);
      treePointLight.position.set(0, 4.4, 1.2);
      tree.add(treePointLight);

      addGroundWarmSpill(tx, tz + 0.4, 7.6, 0.65);

      // 3D Wrapped Gift Boxes with Crossed Ribbons & Double Loops
      const giftSpecs = [
        { x: -1.15, z: 1.25, w: 0.88, h: 0.64, d: 0.88, box: 0xc81d2f, rib: 0xf7cb54, ry: 0.3 },
        { x: 0.22, z: 1.58, w: 0.98, h: 0.74, d: 0.8, box: 0x1d679e, rib: 0xf2f8ff, ry: -0.25 },
        { x: 1.38, z: 1.05, w: 0.76, h: 0.58, d: 0.76, box: 0x1c7c54, rib: 0xffd86b, ry: 0.52 },
        { x: -0.45, z: 1.98, w: 0.6, h: 0.46, d: 0.6, box: 0x9b2242, rib: 0xffe599, ry: 0.15 },
        { x: -1.68, z: 0.36, w: 0.72, h: 0.54, d: 0.66, box: 0xd98218, rib: 0xfff4cc, ry: -0.4 }
      ];

      giftSpecs.forEach((g) => {
        const gGrp = new THREE.Group();
        const bMesh = new THREE.Mesh(
          new THREE.BoxGeometry(g.w, g.h, g.d),
          new THREE.MeshStandardMaterial({ color: g.box, roughness: 0.42, metalness: 0.16 })
        );
        bMesh.castShadow = true;
        bMesh.receiveShadow = true;
        gGrp.add(bMesh);

        const rMat = new THREE.MeshStandardMaterial({ color: g.rib, roughness: 0.22, metalness: 0.72 });
        const rib1 = new THREE.Mesh(new THREE.BoxGeometry(g.w + 0.03, g.h + 0.03, g.d * 0.18), rMat);
        const rib2 = new THREE.Mesh(new THREE.BoxGeometry(g.w * 0.18, g.h + 0.03, g.d + 0.03), rMat);
        const bowL = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.035, 6, 12), rMat);
        bowL.position.set(-0.08, g.h / 2 + 0.07, 0);
        bowL.rotation.y = 0.4;
        const bowR = bowL.clone();
        bowR.position.x = 0.08;
        bowR.rotation.y = -0.4;
        gGrp.add(rib1, rib2, bowL, bowR);

        gGrp.position.set(g.x, g.h / 2, g.z);
        gGrp.rotation.y = g.ry;
        tree.add(gGrp);
      });

      scene.add(tree);
    }

    /* =========================================================
       3D SNOWMAN, VICTORIAN STREETLAMPS, SIGNPOST & VILLAGE PROPS
       ========================================================= */
    function buildSnowman3D(x, z) {
      const sm = new THREE.Group();
      sm.position.set(x, terrainHeight(x, z), z);
      sm.rotation.y = 0.45;

      const s1 = new THREE.Mesh(new THREE.SphereGeometry(0.68, 18, 18), matSnowRoof);
      s1.position.y = 0.58;
      s1.scale.set(1.05, 0.92, 1.05);
      s1.castShadow = true;
      sm.add(s1);

      const s2 = new THREE.Mesh(new THREE.SphereGeometry(0.49, 18, 18), matSnowRoof);
      s2.position.y = 1.44;
      s2.castShadow = true;
      sm.add(s2);

      const head = new THREE.Mesh(new THREE.SphereGeometry(0.36, 18, 18), matSnowRoof);
      head.position.y = 2.1;
      head.castShadow = true;
      sm.add(head);

      const coalMat = new THREE.MeshStandardMaterial({ color: 0x161b24, roughness: 0.88 });
      [-0.12, 0.12].forEach((ex) => {
        const eye = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), coalMat);
        eye.position.set(ex, 2.16, 0.32);
        sm.add(eye);
      });
      [1.26, 1.48, 1.66].forEach((by) => {
        const btn = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 8), coalMat);
        btn.position.set(0, by, 0.47);
        sm.add(btn);
      });

      const nose = new THREE.Mesh(
        new THREE.ConeGeometry(0.055, 0.36, 8),
        new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.62 })
      );
      nose.rotation.x = Math.PI / 2;
      nose.position.set(0, 2.07, 0.47);
      sm.add(nose);

      const scarfNeck = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.085, 8, 18), matCrimson);
      scarfNeck.rotation.x = Math.PI / 2;
      scarfNeck.position.y = 1.8;
      sm.add(scarfNeck);

      const scarfTail = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.58, 0.06), matCrimson);
      scarfTail.position.set(0.24, 1.52, 0.35);
      scarfTail.rotation.z = -0.22;
      sm.add(scarfTail);

      [-1, 1].forEach((dir) => {
        const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.035, 0.94, 6), matDarkTimber);
        arm.position.set(dir * 0.7, 1.58, 0.05);
        arm.rotation.z = -dir * 1.1;
        sm.add(arm);
      });

      const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.47, 0.47, 0.06, 18), coalMat);
      brim.position.y = 2.4;
      sm.add(brim);

      const hatTop = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.31, 0.48, 18), coalMat);
      hatTop.position.y = 2.66;
      hatTop.castShadow = true;
      sm.add(hatTop);

      const hatBand = new THREE.Mesh(new THREE.CylinderGeometry(0.315, 0.315, 0.09, 18), matCrimson);
      hatBand.position.y = 2.48;
      sm.add(hatBand);

      scene.add(sm);
    }

    function buildStreetlamp3D(x, z, scale = 1) {
      const lamp = new THREE.Group();
      lamp.position.set(x, terrainHeight(x, z), z);
      lamp.scale.setScalar(scale);

      const ironMat = new THREE.MeshStandardMaterial({
        color: 0x14202e,
        roughness: 0.38,
        metalness: 0.82
      });

      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.3, 0.58, 8), ironMat);
      base.position.y = 0.29;
      lamp.add(base);

      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.105, 3.65, 8), ironMat);
      pole.position.y = 2.22;
      pole.castShadow = true;
      lamp.add(pole);

      // Decorative crossbar & festive mini wreath on streetlamp!
      const cross = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.78, 6), ironMat);
      cross.rotation.z = Math.PI / 2;
      cross.position.y = 3.72;
      lamp.add(cross);

      const glass = new THREE.Mesh(
        new THREE.CylinderGeometry(0.24, 0.17, 0.54, 6),
        new THREE.MeshStandardMaterial({
          color: 0xfff4c8,
          emissive: 0xffc654,
          emissiveIntensity: 2.7,
          roughness: 0.12
        })
      );
      glass.position.y = 4.28;
      lamp.add(glass);

      const hood = new THREE.Mesh(new THREE.ConeGeometry(0.39, 0.29, 6), ironMat);
      hood.position.y = 4.66;
      lamp.add(hood);

      const hoodSnow = new THREE.Mesh(new THREE.ConeGeometry(0.37, 0.18, 6), matSnowRoof);
      hoodSnow.position.y = 4.74;
      lamp.add(hoodSnow);

      const glow = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: warmGlowTex,
          blending: THREE.AdditiveBlending,
          transparent: true,
          opacity: 0.94,
          depthWrite: false
        })
      );
      glow.position.y = 4.28;
      glow.scale.set(2.8, 2.8, 1);
      lamp.add(glow);

      const pLight = new THREE.PointLight(0xffbd59, 2.5 * scale, 16, 1.75);
      pLight.position.y = 4.1;
      lamp.add(pLight);

      scene.add(lamp);
      addGroundWarmSpill(x, z, 5.4 * scale, 0.65);
    }

    function buildNorthPoleSignpost(x, z) {
      const grp = new THREE.Group();
      grp.position.set(x, terrainHeight(x, z), z);
      grp.rotation.y = -0.35;

      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.095, 2.35, 8), matDarkTimber);
      post.position.y = 1.17;
      post.castShadow = true;
      grp.add(post);

      const postSnow = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), matSnowRoof);
      postSnow.position.y = 2.37;
      postSnow.scale.set(1.1, 0.55, 1.1);
      grp.add(postSnow);

      // Two Wooden Arrow Boards pointing toward Chalet & Tree
      const board1 = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.26, 0.07), matCrimson);
      board1.position.set(0.18, 1.98, 0.06);
      board1.rotation.z = 0.05;
      grp.add(board1);
      const board1Snow = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.06, 0.09), matSnowRoof);
      board1Snow.position.set(0.18, 2.13, 0.06);
      board1Snow.rotation.z = 0.05;
      grp.add(board1Snow);

      const board2 = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.24, 0.07), matShutter);
      board2.position.set(-0.15, 1.62, -0.06);
      board2.rotation.z = -0.06;
      grp.add(board2);

      scene.add(grp);
    }

    function buildWoodenFence() {
      const posts = [
        [-8.6, 3.1], [-7.3, 4.35], [-5.85, 5.2], [-4.3, 5.6], [-2.85, 5.75]
      ];
      posts.forEach(([px, pz], idx) => {
        const y = terrainHeight(px, pz);
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.06, 0.16), matDarkTimber);
        post.position.set(px, y + 0.53, pz);
        post.castShadow = true;
        scene.add(post);

        const cap = new THREE.Mesh(new THREE.SphereGeometry(0.115, 8, 8), matSnowRoof);
        cap.position.set(px, y + 1.08, pz);
        cap.scale.set(1.1, 0.55, 1.1);
        scene.add(cap);

        if (idx < posts.length - 1) {
          const [nx, nz] = posts[idx + 1];
          const ny = terrainHeight(nx, nz);
          const dx = nx - px;
          const dz = nz - pz;
          const len = Math.hypot(dx, dz);
          const ang = Math.atan2(dz, dx);

          [0.36, 0.74].forEach((rh) => {
            const rail = new THREE.Mesh(new THREE.BoxGeometry(len, 0.1, 0.08), matDarkTimber);
            rail.position.set((px + nx) / 2, (y + ny) / 2 + rh, (pz + nz) / 2);
            rail.rotation.y = -ang;
            scene.add(rail);
          });
        }
      });
    }

    function buildMiniNeighborCottage(x, z, rotY = 0.45, scale = 0.58) {
      const cot = new THREE.Group();
      cot.position.set(x, terrainHeight(x, z), z);
      cot.rotation.y = rotY;
      cot.scale.setScalar(scale);

      const body = new THREE.Mesh(new THREE.BoxGeometry(5.2, 3.0, 4.2), matWoodWall);
      body.position.y = 1.5;
      body.castShadow = true;
      cot.add(body);

      const roof = new THREE.Mesh(new THREE.ConeGeometry(4.35, 2.75, 4), matSnowRoof);
      roof.position.y = 4.35;
      roof.rotation.y = Math.PI / 4;
      roof.scale.set(1.06, 1, 0.9);
      cot.add(roof);

      const chim = new THREE.Mesh(new THREE.BoxGeometry(0.75, 2.4, 0.75), matStone);
      chim.position.set(1.4, 4.1, -0.6);
      cot.add(chim);

      const win1 = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.1, 0.1), matWarmGlass);
      win1.position.set(-1.1, 1.65, 2.12);
      cot.add(win1);

      const win2 = win1.clone();
      win2.position.x = 1.1;
      cot.add(win2);

      const warm = new THREE.PointLight(0xffad42, 1.4, 12, 2);
      warm.position.set(0, 2.0, 3.2);
      cot.add(warm);

      scene.add(cot);
    }

    /* =========================================================
       SCULPTED PINE FOREST & VERTEX-COLORED ALPINE MOUNTAINS
       ========================================================= */
    const swayingPines = [];

    function buildPineTree3D(x, z, scale = 1) {
      const pine = new THREE.Group();
      pine.position.set(x, terrainHeight(x, z), z);
      pine.scale.setScalar(scale);

      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 1.12, 7), matDarkTimber);
      trunk.position.y = 0.56;
      pine.add(trunk);

      const matPine = new THREE.MeshStandardMaterial({
        color: 0x0d3d2c,
        roughness: 0.86,
        metalness: 0.03
      });

      const layers = [
        { y: 1.75, r: 1.58, h: 2.15, lobes: 8 },
        { y: 2.98, r: 1.22, h: 1.88, lobes: 7 },
        { y: 4.1, r: 0.84, h: 1.58, lobes: 6 }
      ];
      layers.forEach((l, i) => {
        const cone = new THREE.Mesh(createOrganicPineTierGeo(l.r, l.h, l.lobes), matPine);
        cone.position.y = l.y;
        cone.rotation.y = i * 0.7;
        cone.castShadow = true;
        cone.receiveShadow = true;
        pine.add(cone);

        const cap = new THREE.Mesh(createOrganicPineTierGeo(l.r * 0.86, l.h * 0.34, l.lobes), matSnowRoof);
        cap.position.y = l.y + l.h * 0.34;
        cap.rotation.y = i * 0.7;
        pine.add(cap);
      });

      scene.add(pine);
      swayingPines.push({ mesh: pine, phase: x * 0.35 + z * 0.22 });
    }

    function createSculptedMountainPeak(radius, height, seed) {
      const geo = new THREE.ConeGeometry(radius, height, 14, 7, false);
      const pos = geo.attributes.position;
      const colors = [];
      const rockCol = new THREE.Color(0x132a45);
      const midCol = new THREE.Color(0x31587d);
      const snowCol = new THREE.Color(0xdcf0ff);
      const tmp = new THREE.Color();

      for (let i = 0; i < pos.count; i++) {
        let x = pos.getX(i);
        let y = pos.getY(i);
        let z = pos.getZ(i);
        const hNorm = (y + height / 2) / height; // 0 bottom .. 1 summit
        const ang = Math.atan2(z, x);

        // Craggy alpine mountain ridges
        const ridge =
          Math.sin(ang * 3 + seed) * 0.16 +
          Math.cos(ang * 5 - seed * 1.4) * 0.09 +
          Math.sin(hNorm * 7 + ang * 2) * 0.05;
        if (hNorm < 0.96) {
          x *= 1 + ridge;
          z *= 1 + ridge;
        }
        pos.setXYZ(i, x, y, z);

        // Natural snow-line vertex color gradient
        const snowLine = 0.5 + Math.sin(ang * 4 + seed) * 0.11;
        if (hNorm > snowLine) {
          const blend = Math.min(1, (hNorm - snowLine) / 0.24);
          tmp.copy(midCol).lerp(snowCol, blend);
        } else {
          const blend = Math.min(1, hNorm / snowLine);
          tmp.copy(rockCol).lerp(midCol, blend);
        }
        colors.push(tmp.r, tmp.g, tmp.b);
      }

      geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
      geo.computeVertexNormals();

      const mat = new THREE.MeshStandardMaterial({
        vertexColors: true,
        roughness: 0.88,
        metalness: 0.05,
        flatShading: true
      });
      return new THREE.Mesh(geo, mat);
    }

    function buildSurroundingForestAndMountains() {
      const pineCoords = [
        [-9.2, -1.5, 1.28], [-11.6, 1.9, 1.08], [-10.4, -5.8, 1.42], [-6.8, -6.6, 1.32],
        [-2.8, -8.8, 1.48], [1.4, -7.8, 1.38], [4.8, -6.5, 1.28], [8.9, -4.4, 1.42],
        [11.4, -1.0, 1.24], [13.2, 3.2, 1.04], [13.8, -5.2, 1.56], [-14.2, -4.0, 1.52],
        [-15.8, -9.8, 1.68], [-7.5, -13.5, 1.62], [0.5, -14.8, 1.78], [7.8, -12.5, 1.62],
        [15.2, -10.8, 1.72], [18.0, -4.5, 1.46], [-17.5, 1.5, 1.32], [14.6, 6.2, 0.96]
      ];
      pineCoords.forEach(([x, z, s]) => buildPineTree3D(x, z, s));

      const peaks = [
        { x: -36, z: -36, r: 18, h: 21, seed: 1.1 },
        { x: -17, z: -41, r: 21, h: 27, seed: 2.3 },
        { x: 4, z: -43, r: 22, h: 25, seed: 3.7 },
        { x: 25, z: -39, r: 20, h: 28, seed: 5.1 },
        { x: 44, z: -35, r: 18, h: 21, seed: 6.4 }
      ];
      peaks.forEach((p) => {
        const mt = createSculptedMountainPeak(p.r, p.h, p.seed);
        mt.position.set(p.x, p.h / 2 - 1.5, p.z);
        scene.add(mt);
      });
    }

    /* =========================================================
       3D DEPTH SNOWFALL & WARM FLOATING MAGIC EMBERS
       ========================================================= */
    const SNOW3D_COUNT = 560;
    const snowPositions = new Float32Array(SNOW3D_COUNT * 3);
    const snowSpeeds = new Float32Array(SNOW3D_COUNT);
    for (let i = 0; i < SNOW3D_COUNT; i++) {
      snowPositions[i * 3] = (Math.random() - 0.5) * 48;
      snowPositions[i * 3 + 1] = Math.random() * 23;
      snowPositions[i * 3 + 2] = (Math.random() - 0.5) * 36;
      snowSpeeds[i] = 0.024 + Math.random() * 0.044;
    }
    const snow3DGeo = new THREE.BufferGeometry();
    snow3DGeo.setAttribute('position', new THREE.BufferAttribute(snowPositions, 3));
    const snow3DMat = new THREE.PointsMaterial({
      size: 0.24,
      map: snowDotTex,
      transparent: true,
      opacity: 0.86,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    scene.add(new THREE.Points(snow3DGeo, snow3DMat));

    // Floating Golden Christmas Fireflies around Chalet Porch, Pond & Tree
    const EMBER_COUNT = 42;
    const emberPositions = new Float32Array(EMBER_COUNT * 3);
    const emberMeta = [];
    for (let i = 0; i < EMBER_COUNT; i++) {
      const bx = (Math.random() - 0.35) * 18;
      const by = 0.7 + Math.random() * 6.5;
      const bz = -2 + Math.random() * 10;
      emberPositions[i * 3] = bx;
      emberPositions[i * 3 + 1] = by;
      emberPositions[i * 3 + 2] = bz;
      emberMeta.push({ bx, by, bz, phase: Math.random() * Math.PI * 2, spd: 0.5 + Math.random() * 0.7 });
    }
    const emberGeo = new THREE.BufferGeometry();
    emberGeo.setAttribute('position', new THREE.BufferAttribute(emberPositions, 3));
    const emberMat = new THREE.PointsMaterial({
      size: 0.32,
      map: warmGlowTex,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    scene.add(new THREE.Points(emberGeo, emberMat));

    /* =========================================================
       3D SANTA CLAUS, ORNATE SLEIGH, 5 ARTICULATED REINDEER & ENVELOPE
       ========================================================= */
    const matSleighRed = new THREE.MeshStandardMaterial({
      color: 0xc91a2e,
      emissive: 0x38050b,
      emissiveIntensity: 0.35,
      roughness: 0.26,
      metalness: 0.34,
      envMapIntensity: 1.4
    });

    const matSantaCoat = new THREE.MeshStandardMaterial({
      color: 0xd92334,
      roughness: 0.68,
      metalness: 0.05
    });

    const matSantaFur = new THREE.MeshStandardMaterial({
      color: 0xfffaf2,
      roughness: 0.92,
      metalness: 0.02
    });

    const matSantaSkin = new THREE.MeshStandardMaterial({
      color: 0xffd5b8,
      roughness: 0.62,
      metalness: 0.02
    });

    const matDeerFur = new THREE.MeshStandardMaterial({
      color: 0x86502a,
      roughness: 0.84,
      metalness: 0.04
    });

    const matDeerCream = new THREE.MeshStandardMaterial({
      color: 0xe7cca8,
      roughness: 0.86,
      metalness: 0.02
    });

    const matAntler = new THREE.MeshStandardMaterial({
      color: 0xf0dfc2,
      roughness: 0.65,
      metalness: 0.08
    });

    const matHoof = new THREE.MeshStandardMaterial({
      color: 0x1d1614,
      roughness: 0.55,
      metalness: 0.25
    });

    const matRudolphNose = new THREE.MeshStandardMaterial({
      color: 0xff2a3c,
      emissive: 0xff1e33,
      emissiveIntensity: 3.4,
      roughness: 0.14,
      metalness: 0.2
    });

    const redGlowTex = createGlowSpriteTexture('rgba(255, 110, 125, 1)', 'rgba(255, 32, 54, 0.45)');

    const animatedReindeer = [];
    let santaWaveArm = null;
    let santaHatPom = null;
    let santaScarfTail = null;
    let rudolphHaloSprite = null;
    let rudolphLocalPos = new THREE.Vector3(0, 1.85, 5.55);

    function buildReindeer3D(isRudolph, phase) {
      const deer = new THREE.Group();

      // Organic Barrel Torso (Cylinder + Front Chest & Rear Haunch Spheres)
      const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.3, 1.12, 12), matDeerFur);
      torso.rotation.x = Math.PI / 2;
      torso.position.set(0, 0.95, 0);
      deer.add(torso);

      const chest = new THREE.Mesh(new THREE.SphereGeometry(0.33, 12, 10), matDeerFur);
      chest.position.set(0, 0.96, 0.54);
      deer.add(chest);

      const chestCream = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), matDeerCream);
      chestCream.position.set(0, 0.88, 0.66);
      deer.add(chestCream);

      const haunch = new THREE.Mesh(new THREE.SphereGeometry(0.31, 12, 10), matDeerFur);
      haunch.position.set(0, 0.94, -0.54);
      deer.add(haunch);

      // Cute Fluffy White Tail
      const tail = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.26, 7), matSantaFur);
      tail.position.set(0, 1.12, -0.84);
      tail.rotation.x = -0.85;
      deer.add(tail);

      // Festive Crimson & Gold Saddle Blanket draped cleanly across reindeer's back
      const saddleMat = matSleighRed.clone();
      saddleMat.side = THREE.DoubleSide;
      const saddle = new THREE.Mesh(
        new THREE.CylinderGeometry(0.335, 0.335, 0.56, 12, 1, true, Math.PI - 1.2, 2.4),
        saddleMat
      );
      saddle.rotation.x = Math.PI / 2;
      saddle.position.set(0, 0.96, -0.02);
      deer.add(saddle);

      // Graceful Arched Neck + Head Group (for subtle galloping head bob)
      const neckGrp = new THREE.Group();
      neckGrp.position.set(0, 1.08, 0.56);

      const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 0.78, 10), matDeerFur);
      neck.position.set(0, 0.32, 0.16);
      neck.rotation.x = 0.44;
      neckGrp.add(neck);

      // Crimson Harness Collar with 3 Shiny Gold Jingle Bells
      const collar = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.055, 8, 16), matSleighRed);
      collar.position.set(0, 0.12, 0.08);
      collar.rotation.x = Math.PI / 2 - 0.42;
      neckGrp.add(collar);

      [-0.16, 0, 0.16].forEach((bx, idx) => {
        const bell = new THREE.Mesh(new THREE.SphereGeometry(0.058, 8, 8), matGold);
        bell.position.set(bx, idx === 1 ? -0.04 : 0.04, 0.26 - Math.abs(bx) * 0.4);
        neckGrp.add(bell);
      });

      // Sculpted Head & Tapered Muzzle
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.21, 12, 10), matDeerFur);
      head.position.set(0, 0.66, 0.34);
      head.scale.set(0.92, 0.92, 1.12);
      neckGrp.add(head);

      const muzzle = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.145, 0.34, 10), matDeerCream);
      muzzle.rotation.x = Math.PI / 2 + 0.15;
      muzzle.position.set(0, 0.59, 0.58);
      neckGrp.add(muzzle);

      // Pointed Ears & Dark Eyes
      [-1, 1].forEach((s) => {
        const ear = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.24, 6), matDeerFur);
        ear.position.set(s * 0.17, 0.82, 0.24);
        ear.rotation.z = -s * 0.52;
        ear.rotation.x = -0.25;
        neckGrp.add(ear);

        const eye = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), matHoof);
        eye.position.set(s * 0.15, 0.71, 0.46);
        neckGrp.add(eye);

        // Majestic Branched 3D Antlers
        const antGrp = new THREE.Group();
        antGrp.position.set(s * 0.1, 0.82, 0.26);

        const mainBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.036, 0.68, 6), matAntler);
        mainBeam.position.set(s * 0.14, 0.3, -0.05);
        mainBeam.rotation.z = -s * 0.42;
        mainBeam.rotation.x = -0.22;
        antGrp.add(mainBeam);

        const tine1 = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.024, 0.32, 5), matAntler);
        tine1.position.set(s * 0.18, 0.36, 0.1);
        tine1.rotation.x = 0.65;
        tine1.rotation.z = -s * 0.18;
        antGrp.add(tine1);

        const tine2 = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.022, 0.28, 5), matAntler);
        tine2.position.set(s * 0.3, 0.5, -0.04);
        tine2.rotation.z = -s * 0.72;
        antGrp.add(tine2);

        const tine3 = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.02, 0.24, 5), matAntler);
        tine3.position.set(s * 0.22, 0.62, 0.04);
        tine3.rotation.x = 0.45;
        antGrp.add(tine3);

        neckGrp.add(antGrp);
      });

      // Nose (Glowing Crimson Rudolph Nose vs Classic Dark Nose)
      if (isRudolph) {
        const rNose = new THREE.Mesh(new THREE.SphereGeometry(0.088, 12, 12), matRudolphNose);
        rNose.position.set(0, 0.57, 0.77);
        neckGrp.add(rNose);

        rudolphHaloSprite = new THREE.Sprite(
          new THREE.SpriteMaterial({
            map: redGlowTex,
            blending: THREE.AdditiveBlending,
            transparent: true,
            opacity: 0.96,
            depthWrite: false
          })
        );
        rudolphHaloSprite.position.set(0, 0.57, 0.8);
        rudolphHaloSprite.scale.set(1.35, 1.35, 1);
        neckGrp.add(rudolphHaloSprite);

        const rLight = new THREE.PointLight(0xff2a3c, 2.2, 9, 1.8);
        rLight.position.set(0, 0.57, 0.9);
        neckGrp.add(rLight);
      } else {
        const nose = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), matHoof);
        nose.position.set(0, 0.57, 0.76);
        neckGrp.add(nose);
      }

      deer.add(neckGrp);

      // 4 Articulated Bounding Legs (Upper Thigh + Lower Shin + Hoof)
      function createLeg(isFront) {
        const legPivot = new THREE.Group();
        const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.058, 0.54, 7), matDeerFur);
        upper.position.y = -0.25;
        legPivot.add(upper);

        const lower = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.042, 0.5, 7), matDeerFur);
        lower.position.set(0, -0.68, isFront ? -0.06 : 0.06);
        lower.rotation.x = isFront ? 0.25 : -0.22;
        legPivot.add(lower);

        const hoof = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.055, 0.09, 7), matHoof);
        hoof.position.set(0, -0.94, isFront ? -0.12 : 0.12);
        legPivot.add(hoof);

        return legPivot;
      }

      const flLeg = createLeg(true);
      flLeg.position.set(-0.2, 0.88, 0.48);
      const frLeg = createLeg(true);
      frLeg.position.set(0.2, 0.88, 0.48);
      const blLeg = createLeg(false);
      blLeg.position.set(-0.2, 0.88, -0.48);
      const brLeg = createLeg(false);
      brLeg.position.set(0.2, 0.88, -0.48);
      deer.add(flLeg, frLeg, blLeg, brLeg);

      animatedReindeer.push({
        group: deer,
        baseY: 0,
        neck: neckGrp,
        flLeg,
        frLeg,
        blLeg,
        brLeg,
        phase
      });

      return deer;
    }

    function buildSantaSleighTeam3D() {
      const team = new THREE.Group();

      // --- 1. ORNATE 3D VICTORIAN SLEIGH (Centered around z = -3.9) ---
      const sleigh = new THREE.Group();
      sleigh.position.set(0, 0.12, -3.9);

      // Pair of Curved Golden Runners + Vertical Runner Struts
      [-0.86, 0.86].forEach((rx) => {
        const runnerCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(rx, 0.04, -1.75),
          new THREE.Vector3(rx, 0.0, -0.4),
          new THREE.Vector3(rx, 0.02, 1.15),
          new THREE.Vector3(rx, 0.42, 1.98),
          new THREE.Vector3(rx, 0.92, 1.85),
          new THREE.Vector3(rx, 0.82, 1.52)
        ]);
        const runner = new THREE.Mesh(new THREE.TubeGeometry(runnerCurve, 32, 0.068, 8, false), matGold);
        sleigh.add(runner);

        [-1.15, 0.0, 1.05].forEach((sz) => {
          const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.56, 7), matGold);
          strut.position.set(rx, 0.28, sz);
          sleigh.add(strut);
        });
      });

      // Sculpted Curved Crimson Sleigh Side Panels (ExtrudeGeometry)
      const sideShape = new THREE.Shape();
      sideShape.moveTo(-1.55, 0.45);
      sideShape.bezierCurveTo(-1.68, 1.25, -1.45, 1.72, -1.05, 1.75);
      sideShape.bezierCurveTo(-0.55, 1.72, -0.32, 1.15, 0.12, 1.12);
      sideShape.bezierCurveTo(0.62, 1.1, 0.95, 1.48, 1.48, 1.48);
      sideShape.bezierCurveTo(1.62, 1.15, 1.52, 0.58, 1.18, 0.45);
      sideShape.closePath();

      const sideGeo = new THREE.ExtrudeGeometry(sideShape, {
        depth: 0.12,
        bevelEnabled: true,
        bevelThickness: 0.03,
        bevelSize: 0.03,
        bevelSegments: 2
      });
      // Rotate so 2D X becomes local +Z (forward) and 2D Y remains local +Y
      sideGeo.rotateY(-Math.PI / 2);

      [-0.82, 0.82].forEach((sx) => {
        const panel = new THREE.Mesh(sideGeo, matSleighRed);
        panel.position.set(sx + (sx > 0 ? 0.06 : 0.06), 0, 0);
        sleigh.add(panel);

        // Golden filigree decorative rail along outer wall
        const trimCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(sx + (sx > 0 ? 0.08 : -0.08), 1.65, -1.25),
          new THREE.Vector3(sx + (sx > 0 ? 0.08 : -0.08), 1.15, 0.05),
          new THREE.Vector3(sx + (sx > 0 ? 0.08 : -0.08), 1.44, 1.42)
        ]);
        sleigh.add(new THREE.Mesh(new THREE.TubeGeometry(trimCurve, 22, 0.042, 7, false), matGold));
      });

      // Floorboard, Curved Backrest, Front Dashboard Cowl & Velvet Bench
      const floor = new THREE.Mesh(new THREE.BoxGeometry(1.64, 0.14, 2.85), matDarkTimber);
      floor.position.set(0, 0.48, -0.1);
      sleigh.add(floor);

      const backrest = new THREE.Mesh(new THREE.BoxGeometry(1.64, 1.28, 0.16), matSleighRed);
      backrest.position.set(0, 1.12, -1.45);
      backrest.rotation.x = -0.16;
      sleigh.add(backrest);

      const frontCowl = new THREE.Mesh(new THREE.BoxGeometry(1.64, 0.96, 0.16), matSleighRed);
      frontCowl.position.set(0, 0.98, 1.32);
      frontCowl.rotation.x = 0.25;
      sleigh.add(frontCowl);

      const cowlTrim = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.76, 8), matGold);
      cowlTrim.rotation.z = Math.PI / 2;
      cowlTrim.position.set(0, 1.44, 1.45);
      sleigh.add(cowlTrim);

      const seat = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.26, 0.85), matDarkTimber);
      seat.position.set(0, 0.72, 0.12);
      sleigh.add(seat);

      // Glowing Front Sleigh Lantern + Golden Magic Light illuminating roofs below!
      const prowLantern = new THREE.Mesh(
        new THREE.CylinderGeometry(0.13, 0.1, 0.26, 6),
        new THREE.MeshStandardMaterial({ color: 0xfff5c4, emissive: 0xffcc54, emissiveIntensity: 3.0 })
      );
      prowLantern.position.set(0, 1.56, 1.54);
      sleigh.add(prowLantern);

      const prowHalo = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: warmGlowTex,
          blending: THREE.AdditiveBlending,
          transparent: true,
          opacity: 0.92,
          depthWrite: false
        })
      );
      prowHalo.position.set(0, 1.56, 1.58);
      prowHalo.scale.set(1.65, 1.65, 1);
      sleigh.add(prowHalo);

      const sleighMagicLight = new THREE.PointLight(0xffcb66, 2.8, 18, 1.6);
      sleighMagicLight.position.set(0, 0.8, 0.8);
      sleigh.add(sleighMagicLight);

      // Overflowing Gift Sack & Colorful 3D Wrapped Present Boxes in Back of Sleigh
      const sackMat = new THREE.MeshStandardMaterial({ color: 0x7a2330, roughness: 0.85 });
      const sack = new THREE.Mesh(new THREE.SphereGeometry(0.68, 12, 10), sackMat);
      sack.position.set(-0.18, 1.24, -0.82);
      sack.scale.set(1.05, 1.15, 0.95);
      sleigh.add(sack);

      const sleighGifts = [
        { x: 0.36, y: 1.38, z: -0.78, w: 0.5, h: 0.48, d: 0.48, c: 0x1b7a52, r: 0xf5c64c, rx: 0.12, ry: 0.3 },
        { x: -0.38, y: 1.62, z: -0.92, w: 0.44, h: 0.46, d: 0.44, c: 0x225c99, r: 0xf4f9ff, rx: -0.15, ry: -0.25 },
        { x: 0.12, y: 1.72, z: -0.96, w: 0.42, h: 0.42, d: 0.42, c: 0xe6ad32, r: 0xc81d2f, rx: 0.18, ry: 0.48 },
        { x: -0.05, y: 1.22, z: -0.42, w: 0.48, h: 0.38, d: 0.4, c: 0xd9385a, r: 0xffe599, rx: -0.08, ry: 0.15 }
      ];
      sleighGifts.forEach((g) => {
        const gGrp = new THREE.Group();
        const box = new THREE.Mesh(
          new THREE.BoxGeometry(g.w, g.h, g.d),
          new THREE.MeshStandardMaterial({ color: g.c, roughness: 0.42, metalness: 0.18 })
        );
        const rMat = new THREE.MeshStandardMaterial({ color: g.r, roughness: 0.25, metalness: 0.72 });
        const r1 = new THREE.Mesh(new THREE.BoxGeometry(g.w + 0.03, g.h + 0.03, g.d * 0.2), rMat);
        const r2 = new THREE.Mesh(new THREE.BoxGeometry(g.w * 0.2, g.h + 0.03, g.d + 0.03), rMat);
        gGrp.add(box, r1, r2);
        gGrp.position.set(g.x, g.y, g.z);
        gGrp.rotation.set(g.rx, g.ry, 0);
        sleigh.add(gGrp);
      });

      // --- 2. SCULPTED 3D SANTA CLAUS ---
      const santa = new THREE.Group();
      santa.position.set(0, 0.85, 0.22);

      // Jolly Round Coat Torso + White Fur Trim + Black Belt + Gold Buckle
      const torso = new THREE.Mesh(new THREE.SphereGeometry(0.52, 16, 14), matSantaCoat);
      torso.position.y = 0.54;
      torso.scale.set(1.0, 1.08, 0.95);
      santa.add(torso);

      const furStripe = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.86, 0.14), matSantaFur);
      furStripe.position.set(0, 0.56, 0.44);
      santa.add(furStripe);

      const belt = new THREE.Mesh(new THREE.TorusGeometry(0.49, 0.075, 8, 20), matHoof);
      belt.rotation.x = Math.PI / 2;
      belt.position.y = 0.46;
      santa.add(belt);

      const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.2, 0.12), matGold);
      buckle.position.set(0, 0.46, 0.5);
      santa.add(buckle);

      const collarFur = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.095, 8, 18), matSantaFur);
      collarFur.rotation.x = Math.PI / 2;
      collarFur.position.y = 1.04;
      santa.add(collarFur);

      // Fluttering Emerald Scarf Tail
      santaScarfTail = new THREE.Mesh(
        new THREE.BoxGeometry(0.18, 0.08, 0.72),
        new THREE.MeshStandardMaterial({ color: 0x1b8a6b, roughness: 0.75 })
      );
      santaScarfTail.position.set(-0.24, 1.02, -0.34);
      santaScarfTail.rotation.x = 0.18;
      santa.add(santaScarfTail);

      // Head, Rosy Cheeks, Cute Nose, Eyes, Fluffy White Beard & Mustache
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.32, 16, 14), matSantaSkin);
      head.position.set(0, 1.32, 0.04);
      santa.add(head);

      const sNose = new THREE.Mesh(
        new THREE.SphereGeometry(0.068, 10, 10),
        new THREE.MeshStandardMaterial({ color: 0xf4978e, roughness: 0.55 })
      );
      sNose.position.set(0, 1.3, 0.35);
      santa.add(sNose);

      [-0.11, 0.11].forEach((ex) => {
        const eye = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), matHoof);
        eye.position.set(ex, 1.38, 0.31);
        santa.add(eye);
      });

      // Layered Fluffy 3D Beard
      const beardMain = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.48, 12), matSantaFur);
      beardMain.rotation.x = Math.PI;
      beardMain.position.set(0, 1.04, 0.25);
      santa.add(beardMain);

      [-0.14, 0.14].forEach((mx) => {
        const must = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), matSantaFur);
        must.position.set(mx, 1.22, 0.32);
        must.scale.set(1.2, 0.72, 0.85);
        santa.add(must);
      });

      // Iconic Red Santa Hat with White Fur Rim & Floppy Pom-Pom Tail
      const hatRim = new THREE.Mesh(new THREE.TorusGeometry(0.31, 0.085, 10, 20), matSantaFur);
      hatRim.rotation.x = Math.PI / 2 - 0.18;
      hatRim.position.set(0, 1.54, 0.01);
      santa.add(hatRim);

      const hatCone = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.58, 14), matSantaCoat);
      hatCone.position.set(0, 1.78, -0.14);
      hatCone.rotation.x = -0.48;
      santa.add(hatCone);

      santaHatPom = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 10), matSantaFur);
      santaHatPom.position.set(0, 1.98, -0.4);
      santa.add(santaHatPom);

      // Left Arm Holding Golden Reins Forward
      const leftArm = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.68, 10), matSantaCoat);
      leftArm.position.set(-0.46, 0.82, 0.36);
      leftArm.rotation.x = Math.PI / 2 - 0.15;
      leftArm.rotation.z = -0.22;
      santa.add(leftArm);
      const leftMitten = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), matHoof);
      leftMitten.position.set(-0.38, 0.82, 0.68);
      santa.add(leftMitten);

      // Right Arm Raised & Waving Joyfully (Pivoted at Shoulder!)
      santaWaveArm = new THREE.Group();
      santaWaveArm.position.set(0.45, 0.94, 0.08);
      const rArmMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.13, 0.66, 10), matSantaCoat);
      rArmMesh.position.set(0.18, 0.28, 0.06);
      rArmMesh.rotation.z = -0.58;
      santaWaveArm.add(rArmMesh);
      const rCuff = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.045, 8, 14), matSantaFur);
      rCuff.position.set(0.36, 0.54, 0.08);
      rCuff.rotation.x = Math.PI / 2;
      rCuff.rotation.z = -0.58;
      santaWaveArm.add(rCuff);
      const rMitten = new THREE.Mesh(new THREE.SphereGeometry(0.115, 10, 8), matHoof);
      rMitten.position.set(0.42, 0.64, 0.1);
      santaWaveArm.add(rMitten);
      santa.add(santaWaveArm);

      sleigh.add(santa);
      team.add(sleigh);

      // --- 3. TEAM OF 5 ARTICULATED GALLOPING 3D REINDEER (2 + 2 + LEAD RUDOLPH) ---
      const formation = [
        { x: -0.78, y: 0.22, z: -0.15, rudolph: false, phase: 0.0 },
        { x: 0.78, y: 0.22, z: -0.15, rudolph: false, phase: 0.7 },
        { x: -0.72, y: 0.34, z: 2.32, rudolph: false, phase: 1.5 },
        { x: 0.72, y: 0.34, z: 2.32, rudolph: false, phase: 2.2 },
        { x: 0.0, y: 0.48, z: 4.72, rudolph: true, phase: 3.1 }
      ];

      formation.forEach((f) => {
        const deer = buildReindeer3D(f.rudolph, f.phase);
        deer.position.set(f.x, f.y, f.z);
        animatedReindeer[animatedReindeer.length - 1].baseY = f.y;
        team.add(deer);
      });

      // --- 4. GLISTENING 3D GOLDEN REINS CONNECTING SLEIGH TO ALL 5 REINDEER ---
      [-1, 1].forEach((side) => {
        const reinCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(side * 0.36, 1.72, -3.02),
          new THREE.Vector3(side * 0.64, 1.38, -1.6),
          new THREE.Vector3(side * 0.78, 1.42, 0.42),
          new THREE.Vector3(side * 0.72, 1.54, 2.88),
          new THREE.Vector3(side * 0.14, 1.88, 5.26)
        ]);
        const rein = new THREE.Mesh(new THREE.TubeGeometry(reinCurve, 36, 0.024, 6, false), matGold);
        team.add(rein);
      });

      team.scale.setScalar(0.62);
      team.visible = false;
      scene.add(team);
      return team;
    }

    const santaTeam3D = buildSantaSleighTeam3D();

    // --- 3D GLOWING DESCENDING ENVELOPE DROPPED BY SANTA ---
    function buildMagicEnvelope3D() {
      const env = new THREE.Group();

      const body = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.78, 0.1), matSleighRed);
      env.add(body);

      // Gold border trim
      const trim = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.84, 0.07), matGold);
      env.add(trim);

      // Front triangular flap
      const flapShape = new THREE.Shape();
      flapShape.moveTo(-0.56, 0.37);
      flapShape.lineTo(0.56, 0.37);
      flapShape.lineTo(0, -0.05);
      flapShape.closePath();
      const flapGeo = new THREE.ExtrudeGeometry(flapShape, { depth: 0.03, bevelEnabled: false });
      const flap = new THREE.Mesh(
        flapGeo,
        new THREE.MeshStandardMaterial({ color: 0xdf263c, roughness: 0.32, metalness: 0.25 })
      );
      flap.position.z = 0.045;
      env.add(flap);

      // Gleaming Golden Wax Seal on Front & Back
      [0.08, -0.06].forEach((sz) => {
        const seal = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.04, 14), matGold);
        seal.rotation.x = Math.PI / 2;
        seal.position.set(0, -0.02, sz);
        env.add(seal);
      });

      const envHalo = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: starGlowTex,
          blending: THREE.AdditiveBlending,
          transparent: true,
          opacity: 0.92,
          depthWrite: false
        })
      );
      envHalo.scale.set(2.4, 2.4, 1);
      env.add(envHalo);

      const envLight = new THREE.PointLight(0xffd066, 1.8, 8, 1.8);
      env.add(envLight);

      env.visible = false;
      scene.add(env);
      return env;
    }

    const magicEnvelope3D = buildMagicEnvelope3D();

    // --- 3D GOLDEN STARDUST COMET TRAIL POOL FOR SANTA & ENVELOPE ---
    const TRAIL_COUNT = 260;
    const trailPositions = new Float32Array(TRAIL_COUNT * 3);
    const trailData = [];
    for (let i = 0; i < TRAIL_COUNT; i++) {
      trailPositions[i * 3] = 0;
      trailPositions[i * 3 + 1] = -999;
      trailPositions[i * 3 + 2] = 0;
      trailData.push({ vx: 0, vy: 0, vz: 0, life: 0, decay: 0.02 });
    }
    let trailCursor = 0;
    const trailGeo = new THREE.BufferGeometry();
    trailGeo.setAttribute('position', new THREE.BufferAttribute(trailPositions, 3));
    const trailMat = new THREE.PointsMaterial({
      size: 0.44,
      map: starGlowTex,
      transparent: true,
      opacity: 0.92,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    const trailPoints = new THREE.Points(trailGeo, trailMat);
    scene.add(trailPoints);

    function spawnTrailSpark3D(worldPos, count = 2, spread = 0.25) {
      for (let i = 0; i < count; i++) {
        const idx = trailCursor;
        trailCursor = (trailCursor + 1) % TRAIL_COUNT;
        trailPositions[idx * 3] = worldPos.x + (Math.random() - 0.5) * spread;
        trailPositions[idx * 3 + 1] = worldPos.y + (Math.random() - 0.5) * spread;
        trailPositions[idx * 3 + 2] = worldPos.z + (Math.random() - 0.5) * spread;
        const d = trailData[idx];
        d.vx = (Math.random() - 0.5) * 0.028;
        d.vy = -0.015 - Math.random() * 0.032;
        d.vz = (Math.random() - 0.5) * 0.028;
        d.life = 1.0;
        d.decay = 0.014 + Math.random() * 0.014;
      }
    }

    // --- 3D SANTA FLIGHT & ENVELOPE CHOREOGRAPHY STATE ---
    const santaFlightCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-27, 9.6, -7.5),
      new THREE.Vector3(-12.5, 11.2, 2.8),
      new THREE.Vector3(-0.5, 10.4, 6.2),
      new THREE.Vector3(11.5, 11.4, 2.5),
      new THREE.Vector3(28, 15.0, -9.5)
    ]);

    const santaFlight = {
      active: false,
      elapsed: 0,
      duration: 7.2,
      envelopeDropped: false,
      callbacks: null
    };

    const envelopeFlight = {
      active: false,
      elapsed: 0,
      duration: 2.15,
      startPos: new THREE.Vector3(),
      onComplete: null
    };

    const tmpRunnerL = new THREE.Vector3();
    const tmpRunnerR = new THREE.Vector3();
    const tmpRudolphWorld = new THREE.Vector3();
    const tmpEnvTarget = new THREE.Vector3();

    /* =========================================================
       ASSEMBLE FULL STUDIO 3D CHRISTMAS WORLD
       ========================================================= */
    buildSnowTerrainAndPond();
    buildHeroChalet();
    buildHeroTree3D();
    buildSnowman3D(-6.2, 4.1);
    buildStreetlamp3D(1.85, 5.25, 1.0);
    buildStreetlamp3D(11.8, 4.1, 0.88);
    buildNorthPoleSignpost(0.85, 6.25);
    buildWoodenFence();
    buildMiniNeighborCottage(-12.4, -10.8, 0.52, 0.62);
    buildMiniNeighborCottage(13.2, -11.4, -0.45, 0.56);
    buildSurroundingForestAndMountains();

    /* =========================================================
       STUDIO 3D CAMERA: 4 PRESETS INCLUDING 360° TURNTABLE REEL
       ========================================================= */
    const CAMERA_PRESETS = [
      {
        label: 'Toàn cảnh 3D',
        theta: 0.05,
        phi: 1.37,
        radius: 21.8,
        target: new THREE.Vector3(0.55, 5.2, 0.8),
        autoOrbit: false
      },
      {
        label: 'Cận cảnh nhà',
        theta: 0.34,
        phi: 1.33,
        radius: 12.2,
        target: new THREE.Vector3(-2.15, 3.65, 0.65),
        autoOrbit: false
      },
      {
        label: 'Cây thông 3D',
        theta: -0.32,
        phi: 1.35,
        radius: 12.6,
        target: new THREE.Vector3(4.9, 3.85, 1.8),
        autoOrbit: false
      },
      {
        label: 'Quay 360° 3D',
        theta: 0.45,
        phi: 1.24,
        radius: 16.5,
        target: new THREE.Vector3(0.4, 3.4, 0.8),
        autoOrbit: true
      }
    ];
    let presetIdx = 0;

    const camState = {
      theta: CAMERA_PRESETS[0].theta,
      phi: CAMERA_PRESETS[0].phi,
      radius: CAMERA_PRESETS[0].radius,
      target: CAMERA_PRESETS[0].target.clone(),
      goalTheta: CAMERA_PRESETS[0].theta,
      goalPhi: CAMERA_PRESETS[0].phi,
      goalRadius: CAMERA_PRESETS[0].radius,
      goalTarget: CAMERA_PRESETS[0].target.clone(),
      autoOrbit: false
    };

    let mouseParallaxX = 0;
    let mouseParallaxY = 0;
    let snowIntensity = 1.0;
    let snowWind = 0.014;

    let isDragging = false;
    let lastDragX = 0;
    let lastDragY = 0;
    let totalDragDist = 0;

    function isUiOverlayOpen() {
      const introVeil = document.getElementById('introVeil');
      const cardStage = document.getElementById('cardStage');
      const modal = document.getElementById('customizeModal');
      return (
        (introVeil && !introVeil.classList.contains('is-hidden')) ||
        (cardStage && cardStage.classList.contains('is-visible')) ||
        (modal && modal.classList.contains('is-open'))
      );
    }

    const sceneEl = document.getElementById('scene');

    sceneEl.addEventListener('pointerdown', (e) => {
      if (
        isUiOverlayOpen() ||
        e.target.closest('.hud-controls') ||
        e.target.closest('.card-shell') ||
        e.target.closest('.modal-panel')
      ) {
        return;
      }
      isDragging = true;
      camState.autoOrbit = false; // Hand off control immediately when user drags
      lastDragX = e.clientX;
      lastDragY = e.clientY;
      totalDragDist = 0;
      sceneEl.classList.add('is-orbiting');
    });

    window.addEventListener('pointermove', (e) => {
      mouseParallaxX = (e.clientX / window.innerWidth - 0.5) * 2;
      mouseParallaxY = (e.clientY / window.innerHeight - 0.5) * 2;

      if (!isDragging) return;
      const dx = e.clientX - lastDragX;
      const dy = e.clientY - lastDragY;
      lastDragX = e.clientX;
      lastDragY = e.clientY;
      totalDragDist += Math.hypot(dx, dy);

      camState.goalTheta -= dx * 0.0065;
      camState.goalPhi = Math.max(0.66, Math.min(1.48, camState.goalPhi - dy * 0.0045));
    });

    window.addEventListener('pointerup', () => {
      if (!isDragging) return;
      isDragging = false;
      sceneEl.classList.remove('is-orbiting');
    });

    sceneEl.addEventListener(
      'wheel',
      (e) => {
        if (isUiOverlayOpen()) return;
        e.preventDefault();
        camState.goalRadius = Math.max(8.8, Math.min(28.5, camState.goalRadius + e.deltaY * 0.01));
      },
      { passive: false }
    );

    sceneEl.addEventListener('dblclick', (e) => {
      if (isUiOverlayOpen() || e.target.closest('.hud-controls')) return;
      applyPreset(presetIdx);
    });

    function applyPreset(idx) {
      presetIdx = idx % CAMERA_PRESETS.length;
      const p = CAMERA_PRESETS[presetIdx];
      camState.goalTheta = p.theta;
      camState.goalPhi = p.phi;
      camState.goalRadius = p.radius;
      camState.goalTarget.copy(p.target);
      camState.autoOrbit = p.autoOrbit;
      return p.label;
    }

    window.addEventListener('resize', () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    });

    /* =========================================================
       RENDER LOOP (60FPS DAMPED CAMERA + LIVING WORLD MOTION)
       ========================================================= */
    const clock = new THREE.Clock();

    function renderLoop() {
      requestAnimationFrame(renderLoop);
      const dt = Math.min(0.05, clock.getDelta());
      const elapsed = clock.getElapsedTime();

      if (camState.autoOrbit && !isDragging && !isUiOverlayOpen()) {
        camState.goalTheta += dt * 0.24;
      }

      const pOffsetX = isDragging || camState.autoOrbit ? 0 : mouseParallaxX * 0.06;
      const pOffsetY = isDragging || camState.autoOrbit ? 0 : mouseParallaxY * 0.028;

      camState.theta += (camState.goalTheta + pOffsetX - camState.theta) * 0.075;
      camState.phi += (camState.goalPhi + pOffsetY - camState.phi) * 0.075;
      camState.radius += (camState.goalRadius - camState.radius) * 0.08;
      camState.target.lerp(camState.goalTarget, 0.08);

      camera.position.set(
        camState.target.x + camState.radius * Math.sin(camState.phi) * Math.sin(camState.theta),
        camState.target.y + camState.radius * Math.cos(camState.phi),
        camState.target.z + camState.radius * Math.sin(camState.phi) * Math.cos(camState.theta)
      );
      camera.lookAt(camState.target);

      // Gentle breeze sway on hanging porch lantern & background pine forest
      if (hangingLanternGroup) {
        hangingLanternGroup.rotation.z = Math.sin(elapsed * 1.45) * 0.065;
        hangingLanternGroup.rotation.x = Math.cos(elapsed * 1.1) * 0.035;
      }
      for (let i = 0; i < swayingPines.length; i++) {
        const sp = swayingPines[i];
        sp.mesh.rotation.z = Math.sin(elapsed * 0.9 + sp.phase) * 0.015;
      }

      // Twinkle house gable bulbs & tree fairy LEDs
      for (let i = 0; i < animatedHouseBulbs.length; i++) {
        const b = animatedHouseBulbs[i];
        b.mat.emissiveIntensity = 1.2 + Math.sin(elapsed * 2.8 + b.phase) * 0.85;
      }
      for (let i = 0; i < treeLedMaterials.length; i++) {
        const l = treeLedMaterials[i];
        l.mat.emissiveIntensity = 1.25 + Math.sin(elapsed * 3.5 + l.phase) * 1.05;
      }

      // Shimmering rotating 3D Star Topper
      if (heroStarGroup) {
        heroStarGroup.rotation.y = Math.sin(elapsed * 0.8) * 0.38;
        heroStarGroup.scale.setScalar(1 + Math.sin(elapsed * 2.4) * 0.065);
      }

      // Subtle cozy warm fireplace / lantern breathe
      if (porchPointLight) {
        porchPointLight.intensity = 2.85 + Math.sin(elapsed * 4.6) * 0.22 + Math.cos(elapsed * 7.4) * 0.1;
      }
      if (treePointLight) {
        treePointLight.intensity = 2.45 + Math.sin(elapsed * 3.2) * 0.24;
      }

      // Rising curling 3D chimney smoke
      for (let i = 0; i < chimneySmokePuffs.length; i++) {
        const p = chimneySmokePuffs[i];
        p.age += dt * p.speed;
        if (p.age > 1) p.age -= 1;

        const yRise = p.age * 5.6;
        const driftX = p.age * 2.3 + Math.sin(elapsed * 1.2 + p.sway) * 0.35 * p.age;
        const driftZ = Math.cos(elapsed * 0.9 + p.sway) * 0.28 * p.age;
        p.sprite.position.set(
          chimneyWorldOrigin.x + driftX,
          chimneyWorldOrigin.y + yRise,
          chimneyWorldOrigin.z + driftZ
        );
        const sc = 0.55 + p.age * 2.8;
        p.sprite.scale.set(sc, sc, 1);
        const alpha = p.age < 0.2 ? (p.age / 0.2) * 0.44 : (1 - p.age) * 0.44;
        p.sprite.material.opacity = Math.max(0, alpha);
      }

      // Floating warm golden holiday embers
      const eArr = emberGeo.attributes.position.array;
      for (let i = 0; i < EMBER_COUNT; i++) {
        const m = emberMeta[i];
        eArr[i * 3] = m.bx + Math.sin(elapsed * m.spd + m.phase) * 0.55;
        eArr[i * 3 + 1] = m.by + Math.sin(elapsed * (m.spd * 0.8) + m.phase * 1.7) * 0.45;
        eArr[i * 3 + 2] = m.bz + Math.cos(elapsed * (m.spd * 0.7) + m.phase) * 0.45;
      }
      emberGeo.attributes.position.needsUpdate = true;

      // --- ANIMATE 3D SANTA CLAUS, 5 GALLOPING REINDEER, 3D STARDUST & 3D ENVELOPE ---
      if (santaFlight.active) {
        santaFlight.elapsed += dt;
        const t = Math.min(1, santaFlight.elapsed / santaFlight.duration);
        const currPos = santaFlightCurve.getPointAt(t);
        const aheadPos = santaFlightCurve.getPointAt(Math.min(1, t + 0.016));

        santaTeam3D.visible = true;
        santaTeam3D.position.copy(currPos);
        santaTeam3D.lookAt(aheadPos);
        // Subtle heroic aerial banking roll along flight arc
        santaTeam3D.rotateZ(Math.sin(t * Math.PI * 2) * 0.12);

        // Animate all 5 bounding 3D reindeer legs & neck pitch
        const gallopT = elapsed * 9.8;
        for (let i = 0; i < animatedReindeer.length; i++) {
          const r = animatedReindeer[i];
          const ph = gallopT + r.phase;
          const stride = Math.sin(ph);
          const counter = Math.sin(ph + 0.45);
          r.group.position.y = r.baseY + Math.sin(ph) * 0.22;
          r.group.rotation.x = Math.cos(ph) * 0.09;
          r.neck.rotation.x = Math.sin(ph - 0.4) * 0.1;
          r.flLeg.rotation.x = -0.65 * stride - 0.25;
          r.frLeg.rotation.x = -0.65 * counter - 0.25;
          r.blLeg.rotation.x = 0.65 * stride + 0.22;
          r.brLeg.rotation.x = 0.65 * counter + 0.22;
        }

        // Santa's joyful waving right arm, fluttering scarf & bobbing hat pom-pom
        if (santaWaveArm) {
          santaWaveArm.rotation.z = Math.sin(elapsed * 6.5) * 0.34;
        }
        if (santaScarfTail) {
          santaScarfTail.rotation.y = Math.sin(elapsed * 9.0) * 0.25;
        }
        if (santaHatPom) {
          santaHatPom.position.y = 1.98 + Math.sin(elapsed * 8.0) * 0.06;
        }
        if (rudolphHaloSprite) {
          const rs = 1.18 + Math.sin(elapsed * 7.5) * 0.24;
          rudolphHaloSprite.scale.set(rs, rs, 1);
        }

        // Emit lush 3D golden stardust trail behind both curved golden sleigh runners & Rudolph
        santaTeam3D.updateMatrixWorld(true);
        tmpRunnerL.set(-0.86, 0.16, -5.55).applyMatrix4(santaTeam3D.matrixWorld);
        tmpRunnerR.set(0.86, 0.16, -5.55).applyMatrix4(santaTeam3D.matrixWorld);
        spawnTrailSpark3D(tmpRunnerL, 2, 0.3);
        spawnTrailSpark3D(tmpRunnerR, 2, 0.3);
        if (Math.random() < 0.45) {
          tmpRudolphWorld.copy(rudolphLocalPos).applyMatrix4(santaTeam3D.matrixWorld);
          spawnTrailSpark3D(tmpRudolphWorld, 1, 0.18);
        }

        // Drop the glowing 3D envelope right as Santa passes heroically over the chalet!
        if (!santaFlight.envelopeDropped && t >= 0.46) {
          santaFlight.envelopeDropped = true;
          envelopeFlight.active = true;
          envelopeFlight.elapsed = 0;
          envelopeFlight.startPos.set(0, 0.85, -3.9).applyMatrix4(santaTeam3D.matrixWorld);
          envelopeFlight.onComplete = santaFlight.callbacks ? santaFlight.callbacks.onComplete : null;
          magicEnvelope3D.position.copy(envelopeFlight.startPos);
          magicEnvelope3D.visible = true;
          if (santaFlight.callbacks && typeof santaFlight.callbacks.onEnvelopeDrop === 'function') {
            santaFlight.callbacks.onEnvelopeDrop();
          }
        }

        if (t >= 1) {
          santaFlight.active = false;
          santaTeam3D.visible = false;
        }
      }

      // Animate 3D Descending Magical Envelope toward center of current camera view
      if (envelopeFlight.active) {
        envelopeFlight.elapsed += dt;
        const ep = Math.min(1, envelopeFlight.elapsed / envelopeFlight.duration);
        const ease = 1 - Math.pow(1 - ep, 3);

        // Aim gracefully to front-center of current camera view (works at ANY 360deg orbit angle!)
        tmpEnvTarget.copy(camera.position).lerp(camState.target, 0.34);
        const swayX = Math.sin(ep * Math.PI * 3) * 1.15 * (1 - ep * 0.78);
        const arcY = Math.sin(ep * Math.PI) * 1.1;

        magicEnvelope3D.position.lerpVectors(envelopeFlight.startPos, tmpEnvTarget, ease);
        magicEnvelope3D.position.x += swayX;
        magicEnvelope3D.position.y += arcY;
        magicEnvelope3D.lookAt(camera.position);
        magicEnvelope3D.rotateZ(Math.sin(ep * Math.PI * 3) * 0.25 * (1 - ep));
        magicEnvelope3D.rotateY((1 - ease) * Math.PI * 1.6);
        magicEnvelope3D.scale.setScalar(0.55 + ease * 1.15);

        if (Math.random() < 0.78) {
          spawnTrailSpark3D(magicEnvelope3D.position, 2, 0.35);
        }

        if (ep >= 1) {
          envelopeFlight.active = false;
          magicEnvelope3D.visible = false;
          spawnTrailSpark3D(magicEnvelope3D.position, 28, 1.2);
          const doneCb = envelopeFlight.onComplete;
          envelopeFlight.onComplete = null;
          if (typeof doneCb === 'function') doneCb();
        }
      }

      // Update 3D Golden Stardust Comet Particles
      for (let i = 0; i < TRAIL_COUNT; i++) {
        const td = trailData[i];
        if (td.life > 0) {
          td.life -= td.decay;
          if (td.life <= 0) {
            trailPositions[i * 3 + 1] = -999;
          } else {
            trailPositions[i * 3] += td.vx;
            trailPositions[i * 3 + 1] += td.vy;
            trailPositions[i * 3 + 2] += td.vz;
          }
        }
      }
      trailGeo.attributes.position.needsUpdate = true;

      // 3D Snowfall Particles
      const arr = snow3DGeo.attributes.position.array;
      for (let i = 0; i < SNOW3D_COUNT; i++) {
        let sx = arr[i * 3];
        let sy = arr[i * 3 + 1];
        let sz = arr[i * 3 + 2];

        sy -= snowSpeeds[i] * snowIntensity;
        sx += snowWind + Math.sin(elapsed * 0.9 + i) * 0.012;
        sz += Math.cos(elapsed * 0.7 + i * 0.5) * 0.008;

        if (sy < -0.5) {
          sy = 22 + Math.random() * 2;
          sx = (Math.random() - 0.5) * 48;
          sz = (Math.random() - 0.5) * 36;
        }
        if (sx > 25) sx = -25;
        if (sx < -25) sx = 25;

        arr[i * 3] = sx;
        arr[i * 3 + 1] = sy;
        arr[i * 3 + 2] = sz;
      }
      snow3DGeo.attributes.position.needsUpdate = true;

      renderer.render(scene, camera);
    }

    renderLoop();

    window.Christmas3D = {
      cycleCamera() {
        return applyPreset((presetIdx + 1) % CAMERA_PRESETS.length);
      },
      setSnowMode(modeKey) {
        if (modeKey === 'blizzard') {
          snowIntensity = 2.25;
          snowWind = 0.068;
          snow3DMat.size = 0.3;
        } else if (modeKey === 'starlight') {
          snowIntensity = 0.82;
          snowWind = 0.008;
          snow3DMat.size = 0.22;
        } else {
          snowIntensity = 1.0;
          snowWind = 0.014;
          snow3DMat.size = 0.24;
        }
      },
      wasRecentDrag() {
        return totalDragDist >= 7;
      },
      resetDragFlag() {
        totalDragDist = 0;
      },
      launchSantaFlight(callbacks = {}) {
        santaFlight.active = true;
        santaFlight.elapsed = 0;
        santaFlight.envelopeDropped = false;
        santaFlight.callbacks = callbacks;
        envelopeFlight.active = false;
        magicEnvelope3D.visible = false;
        santaTeam3D.visible = true;
        if (typeof callbacks.onStart === 'function') {
          callbacks.onStart();
        }
      },
      cancelSantaFlight() {
        santaFlight.active = false;
        santaFlight.callbacks = null;
        santaTeam3D.visible = false;
        envelopeFlight.active = false;
        envelopeFlight.onComplete = null;
        magicEnvelope3D.visible = false;
      }
    };
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initChristmas3D);
  } else {
    initChristmas3D();
  }
})();
