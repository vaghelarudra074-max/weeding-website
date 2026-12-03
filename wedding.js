/* ============================================================
   wedding.js — Rohan & Shruti Celestial Wedding Invitation
   Vanilla JS + Swiper (Fade) + Fancybox v5 + AOS + Canvas
   ============================================================ */

/* ----------------------------------------------------------
   1. Viewport Height Fix (run first)
   ---------------------------------------------------------- */
function setVh() {
  const vh = window.innerHeight * 0.01;
  document.documentElement.style.setProperty('--vh', `${vh}px`);
}
setVh();

/* ----------------------------------------------------------
   2. Scroll Restoration & Intro Scroll Lock
   ---------------------------------------------------------- */
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
window.scrollTo(0, 0);
window.addEventListener('beforeunload', () => window.scrollTo(0, 0));
window.addEventListener('resize', () => {
  setVh();
  if (!document.body.classList.contains('unlocked')) window.scrollTo(0, 0);
});
window.addEventListener('orientationchange', () => {
  setTimeout(setVh, 200);
  if (!document.body.classList.contains('unlocked')) window.scrollTo(0, 0);
});

function preventScrollBeforeReveal(e) {
  if (!document.body.classList.contains('unlocked')) {
    e.preventDefault();
  }
}
window.addEventListener('wheel', preventScrollBeforeReveal, { passive: false });
window.addEventListener('touchmove', preventScrollBeforeReveal, { passive: false });
window.addEventListener('keydown', (e) => {
  if (!document.body.classList.contains('unlocked') &&
      ['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Space', ' '].includes(e.key)) {
    e.preventDefault();
  }
});

/* ----------------------------------------------------------
   3. Global Preloader
   ---------------------------------------------------------- */
(function initGlobalLoader() {
  const loader = document.getElementById('global-loader');
  if (!loader) return;
  let done = false;
  function hideLoader() {
    if (done) return;
    done = true;
    loader.classList.add('hidden');
  }
  Promise.all([
    document.fonts ? document.fonts.ready : Promise.resolve(),
    new Promise(res => {
      if (document.readyState === 'complete') res();
      else window.addEventListener('load', res, { once: true });
    })
  ]).then(hideLoader).catch(hideLoader);
  setTimeout(hideLoader, 2500);
})();

/* ----------------------------------------------------------
   4. Core Element References & Configuration
   ---------------------------------------------------------- */
const introLayer = document.getElementById('intro-layer');
const introVideo = document.getElementById('intro-video');
const tapScreen  = document.getElementById('tap-screen');
const mfab       = document.getElementById('mfab');
const scrollInd  = document.getElementById('scroll-indicator');
const bgAudio    = document.getElementById('bg-music');

let musicPlaying = false;
let gallerySwiper = null;
const WHATSAPP_NUMBER = '918200482291'; // ← update to real WhatsApp number
const VIDEO_SRC = 'https://res.cloudinary.com/dticzwbrv/video/upload/v1791446241/Wedding_Invitation_Animation_Ope_20261008132400_rz1yde.mp4';

/* ----------------------------------------------------------
   5. Intro Video Playback & Smooth Reveal
   ---------------------------------------------------------- */
let blobReady = false;

if (introVideo) {
  introVideo.load();
  fetch(VIDEO_SRC)
    .then(r => (r.ok ? r.blob() : Promise.reject()))
    .then(blob => {
      if (!blobReady && introVideo.paused && introVideo.currentTime === 0) {
        blobReady = true;
        introVideo.src = URL.createObjectURL(blob);
        introVideo.load();
      }
    })
    .catch(() => {});
}

function safePlayVideo() {
  if (!introVideo) return;
  introVideo.muted = false;
  introVideo.volume = 1.0;
  if (bgAudio) {
    bgAudio.pause();
    bgAudio.currentTime = 0;
  }
  const playPromise = introVideo.play();
  if (playPromise) {
    playPromise.catch(() => {
      // Fallback: try muted autoplay if unmuted playback is blocked
      introVideo.muted = true;
      introVideo.play().catch(revealApp);
    });
  }
}

