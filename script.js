'use strict';

const APP_CONFIG = {
  apkDownloadUrl: 'https://github.com/andweigo/VehiCare/releases/latest/download/app-release.apk',
  appVersion: 'v1.0.0'
};

document.addEventListener('DOMContentLoaded', () => {
  initThemeToggle();
  initMobileDrawer();
  initScrollSpy();
  initScrollReveal();
  initLightbox();
  initDownloadModal();
  initContactForm();
  initTopicPile();
  initCopyrightYear();
});

function initThemeToggle() {
  const root = document.documentElement;
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  const toggleButtons = document.querySelectorAll('.js-theme-toggle');
  const segButtons = document.querySelectorAll('[data-set-theme]');
  const themedImages = document.querySelectorAll('.js-themed-shot');
  const themedContainers = document.querySelectorAll('[data-light-src][data-dark-src]');

  let currentTheme = 'light';
  try {
    const saved = localStorage.getItem('vehicare_site_theme');
    if (saved === 'dark' || saved === 'light') {
      currentTheme = saved;
    } else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      currentTheme = 'dark';
    }
  } catch (_) {}

  function applyTheme(theme) {
    currentTheme = theme === 'dark' ? 'dark' : 'light';
    root.setAttribute('data-theme', currentTheme);
    if (metaTheme) {
      metaTheme.setAttribute('content', currentTheme === 'dark' ? '#0E0E12' : '#F4F4F1');
    }

    themedImages.forEach(img => {
      const targetSrc = currentTheme === 'dark'
        ? img.getAttribute('data-dark-src')
        : img.getAttribute('data-light-src');
      if (targetSrc && img.getAttribute('src') !== targetSrc) {
        img.setAttribute('src', targetSrc);
      }
    });

    themedContainers.forEach(el => {
      const targetSrc = currentTheme === 'dark'
        ? el.getAttribute('data-dark-src')
        : el.getAttribute('data-light-src');
      if (targetSrc) {
        el.setAttribute('data-src', targetSrc);
      }
    });

    toggleButtons.forEach(btn => {
      const label = btn.querySelector('.theme-toggle-label');
      if (label) label.textContent = currentTheme === 'dark' ? 'Light' : 'Dark';
      btn.setAttribute(
        'aria-label',
        currentTheme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
      );
    });

    segButtons.forEach(btn => {
      const isMatch = btn.getAttribute('data-set-theme') === currentTheme;
      btn.classList.toggle('is-active', isMatch);
      btn.setAttribute('aria-pressed', String(isMatch));
    });

    try {
      localStorage.setItem('vehicare_site_theme', currentTheme);
    } catch (_) {}
  }

  applyTheme(currentTheme);

  toggleButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      applyTheme(currentTheme === 'dark' ? 'light' : 'dark');
    });
  });

  segButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      applyTheme(btn.getAttribute('data-set-theme'));
    });
  });
}

function initMobileDrawer() {
  const menuBtn = document.getElementById('menuBtn');
  const drawer = document.getElementById('mobileDrawer');
  const backdrop = document.getElementById('navBackdrop');
  const closeBtn = document.getElementById('drawerCloseBtn');
  const links = document.querySelectorAll('.drawer-link');
  if (!menuBtn || !drawer || !backdrop) return;

  function setDrawer(open) {
    drawer.classList.toggle('active', open);
    backdrop.classList.toggle('active', open);
    document.body.classList.toggle('drawer-open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    drawer.setAttribute('aria-hidden', String(!open));
    if (open && closeBtn) closeBtn.focus();
  }

  menuBtn.addEventListener('click', () => setDrawer(!drawer.classList.contains('active')));
  if (closeBtn) closeBtn.addEventListener('click', () => setDrawer(false));
  backdrop.addEventListener('click', () => setDrawer(false));
  links.forEach(l => l.addEventListener('click', () => setDrawer(false)));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && drawer.classList.contains('active')) {
      setDrawer(false);
      menuBtn.focus();
    }
  });
}

function initScrollSpy() {
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.header-nav a');
  if (!('IntersectionObserver' in window) || sections.length === 0) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const id = entry.target.getAttribute('id');
      navLinks.forEach(link => {
        link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
      });
    });
  }, { rootMargin: '-25% 0px -65% 0px' });

  sections.forEach(sec => observer.observe(sec));
}

