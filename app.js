(() => {
  'use strict';

  /* =========================================================
     DOM REFERENCES
     ========================================================= */
  const scene = document.getElementById('scene');
  const introVeil = document.getElementById('introVeil');
  const introCanvas = document.getElementById('introCanvas');
  const introAudioGate = document.getElementById('introAudioGate');
  const calligraphyPen = document.getElementById('calligraphyPen');
  const introTagline = document.getElementById('introTagline');
  const btnSkipIntro = document.getElementById('btnSkipIntro');
  const skyCanvas = document.getElementById('skyCanvas');
  const snowCanvas = document.getElementById('snowCanvas');
  const skyCtx = skyCanvas.getContext('2d');
  const snowCtx = snowCanvas.getContext('2d');

  const bulbRow = document.getElementById('bulbRow');
  const flightBanner = document.getElementById('flightBanner');
  const flightBannerText = document.getElementById('flightBannerText');

  const cardStage = document.getElementById('cardStage');
  const cardBackdrop = document.getElementById('cardBackdrop');
  const greetingCard = document.getElementById('greetingCard');
  const cardCover = document.getElementById('cardCover');
  const cardShell = document.getElementById('cardShell');

  const btnSound = document.getElementById('btnSound');
  const soundIcon = document.getElementById('soundIcon');
  const btnCamera3D = document.getElementById('btnCamera3D');
  const cameraModeLabel = document.getElementById('cameraModeLabel');
  const btnSnowMode = document.getElementById('btnSnowMode');
  const snowModeLabel = document.getElementById('snowModeLabel');
  const btnFireworks = document.getElementById('btnFireworks');
  const btnReplaySanta = document.getElementById('btnReplaySanta');
  const btnToggleCardView = document.getElementById('btnToggleCardView');
  const cardViewLabel = document.getElementById('cardViewLabel');

  const btnFoldToggle = document.getElementById('btnFoldToggle');
  const foldToggleText = document.getElementById('foldToggleText');
  const btnCustomize = document.getElementById('btnCustomize');
  const btnCardReplay = document.getElementById('btnCardReplay');
  const btnCloseCard = document.getElementById('btnCloseCard');

  const customizeModal = document.getElementById('customizeModal');
  const btnCloseModal = document.getElementById('btnCloseModal');
  const customizeForm = document.getElementById('customizeForm');
  const inputRecipient = document.getElementById('inputRecipient');
  const inputMessage = document.getElementById('inputMessage');
  const inputSender = document.getElementById('inputSender');
  const btnCopyShareLink = document.getElementById('btnCopyShareLink');
  const shareFeedback = document.getElementById('shareFeedback');

  const displayRecipient = document.getElementById('displayRecipient');
  const displayMessage = document.getElementById('displayMessage');
  const displaySender = document.getElementById('displaySender');

  /* =========================================================
     STATE & CONFIGURATION
     ========================================================= */
  let width = window.innerWidth;
  let height = window.innerHeight;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  const mouse = { x: width * 0.5, y: height * 0.5, nx: 0, ny: 0, lastTrail: 0 };

  const SNOW_MODES = [
    { key: 'gentle', label: 'Tuyết dịu', countFactor: 1.0, speedFactor: 1.0, windBase: 0.35, starRate: 0.004 },
    { key: 'blizzard', label: 'Bão tuyết', countFactor: 2.15, speedFactor: 1.85, windBase: 1.9, starRate: 0.005 },
    { key: 'starlight', label: 'Mưa sao', countFactor: 0.9, speedFactor: 0.82, windBase: 0.25, starRate: 0.028 }
  ];
  let snowModeIndex = 0;

  let sequenceId = 0;
  let cardVisible = false;
  let cardOpen = false;
  let santaActive = false;

  const PRESET_WISHES = {
    warm: 'Chúc bạn một mùa Giáng Sinh thật ấm áp, an lành và tràn ngập niềm vui bên gia đình cùng những người thương yêu. Mong rằng những bông tuyết đầu mùa và ánh sao đêm nay sẽ mang đến cho bạn thật nhiều sức khỏe, bình an, hạnh phúc và biến mọi điều ước tốt đẹp nhất thành hiện thực!',
    love: 'Giữa đêm đông lạnh giá, cảm ơn vì đã luôn ở bên làm ấm trái tim này. Chúc người thương một mùa Giáng Sinh thật ngọt ngào, luôn rạng rỡ nụ cười và hạnh phúc trọn vẹn bên nhau không chỉ đêm Noel này mà trong tất cả những mùa đông về sau!',
    friends: 'Merry Christmas! Chúc bạn mùa lễ hội thật rực rỡ, ăn ngon mặc ấm, quà chất đầy tay, mọi dự định đều thuận lợi và năm mới sắp tới bùng nổ thật nhiều thành công cùng những kỷ niệm đáng nhớ!'
  };

  /* =========================================================
     TOP FAIRY LIGHTS GARLAND
     ========================================================= */
  function buildFairyLights() {
    bulbRow.innerHTML = '';
    const colors = [
      { bg: '#ffe382', glow: 'rgba(255, 220, 110, 0.95)' },
      { bg: '#ff5263', glow: 'rgba(255, 72, 92, 0.9)' },
      { bg: '#5ce1b8', glow: 'rgba(72, 224, 178, 0.88)' },
      { bg: '#6cd4ff', glow: 'rgba(92, 206, 255, 0.9)' },
      { bg: '#ffad42', glow: 'rgba(255, 168, 56, 0.92)' }
    ];

    const bulbCount = Math.max(12, Math.min(28, Math.floor(width / 54)));
    for (let i = 0; i < bulbCount; i++) {
      const t = (i + 0.5) / bulbCount;
      const xPct = t * 100;
      // Follow 4 gentle scalloped arcs matching SVG path
      const seg = (t * 4) % 1;
      const sag = Math.sin(seg * Math.PI);
      const yPx = 15 + sag * 34;

      const palette = colors[i % colors.length];
      const bulb = document.createElement('span');
      bulb.className = 'fairy-bulb';
      bulb.style.left = `${xPct}%`;
      bulb.style.top = `${yPx}px`;
      bulb.style.background = `radial-gradient(circle at 38% 35%, #ffffff 0%, ${palette.bg} 55%, ${palette.bg} 100%)`;
      bulb.style.boxShadow = `0 0 12px 3px ${palette.glow}, 0 0 28px 6px ${palette.glow.replace('0.9', '0.35')}`;
      bulb.style.animationDelay = `${(i * 0.27) % 2.4}s, ${(i * 0.37) % 2.1}s`;
      bulbRow.appendChild(bulb);
    }
  }

  /* =========================================================
     CANVAS PARTICLE SYSTEMS (STARS, SNOW, STARDUST, FIREWORKS)
     ========================================================= */
  const stars = [];
  const bokehOrbs = [];
  const shootingStars = [];
  const snowflakes = [];
  const stardust = [];
  const fireworks = [];

  function resizeCanvases() {
    width = window.innerWidth;
    height = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);

    [skyCanvas, snowCanvas].forEach((canvas) => {
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
    });

    skyCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    snowCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

    initStars();
    initBokeh();
    syncSnowflakes();
    buildFairyLights();
  }

  function initBokeh() {
    bokehOrbs.length = 0;
    const count = Math.min(26, Math.max(12, Math.floor(width / 68)));
    const tints = ['255, 224, 140', '255, 198, 108', '132, 214, 255', '255, 245, 204'];
    for (let i = 0; i < count; i++) {
      bokehOrbs.push({
        x: Math.random() * width,
        y: height * (0.48 + Math.random() * 0.42),
        r: 14 + Math.random() * 34,
        baseAlpha: 0.035 + Math.random() * 0.055,
        phase: Math.random() * Math.PI * 2,
        speed: 0.006 + Math.random() * 0.012,
        driftX: (Math.random() - 0.5) * 0.14,
        rgb: tints[i % tints.length]
      });
    }
  }

  function initStars() {
    stars.length = 0;
    const count = Math.min(185, Math.max(85, Math.floor((width * height) / 7600)));
    for (let i = 0; i < count; i++) {
      stars.push({
        x: Math.random() * width,
        y: Math.random() * height * 0.72,
        r: Math.random() * 1.7 + 0.4,
        alpha: Math.random() * 0.65 + 0.25,
        phase: Math.random() * Math.PI * 2,
        speed: Math.random() * 0.025 + 0.008,
        tint: Math.random() > 0.72 ? '#ffefc2' : '#e4f2ff',
        flare: Math.random() > 0.87
      });
    }
  }

  function createSnowflake(randomY = false) {
    const depth = Math.random(); // 0 = far, 1 = close foreground
    const isCrystal = depth > 0.82 && Math.random() > 0.45;
    return {
      x: Math.random() * (width + 120) - 60,
      y: randomY ? Math.random() * height : -18 - Math.random() * 60,
      depth,
      r: isCrystal ? 4.2 + Math.random() * 3.8 : 0.9 + depth * 3.1,
      vy: 0.42 + depth * 1.45,
      vx: (Math.random() - 0.5) * 0.45,
      swayAmp: 0.35 + depth * 0.95,
      swayPhase: Math.random() * Math.PI * 2,
      swaySpeed: 0.008 + Math.random() * 0.018,
      rot: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 0.022,
      alpha: 0.32 + depth * 0.62,
      isCrystal
    };
  }

  function syncSnowflakes() {
    const mode = SNOW_MODES[snowModeIndex];
    const baseCount = Math.min(185, Math.max(85, Math.floor((width * height) / 8600)));
    const target = Math.floor(baseCount * mode.countFactor);

    while (snowflakes.length < target) {
      snowflakes.push(createSnowflake(true));
    }
    if (snowflakes.length > target) {
      snowflakes.length = target;
    }
  }

  function drawCrystalFlake(ctx, x, y, radius, rotation, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation);
    ctx.strokeStyle = `rgba(235, 247, 255, ${alpha})`;
    ctx.lineWidth = 1.05;
    ctx.lineCap = 'round';
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -radius);
      // Tiny crystal branches
      ctx.moveTo(0, -radius * 0.55);
      ctx.lineTo(-radius * 0.28, -radius * 0.78);
      ctx.moveTo(0, -radius * 0.55);
      ctx.lineTo(radius * 0.28, -radius * 0.78);
      ctx.stroke();
      ctx.rotate(Math.PI / 3);
    }
    ctx.restore();
  }

  function spawnShootingStar() {
    const fromLeft = Math.random() > 0.28;
    const startX = fromLeft ? Math.random() * width * 0.55 : width * 0.45 + Math.random() * width * 0.5;
    const startY = 30 + Math.random() * height * 0.28;
    const angle = fromLeft ? (0.28 + Math.random() * 0.24) : (Math.PI - 0.28 - Math.random() * 0.24);
    const speed = 10 + Math.random() * 6;
    shootingStars.push({
      x: startX,
      y: startY,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 1,
      decay: 0.018 + Math.random() * 0.012,
      len: 75 + Math.random() * 55
    });
  }

  function emitStardust(x, y, count = 2, options = {}) {
    const palette = options.colors || ['#fff5c4', '#ffd166', '#ffbe3d', '#e4f6ff'];
    for (let i = 0; i < count; i++) {
      if (stardust.length > 340) stardust.shift();
      const angle = options.angle != null
        ? options.angle + (Math.random() - 0.5) * (options.spread || 1.2)
        : Math.random() * Math.PI * 2;
      const spd = (options.speed || 1.2) * (0.4 + Math.random() * 0.9);
      stardust.push({
        x: x + (Math.random() - 0.5) * (options.jitter || 10),
        y: y + (Math.random() - 0.5) * (options.jitter || 10),
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd + (options.gravityBias || 0.15),
        size: (options.size || 2.6) * (0.55 + Math.random() * 0.85),
        color: palette[Math.floor(Math.random() * palette.length)],
        life: 1,
        decay: (options.decay || 0.016) * (0.75 + Math.random() * 0.55),
        twinkle: Math.random() * Math.PI * 2,
        isStar: Math.random() > 0.52
      });
    }
  }

  function launchFirework(x, y, festive = true) {
    const palettes = [
      ['#fff5c0', '#ffd166', '#f4a261', '#ffffff'],
      ['#ff6b7a', '#ffd166', '#fff2cc', '#ff4d6d'],
      ['#6ee7b7', '#ffd166', '#bae6fd', '#ffffff'],
      ['#93c5fd', '#e0f2fe', '#fde68a', '#ffffff']
    ];
    const colors = festive
      ? palettes[Math.floor(Math.random() * palettes.length)]
      : palettes[0];
    const count = 42;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.14;
      const speed = 1.6 + Math.random() * 4.4;
      fireworks.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        color: colors[i % colors.length],
        size: 1.5 + Math.random() * 2.1,
        life: 1,
        decay: 0.013 + Math.random() * 0.012,
        trail: []
      });
    }
    audioEngine.playSparklePop();
  }

  function drawFourPointStar(ctx, x, y, r, color, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.translate(x, y);
    ctx.beginPath();
    ctx.moveTo(0, -r * 1.7);
    ctx.quadraticCurveTo(0, 0, r * 1.7, 0);
    ctx.quadraticCurveTo(0, 0, 0, r * 1.7);
    ctx.quadraticCurveTo(0, 0, -r * 1.7, 0);
    ctx.quadraticCurveTo(0, 0, 0, -r * 1.7);
    ctx.fill();
    ctx.restore();
  }

  /* =========================================================
     MAIN ANIMATION LOOP
     ========================================================= */
  let tick = 0;
  function animateFrame() {
    tick += 1;
    const mode = SNOW_MODES[snowModeIndex];

    // --- 1. SKY CANVAS (Stars, Soft Horizon Bokeh, Shooting Stars, Fireworks) ---
    skyCtx.clearRect(0, 0, width, height);

    // Cinematic warm/icy winter bokeh orbs drifting near horizon
    for (let i = 0; i < bokehOrbs.length; i++) {
      const b = bokehOrbs[i];
      b.phase += b.speed;
      b.x += b.driftX;
      if (b.x > width + b.r) b.x = -b.r;
      if (b.x < -b.r) b.x = width + b.r;
      const a = b.baseAlpha * (0.65 + Math.sin(b.phase) * 0.35);
      const bg = skyCtx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r);
      bg.addColorStop(0, `rgba(${b.rgb}, ${a})`);
      bg.addColorStop(0.55, `rgba(${b.rgb}, ${a * 0.4})`);
      bg.addColorStop(1, `rgba(${b.rgb}, 0)`);
      skyCtx.fillStyle = bg;
      skyCtx.beginPath();
      skyCtx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      skyCtx.fill();
    }

    for (let i = 0; i < stars.length; i++) {
      const s = stars[i];
      s.phase += s.speed;
      const a = Math.max(0.12, Math.min(1, s.alpha + Math.sin(s.phase) * 0.34));
      skyCtx.globalAlpha = a;
      skyCtx.fillStyle = s.tint;
      skyCtx.beginPath();
      skyCtx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      skyCtx.fill();

      if (s.flare && a > 0.72) {
        drawFourPointStar(skyCtx, s.x, s.y, s.r * 1.4, s.tint, a * 0.72);
      }
    }
    skyCtx.globalAlpha = 1;

    // Random shooting stars
    if (Math.random() < mode.starRate && shootingStars.length < 3) {
      spawnShootingStar();
    }

    for (let i = shootingStars.length - 1; i >= 0; i--) {
      const st = shootingStars[i];
      st.x += st.vx;
      st.y += st.vy;
      st.life -= st.decay;
      if (st.life <= 0) {
        shootingStars.splice(i, 1);
        continue;
      }
      const mag = Math.hypot(st.vx, st.vy) || 1;
      const tailX = st.x - (st.vx / mag) * st.len * st.life;
      const tailY = st.y - (st.vy / mag) * st.len * st.life;
      const grad = skyCtx.createLinearGradient(st.x, st.y, tailX, tailY);
      grad.addColorStop(0, `rgba(255, 250, 224, ${st.life})`);
      grad.addColorStop(0.4, `rgba(186, 230, 253, ${st.life * 0.45})`);
      grad.addColorStop(1, 'rgba(186, 230, 253, 0)');
      skyCtx.strokeStyle = grad;
      skyCtx.lineWidth = 2.2;
      skyCtx.lineCap = 'round';
      skyCtx.beginPath();
      skyCtx.moveTo(st.x, st.y);
      skyCtx.lineTo(tailX, tailY);
      skyCtx.stroke();
    }

    // Fireworks particles
    for (let i = fireworks.length - 1; i >= 0; i--) {
      const f = fireworks[i];
      f.trail.push({ x: f.x, y: f.y });
      if (f.trail.length > 5) f.trail.shift();

      f.vx *= 0.975;
      f.vy = f.vy * 0.975 + 0.045;
      f.x += f.vx;
      f.y += f.vy;
      f.life -= f.decay;

      if (f.life <= 0) {
        fireworks.splice(i, 1);
        continue;
      }

      if (f.trail.length > 1) {
        skyCtx.strokeStyle = f.color;
        skyCtx.globalAlpha = f.life * 0.45;
        skyCtx.lineWidth = f.size * 0.8;
        skyCtx.beginPath();
        skyCtx.moveTo(f.trail[0].x, f.trail[0].y);
        for (let j = 1; j < f.trail.length; j++) {
          skyCtx.lineTo(f.trail[j].x, f.trail[j].y);
        }
        skyCtx.stroke();
      }

      skyCtx.globalAlpha = f.life;
      skyCtx.fillStyle = f.color;
      skyCtx.beginPath();
      skyCtx.arc(f.x, f.y, f.size * f.life + 0.5, 0, Math.PI * 2);
      skyCtx.fill();
    }
    skyCtx.globalAlpha = 1;

    // --- 2. FOREGROUND SNOW & STARDUST CANVAS ---
    snowCtx.clearRect(0, 0, width, height);

    const gust = Math.sin(tick * 0.008) * 0.55 + mouse.nx * 0.85;
    for (let i = 0; i < snowflakes.length; i++) {
      const fl = snowflakes[i];
      fl.swayPhase += fl.swaySpeed;
      fl.rot += fl.rotSpeed;

      const windDrift = (mode.windBase + gust * 0.65) * (0.45 + fl.depth * 0.95);
      fl.x += fl.vx + Math.sin(fl.swayPhase) * fl.swayAmp + windDrift;
      fl.y += fl.vy * mode.speedFactor;

      if (fl.y > height + 20) {
        fl.y = -16;
        fl.x = Math.random() * (width + 140) - 70;
      }
      if (fl.x > width + 50) fl.x = -40;
      if (fl.x < -50) fl.x = width + 40;

      if (fl.isCrystal) {
        drawCrystalFlake(snowCtx, fl.x, fl.y, fl.r, fl.rot, fl.alpha * 0.85);
      } else {
        const g = snowCtx.createRadialGradient(fl.x, fl.y, 0, fl.x, fl.y, fl.r * 1.45);
        g.addColorStop(0, `rgba(255, 255, 255, ${fl.alpha})`);
        g.addColorStop(0.65, `rgba(224, 242, 255, ${fl.alpha * 0.55})`);
        g.addColorStop(1, 'rgba(224, 242, 255, 0)');
        snowCtx.fillStyle = g;
        snowCtx.beginPath();
        snowCtx.arc(fl.x, fl.y, fl.r * 1.45, 0, Math.PI * 2);
        snowCtx.fill();
      }
    }

    // Extra floating golden fireflies in Starlight mode + subtle ambient tree sparkles
    if (mode.key === 'starlight' && Math.random() < 0.25) {
      emitStardust(Math.random() * width, Math.random() * height * 0.85, 1, {
        speed: 0.45,
        gravityBias: -0.05,
        decay: 0.008,
        size: 2.4
      });
    }
    if (Math.random() < 0.14 && width > 680) {
      emitStardust(width * (0.8 + (Math.random() - 0.5) * 0.1), height * (0.62 + Math.random() * 0.24), 1, {
        speed: 0.35,
        gravityBias: -0.22,
        decay: 0.015,
        size: 2.2,
        colors: ['#fff7cc', '#ffd86b', '#ffffff']
      });
    }

    // Golden stardust particles (Santa trail, envelope glow, cursor magic)
    for (let i = stardust.length - 1; i >= 0; i--) {
      const p = stardust[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vx *= 0.985;
      p.vy += 0.012;
      p.life -= p.decay;
      p.twinkle += 0.22;

      if (p.life <= 0) {
        stardust.splice(i, 1);
        continue;
      }

      const flicker = 0.65 + Math.sin(p.twinkle) * 0.35;
      const a = Math.max(0, p.life * flicker);

      if (p.isStar) {
        drawFourPointStar(snowCtx, p.x, p.y, p.size * (0.6 + p.life * 0.5), p.color, a);
      } else {
        snowCtx.globalAlpha = a;
        snowCtx.fillStyle = p.color;
        snowCtx.beginPath();
        snowCtx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
        snowCtx.fill();
      }
    }
    snowCtx.globalAlpha = 1;

    requestAnimationFrame(animateFrame);
  }

  /* =========================================================
     CHOREOGRAPHED SANTA FLIGHT -> ENVELOPE DROP -> CARD REVEAL
     ========================================================= */
  function showBanner(text) {
    flightBannerText.textContent = text;
    flightBanner.classList.add('is-visible');
  }

  function hideBanner() {
    flightBanner.classList.remove('is-visible');
  }

  function hideCard(instant = false) {
    cardVisible = false;
    cardOpen = false;
    cardShell.style.transform = '';
    cardStage.classList.remove('is-visible');
    cardStage.setAttribute('aria-hidden', 'true');
    greetingCard.classList.remove('is-open');
    cardViewLabel.textContent = 'Mở thiệp';
    foldToggleText.textContent = 'Mở thiệp';
    if (instant && window.Christmas3D && typeof window.Christmas3D.cancelSantaFlight === 'function') {
      window.Christmas3D.cancelSantaFlight();
    }
  }

  function revealGreetingCard(autoOpen = true, token = sequenceId) {
    if (token !== sequenceId) return;
    hideBanner();
    cardVisible = true;
    cardOpen = false;
    greetingCard.classList.remove('is-open');
    cardStage.classList.add('is-visible');
    cardStage.setAttribute('aria-hidden', 'false');
    cardViewLabel.textContent = 'Ẩn thiệp';
    foldToggleText.textContent = 'Mở thiệp';

    // Festive golden sparkle burst on card arrival
    emitStardust(width * 0.5, height * 0.5, 44, {
      speed: 3.4,
      spread: Math.PI * 2,
      gravityBias: 0.25,
      size: 3.4,
      decay: 0.014
    });

    if (autoOpen) {
      setTimeout(() => {
        if (token !== sequenceId || !cardVisible || cardOpen) return;
        setCardOpen(true);
      }, 1350);
    }
  }

  function setCardOpen(open) {
    if (!cardVisible) {
      revealGreetingCard(false, sequenceId);
    }
    cardOpen = open;
    cardShell.style.transform = '';
    greetingCard.classList.toggle('is-open', open);
    foldToggleText.textContent = open ? 'Gấp thiệp' : 'Mở thiệp';

    if (open) {
      audioEngine.playCardChime();
      // Celebratory twin snow-star fireworks in the background sky
      launchFirework(width * 0.22, height * 0.24, true);
      setTimeout(() => launchFirework(width * 0.78, height * 0.22, true), 340);
      emitStardust(width * 0.5, height * 0.45, 36, {
        speed: 3.2,
        spread: Math.PI * 2,
        gravityBias: 0.2,
        size: 3.2,
        decay: 0.013,
        colors: ['#fff5c4', '#ffd166', '#ff6b7a', '#7ee8c2', '#ffffff']
      });
    }
  }

  function startSantaSequence() {
    sequenceId += 1;
    const token = sequenceId;

    hideCard(true);
    santaActive = true;

    if (window.Christmas3D && typeof window.Christmas3D.launchSantaFlight === 'function') {
      window.Christmas3D.launchSantaFlight({
        onStart: () => {
          if (token !== sequenceId) return;
          showBanner('Ông già Noel 3D đang cưỡi đàn tuần lộc mang phép màu Giáng Sinh đến...');
          audioEngine.playSleighBells();
        },
        onEnvelopeDrop: () => {
          if (token !== sequenceId) return;
          showBanner('Ông già Noel vừa gửi tặng bạn một tấm thiệp Giáng Sinh ✨');
          audioEngine.playSparklePop();
        },
        onComplete: () => {
          if (token !== sequenceId) return;
          santaActive = false;
          revealGreetingCard(true, token);
        }
      });
    } else {
      // Graceful fallback if WebGL / Three.js is unavailable
      showBanner('Ông già Noel đang mang món quà Giáng Sinh đến...');
      setTimeout(() => {
        if (token !== sequenceId) return;
        santaActive = false;
        revealGreetingCard(true, token);
      }, 1600);
    }
  }

  /* =========================================================
     WEB AUDIO API CHRISTMAS MUSIC BOX, SLEIGH BELLS & PEN-ON-PAPER
     (100% Synthesized — No External Audio Files Required)
     ========================================================= */
  const SVG_SOUND_OFF = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>';
  const SVG_SOUND_ON = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>';

  function syncSoundButtonUI(playing) {
    if (!btnSound || !soundIcon) return;
    btnSound.setAttribute('aria-pressed', String(playing));
    soundIcon.innerHTML = playing ? SVG_SOUND_ON : SVG_SOUND_OFF;
  }

  const audioEngine = (() => {
    const YOUTUBE_VIDEO_ID = 'hLEhsJUzrno';

    let ctx = null;
    let isPlaying = false;
    let userMuted = false;
    let timerId = null;
    let noteIdx = 0;

    // YouTube IFrame Background Music Player state
    let ytPlayer = null;
    let ytReady = false;
    let ytFailed = false;
    let ytWantPlay = false;
    let ytPrimed = false;
    let ytWatchdogId = null;

    function initYouTubeMusicPlayer() {
      const mount = document.getElementById('ytPlayerMount');
      if (!mount) {
        ytFailed = true;
        return;
      }

      const prevReady = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        if (typeof prevReady === 'function') prevReady();
        if (!window.YT || !window.YT.Player || ytPlayer) return;

        const playerVars = {
          autoplay: 0,
          controls: 0,
          disablekb: 1,
          fs: 0,
          loop: 1,
          playlist: YOUTUBE_VIDEO_ID,
          playsinline: 1,
          rel: 0,
          modestbranding: 1,
          enablejsapi: 1
        };
        if (window.location.protocol === 'http:' || window.location.protocol === 'https:') {
          playerVars.origin = window.location.origin;
        }

        ytPlayer = new window.YT.Player('ytPlayerMount', {
          width: '240',
          height: '135',
          videoId: YOUTUBE_VIDEO_ID,
          playerVars,
          events: {
            onReady: () => {
              ytReady = true;
              if (ytWantPlay && !userMuted) {
                playYouTubeTrack();
              }
            },
            onStateChange: (ev) => {
              // 1 = PLAYING, 0 = ENDED
              if (ev.data === 1 && ytWatchdogId) {
                clearTimeout(ytWatchdogId);
                ytWatchdogId = null;
              }
              if (ev.data === 0 && isPlaying && !userMuted) {
                try {
                  ytPlayer.seekTo(0, true);
                  ytPlayer.playVideo();
                } catch {
                  // Ignore seek error
                }
              }
            },
            onError: () => {
              ytFailed = true;
              if (ytWatchdogId) {
                clearTimeout(ytWatchdogId);
                ytWatchdogId = null;
              }
              if (isPlaying && !userMuted && !timerId) {
                startFallbackMusicBox();
              }
            }
          }
        });
      };

      if (window.YT && window.YT.Player) {
        window.onYouTubeIframeAPIReady();
      } else if (!document.querySelector('script[src*="youtube.com/iframe_api"]')) {
        const tag = document.createElement('script');
        tag.src = 'https://www.youtube.com/iframe_api';
        tag.async = true;
        tag.onerror = () => {
          ytFailed = true;
          if (isPlaying && !userMuted && !timerId) {
            startFallbackMusicBox();
          }
        };
        document.head.appendChild(tag);
      }
    }

    function primeYouTube() {
      if (ytFailed || !ytReady || !ytPlayer || ytPrimed) return;
      ytPrimed = true;
      try {
        ytPlayer.mute();
        ytPlayer.playVideo();
        setTimeout(() => {
          if (!ytWantPlay && ytPlayer && typeof ytPlayer.pauseVideo === 'function') {
            ytPlayer.pauseVideo();
            ytPlayer.seekTo(0, true);
            ytPlayer.unMute();
          }
        }, 180);
      } catch {
        // Ignore priming errors
      }
    }

    function stopFallbackMusicBox() {
      if (timerId) {
        clearTimeout(timerId);
        timerId = null;
      }
    }

    function startFallbackMusicBox() {
      const c = ensureContext();
      if (!c) return;
      if (c.state === 'suspended') c.resume().catch(() => {});
      if (timerId) return;
      noteIdx = 0;
      scheduleNextNote();
    }

    function playYouTubeTrack() {
      if (ytFailed || !ytReady || !ytPlayer) return false;
      try {
        stopFallbackMusicBox();
        ytPlayer.unMute();
        ytPlayer.setVolume(78);
        ytPlayer.playVideo();

        // Safety watchdog: if YouTube fails to enter PLAYING state (e.g. file:// Error 153),
        // seamlessly fall back to built-in Christmas music box so there is never silence.
        if (ytWatchdogId) clearTimeout(ytWatchdogId);
        ytWatchdogId = setTimeout(() => {
          ytWatchdogId = null;
          if (!isPlaying || userMuted || ytFailed) return;
          try {
            const st = ytPlayer.getPlayerState();
            if (st !== 1 && st !== 3) {
              ytFailed = true;
              startFallbackMusicBox();
            }
          } catch {
            ytFailed = true;
            startFallbackMusicBox();
          }
        }, 3600);
        return true;
      } catch {
        ytFailed = true;
        return false;
      }
    }

    initYouTubeMusicPlayer();

    // Fountain pen writing-on-paper audio nodes
    let penNoiseBuffer = null;
    let penSrc = null;
    let penGain = null;
    let penBodyFilter = null;
    let penScratchFilter = null;
    let penActive = false;

    // Frequencies (Hz) for festive music-box notes
    const N = {
      C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.0, A4: 440.0, B4: 493.88,
      C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880.0
    };

    // Medley: "Jingle Bells" chorus + "We Wish You a Merry Christmas"
    const MELODY = [
      // Jingle Bells
      [N.E5, 0.28], [N.E5, 0.28], [N.E5, 0.56],
      [N.E5, 0.28], [N.E5, 0.28], [N.E5, 0.56],
      [N.E5, 0.28], [N.G5, 0.28], [N.C5, 0.4], [N.D5, 0.16], [N.E5, 0.9],
      [N.F5, 0.28], [N.F5, 0.28], [N.F5, 0.4], [N.F5, 0.18],
      [N.F5, 0.28], [N.E5, 0.28], [N.E5, 0.28], [N.E5, 0.15], [N.E5, 0.15],
      [N.E5, 0.28], [N.D5, 0.28], [N.D5, 0.28], [N.E5, 0.28], [N.D5, 0.52], [N.G5, 0.62],
      // Jingle Bells reprise ending
      [N.E5, 0.28], [N.E5, 0.28], [N.E5, 0.56],
      [N.E5, 0.28], [N.E5, 0.28], [N.E5, 0.56],
      [N.E5, 0.28], [N.G5, 0.28], [N.C5, 0.4], [N.D5, 0.16], [N.E5, 0.9],
      [N.F5, 0.28], [N.F5, 0.28], [N.F5, 0.4], [N.F5, 0.18],
      [N.F5, 0.28], [N.E5, 0.28], [N.E5, 0.28], [N.E5, 0.18],
      [N.G5, 0.28], [N.G5, 0.28], [N.F5, 0.28], [N.D5, 0.28], [N.C5, 0.95],
      // We Wish You a Merry Christmas
      [N.G4, 0.3], [N.C5, 0.3], [N.C5, 0.16], [N.D5, 0.16], [N.C5, 0.16], [N.B4, 0.16],
      [N.A4, 0.3], [N.A4, 0.3], [N.A4, 0.3],
      [N.D5, 0.3], [N.D5, 0.16], [N.E5, 0.16], [N.D5, 0.16], [N.C5, 0.16],
      [N.B4, 0.3], [N.G4, 0.3], [N.G4, 0.3],
      [N.E5, 0.3], [N.E5, 0.16], [N.F5, 0.16], [N.E5, 0.16], [N.D5, 0.16],
      [N.C5, 0.3], [N.A4, 0.3], [N.G4, 0.16], [N.G4, 0.16],
      [N.A4, 0.3], [N.D5, 0.3], [N.B4, 0.3], [N.C5, 0.95]
    ];

    function ensureContext() {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      if (!ctx) ctx = new AudioCtx();
      return ctx;
    }

    function unlock() {
      const c = ensureContext();
      if (!c) return Promise.resolve(false);
      if (c.state === 'running') return Promise.resolve(true);
      return c.resume().then(() => c.state === 'running').catch(() => false);
    }

    function probeAutoplay() {
      const c = ensureContext();
      if (!c) return Promise.resolve(false);
      if (c.state === 'running') return Promise.resolve(true);
      return Promise.race([
        c.resume().then(() => c.state === 'running').catch(() => false),
        new Promise((res) => setTimeout(() => res(c.state === 'running'), 160))
      ]);
    }

    // Build realistic pink-weighted paper fiber grain noise buffer
    function getPaperNoiseBuffer(c) {
      if (penNoiseBuffer) return penNoiseBuffer;
      const sampleRate = c.sampleRate;
      const length = Math.floor(sampleRate * 2.5);
      const buf = c.createBuffer(1, length, sampleRate);
      const data = buf.getChannelData(0);

      let b0 = 0;
      let b1 = 0;
      let b2 = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        // Soft pink-filter + crisp paper tooth grain
        b0 = 0.996 * b0 + white * 0.055;
        b1 = 0.96 * b1 + white * 0.12;
        b2 = 0.72 * b2 + white * 0.28;
        const grain = 0.78 + 0.22 * Math.sin(i * 0.043) * Math.cos(i * 0.017);
        data[i] = Math.max(-1, Math.min(1, (b0 + b1 + b2 + white * 0.22) * 0.55 * grain));
      }
      penNoiseBuffer = buf;
      return buf;
    }

    function startPenSound() {
      const c = ensureContext();
      if (!c || c.state !== 'running' || penActive) return;

      const src = c.createBufferSource();
      src.buffer = getPaperNoiseBuffer(c);
      src.loop = true;

      // Parallel acoustic bands: warm paper body + crisp calligraphy nib scratch
      const bodyFilter = c.createBiquadFilter();
      bodyFilter.type = 'bandpass';
      bodyFilter.frequency.setValueAtTime(1600, c.currentTime);
      bodyFilter.Q.setValueAtTime(1.1, c.currentTime);

      const scratchFilter = c.createBiquadFilter();
      scratchFilter.type = 'bandpass';
      scratchFilter.frequency.setValueAtTime(3800, c.currentTime);
      scratchFilter.Q.setValueAtTime(2.4, c.currentTime);

      const bodyGain = c.createGain();
      bodyGain.gain.setValueAtTime(0.65, c.currentTime);

      const scratchGain = c.createGain();
      scratchGain.gain.setValueAtTime(0.85, c.currentTime);

      const softener = c.createBiquadFilter();
      softener.type = 'lowpass';
      softener.frequency.setValueAtTime(6800, c.currentTime);

      const masterGain = c.createGain();
      masterGain.gain.setValueAtTime(0.0001, c.currentTime);

      src.connect(bodyFilter);
      src.connect(scratchFilter);
      bodyFilter.connect(bodyGain);
      scratchFilter.connect(scratchGain);
      bodyGain.connect(softener);
      scratchGain.connect(softener);
      softener.connect(masterGain);
      masterGain.connect(c.destination);

      src.start();

      penSrc = src;
      penGain = masterGain;
      penBodyFilter = bodyFilter;
      penScratchFilter = scratchFilter;
      penActive = true;
    }

    function updatePenSound(touching, velocity = 0.5, isFlourish = false) {
      if (!penActive || !ctx || ctx.state !== 'running' || !penGain) return;
      const now = ctx.currentTime;
      const v = Math.max(0, Math.min(1, velocity));

      if (!touching) {
        penGain.gain.setTargetAtTime(0.0001, now, 0.018);
        return;
      }

      const targetVol = isFlourish ? (0.068 + v * 0.078) : (0.055 + v * 0.095);
      const bodyFreq = isFlourish ? (1450 + v * 550) : (1350 + v * 720);
      const scratchFreq = isFlourish ? (3200 + v * 1400) : (2950 + v * 2100);

      penGain.gain.setTargetAtTime(targetVol, now, 0.02);
      penBodyFilter.frequency.setTargetAtTime(bodyFreq, now, 0.025);
      penScratchFilter.frequency.setTargetAtTime(scratchFreq, now, 0.025);
    }

    function playPenTouchTap() {
      if (!ctx || ctx.state !== 'running') return;
      const now = ctx.currentTime;
      const src = ctx.createBufferSource();
      src.buffer = getPaperNoiseBuffer(ctx);

      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1450 + Math.random() * 350, now);
      bp.Q.setValueAtTime(2.0, now);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.exponentialRampToValueAtTime(0.085, now + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.024);

      src.connect(bp);
      bp.connect(g);
      g.connect(ctx.destination);
      src.start(now, Math.random() * 1.5, 0.03);
    }

    function stopPenSound() {
      if (!penActive) return;
      penActive = false;
      const srcRef = penSrc;
      const gainRef = penGain;
      penSrc = null;
      penGain = null;
      penBodyFilter = null;
      penScratchFilter = null;

      if (ctx && gainRef) {
        const now = ctx.currentTime;
        gainRef.gain.cancelScheduledValues(now);
        gainRef.gain.setTargetAtTime(0.0001, now, 0.022);
      }
      setTimeout(() => {
        try {
          if (srcRef) srcRef.stop();
          if (srcRef) srcRef.disconnect();
        } catch {
          // Ignore already stopped source
        }
      }, 110);
    }

    function playBellTone(freq, duration = 0.65, volume = 0.08, delay = 0) {
      if (!ctx || ctx.state !== 'running') return;
      const now = ctx.currentTime + delay;

      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain = ctx.createGain();

      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(freq, now);

      // Gentle crystalline music-box overtone
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(freq * 2, now);

      const overtoneGain = ctx.createGain();
      overtoneGain.gain.setValueAtTime(0.22, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc1.connect(gain);
      osc2.connect(overtoneGain);
      overtoneGain.connect(gain);
      gain.connect(ctx.destination);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + duration + 0.05);
      osc2.stop(now + duration + 0.05);
    }

    function scheduleNextNote() {
      if (!isPlaying) return;
      const [freq, beat] = MELODY[noteIdx % MELODY.length];
      noteIdx += 1;
      playBellTone(freq, Math.max(0.55, beat * 1.45), 0.068);
      // Warm soft bass harmony on longer notes
      if (beat >= 0.5) {
        playBellTone(freq * 0.5, beat * 1.6, 0.028);
      }
      timerId = setTimeout(scheduleNextNote, beat * 1000);
    }

    function startMusic(force = false) {
      if (userMuted && !force) return false;
      const c = ensureContext();
      if (c && c.state === 'suspended') {
        c.resume().catch(() => {});
      }

      isPlaying = true;
      userMuted = false;
      ytWantPlay = true;
      syncSoundButtonUI(true);

      if (!ytFailed) {
        if (ytReady && ytPlayer) {
          if (!playYouTubeTrack()) {
            startFallbackMusicBox();
          }
        } else {
          // Wait briefly for YouTube API to finish loading; fallback if unreachable
          if (ytWatchdogId) clearTimeout(ytWatchdogId);
          ytWatchdogId = setTimeout(() => {
            ytWatchdogId = null;
            if (!ytReady && isPlaying && !userMuted) {
              ytFailed = true;
              startFallbackMusicBox();
            }
          }, 4200);
        }
        return true;
      }

      startFallbackMusicBox();
      return true;
    }

    function stopMusic() {
      isPlaying = false;
      ytWantPlay = false;
      if (ytWatchdogId) {
        clearTimeout(ytWatchdogId);
        ytWatchdogId = null;
      }
      stopFallbackMusicBox();
      if (ytReady && ytPlayer && typeof ytPlayer.pauseVideo === 'function') {
        try {
          ytPlayer.pauseVideo();
        } catch {
          // Ignore pause error
        }
      }
      syncSoundButtonUI(false);
    }

    function toggle() {
      if (isPlaying) {
        userMuted = true;
        stopMusic();
        return false;
      }
      userMuted = false;
      unlock();
      return startMusic(true);
    }

    function playSleighBells() {
      if (!isPlaying || !ctx || ctx.state !== 'running') return;
      const notes = [2093, 2637, 2349, 2793, 3136];
      notes.forEach((f, idx) => {
        playBellTone(f, 0.24, 0.025, idx * 0.09);
      });
    }

    function playCardChime() {
      if (!isPlaying || !ctx || ctx.state !== 'running') return;
      const chord = [N.C5, N.E5, N.G5, 1046.5, 1318.5];
      chord.forEach((f, idx) => {
        playBellTone(f, 0.9, 0.04, idx * 0.075);
      });
    }

    function playSparklePop(ignoreMusicState = false) {
      if ((!isPlaying && !ignoreMusicState) || !ctx || ctx.state !== 'running') return;
      playBellTone(1174.66 + Math.random() * 520, 0.35, 0.022);
    }

    return {
      unlock,
      probeAutoplay,
      primeYouTube,
      startPenSound,
      updatePenSound,
      playPenTouchTap,
      stopPenSound,
      startMusic,
      stopMusic,
      toggle,
      playSleighBells,
      playCardChime,
      playSparklePop
    };
  })();

  /* =========================================================
     CARD PERSONALIZATION & SHAREABLE LINK
     ========================================================= */
  function loadGreetingFromURL() {
    try {
      const params = new URLSearchParams(window.location.search);
      const to = params.get('to');
      const from = params.get('from');
      const msg = params.get('msg');

      if (to && to.trim()) displayRecipient.textContent = to.trim().slice(0, 50);
      if (from && from.trim()) displaySender.textContent = from.trim().slice(0, 50);
      if (msg && msg.trim()) displayMessage.textContent = msg.trim().slice(0, 420);
    } catch {
      // Ignore invalid URL query
    }
  }

  function openCustomizeModal() {
    inputRecipient.value = displayRecipient.textContent.trim();
    inputMessage.value = displayMessage.textContent.trim();
    inputSender.value = displaySender.textContent.trim();
    shareFeedback.textContent = '';
    customizeModal.classList.add('is-open');
    customizeModal.setAttribute('aria-hidden', 'false');
    setTimeout(() => inputRecipient.focus(), 100);
  }

  function closeCustomizeModal() {
    customizeModal.classList.remove('is-open');
    customizeModal.setAttribute('aria-hidden', 'true');
  }

  function buildShareURL() {
    const url = new URL(window.location.href);
    url.searchParams.set('to', inputRecipient.value.trim() || 'Bạn thân mến');
    url.searchParams.set('from', inputSender.value.trim() || 'Ông Già Noel 🎅');
    url.searchParams.set('msg', inputMessage.value.trim() || PRESET_WISHES.warm);
    return url.toString();
  }

  /* =========================================================
     INTERACTIVE EVENTS
     ========================================================= */
  window.addEventListener('resize', resizeCanvases);

  // Subtle parallax & golden magic cursor stardust
  window.addEventListener('pointermove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
    mouse.nx = (e.clientX / width - 0.5) * 2;
    mouse.ny = (e.clientY / height - 0.5) * 2;

    const now = performance.now();
    if (now - mouse.lastTrail > 45) {
      mouse.lastTrail = now;
      emitStardust(e.clientX, e.clientY, 1, {
        speed: 0.65,
        jitter: 4,
        gravityBias: 0.14,
        size: 2.1,
        decay: 0.025
      });
    }

    // Gentle 3D hover tilt on the closed greeting card cover
    if (cardVisible && !cardOpen && width > 660) {
      const tiltY = mouse.nx * 7;
      const tiltX = -mouse.ny * 6;
      cardShell.style.transform = `scale(1) rotateX(${tiltX}deg) rotateY(${tiltY}deg)`;
    } else if (cardVisible) {
      cardShell.style.transform = '';
    }
  });

  // Click anywhere on sky/scene to trigger holiday starburst firework (ignored after 3D orbit drag)
  scene.addEventListener('click', (e) => {
    if (window.Christmas3D && window.Christmas3D.wasRecentDrag()) {
      window.Christmas3D.resetDragFlag();
      return;
    }
    if (
      e.target.closest('.hud-controls') ||
      e.target.closest('.card-shell') ||
      e.target.closest('.modal-panel')
    ) {
      return;
    }
    launchFirework(e.clientX, e.clientY, true);
  });

  // Click backdrop outside card to fold/close softly
  cardBackdrop.addEventListener('click', () => {
    hideCard(false);
  });

  // Cover click & keyboard support
  cardCover.addEventListener('click', () => {
    setCardOpen(!cardOpen);
  });
  cardCover.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      setCardOpen(!cardOpen);
    }
  });

  // HUD Buttons
  window.addEventListener('pointerdown', () => {
    audioEngine.unlock();
  }, { passive: true });

  btnSound.addEventListener('click', () => {
    const playing = audioEngine.toggle();
    syncSoundButtonUI(playing);
    if (playing && santaActive) {
      audioEngine.playSleighBells();
    }
  });

  if (btnCamera3D) {
    btnCamera3D.addEventListener('click', () => {
      if (cardVisible) {
        hideCard(false);
      }
      if (window.Christmas3D) {
        const nextLabel = window.Christmas3D.cycleCamera();
        if (cameraModeLabel && nextLabel) {
          cameraModeLabel.textContent = nextLabel;
        }
      }
    });
  }

  btnSnowMode.addEventListener('click', () => {
    snowModeIndex = (snowModeIndex + 1) % SNOW_MODES.length;
    const activeMode = SNOW_MODES[snowModeIndex];
    snowModeLabel.textContent = activeMode.label;
    syncSnowflakes();
    if (window.Christmas3D) {
      window.Christmas3D.setSnowMode(activeMode.key);
    }
    if (activeMode.key === 'starlight') {
      spawnShootingStar();
    }
  });

  btnFireworks.addEventListener('click', () => {
    launchFirework(width * (0.2 + Math.random() * 0.6), height * (0.16 + Math.random() * 0.28), true);
    setTimeout(() => {
      launchFirework(width * (0.2 + Math.random() * 0.6), height * (0.16 + Math.random() * 0.28), true);
    }, 280);
  });

  btnReplaySanta.addEventListener('click', () => {
    startSantaSequence();
  });

  btnToggleCardView.addEventListener('click', () => {
    if (cardVisible) {
      hideCard(false);
    } else {
      sequenceId += 1;
      santaActive = false;
      if (window.Christmas3D && typeof window.Christmas3D.cancelSantaFlight === 'function') {
        window.Christmas3D.cancelSantaFlight();
      }
      revealGreetingCard(true, sequenceId);
    }
  });

  // Card Action Buttons
  btnFoldToggle.addEventListener('click', () => {
    setCardOpen(!cardOpen);
  });

  btnCustomize.addEventListener('click', openCustomizeModal);

  btnCardReplay.addEventListener('click', () => {
    startSantaSequence();
  });

  btnCloseCard.addEventListener('click', () => {
    hideCard(false);
  });

  // Customize Modal Events
  btnCloseModal.addEventListener('click', closeCustomizeModal);
  customizeModal.addEventListener('click', (e) => {
    if (e.target === customizeModal) closeCustomizeModal();
  });

  document.querySelectorAll('.preset-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      const key = chip.getAttribute('data-preset');
      if (PRESET_WISHES[key]) {
        inputMessage.value = PRESET_WISHES[key];
      }
    });
  });

  customizeForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const rec = inputRecipient.value.trim();
    const msg = inputMessage.value.trim();
    const snd = inputSender.value.trim();

    displayRecipient.textContent = rec || 'Bạn thân mến';
    displayMessage.textContent = msg || PRESET_WISHES.warm;
    displaySender.textContent = snd || 'Ông Già Noel 🎅';

    closeCustomizeModal();
    if (!cardVisible) {
      revealGreetingCard(false, sequenceId);
    }
    setCardOpen(true);
  });

  btnCopyShareLink.addEventListener('click', async () => {
    const shareUrl = buildShareURL();
    try {
      await navigator.clipboard.writeText(shareUrl);
      shareFeedback.textContent = '✓ Đã sao chép đường link thiệp Giáng Sinh!';
    } catch {
      // Fallback copy method
      const ta = document.createElement('textarea');
      ta.value = shareUrl;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy');
        shareFeedback.textContent = '✓ Đã sao chép đường link thiệp Giáng Sinh!';
      } catch {
        shareFeedback.textContent = 'Không thể tự động sao chép — bạn có thể chia sẻ URL trực tiếp.';
      }
      document.body.removeChild(ta);
    }
  });

  // Escape key closes modal or card
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (customizeModal.classList.contains('is-open')) {
        closeCustomizeModal();
      } else if (cardVisible) {
        hideCard(false);
      }
    }
  });

  /* =========================================================
     LUXURY CALLIGRAPHY FOUNTAIN PEN INTRO ("Design by Phucsisme")
     ========================================================= */
  function runCalligraphyIntro(onComplete) {
    if (!introVeil || !introCanvas || !calligraphyPen) {
      onComplete();
      return;
    }

    const SIGNATURE_TEXT = 'Designed by Phucsisme';
    const FONT_FAMILY = '"Great Vibes", "Edwardian Script ITC", "Dancing Script", cursive';
    const ictx = introCanvas.getContext('2d');

    let finished = false;
    let rafId = null;

    function finishIntro(fromUserGesture = false) {
      if (finished) return;
      finished = true;
      if (rafId) cancelAnimationFrame(rafId);
      audioEngine.stopPenSound();
      if (introAudioGate) introAudioGate.classList.remove('is-visible');
      calligraphyPen.classList.remove('is-writing');
      introVeil.classList.add('is-hidden');

      if (fromUserGesture) {
        audioEngine.unlock().then(() => {
          audioEngine.startMusic();
        });
      } else {
        // Auto-start Christmas Music Box right as main 3D scene unveils!
        audioEngine.startMusic();
      }

      setTimeout(() => {
        onComplete();
      }, 650);
    }

    if (btnSkipIntro) {
      btnSkipIntro.addEventListener('click', (e) => {
        e.stopPropagation();
        finishIntro(true);
      }, { once: true });
    }

    // Wait briefly for Great Vibes Calligraphy webfont + probe browser audio autoplay
    const fontReady = (document.fonts && document.fonts.load)
      ? Promise.race([
          document.fonts.load(`400 96px "Great Vibes"`).then(() => document.fonts.ready),
          new Promise((res) => setTimeout(res, 950))
        ])
      : Promise.resolve();

    function beginWritingSequence() {
      if (finished) return;

      const iw = window.innerWidth;
      const ih = window.innerHeight;
      const idpr = Math.min(window.devicePixelRatio || 1, 2);

      introCanvas.width = Math.floor(iw * idpr);
      introCanvas.height = Math.floor(ih * idpr);
      introCanvas.style.width = `${iw}px`;
      introCanvas.style.height = `${ih}px`;
      ictx.setTransform(idpr, 0, 0, idpr, 0, 0);

      // Compute balanced responsive calligraphy font size
      let fontSize = Math.min(126, Math.max(46, Math.floor(iw * 0.098)));
      ictx.font = `400 ${fontSize}px ${FONT_FAMILY}`;
      const rawMeasured = ictx.measureText(SIGNATURE_TEXT).width;
      const maxAllowed = iw * 0.84;
      if (rawMeasured > maxAllowed && rawMeasured > 0) {
        fontSize = Math.floor(fontSize * (maxAllowed / rawMeasured));
      }
      const fontSpec = `400 ${fontSize}px ${FONT_FAMILY}`;
      const textCenterX = iw * 0.5;
      const textBaselineY = ih * 0.49;

      // Offscreen high-res text render + exact column ink sampling so pen follows real glyphs!
      const sampleCanvas = document.createElement('canvas');
      sampleCanvas.width = iw;
      sampleCanvas.height = ih;
      const sctx = sampleCanvas.getContext('2d');
      sctx.font = fontSpec;
      sctx.textAlign = 'center';
      sctx.textBaseline = 'middle';
      sctx.fillStyle = '#ffffff';
      sctx.fillText(SIGNATURE_TEXT, textCenterX, textBaselineY);

      const imgData = sctx.getImageData(0, 0, iw, ih).data;
      const hasInk = new Uint8Array(iw);
      const colAvgY = new Float32Array(iw);
      const colMinY = new Float32Array(iw);
      const colMaxY = new Float32Array(iw);

      const scanTop = Math.max(0, Math.floor(textBaselineY - fontSize * 1.1));
      const scanBot = Math.min(ih - 1, Math.ceil(textBaselineY + fontSize * 1.1));
      let inkLeft = iw;
      let inkRight = 0;

      for (let x = 0; x < iw; x++) {
        let sumY = 0;
        let cnt = 0;
        let minY = ih;
        let maxY = 0;
        for (let y = scanTop; y <= scanBot; y++) {
          const a = imgData[(y * iw + x) * 4 + 3];
          if (a > 24) {
            sumY += y;
            cnt += 1;
            if (y < minY) minY = y;
            if (y > maxY) maxY = y;
          }
        }
        if (cnt > 0) {
          hasInk[x] = 1;
          colAvgY[x] = sumY / cnt;
          colMinY[x] = minY;
          colMaxY[x] = maxY;
          if (x < inkLeft) inkLeft = x;
          if (x > inkRight) inkRight = x;
        } else {
          colAvgY[x] = textBaselineY;
          colMinY[x] = textBaselineY - fontSize * 0.25;
          colMaxY[x] = textBaselineY + fontSize * 0.25;
        }
      }

      if (inkLeft >= inkRight) {
        inkLeft = Math.floor(iw * 0.18);
        inkRight = Math.floor(iw * 0.82);
      }
      const inkSpan = Math.max(1, inkRight - inkLeft);

      // Elegant Calligraphy Flourish Underline Cubic Bezier (underneath the signature)
      const flY = textBaselineY + fontSize * 0.44;
      const flLeft = inkLeft + inkSpan * 0.09;
      const flRight = inkRight - inkSpan * 0.04;
      const flW = flRight - flLeft;
      const flP0 = { x: flLeft, y: flY + 4 };
      const flP1 = { x: flLeft + flW * 0.34, y: flY + fontSize * 0.22 };
      const flP2 = { x: flLeft + flW * 0.68, y: flY - fontSize * 0.17 };
      const flP3 = { x: flRight, y: flY - 2 };

      function evalCubic(p0, p1, p2, p3, t) {
        const u = 1 - t;
        const tt = t * t;
        const uu = u * u;
        const uuu = uu * u;
        const ttt = tt * t;
        return {
          x: uuu * p0.x + 3 * uu * t * p1.x + 3 * u * tt * p2.x + ttt * p3.x,
          y: uuu * p0.y + 3 * uu * t * p1.y + 3 * u * tt * p2.y + ttt * p3.y
        };
      }

      // Ambient drifting gold dust + live nib golden ink sparks
      const ambientDust = Array.from({ length: 42 }, () => ({
        x: Math.random() * iw,
        y: Math.random() * ih,
        r: 0.7 + Math.random() * 1.8,
        vy: -0.15 - Math.random() * 0.28,
        vx: (Math.random() - 0.5) * 0.22,
        phase: Math.random() * Math.PI * 2
      }));
      const nibSparks = [];

      function emitNibSpark(x, y, count = 2) {
        for (let i = 0; i < count; i++) {
          if (nibSparks.length > 120) nibSparks.shift();
          nibSparks.push({
            x: x + (Math.random() - 0.5) * 4,
            y: y + (Math.random() - 0.5) * 4,
            vx: (Math.random() - 0.5) * 1.4 - 0.35,
            vy: -0.4 - Math.random() * 1.15,
            r: 1.1 + Math.random() * 2.1,
            life: 1,
            decay: 0.02 + Math.random() * 0.022,
            color: Math.random() > 0.35 ? '#ffe794' : '#ffffff'
          });
        }
      }

      // Timeline Durations (ms)
      const T_WRITE = 3150;     // Pen writes "Designed by Phucsisme"
      const T_MOVE = 320;       // Graceful nib glide to start of calligraphy flourish
      const T_FLOURISH = 820;   // Pen draws golden calligraphy swash underline
      const T_HOLD = 1050;      // Pen lifts, golden metallic sheen sweeps across text
      const T_TOTAL = T_WRITE + T_MOVE + T_FLOURISH + T_HOLD;

      let smoothPenY = colAvgY[inkLeft] || textBaselineY;
      let prevPenX = inkLeft;
      let prevPenY = smoothPenY;
      let wasTouchingPaper = false;
      let penAudioStopped = false;
      let smoothLift = 0;
      let taglineShown = false;
      const startTime = performance.now();

      calligraphyPen.classList.add('is-writing');
      audioEngine.startPenSound();

      function drawMetallicSignature(revealX, sheenProgress) {
        ictx.save();
        // Authentic ~21deg slanted calligraphy clip mask centered on text height
        const topY = textBaselineY - fontSize * 0.95;
        const botY = textBaselineY + fontSize * 0.95;
        const slantX = fontSize * 0.34;
        ictx.beginPath();
        ictx.moveTo(0, 0);
        ictx.lineTo(revealX + slantX, 0);
        ictx.lineTo(revealX + slantX, topY);
        ictx.lineTo(revealX - slantX, botY);
        ictx.lineTo(revealX - slantX, ih);
        ictx.lineTo(0, ih);
        ictx.closePath();
        ictx.clip();

        // Rich metallic liquid-gold gradient across signature
        const goldGrad = ictx.createLinearGradient(inkLeft, textBaselineY - fontSize * 0.6, inkRight, textBaselineY + fontSize * 0.6);
        goldGrad.addColorStop(0, '#fff7cf');
        goldGrad.addColorStop(0.28, '#f5c752');
        goldGrad.addColorStop(0.55, '#fff4bf');
        goldGrad.addColorStop(0.8, '#d99824');
        goldGrad.addColorStop(1, '#fff8d4');

        ictx.font = fontSpec;
        ictx.textAlign = 'center';
        ictx.textBaseline = 'middle';
        ictx.shadowColor = 'rgba(244, 196, 78, 0.52)';
        ictx.shadowBlur = 16;
        ictx.fillStyle = goldGrad;
        ictx.fillText(SIGNATURE_TEXT, textCenterX, textBaselineY);

        // Specular golden light sheen sweeping strictly inside the calligraphy strokes
        if (sheenProgress > 0 && sheenProgress < 1) {
          const sx = inkLeft - 110 + (inkSpan + 220) * sheenProgress;
          const sheenG = ictx.createLinearGradient(sx - 68, textBaselineY - 40, sx + 68, textBaselineY + 40);
          sheenG.addColorStop(0, 'rgba(255, 255, 255, 0)');
          sheenG.addColorStop(0.5, 'rgba(255, 255, 245, 0.85)');
          sheenG.addColorStop(1, 'rgba(255, 255, 255, 0)');
          ictx.shadowBlur = 0;
          ictx.fillStyle = sheenG;
          ictx.fillText(SIGNATURE_TEXT, textCenterX, textBaselineY);
        }

        ictx.restore();
      }

      function drawFlourish(progress) {
        if (progress <= 0) return;
        const steps = Math.max(2, Math.floor(progress * 72));
        ictx.save();
        ictx.lineCap = 'round';
        ictx.shadowColor = 'rgba(244, 196, 78, 0.65)';
        ictx.shadowBlur = 12;

        for (let i = 1; i <= steps; i++) {
          const t0 = (i - 1) / 72;
          const t1 = Math.min(progress, i / 72);
          const a = evalCubic(flP0, flP1, flP2, flP3, t0);
          const b = evalCubic(flP0, flP1, flP2, flP3, t1);
          const pressure = Math.sin(t1 * Math.PI);
          ictx.lineWidth = 1.2 + pressure * Math.max(2.6, fontSize * 0.042);
          ictx.strokeStyle = `rgba(255, 224, 134, ${0.55 + pressure * 0.45})`;
          ictx.beginPath();
          ictx.moveTo(a.x, a.y);
          ictx.lineTo(b.x, b.y);
          ictx.stroke();
        }
        ictx.restore();
      }

      function stepIntro(now) {
        if (finished) return;
        const elapsed = now - startTime;

        ictx.clearRect(0, 0, iw, ih);

        // Background ambient luxury gold motes
        for (let i = 0; i < ambientDust.length; i++) {
          const d = ambientDust[i];
          d.x += d.vx;
          d.y += d.vy;
          d.phase += 0.03;
          if (d.y < -10) { d.y = ih + 10; d.x = Math.random() * iw; }
          const a = 0.14 + Math.sin(d.phase) * 0.1;
          ictx.fillStyle = `rgba(255, 232, 165, ${Math.max(0.03, a)})`;
          ictx.beginPath();
          ictx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
          ictx.fill();
        }

        let penX = inkLeft;
        let penY = smoothPenY;
        let penTilt = 0;
        let revealX = inkLeft;
        let flourishProg = 0;
        let sheenProg = 0;
        let touchingPaperNow = false;
        let isFlourishPhase = false;

        if (elapsed <= T_WRITE) {
          // Stage 1: Writing "Designed by Phucsisme"
          const p = elapsed / T_WRITE;
          const ease = p < 0.06 ? (p / 0.06) * 0.06 : p;
          const xFloat = inkLeft + ease * inkSpan;
          const col = Math.min(iw - 1, Math.max(0, Math.round(xFloat)));
          revealX = xFloat + 2;

          const touchingInk = hasInk[col] === 1;
          touchingPaperNow = touchingInk;
          const targetLift = touchingInk ? 0 : 1;
          smoothLift += (targetLift - smoothLift) * 0.22;

          const strokeRange = Math.max(8, (colMaxY[col] - colMinY[col]) * 0.46);
          const strokeWave = Math.sin(xFloat * 0.16) * Math.min(strokeRange, fontSize * 0.22);
          const targetY = touchingInk
            ? Math.max(colMinY[col], Math.min(colMaxY[col], colAvgY[col] + strokeWave))
            : textBaselineY - fontSize * 0.16;

          smoothPenY += (targetY - smoothPenY) * 0.26;
          penX = xFloat;
          penY = smoothPenY - smoothLift * 20;
          penTilt = smoothLift * 10 + Math.cos(xFloat * 0.16) * 4.5;

          if (touchingInk && Math.random() < 0.72) {
            emitNibSpark(penX, penY, 1);
          }
        } else if (elapsed <= T_WRITE + T_MOVE) {
          // Stage 2a: Graceful curved hop in the air back to start of flourish
          revealX = iw + 120;
          touchingPaperNow = false;
          const p = (elapsed - T_WRITE) / T_MOVE;
          const ease = p * p * (3 - 2 * p);
          const liftArc = Math.sin(p * Math.PI) * 34;
          penX = inkRight + (flP0.x - inkRight) * ease;
          penY = smoothPenY + (flP0.y - smoothPenY) * ease - liftArc;
          penTilt = Math.sin(p * Math.PI) * 14;
        } else if (elapsed <= T_WRITE + T_MOVE + T_FLOURISH) {
          // Stage 2b: Drawing calligraphic golden flourish swash with silky paper sound
          revealX = iw + 120;
          touchingPaperNow = true;
          isFlourishPhase = true;
          const p = (elapsed - T_WRITE - T_MOVE) / T_FLOURISH;
          flourishProg = 1 - Math.pow(1 - p, 2.2);
          const pt = evalCubic(flP0, flP1, flP2, flP3, flourishProg);
          penX = pt.x;
          penY = pt.y;
          penTilt = -4 + Math.sin(flourishProg * Math.PI) * 7;

          if (Math.random() < 0.85) {
            emitNibSpark(penX, penY, 2);
          }
        } else {
          // Stage 3: Pen lifts away, pen sound stops cleanly, golden sheen sweeps across signature
          revealX = iw + 120;
          flourishProg = 1;
          touchingPaperNow = false;
          const p = Math.min(1, (elapsed - T_WRITE - T_MOVE - T_FLOURISH) / T_HOLD);
          sheenProg = Math.min(1, p * 1.25);

          penX = flP3.x + p * 38;
          penY = flP3.y - p * 44;
          penTilt = 14 * p;
          calligraphyPen.style.opacity = String(Math.max(0, 1 - p * 2.4));

          if (!penAudioStopped) {
            penAudioStopped = true;
            audioEngine.stopPenSound();
          }

          if (!taglineShown) {
            taglineShown = true;
            if (introTagline) introTagline.classList.add('is-visible');
            emitNibSpark(flP3.x, flP3.y, 14);
            audioEngine.playSparklePop(true);
          }
        }

        // Sync realistic fountain-pen-on-paper audio with instantaneous stroke speed & touch state
        if (!penAudioStopped) {
          const stepDist = Math.hypot(penX - prevPenX, penY - prevPenY);
          const normalizedVel = Math.min(1, stepDist / 11);
          if (touchingPaperNow && !wasTouchingPaper) {
            audioEngine.playPenTouchTap();
          }
          audioEngine.updatePenSound(touchingPaperNow, normalizedVel, isFlourishPhase);
          wasTouchingPaper = touchingPaperNow;
        }
        prevPenX = penX;
        prevPenY = penY;

        // Draw signature, flourish swash & glowing wet-ink tip sparkles
        drawMetallicSignature(revealX, sheenProg);
        drawFlourish(flourishProg);

        if (elapsed <= T_WRITE + T_MOVE + T_FLOURISH && smoothLift < 0.5) {
          const glow = ictx.createRadialGradient(penX, penY, 0, penX, penY, 18);
          glow.addColorStop(0, 'rgba(255, 252, 224, 0.92)');
          glow.addColorStop(0.45, 'rgba(244, 196, 78, 0.35)');
          glow.addColorStop(1, 'rgba(244, 196, 78, 0)');
          ictx.fillStyle = glow;
          ictx.beginPath();
          ictx.arc(penX, penY, 18, 0, Math.PI * 2);
          ictx.fill();
        }

        for (let i = nibSparks.length - 1; i >= 0; i--) {
          const s = nibSparks[i];
          s.x += s.vx;
          s.y += s.vy;
          s.vy += 0.025;
          s.life -= s.decay;
          if (s.life <= 0) {
            nibSparks.splice(i, 1);
            continue;
          }
          drawFourPointStar(ictx, s.x, s.y, s.r * s.life, s.color, s.life);
        }

        calligraphyPen.style.transform = `translate3d(${penX - 6}px, ${penY - 134}px, 0) rotate(${penTilt.toFixed(2)}deg)`;

        if (elapsed < T_TOTAL) {
          rafId = requestAnimationFrame(stepIntro);
        } else {
          finishIntro(false);
        }
      }

      rafId = requestAnimationFrame(stepIntro);
    }

    // Boot intro: if browser allows immediate audio, start writing right away;
    // otherwise show sleek 1-tap luxury gift invitation so pen-on-paper + auto music work 100%!
    Promise.all([fontReady, audioEngine.probeAutoplay()]).then(([, autoplayAllowed]) => {
      if (finished) return;
      if (autoplayAllowed || !introAudioGate) {
        beginWritingSequence();
        return;
      }

      introAudioGate.classList.add('is-visible');
      let startedFromGate = false;

      function handleGateUnlock(e) {
        if (startedFromGate || finished) return;
        if (e.type === 'keydown' && e.key !== 'Enter' && e.key !== ' ') return;
        if (e.target && e.target.closest && e.target.closest('#btnSkipIntro')) return;
        startedFromGate = true;
        if (e.type === 'keydown') e.preventDefault();

        introVeil.removeEventListener('click', handleGateUnlock);
        window.removeEventListener('keydown', handleGateUnlock);

        introAudioGate.classList.remove('is-visible');
        audioEngine.primeYouTube();
        audioEngine.unlock().then(() => {
          setTimeout(beginWritingSequence, 220);
        });
      }

      introVeil.addEventListener('click', handleGateUnlock);
      window.addEventListener('keydown', handleGateUnlock);
    });
  }

  /* =========================================================
     BOOT SEQUENCE
     ========================================================= */
  loadGreetingFromURL();
  resizeCanvases();
  requestAnimationFrame(animateFrame);

  // Play the "Design by Phucsisme" calligraphy pen intro FIRST,
  // then unveil the 3D Christmas house scene and launch Santa's sleigh!
  runCalligraphyIntro(() => {
    setTimeout(() => {
      startSantaSequence();
    }, 650);
  });
})();