if (tapScreen) {
  tapScreen.addEventListener('click', () => {
    // Unlock HTML audio context on user gesture
    if (bgAudio) {
      bgAudio.muted = true;
      bgAudio.play().then(() => bgAudio.pause()).catch(() => {});
      bgAudio.muted = false;
      bgAudio.currentTime = 0;
    }
    if (introVideo) {
      introVideo.classList.add('playing');
      safePlayVideo();
    } else {
      revealApp();
    }
    tapScreen.style.opacity = '0';
    tapScreen.style.pointerEvents = 'none';
    setTimeout(() => tapScreen.classList.add('hidden'), 1000);
  }, { once: true });
}

if (introVideo) {
  // Block accidental pause during playback
  introVideo.addEventListener('pause', () => {
    if (!introVideo.ended && introVideo.classList.contains('playing')) {
      introVideo.play().catch(() => {});
    }
  });

  // Begin fading video ~1.2s before it ends
  introVideo.addEventListener('timeupdate', () => {
    if (!introVideo.duration) return;
    const rem = introVideo.duration - introVideo.currentTime;
    if (rem < 1.2 && introVideo.style.opacity !== '0') {
      introVideo.style.transition = 'opacity 1s ease';
      introVideo.style.opacity = '0';
    }
  });

  introVideo.addEventListener('ended', revealApp);
  introVideo.addEventListener('error', revealApp);

  const videoSource = introVideo.querySelector('source');
  if (videoSource) {
    videoSource.addEventListener('error', revealApp);
  }
}

let appRevealed = false;
function revealApp() {
  if (appRevealed) return;
  appRevealed = true;
  if (introLayer) {
    introLayer.classList.add('fade-out');
    setTimeout(() => introLayer.classList.add('hidden'), 1600);
  }
  setTimeout(() => {
    document.documentElement.classList.add('unlocked');
    document.body.classList.add('unlocked');
    if (mfab) mfab.classList.add('visible');
    if (scrollInd) scrollInd.classList.add('visible');
    initAOS();
    initGallerySwiper();
    initFancybox();
    startCelestialCanvas();
    startBgMusic();
  }, 800);
}

/* ----------------------------------------------------------
   6. AOS Initialization
   ---------------------------------------------------------- */
function initAOS() {
  if (typeof AOS !== 'undefined') {
    AOS.init({
      duration: 800,
      once: true,
      easing: 'ease-out-quad',
      offset: 40,
      delay: 0
    });
  }
}

/* ----------------------------------------------------------
   7. Scroll Down Indicator
   ---------------------------------------------------------- */
window.addEventListener('scroll', () => {
  if (!scrollInd) return;
  scrollInd.classList.toggle('hidden-scroll', window.scrollY > 60);
}, { passive: true });

function scrollToStory() {
  const next = document.getElementById('sec-story');
  if (next) next.scrollIntoView({ behavior: 'smooth' });
}

if (scrollInd) {
  scrollInd.addEventListener('click', scrollToStory);
  scrollInd.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      scrollToStory();
    }
  });
}

/* ----------------------------------------------------------
   8. Section 3: Gallery Swiper (Fade/Dissolve) & Fancybox v5
   ---------------------------------------------------------- */
function initGallerySwiper() {
  const container = document.querySelector('.gallery-swiper');
  if (!container || typeof Swiper === 'undefined' || gallerySwiper) return;
  gallerySwiper = new Swiper('.gallery-swiper', {
    effect: 'fade',
    fadeEffect: { crossFade: true },
    speed: 800,
    loop: true,
    observer: true,
    observeParents: true,
    grabCursor: true,
    autoplay: {
      delay: 2200,
      disableOnInteraction: false,
      pauseOnMouseEnter: false
    },
    pagination: {
      el: '.gallery-pagination',
      clickable: true
    }
  });
  if (gallerySwiper && gallerySwiper.autoplay) {
    gallerySwiper.autoplay.start();
  }
}

function initFancybox() {
  // Lightbox disabled per user request — photos display directly in the Polaroid frame
}

/* ----------------------------------------------------------
   9. Music FAB + Graceful Ambient Fallback
   ---------------------------------------------------------- */