function initScrollReveal() {
  const els = document.querySelectorAll('.reveal');
  if (els.length === 0) return;

  if (!('IntersectionObserver' in window)) {
    els.forEach(el => el.classList.add('visible'));
    return;
  }

  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08 });

  els.forEach(el => observer.observe(el));
}

function initLightbox() {
  const lightbox = document.getElementById('lightboxModal');
  const img = document.getElementById('lightboxImg');
  const caption = document.getElementById('lightboxCaption');
  const closeBtn = document.getElementById('lightboxClose');
  const heroFrame = document.getElementById('heroMockupFrame');
  const zoomables = document.querySelectorAll('.js-zoom-trigger');

  if (!lightbox || !img) return;
  let lastTrigger = null;

  function open(src, text, trigger) {
    lastTrigger = trigger || document.activeElement;
    img.src = src;
    img.alt = text;
    if (caption) caption.textContent = text;
    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.classList.add('drawer-open');
    if (closeBtn) closeBtn.focus();
  }

  function close() {
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('drawer-open');
    if (lastTrigger && typeof lastTrigger.focus === 'function') lastTrigger.focus();
  }

  if (heroFrame) {
    const triggerHero = () => {
      const heroSrc = heroFrame.getAttribute('data-src') || 'assets/screenshots/app/dashboard-light.jpg';
      open(
        heroSrc,
        'VehiCare Home Dashboard — live vehicle health gauge and instant diagnostic start',
        heroFrame
      );
    };
    heroFrame.addEventListener('click', triggerHero);
    heroFrame.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); triggerHero(); }
    });
  }

  zoomables.forEach(el => {
    const trigger = () => {
      const src = el.getAttribute('data-src');
      const cap = el.getAttribute('data-caption') || '';
      if (src) open(src, cap, el);
    };
    el.addEventListener('click', trigger);
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); trigger(); }
    });
  });

  if (closeBtn) closeBtn.addEventListener('click', close);
  lightbox.addEventListener('click', (e) => { if (e.target === lightbox) close(); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && lightbox.classList.contains('open')) close();
  });
}

function initDownloadModal() {
  const triggers = document.querySelectorAll('.js-download-trigger');
  const modal = document.getElementById('downloadModal');
  const closeBtn = document.getElementById('downloadClose');
  const dismissBtn = document.getElementById('downloadDismissBtn');
  const directApkBtn = document.getElementById('directApkBtn');

  if (!modal) return;
  if (directApkBtn) directApkBtn.href = APP_CONFIG.apkDownloadUrl;
  let lastTrigger = null;

  function open(trigger) {
    lastTrigger = trigger || document.activeElement;
    // Close mobile drawer if open so overlays and scroll-lock never conflict
    const mobileDrawer = document.getElementById('mobileDrawer');
    if (mobileDrawer && mobileDrawer.classList.contains('open')) {
      mobileDrawer.classList.remove('open');
      mobileDrawer.setAttribute('aria-hidden', 'true');
    }
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('drawer-open');
    if (directApkBtn) directApkBtn.focus();
  }

  function close() {
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('drawer-open');
    if (lastTrigger && typeof lastTrigger.focus === 'function') lastTrigger.focus();
  }

  triggers.forEach(btn => btn.addEventListener('click', (e) => {
    e.preventDefault();
    open(btn);
  }));
  if (closeBtn) closeBtn.addEventListener('click', close);
  if (dismissBtn) dismissBtn.addEventListener('click', close);
  modal.addEventListener('click', (e) => { if (e.target === modal) close(); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('open')) close();
  });
}

