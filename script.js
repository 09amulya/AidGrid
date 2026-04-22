/* ════════════════════════════════════════════════════
   CRISISCHAIN — SCRIPT.JS
   Vanilla JS · No dependencies · DOM-driven SPA
════════════════════════════════════════════════════ */

// ── STATE ──────────────────────────────────────────
const state = {
  currentScreen: 'landing',
  peopleCount: 7,
  emergencyType: 'Flood',
  broadcastDone: false,
};

// ── SCREEN NAVIGATION ──────────────────────────────

function goToScreen(name, animate = true) {
  const all = document.querySelectorAll('.screen');
  all.forEach(s => s.classList.remove('active', 'slide-in'));

  const next = document.getElementById(`screen-${name}`);
  if (!next) return;

  next.classList.add('active');
  if (animate) next.classList.add('slide-in');

  state.currentScreen = name;
  updateProgressRibbon(name);
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

const screenStepMap = {
  'landing':   -1,
  'sos':        1,
  'broadcast':  2,
  'map':        3,
  'match':      4,
  'success':    5,
  'help':      -1,
  'dashboard': -1,
};

function updateProgressRibbon(screenName) {
  const ribbon = document.getElementById('progressRibbon');
  const stepIndex = screenStepMap[screenName];

  if (stepIndex === -1) {
    ribbon.classList.remove('visible');
    return;
  }
  ribbon.classList.add('visible');

  const steps = ribbon.querySelectorAll('.ribbon-step');
  steps.forEach((step, i) => {
    step.classList.remove('active', 'done');
    if (i < stepIndex) step.classList.add('done');
    else if (i === stepIndex) step.classList.add('active');
  });
}

// ── LANDING ────────────────────────────────────────

function goToSOS() {
  goToScreen('sos');
}

function goToHelp() {
  goToScreen('help');
}

// ── SOS SCREEN ─────────────────────────────────────

let peopleCount = 7;

function adjustCount(delta) {
  peopleCount = Math.max(1, Math.min(99, peopleCount + delta));
  document.getElementById('peopleCount').textContent = peopleCount;

  const el = document.getElementById('peopleCount');
  el.style.transform = 'scale(1.3)';
  el.style.color = delta > 0 ? 'var(--red)' : 'var(--green)';
  setTimeout(() => {
    el.style.transform = 'scale(1)';
    el.style.color = '';
  }, 200);
}

function selectType(btn) {
  document.querySelectorAll('.type-pill').forEach(p => p.classList.remove('active'));
  btn.classList.add('active');
  state.emergencyType = btn.dataset.type;
}

function sendSOS() {
  const btn = document.getElementById('broadcastBtn');
  btn.disabled = true;
  btn.innerHTML = `
    <span style="display:inline-block;width:16px;height:16px;border:2px solid rgba(255,255,255,0.4);border-top-color:white;border-radius:50%;animation:spin 0.8s linear infinite"></span>
    Sending…
  `;
  // Add the keyframe if not added yet
  if (!document.getElementById('spin-style')) {
    const style = document.createElement('style');
    style.id = 'spin-style';
    style.textContent = '@keyframes spin { to { transform: rotate(360deg); } }';
    document.head.appendChild(style);
  }

  setTimeout(() => {
    goToScreen('broadcast');
    runBroadcastSequence();
  }, 800);
}

// ── BROADCAST SEQUENCE ─────────────────────────────

function runBroadcastSequence() {
  const steps  = ['bs1','bs2','bs3','bs4'];
  const checks = ['bc1','bc2','bc3','bc4'];
  const bar    = document.getElementById('bpBar');
  const volEl  = document.getElementById('bcastVol');
  const resEl  = document.getElementById('bcastRes');
  const distEl = document.getElementById('bcastDist');

  let currentStep = 0;
  let progress = 0;

  // Activate first step immediately
  activateStep(0);

  // Progress bar animation
  const barInterval = setInterval(() => {
    progress = Math.min(progress + 1.2, 100);
    bar.style.width = progress + '%';
    if (progress >= 100) clearInterval(barInterval);
  }, 40);

  // Step sequencing
  const stepTiming = [600, 1200, 1900, 2600];

  stepTiming.forEach((delay, i) => {
    setTimeout(() => {
      // Complete previous step
      if (i > 0) completeStep(i - 1);
      // Activate current
      activateStep(i);

      // Animate counters
      if (i === 1) animateCounter(volEl, 0, 14, 800);
      if (i === 2) animateCounter(resEl, 0, 8, 700);
      if (i === 3) {
        setTimeout(() => {
          distEl.textContent = '400m';
          distEl.style.color = 'var(--green)';
        }, 400);
      }
    }, delay);
  });

  // Complete last step and move to map
  setTimeout(() => {
    completeStep(3);
    bar.style.width = '100%';
  }, 3400);

  setTimeout(() => {
    goToScreen('map');
    startMapActivity();
  }, 4200);

  function activateStep(i) {
    const el = document.getElementById(steps[i]);
    if (el) el.classList.add('active');
  }
  function completeStep(i) {
    const el = document.getElementById(steps[i]);
    if (el) {
      el.classList.remove('active');
      el.classList.add('done');
    }
  }
}

function animateCounter(el, from, to, duration) {
  const start = performance.now();
  function update(now) {
    const t = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - t, 3);
    el.textContent = Math.round(from + (to - from) * eased);
    if (t < 1) requestAnimationFrame(update);
  }
  requestAnimationFrame(update);
}