let ambientCtx = null;
let ambientTimer = null;
let usingAmbientFallback = false;

function startAmbientFallback() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return false;
    if (!ambientCtx) ambientCtx = new AudioCtx();
    if (ambientCtx.state === 'suspended') ambientCtx.resume();
    usingAmbientFallback = true;

    const notes = [261.63, 329.63, 392.00, 493.88, 523.25];
    let step = 0;

    function playChime() {
      if (!musicPlaying || !ambientCtx) return;
      const now = ambientCtx.currentTime;
      const osc = ambientCtx.createOscillator();
      const gain = ambientCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(notes[step % notes.length], now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.035, now + 0.6);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 3.6);
      osc.connect(gain);
      gain.connect(ambientCtx.destination);
      osc.start(now);
      osc.stop(now + 3.7);
      step++;
    }

    playChime();
    if (ambientTimer) clearInterval(ambientTimer);
    ambientTimer = setInterval(playChime, 2400);
    return true;
  } catch (_) {
    return false;
  }
}

function stopAmbientFallback() {
  if (ambientTimer) {
    clearInterval(ambientTimer);
    ambientTimer = null;
  }
  if (ambientCtx && ambientCtx.state === 'running') {
    ambientCtx.suspend().catch(() => {});
  }
}

function startBgMusic() {
  if (!bgAudio) return;
  bgAudio.volume = 0.4;
  bgAudio.play()
    .then(() => {
      musicPlaying = true;
      usingAmbientFallback = false;
      updateFabIcon(true);
    })
    .catch(() => {
      musicPlaying = false;
      updateFabIcon(false);
    });
}

function updateFabIcon(isOn) {
  const iconOn  = document.getElementById('icon-playing');
  const iconOff = document.getElementById('icon-muted');
  if (mfab) {
    mfab.classList.toggle('playing', isOn);
    mfab.setAttribute('aria-pressed', isOn ? 'true' : 'false');
  }
  if (iconOn) iconOn.style.display = isOn ? 'block' : 'none';
  if (iconOff) iconOff.style.display = isOn ? 'none' : 'block';
}

window.toggleMusic = function() {
  if (musicPlaying) {
    if (bgAudio && !usingAmbientFallback) bgAudio.pause();
    if (usingAmbientFallback) stopAmbientFallback();
    musicPlaying = false;
    updateFabIcon(false);
    return;
  }

  if (bgAudio && !usingAmbientFallback) {
    bgAudio.volume = 0.4;
    bgAudio.play()
      .then(() => {
        musicPlaying = true;
        updateFabIcon(true);
      })
      .catch(() => {
        if (startAmbientFallback()) {
          musicPlaying = true;
          updateFabIcon(true);
        } else {
          musicPlaying = false;
          updateFabIcon(false);
        }
      });
  } else if (startAmbientFallback()) {
    musicPlaying = true;
    updateFabIcon(true);
  }
};

/* ----------------------------------------------------------
   10. Single Global Celestial Canvas (Petals + Starlight Motes)
   ---------------------------------------------------------- */
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let canvasAnimStarted = false;

function clamp(v, lo, hi) {
  return Math.min(Math.max(v, lo), hi);
}

function drawGoldenPetal(ctx, x, y, rot, scale, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(scale, scale);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(-10, -7, -12, -24, 0, -30);
  ctx.bezierCurveTo(12, -24, 10, -7, 0, 0);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
}

function drawStarlightMote(ctx, x, y, size, rot, color, twinkle) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.globalAlpha *= twinkle;

  // Soft cosmic halo
  const r = size * 3.2;
  const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
  grad.addColorStop(0, color);
  grad.addColorStop(1, 'rgba(229, 193, 133, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();

  // Crisp 4-point star sparkle
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, -size * 1.8);
  ctx.quadraticCurveTo(0, 0, size * 1.8, 0);
  ctx.quadraticCurveTo(0, 0, 0, size * 1.8);
  ctx.quadraticCurveTo(0, 0, -size * 1.8, 0);
  ctx.quadraticCurveTo(0, 0, 0, -size * 1.8);
  ctx.fill();
  ctx.restore();
}