function initContactForm() {
  const form = document.getElementById('contactForm');
  const banner = document.getElementById('contactFeedbackBanner');
  const submitBtn = document.getElementById('contactSubmitBtn');
  if (!form) return;

  const fields = {
    name: {
      input: document.getElementById('contactName'),
      error: document.getElementById('contactNameError'),
      validate: (v) => v.trim().length >= 2 ? '' : 'Please enter your name.'
    },
    email: {
      input: document.getElementById('contactEmail'),
      error: document.getElementById('contactEmailError'),
      validate: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? '' : 'Please enter a valid email.'
    },
    vehicle: {
      input: document.getElementById('contactVehicle'),
      error: document.getElementById('contactVehicleError'),
      validate: (v) => v ? '' : 'Please select a vehicle type.'
    },
    msg: {
      input: document.getElementById('contactMsg'),
      error: document.getElementById('contactMsgError'),
      validate: (v) => v.trim().length >= 10 ? '' : 'Please enter at least 10 characters.'
    }
  };

  Object.values(fields).forEach(({ input, error, validate }) => {
    if (!input) return;
    const clear = () => {
      if (input.getAttribute('aria-invalid') === 'true' && !validate(input.value)) {
        input.removeAttribute('aria-invalid');
        if (error) error.textContent = '';
      }
    };
    input.addEventListener('input', clear);
    input.addEventListener('change', clear);
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (banner) banner.hidden = true;

    let firstInvalid = null;
    Object.values(fields).forEach(({ input, error, validate }) => {
      if (!input) return;
      const err = validate(input.value);
      if (err) {
        input.setAttribute('aria-invalid', 'true');
        if (error) error.textContent = err;
        if (!firstInvalid) firstInvalid = input;
      } else {
        input.removeAttribute('aria-invalid');
        if (error) error.textContent = '';
      }
    });

    if (firstInvalid) { firstInvalid.focus(); return; }

    const nameVal = fields.name.input.value.trim();
    const emailVal = fields.email.input.value.trim();
    const vehicleVal = fields.vehicle.input.value;
    const msgVal = fields.msg.input.value.trim();

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Sending...';
    }

    try {
      const res = await fetch('https://formsubmit.co/ajax/vehicare0@gmail.com', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          name: nameVal,
          email: emailVal,
          vehicle_category: vehicleVal,
          message: msgVal,
          _subject: `VehiCare Inquiry from ${nameVal} [${vehicleVal}]`,
          _template: 'table',
          _captcha: 'false'
        })
      });
      if (!res.ok) throw new Error('Status ' + res.status);
      if (banner) {
        banner.textContent = 'Message sent. We will reply to your email shortly.';
        banner.hidden = false;
      }
      form.reset();
    } catch {
      window.location.href = `mailto:vehicare0@gmail.com?subject=${encodeURIComponent('VehiCare Inquiry from ' + nameVal)}&body=${encodeURIComponent(msgVal + '\n\n' + nameVal + ' (' + emailVal + ') · ' + vehicleVal)}`;
      if (banner) {
        banner.textContent = 'Opening your email app. You can also write to vehicare0@gmail.com.';
        banner.hidden = false;
      }
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Send Message';
      }
    }
  });
}