// ── MAP SCREEN ─────────────────────────────────────

function startMapActivity() {
  // Animate legend counts
  setTimeout(() => {
    const v = document.getElementById('lgVolunteers');
    animateCounter(v, 0, 8, 800);
  }, 300);
  setTimeout(() => {
    const r = document.getElementById('lgResources');
    animateCounter(r, 0, 5, 600);
  }, 500);
  setTimeout(() => {
    const vi = document.getElementById('lgVictims');
    animateCounter(vi, 0, 3, 500);
  }, 200);

  // Make match line appear
  // (handled by SVG animate element)
}

function goToMatch() {
  goToScreen('match');
  runMatchSequence();
}

// ── MATCH SEQUENCE ─────────────────────────────────

function runMatchSequence() {
  const loading = document.getElementById('matchLoading');
  const result  = document.getElementById('matchResult');

  // Simulate AI processing
  setTimeout(() => {
    loading.style.opacity = '0';
    loading.style.transition = 'opacity 0.4s';

    setTimeout(() => {
      loading.style.display = 'none';
      result.classList.add('visible');

      // Animate ETA bar after result appears
      setTimeout(() => {
        const fill = document.getElementById('etaFill');
        const dot  = document.getElementById('etaDot');
        fill.style.width = '75%';
        dot.style.right  = 'calc(25% - 12px)';
      }, 300);
    }, 400);
  }, 2800);
}

// ── SUCCESS SCREEN ─────────────────────────────────

function goToSuccess() {
  goToScreen('success');
  startEtaCountdown();
}

function startEtaCountdown() {
  let seconds = 360; // 6 minutes in seconds
  const etaEl = document.querySelector('.si-eta');

  const interval = setInterval(() => {
    seconds -= 1;
    if (seconds <= 0) {
      clearInterval(interval);
      if (etaEl) etaEl.textContent = 'Arriving…';
      return;
    }
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    if (etaEl) {
      etaEl.textContent = `~${m}:${String(s).padStart(2,'0')} min`;
    }
  }, 1000);
}

// ── DASHBOARD ──────────────────────────────────────

function goToDashboard() {
  goToScreen('dashboard');
  updateDashTime();
  animateDashbars();
}