function startCelestialCanvas() {
  if (canvasAnimStarted) return;
  canvasAnimStarted = true;

  const canvasEl = document.getElementById('canvas-petals');
  if (!canvasEl || reducedMotion) return;

  canvasEl.classList.add('active');
  const ctx = canvasEl.getContext('2d');

  let w = 0;
  let h = 0;

  function resize() {
    w = canvasEl.width = window.innerWidth;
    h = canvasEl.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize, { passive: true });
  window.addEventListener('orientationchange', () => setTimeout(resize, 200), { passive: true });

  const petalColors = [
    'rgba(229, 193, 133, 0.72)', // Starlight Gold
    'rgba(245, 226, 192, 0.65)', // Glowing Champagne
    'rgba(188, 210, 245, 0.55)', // Soft Silver-Blue
    'rgba(255, 222, 155, 0.68)'  // Warm Starlight Glow
  ];

  const starColors = [
    'rgba(245, 226, 192, 0.85)',
    'rgba(229, 193, 133, 0.8)',
    'rgba(205, 224, 255, 0.75)'
  ];

  const totalCount = clamp(Math.round(window.innerWidth / 16), 18, 30);

  class CelestialParticle {
    constructor(isStar) {
      this.isStar = isStar;
      this.reset(true);
    }
    reset(init) {
      this.x = Math.random() * w;
      this.y = init ? Math.random() * h : -30;
      this.targetOff = (Math.random() - 0.5) * (w * 0.35);
      this.vy = this.isStar
        ? 0.25 + Math.random() * 0.45
        : 0.45 + Math.random() * 0.65;
      this.rot = Math.random() * Math.PI * 2;
      this.rs = (Math.random() - 0.5) * (this.isStar ? 0.015 : 0.035);
      this.scale = this.isStar
        ? 1.8 + Math.random() * 2.2
        : 0.16 + Math.random() * 0.18;
      this.color = this.isStar
        ? starColors[Math.floor(Math.random() * starColors.length)]
        : petalColors[Math.floor(Math.random() * petalColors.length)];
      this.sw = 0.006 + Math.random() * 0.012;
      this.sa = 0.4 + Math.random() * 1.1;
      this.phase = Math.random() * Math.PI * 2;
    }
    update(t) {
      this.y += this.vy;
      const cx = w / 2;
      const tx = cx + this.targetOff;
      this.x += (tx - this.x) * 0.005;
      this.x += Math.sin(this.y * this.sw + this.phase) * this.sa;
      this.rot += this.rs;
      this.twinkle = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(t * 0.003 + this.phase));
      if (this.y > h + 35) this.reset(false);
    }
    draw() {
      let alpha = 1;
      const fadeStart = h * 0.85;
      if (this.y > fadeStart) {
        alpha = Math.max(0, 1 - (this.y - fadeStart) / (h - fadeStart));
      }
      ctx.globalAlpha = alpha;
      if (this.isStar) {
        drawStarlightMote(ctx, this.x, this.y, this.scale, this.rot, this.color, this.twinkle);
      } else {
        drawGoldenPetal(ctx, this.x, this.y, this.rot, this.scale, this.color);
      }
      ctx.globalAlpha = 1;
    }
  }

  const particles = Array.from({ length: totalCount }, (_, i) => new CelestialParticle(i % 2 === 0));

  function loop(t) {
    ctx.clearRect(0, 0, w, h);
    for (let i = 0; i < particles.length; i++) {
      particles[i].update(t);
      particles[i].draw();
    }
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
}

/* ----------------------------------------------------------
   11. RSVP Form & WhatsApp Submission Logic
   ---------------------------------------------------------- */
let rsvpAttendance = null;