function initTopicPile() {
  const stage = document.getElementById('topicPileStage');
  if (!stage) return;

  const items = Array.from(stage.querySelectorAll('.pile-item'));
  if (items.length === 0) return;

  let lastWidth = 0;

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function endpoints(b) {
    if (b.halfLen < 0.5) {
      return { ax: b.x, ay: b.y, bx: b.x, by: b.y };
    }
    const c = Math.cos(b.angle) * b.halfLen;
    const s = Math.sin(b.angle) * b.halfLen;
    return { ax: b.x - c, ay: b.y - s, bx: b.x + c, by: b.y + s };
  }

  function closestPtPointSegment(px, py, ax, ay, bx, by) {
    const abx = bx - ax;
    const aby = by - ay;
    const lenSq = abx * abx + aby * aby;
    if (lenSq < 1e-8) return { x: ax, y: ay };
    const t = clamp(((px - ax) * abx + (py - ay) * aby) / lenSq, 0, 1);
    return { x: ax + t * abx, y: ay + t * aby };
  }

  function closestPtsSegments(p1x, p1y, q1x, q1y, p2x, p2y, q2x, q2y) {
    const d1x = q1x - p1x;
    const d1y = q1y - p1y;
    const d2x = q2x - p2x;
    const d2y = q2y - p2y;
    const rx = p1x - p2x;
    const ry = p1y - p2y;
    const a = d1x * d1x + d1y * d1y;
    const e = d2x * d2x + d2y * d2y;
    const f = d2x * rx + d2y * ry;
    let s = 0;
    let t = 0;

    if (a <= 1e-8 && e <= 1e-8) {
      return { c1x: p1x, c1y: p1y, c2x: p2x, c2y: p2y };
    }
    if (a <= 1e-8) {
      t = clamp(f / e, 0, 1);
    } else {
      const c = d1x * rx + d1y * ry;
      if (e <= 1e-8) {
        s = clamp(-c / a, 0, 1);
      } else {
        const b = d1x * d2x + d1y * d2y;
        const denom = a * e - b * b;
        if (denom > 1e-8) {
          s = clamp((b * f - c * e) / denom, 0, 1);
        } else {
          s = 0.5;
        }
        t = (b * s + f) / e;
        if (t < 0) {
          t = 0;
          s = clamp(-c / a, 0, 1);
        } else if (t > 1) {
          t = 1;
          s = clamp((b - c) / a, 0, 1);
        }
      }
    }
    return {
      c1x: p1x + d1x * s,
      c1y: p1y + d1y * s,
      c2x: p2x + d2x * t,
      c2y: p2y + d2y * t
    };
  }

  function resolveContact(a, b, px, py, qx, qy, applyVelocity) {
    let nx = qx - px;
    let ny = qy - py;
    let dist = Math.hypot(nx, ny);
    const minDist = a.r + b.r;
    if (dist >= minDist) return;

    if (dist < 1e-5) {
      nx = (a.x <= b.x ? 0.15 : -0.15);
      ny = -0.988;
      dist = 0;
    } else {
      nx /= dist;
      ny /= dist;
    }

    const pen = minDist - dist;
    const totalInvM = a.invM + b.invM;
    const sepA = pen * (a.invM / totalInvM);
    const sepB = pen * (b.invM / totalInvM);

    a.x -= nx * sepA;
    a.y -= ny * sepA;
    b.x += nx * sepB;
    b.y += ny * sepB;

    const rAx = px - a.x;
    const rAy = py - a.y;
    const rBx = qx - b.x;
    const rBy = qy - b.y;

    // Gentle geometric torque so tilted pills hug rounded neighbors without snapping to max angle
    const geoTorque = pen * 0.00018;
    if (!a.isCircle) a.angle -= (rAx * ny - rAy * nx) * geoTorque;
    if (!b.isCircle) b.angle += (rBx * ny - rBy * nx) * geoTorque;

    if (!applyVelocity) return;

    const vAx = a.vx - a.va * rAy;
    const vAy = a.vy + a.va * rAx;
    const vBx = b.vx - b.va * rBy;
    const vBy = b.vy + b.va * rBx;
    const rvx = vBx - vAx;
    const rvy = vBy - vAy;
    const velAlongNormal = rvx * nx + rvy * ny;

    if (velAlongNormal > 0) return;

    const rACrossN = rAx * ny - rAy * nx;
    const rBCrossN = rBx * ny - rBy * nx;
    const invMassSum =
      totalInvM +
      (a.isCircle ? 0 : rACrossN * rACrossN * a.invI) +
      (b.isCircle ? 0 : rBCrossN * rBCrossN * b.invI);

    const j = (-(1.02) * velAlongNormal) / invMassSum;
    const impX = j * nx;
    const impY = j * ny;

    a.vx -= impX * a.invM;
    a.vy -= impY * a.invM;
    b.vx += impX * b.invM;
    b.vy += impY * b.invM;
    if (!a.isCircle) a.va -= rACrossN * j * a.invI;
    if (!b.isCircle) b.va += rBCrossN * j * b.invI;

    // High Coulomb friction so tilted pills rest stably on top of each other
    const tx = -ny;
    const ty = nx;
    const velAlongTan = rvx * tx + rvy * ty;
    const rACrossT = rAx * ty - rAy * tx;
    const rBCrossT = rBx * ty - rBy * tx;
    const invTanSum =
      totalInvM +
      (a.isCircle ? 0 : rACrossT * rACrossT * a.invI) +
      (b.isCircle ? 0 : rBCrossT * rBCrossT * b.invI);
    const jtRaw = -velAlongTan / invTanSum;
    const maxF = j * 0.72;
    const jt = clamp(jtRaw, -maxF, maxF);

    a.vx -= jt * tx * a.invM;
    a.vy -= jt * ty * a.invM;
    b.vx += jt * tx * b.invM;
    b.vy += jt * ty * b.invM;
    if (!a.isCircle) a.va -= rACrossT * jt * a.invI;
    if (!b.isCircle) b.va += rBCrossT * jt * b.invI;
  }

  function resolvePair(a, b, applyVelocity) {
    const eA = endpoints(a);
    const eB = endpoints(b);

    // Primary closest segment-segment contact
    const cp = closestPtsSegments(eA.ax, eA.ay, eA.bx, eA.by, eB.ax, eB.ay, eB.bx, eB.by);
    resolveContact(a, b, cp.c1x, cp.c1y, cp.c2x, cp.c2y, applyVelocity);

    // Secondary endpoint contacts stabilize near-parallel pills resting flat on each other
    if (!a.isCircle && !b.isCircle) {
      const eA2 = endpoints(a);
      const eB2 = endpoints(b);
      const p1 = closestPtPointSegment(eA2.ax, eA2.ay, eB2.ax, eB2.ay, eB2.bx, eB2.by);
      resolveContact(a, b, eA2.ax, eA2.ay, p1.x, p1.y, false);
      const p2 = closestPtPointSegment(eA2.bx, eA2.by, eB2.ax, eB2.ay, eB2.bx, eB2.by);
      resolveContact(a, b, eA2.bx, eA2.by, p2.x, p2.y, false);
    }
  }

  function resolveWalls(b, W, floorY, maxAngle) {
    if (b.isCircle) {
      b.angle = 0;
      b.va = 0;
    } else {
      b.angle = clamp(b.angle, -maxAngle, maxAngle);
    }

    const e = endpoints(b);
    const pts = b.isCircle
      ? [{ x: e.ax, y: e.ay }]
      : [{ x: e.ax, y: e.ay }, { x: e.bx, y: e.by }];

    for (let k = 0; k < pts.length; k++) {
      const p = pts[k];
      if (p.x - b.r < 0) {
        const pen = b.r - p.x;
        b.x += pen;
        if (b.vx < 0) b.vx *= -0.1;
      }
      if (p.x + b.r > W) {
        const pen = p.x + b.r - W;
        b.x -= pen;
        if (b.vx > 0) b.vx *= -0.1;
      }
      if (p.y + b.r > floorY) {
        const pen = p.y + b.r - floorY;
        b.y -= pen;
        if (b.vy > 0) b.vy = 0;
        b.vx *= 0.65;
        if (!b.isCircle) {
          const rx = p.x - b.x;
          // Floor pushes upward (Fy < 0): torque = rx * (-pen), leveling an unsupported end naturally
          b.va -= rx * pen * 0.00035;
          b.va *= 0.76;
        }
      }
    }

    // Final hard clamp after any endpoint adjustment
    const e2 = endpoints(b);
    const minX = Math.min(e2.ax, e2.bx) - b.r;
    const maxX = Math.max(e2.ax, e2.bx) + b.r;
    const maxY = Math.max(e2.ay, e2.by) + b.r;
    if (minX < 0) b.x -= minX;
    if (maxX > W) b.x -= (maxX - W);
    if (maxY > floorY) b.y -= (maxY - floorY);
  }

  function layoutPile() {
    const W = Math.floor(stage.clientWidth);
    if (W < 240) return;
    lastWidth = W;

    // Reset briefly to measure intrinsic rendered widths & heights cleanly
    stage.classList.remove('is-piled');
    stage.style.height = '';
    items.forEach(el => {
      el.style.transform = '';
    });

    const MAX_ANGLE = 0.54; // ~31 deg max tilt so every label stays legible
    const simH = Math.max(520, Math.round(W * 0.9));
    const floorY = simH;

    // Shuffle pills randomly on every load while spreading circular stamps across zones
    const circles = items.filter(el => el.dataset.kind === 'circle');
    const pills = items.filter(el => el.dataset.kind !== 'circle');
    for (let i = pills.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = pills[i];
      pills[i] = pills[j];
      pills[j] = tmp;
    }

    const bodies = [];
    const ordered = [];

    // Interleave circles and pills into drop waves so they interlock randomly
    const circleTargets = {
      left: 0.09 + Math.random() * 0.09,
      'mid-left': 0.24 + Math.random() * 0.14,
      right: 0.84 + Math.random() * 0.08
    };

    circles.forEach(el => {
      ordered.push({
        el,
        targetRatio: circleTargets[el.dataset.zone] ?? (0.15 + Math.random() * 0.7),
        wave: el.dataset.zone === 'mid-left' ? 1 : 0
      });
    });

    pills.forEach((el, idx) => {
      const slot = (idx + 0.5) / pills.length;
      const jitter = (Math.random() - 0.5) * 0.18;
      ordered.push({
        el,
        targetRatio: clamp(slot + jitter, 0.08, 0.92),
        wave: Math.floor(idx / Math.max(3, Math.floor(W / 210)))
      });
    });

    // Randomize order within the simulation array so collision order has no directional bias
    for (let i = ordered.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = ordered[i];
      ordered[i] = ordered[j];
      ordered[j] = tmp;
    }

    ordered.forEach((entry, idx) => {
      const rect = entry.el.getBoundingClientRect();
      const w = Math.max(36, rect.width);
      const h = Math.max(36, rect.height);
      const isCircle = entry.el.dataset.kind === 'circle';
      const r = isCircle ? Math.max(w, h) * 0.5 : h * 0.5;
      const halfLen = isCircle ? 0 : Math.max(0, (w - h) * 0.5);
      const area = isCircle ? Math.PI * r * r : (w - h) * h + Math.PI * r * r;
      const mass = Math.max(1, area / 2200);
      const inertia = mass * (w * w + h * h) / 10;

      const x = clamp(entry.targetRatio * W, halfLen + r + 2, W - halfLen - r - 2);
      const spawnOffset = entry.wave * 76 + (idx % 3) * 26 + Math.random() * 28;
      const y = floorY - r - 28 - spawnOffset;
      const initAngle = isCircle ? 0 : (Math.random() * 2 - 1) * 0.48;

      bodies.push({
        el: entry.el,
        w,
        h,
        r,
        halfLen,
        isCircle,
        invM: 1 / mass,
        invI: isCircle ? 0 : 1 / inertia,
        x,
        y,
        vx: (Math.random() - 0.5) * 1.4,
        vy: 0,
        angle: initAngle,
        va: isCircle ? 0 : (Math.random() - 0.5) * 0.03
      });
    });

    // Run fast synchronous rigid-body gravity settling (~2-3ms)
    const STEPS = 260;
    const SUB_ITERS = 6;
    const GRAVITY = 0.58;

    for (let step = 0; step < STEPS; step++) {
      for (let i = 0; i < bodies.length; i++) {
        const b = bodies[i];
        b.vy += GRAVITY;
        b.vx *= 0.87;
        b.vy *= 0.94;
        b.va *= 0.78;
        b.x += b.vx;
        b.y += b.vy;
        if (!b.isCircle) {
          b.angle = clamp(b.angle + b.va, -MAX_ANGLE, MAX_ANGLE);
        }
      }

      for (let iter = 0; iter < SUB_ITERS; iter++) {
        const applyVel = iter === 0;
        for (let i = 0; i < bodies.length; i++) {
          for (let j = i + 1; j < bodies.length; j++) {
            resolvePair(bodies[i], bodies[j], applyVel);
          }
        }
        for (let i = 0; i < bodies.length; i++) {
          resolveWalls(bodies[i], W, floorY, MAX_ANGLE);
        }
      }
    }

    // Final micro-seat pass to eliminate any remaining sub-pixel gap or overlap
    for (let pass = 0; pass < 18; pass++) {
      for (let i = 0; i < bodies.length; i++) {
        bodies[i].y += 0.22;
      }
      for (let iter = 0; iter < 5; iter++) {
        for (let i = 0; i < bodies.length; i++) {
          for (let j = i + 1; j < bodies.length; j++) {
            resolvePair(bodies[i], bodies[j], false);
          }
        }
        for (let i = 0; i < bodies.length; i++) {
          resolveWalls(bodies[i], W, floorY, MAX_ANGLE);
        }
      }
    }

    // Compute exact top of the settled pile so stage has zero wasted height
    let minY = floorY;
    for (let i = 0; i < bodies.length; i++) {
      const b = bodies[i];
      const e = endpoints(b);
      const top = Math.min(e.ay, e.by) - b.r;
      if (top < minY) minY = top;
    }

    const topPad = 8;
    // Sink bottom by 1.5px into footer seam so rounded strokes sit 100% flush with zero white gap
    const stageH = Math.ceil(floorY - minY + topPad - 1.5);
    const shiftY = minY - topPad;

    stage.classList.add('is-piled');
    stage.style.height = `${stageH}px`;

    for (let i = 0; i < bodies.length; i++) {
      const b = bodies[i];
      const left = b.x - b.w * 0.5;
      const top = (b.y - shiftY) - b.h * 0.5;
      const deg = (b.angle * 180) / Math.PI;
      b.el.style.transform = `translate3d(${left.toFixed(2)}px, ${top.toFixed(2)}px, 0) rotate(${deg.toFixed(2)}deg)`;
    }
  }

  layoutPile();

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      layoutPile();
    });
  }

  let resizeTimer = null;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      const nextW = Math.floor(stage.clientWidth);
      if (Math.abs(nextW - lastWidth) > 8) {
        layoutPile();
      }
    }, 140);
  });
}

function initCopyrightYear() {
  const el = document.getElementById('copyrightYear');
  if (el) el.textContent = new Date().getFullYear();
}