function updateDashTime() {
  const el = document.getElementById('dashTime');
  if (!el) return;
  const now = new Date();
  el.textContent = now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

function animateDashbars() {
  // Progress bars animate via CSS transition on load
  // They're already set via inline style, transition kicks in
  const bars = document.querySelectorAll('#screen-dashboard .progress-bar');
  bars.forEach(bar => {
    const target = bar.style.width;
    bar.style.width = '0%';
    setTimeout(() => { bar.style.width = target; }, 200);
  });
}

// ── VOLUNTEER ACCEPT ───────────────────────────────

function acceptRequest(btn) {
  btn.innerHTML = `✓ Accepted`;
  btn.classList.add('accepted');
  btn.disabled = true;

  const card = btn.closest('.help-request');
  card.style.border = '1.5px solid var(--green)';
  card.style.background = 'linear-gradient(135deg, white, var(--green-light))';

  // Show a small toast
  showToast('✓ You have accepted this request. Directions sent to your device.');
}

// ── TOAST NOTIFICATION ─────────────────────────────

function showToast(message, type = 'success') {
  // Remove existing
  const existing = document.querySelector('.toast');
  if (existing) existing.remove();

  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.innerHTML = message;

  const colors = {
    success: 'var(--green)',
    error:   'var(--red)',
    info:    'var(--blue)',
  };

  Object.assign(toast.style, {
    position: 'fixed',
    bottom: '24px',
    left: '50%',
    transform: 'translateX(-50%) translateY(20px)',
    background: colors[type] || colors.success,
    color: 'white',
    padding: '12px 24px',
    borderRadius: '100px',
    fontSize: '13px',
    fontFamily: 'var(--font-ui)',
    fontWeight: '600',
    boxShadow: '0 8px 24px rgba(0,0,0,0.2)',
    zIndex: '9999',
    opacity: '0',
    transition: 'all 0.35s cubic-bezier(0.4,0,0.2,1)',
    whiteSpace: 'nowrap',
    maxWidth: '90vw',
    textAlign: 'center',
  });

  document.body.appendChild(toast);

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      toast.style.opacity = '1';
      toast.style.transform = 'translateX(-50%) translateY(0)';
    });
  });

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(-50%) translateY(20px)';
    setTimeout(() => toast.remove(), 350);
  }, 3500);
}

// ── TICKER ─────────────────────────────────────────

const tickerMessages = [
  '342 active volunteers · 17 ongoing incidents · Last update 2s ago',
  'NEW: Flood alert in Kurla West — 3 volunteers dispatched',
  'Resource update: 1,240 food packs available · Red Cross Mumbai',
  'NDRF teams mobilised for Dharavi sector — ETA 8 minutes',
  'Shelter capacity: 640 beds available at 3 centres',
  '18 SOS requests resolved in the last hour',
];
let tickerIndex = 0;

function rotateTicker() {
  const el = document.getElementById('statusTicker');
  if (!el) return;
  el.style.opacity = '0';
  el.style.transition = 'opacity 0.4s';
  setTimeout(() => {
    tickerIndex = (tickerIndex + 1) % tickerMessages.length;
    el.textContent = tickerMessages[tickerIndex];
    el.style.opacity = '1';
  }, 400);
}

setInterval(rotateTicker, 4000);

// ── LIVE MAP MARKER ANIMATIONS ─────────────────────
// SVG map pings are handled via CSS keyframes

// ── KEYBOARD NAVIGATION ────────────────────────────

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    const back = document.querySelector('.screen.active .back-btn');
    if (back) back.click();
  }
});

// ── INIT ───────────────────────────────────────────

(function init() {
  // Show landing screen
  goToScreen('landing', false);

  // Animate stat numbers on landing
  setTimeout(() => {
    // Already rendered as text, no counter needed
  }, 500);

  console.log(
    '%cCrisisChain 🚨',
    'font-size:20px;font-weight:bold;color:#EF4444;',
    '\nReal-Time Disaster Help · Hackathon Prototype\nFlow: Landing → SOS → Broadcast → Map → Match → Success'
  );
})();