window.toggleAttendance = function(val) {
  rsvpAttendance = val;
  const yBtn  = document.getElementById('att-yes-btn');
  const nBtn  = document.getElementById('att-no-btn');
  const evGrp = document.getElementById('events-selection-group');

  if (val === 'yes') {
    if (yBtn) {
      yBtn.classList.add('active');
      yBtn.setAttribute('aria-checked', 'true');
    }
    if (nBtn) {
      nBtn.classList.remove('active');
      nBtn.setAttribute('aria-checked', 'false');
    }
    if (evGrp) evGrp.hidden = false;
  } else {
    if (nBtn) {
      nBtn.classList.add('active');
      nBtn.setAttribute('aria-checked', 'true');
    }
    if (yBtn) {
      yBtn.classList.remove('active');
      yBtn.setAttribute('aria-checked', 'false');
    }
    if (evGrp) evGrp.hidden = true;
  }

  document.querySelectorAll('.att-radio-dot.filled').forEach(d => d.classList.remove('filled'));
  const targetBtn = val === 'yes' ? yBtn : nBtn;
  const dot = targetBtn && targetBtn.querySelector('.att-radio-dot');
  if (dot) dot.classList.add('filled');
};

window.showRsvpAlert = function(msg) {
  const box = document.getElementById('rsvp-alert');
  const txt = document.getElementById('rsvp-alert-text');
  if (!box || !txt) return;
  txt.textContent = msg;
  box.classList.add('show');
  box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
};

window.closeRsvpAlert = function() {
  const box = document.getElementById('rsvp-alert');
  if (box) box.classList.remove('show');
};

window.sendRSVP = function() {
  const nameEl  = document.getElementById('rsvp-name');
  const phoneEl = document.getElementById('rsvp-phone');
  const name    = nameEl  ? nameEl.value.trim()  : '';
  const phone   = phoneEl ? phoneEl.value.trim() : '';

  if (!name) {
    window.showRsvpAlert('Please enter your name before confirming.');
    if (nameEl) nameEl.focus();
    return;
  }

  if (rsvpAttendance === null) {
    window.showRsvpAlert('Please select Yes or No to confirm your attendance.');
    return;
  }

  window.closeRsvpAlert();

  const attending = rsvpAttendance === 'yes';
  const guests    = document.getElementById('rsvp-guests')?.value || '1';
  const checked   = attending
    ? Array.from(document.querySelectorAll('.ev-check:checked')).map(c => c.value).join(', ') || 'All Events'
    : '—';

  const div = '━━━━━━━━━━━━━━━━━━━━';
  let msg = '';
  msg += `✨ *Rohan & Shruti — Wedding RSVP* ✨\n`;
  msg += `${div}\n\n`;
  msg += `👤 *Guest:* ${name}\n`;
  if (phone) msg += `📱 *Contact:* ${phone}\n`;
  msg += `\n💌 *Attending:* ${attending ? '🌙 Joyfully Yes!' : '🤍 Regretfully Unable'}\n`;
  if (attending) {
    msg += `👥 *Guests:* ${guests}\n`;
    msg += `🎉 *Events:* ${checked}\n`;
  }
  msg += `\n${div}\n`;
  msg += `💍 *21 December 2026*\n`;
  msg += `🏛️ *The Grand Celebration Hall, Vadodara*\n`;
  msg += `${div}\n`;
  msg += `_Sent via #RohanWedsShruti celestial invitation_`;

  const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
  const base = isMobile ? 'https://api.whatsapp.com/send' : 'https://web.whatsapp.com/send';
  const url  = `${base}?phone=${WHATSAPP_NUMBER}&text=${encodeURIComponent(msg)}`;
  window.open(url, '_blank');

  // Reset form cleanly
  if (nameEl)  nameEl.value = '';
  if (phoneEl) phoneEl.value = '';
  const gEl = document.getElementById('rsvp-guests');
  if (gEl) gEl.value = '1';
  document.querySelectorAll('.ev-check').forEach(c => { c.checked = false; });
  rsvpAttendance = null;
  document.querySelectorAll('.att-toggle-btn').forEach(b => {
    b.classList.remove('active');
    b.setAttribute('aria-checked', 'false');
  });
  document.querySelectorAll('.att-radio-dot.filled').forEach(d => d.classList.remove('filled'));
  const evGrp = document.getElementById('events-selection-group');
  if (evGrp) evGrp.hidden = true;
};
