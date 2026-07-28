/* Mal-X Technologies — main.js */
(() => {
'use strict';

/* ══════════════════════════════════════
   LOADER
══════════════════════════════════════ */
const ldFill = document.getElementById('ld-fill');
const ldPct  = document.getElementById('ld-pct');
const ldMsg  = document.getElementById('ld-msg');
const loader = document.getElementById('loader');

const MSGS = [
  'initialising',
  'loading engine',
  'building views',
  'almost ready',
  'welcome.',
];

let pct = 0, msgIdx = 0;

const ldInt = setInterval(() => {
  pct += Math.random() * 15 + 4;
  if (pct >= 100) { pct = 100; clearInterval(ldInt); }

  if (ldFill) ldFill.style.width = pct + '%';
  if (ldPct)  ldPct.textContent  = Math.floor(pct) + '%';

  const newIdx = Math.min(Math.floor(pct / 25), MSGS.length - 1);
  if (newIdx !== msgIdx) {
    msgIdx = newIdx;
    if (ldMsg) {
      ldMsg.style.opacity = '0';
      setTimeout(() => {
        ldMsg.textContent  = MSGS[msgIdx];
        ldMsg.style.opacity = '1';
      }, 160);
    }
  }

  if (pct >= 100) {
    setTimeout(() => {
      loader.classList.add('done');
      initApp();
    }, 600);
  }
}, 100);

/* ══════════════════════════════════════
   BACKGROUND — slow drifting grid lines
   Architectural, not decorative.
══════════════════════════════════════ */
function initThree() {
  const canvas = document.getElementById('three-bg');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  function resize() {
    canvas.width  = innerWidth;
    canvas.height = innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  /* A sparse grid of slow-moving horizontal and vertical lines
     that drift very slightly — suggests structure without dominating */
  const COLS = 8, ROWS = 6;
  const lines = [];

  /* Vertical lines */
  for (let i = 0; i <= COLS; i++) {
    lines.push({
      type: 'v',
      pos: i / COLS,          /* 0..1 across width */
      offset: Math.random() * Math.PI * 2,
      speed: (Math.random() - 0.5) * 0.00015,
      opacity: Math.random() * 0.04 + 0.02,
    });
  }
  /* Horizontal lines */
  for (let i = 0; i <= ROWS; i++) {
    lines.push({
      type: 'h',
      pos: i / ROWS,
      offset: Math.random() * Math.PI * 2,
      speed: (Math.random() - 0.5) * 0.00012,
      opacity: Math.random() * 0.04 + 0.02,
    });
  }

  let t = 0;
  (function draw() {
    requestAnimationFrame(draw);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    t++;

    lines.forEach(l => {
      /* Each line drifts gently using a sine wave */
      const drift = Math.sin(t * l.speed * 60 + l.offset) * 0.012;
      const p = l.pos + drift;

      ctx.beginPath();
      ctx.strokeStyle = `rgba(157,180,198,${l.opacity})`;
      ctx.lineWidth = 1;

      if (l.type === 'v') {
        const x = p * canvas.width;
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
      } else {
        const y = p * canvas.height;
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
      }
      ctx.stroke();
    });

    /* Single large faint circle — anchors the composition */
    const cx = canvas.width * 0.78, cy = canvas.height * 0.45;
    const r  = Math.min(canvas.width, canvas.height) * 0.32;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(157,180,198,0.04)';
    ctx.lineWidth = 1;
    ctx.stroke();

    /* Inner circle */
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.55, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(157,180,198,0.03)';
    ctx.stroke();
  })();
}

/* ══════════════════════════════════════
   APP INIT
══════════════════════════════════════ */
function initApp() {
  initThree();
  initCursor();
  initNav();
  initMobileMenu();
  initMag();
  showView('home', false);
  initServiceAccordion();
  initProcessDrag();
  initForm();
}

/* ══════════════════════════════════════
   CURSOR
══════════════════════════════════════ */
function initCursor() {
  const dot  = document.getElementById('cur-dot');
  const ring = document.getElementById('cur-ring');
  if (!dot || !ring) return;

  let rx = 0, ry = 0, mx = 0, my = 0;

  window.addEventListener('mousemove', e => {
    mx = e.clientX; my = e.clientY;
    dot.style.left = mx + 'px';
    dot.style.top  = my + 'px';
  });

  (function tickRing() {
    rx += (mx - rx) * 0.14;
    ry += (my - ry) * 0.14;
    ring.style.left = rx + 'px';
    ring.style.top  = ry + 'px';
    requestAnimationFrame(tickRing);
  })();

  /* Expand ring on interactive elements */
  document.querySelectorAll('button, a, .svc-item-header, .cl-item').forEach(el => {
    el.addEventListener('mouseenter', () => ring.classList.add('expand'));
    el.addEventListener('mouseleave', () => ring.classList.remove('expand'));
  });
}

/* ══════════════════════════════════════
   SPA ROUTER
══════════════════════════════════════ */
let current = 'home', busy = false;

function showView(name, animate = true) {
  if (name === current && animate) return;
  if (busy) return;

  const isMobile = innerWidth <= 900;

  if (animate && !isMobile) {
    busy = true;
    const wipe = document.getElementById('wipe');
    wipe.className = 'in';
    setTimeout(() => {
      switchView(name);
      wipe.className = 'out';
      setTimeout(() => { wipe.className = ''; busy = false; }, 400);
    }, 400);
  } else {
    busy = false;
    switchView(name);
  }
}

function switchView(name) {
  const prev   = document.getElementById('v-' + current);
  const next   = document.getElementById('v-' + name);
  const footer = document.getElementById('shared-footer');
  if (!next) return;

  /* Hide previous */
  if (prev && prev !== next) {
    prev.classList.remove('active', 'entering');
    prev.classList.add('leaving');
    setTimeout(() => prev.classList.remove('leaving'), 350);
  }

  /* Show next */
  next.classList.remove('leaving');
  next.classList.add('active', 'entering');
  setTimeout(() => next.classList.remove('entering'), 600);

  /* Move footer into the active view's slot */
  const slot = document.getElementById(name + '-footer-slot');
  if (footer) {
    if (slot) slot.appendChild(footer);
    else next.appendChild(footer);
  }

  /* Rewire footer nav buttons after DOM move */
  footer?.querySelectorAll('.nav-btn').forEach(wireNavBtn);

  current = name;
  next.scrollTop = 0;

  updateDots(name);
  updateNavLinks(name);

  /* Re-attach mag to new view */
  attachMag(next);

  /* Trigger reveal animations */
  setTimeout(() => revealView(next), 150);

  /* Reset process timeline hint */
  if (name === 'process') resetProcessHint();
}

function updateDots(name) {
  document.querySelectorAll('.vd').forEach(d =>
    d.classList.toggle('active', d.dataset.view === name)
  );
}

function updateNavLinks(name) {
  document.querySelectorAll('.nav-link').forEach(l =>
    l.classList.toggle('active', l.dataset.view === name)
  );
}

/* ══════════════════════════════════════
   NAV WIRING
══════════════════════════════════════ */
function wireNavBtn(btn) {
  btn.onclick = () => {
    const v = btn.dataset.view;
    if (v) { showView(v); closeMobileMenu(); }
  };
}

function initNav() {
  document.querySelectorAll('.nav-btn').forEach(wireNavBtn);
  window.addEventListener('scroll', () => {}, { passive: true });
}

/* ══════════════════════════════════════
   MOBILE MENU
══════════════════════════════════════ */
function initMobileMenu() {
  const burger  = document.getElementById('burger');
  const menu    = document.getElementById('mob-menu');
  const overlay = document.getElementById('mob-overlay');
  const close   = document.getElementById('mob-close');

  if (!burger || !menu) return;

  burger.addEventListener('click', openMobileMenu);
  close?.addEventListener('click', closeMobileMenu);
  overlay?.addEventListener('click', closeMobileMenu);
}

function openMobileMenu() {
  document.getElementById('burger')?.classList.add('open');
  document.getElementById('mob-menu')?.classList.add('open');
}

function closeMobileMenu() {
  document.getElementById('burger')?.classList.remove('open');
  document.getElementById('mob-menu')?.classList.remove('open');
}

/* ══════════════════════════════════════
   MAGNETIC BUTTONS
══════════════════════════════════════ */
function attachMag(root) {
  (root || document).querySelectorAll('.mag').forEach(el => {
    el.onmousemove = e => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - (r.left + r.width  / 2)) * 0.2;
      const y = (e.clientY - (r.top  + r.height / 2)) * 0.2;
      el.style.transform = `translate(${x}px, ${y}px)`;
    };
    el.onmouseleave = () => { el.style.transform = ''; };
  });
}

function initMag() { attachMag(document); }

/* ══════════════════════════════════════
   REVEAL ANIMATIONS
   Only .reveal elements — triggered once per view enter
══════════════════════════════════════ */
function revealView(view) {
  const els = view.querySelectorAll('.reveal');
  els.forEach((el, i) => {
    el.classList.remove('vis');
    setTimeout(() => el.classList.add('vis'), i * 80 + 60);
  });

  /* Counters */
  view.querySelectorAll('.counter').forEach(el => {
    const target = parseInt(el.dataset.target || 0);
    const suffix = el.dataset.suffix || '';
    let cur = 0;
    const step = target / 70;
    const t = setInterval(() => {
      cur = Math.min(cur + step, target);
      el.textContent = Math.floor(cur) + suffix;
      if (cur >= target) clearInterval(t);
    }, 16);
  });
}

/* ══════════════════════════════════════
   SERVICE ACCORDION
══════════════════════════════════════ */
function initServiceAccordion() {
  const items = document.querySelectorAll('.svc-item');
  items.forEach(item => {
    const header = item.querySelector('.svc-item-header');
    if (!header) return;
    header.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');
      /* Close all */
      items.forEach(i => i.classList.remove('open'));
      /* Open clicked unless it was already open */
      if (!isOpen) item.classList.add('open');
    });
  });
}

/* ══════════════════════════════════════
   PROCESS — DRAG TO SCROLL
══════════════════════════════════════ */
function initProcessDrag() {
  const wrap = document.getElementById('proc-scroll');
  if (!wrap) return;

  let down = false, startX = 0, scrollStart = 0;

  wrap.addEventListener('mousedown', e => {
    down = true; startX = e.clientX; scrollStart = wrap.scrollLeft;
    wrap.classList.add('dragging');
  });
  window.addEventListener('mouseup', () => {
    down = false; wrap.classList.remove('dragging');
  });
  wrap.addEventListener('mousemove', e => {
    if (!down) return;
    e.preventDefault();
    wrap.scrollLeft = scrollStart - (e.clientX - startX);
  });

  /* Touch support */
  let touchStartX = 0, touchScrollStart = 0;
  wrap.addEventListener('touchstart', e => {
    touchStartX = e.touches[0].clientX;
    touchScrollStart = wrap.scrollLeft;
  }, { passive: true });
  wrap.addEventListener('touchmove', e => {
    wrap.scrollLeft = touchScrollStart - (e.touches[0].clientX - touchStartX);
  }, { passive: true });

  /* Hide hint once user has scrolled */
  wrap.addEventListener('scroll', () => {
    const hint = document.getElementById('proc-hint');
    if (hint && wrap.scrollLeft > 40) hint.classList.add('hidden');
  }, { passive: true });
}

function resetProcessHint() {
  const hint = document.getElementById('proc-hint');
  const wrap = document.getElementById('proc-scroll');
  if (hint) hint.classList.remove('hidden');
  if (wrap) wrap.scrollLeft = 0;
}

/* ══════════════════════════════════════
   FORM
══════════════════════════════════════ */
function initForm() {
  const form = document.getElementById('contact-form');
  const sb   = document.getElementById('form-status');
  const btn  = document.getElementById('submit-btn');
  const lbl  = document.getElementById('submit-label');
  if (!form) return;

  const RULES = {
    name:    { required: true, minLength: 2,  label: 'Name' },
    email:   { required: true, pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, label: 'Email' },
    message: { required: true, minLength: 10, label: 'Message' },
  };

  function validate(field) {
    const r = RULES[field.name];
    const v = field.value.trim();
    if (!r) return '';
    if (r.required  && !v)               return `${r.label} is required.`;
    if (r.minLength && v.length < r.minLength) return `${r.label} must be at least ${r.minLength} characters.`;
    if (r.pattern   && !r.pattern.test(v))    return `Please enter a valid ${r.label.toLowerCase()}.`;
    return '';
  }

  function setErr(name, msg) {
    const field = form.elements[name];
    const span  = form.querySelector(`[data-for="${name}"]`);
    if (!field || !span) return;
    if (msg) {
      field.classList.add('invalid');
      span.textContent = msg;
      span.classList.add('show');
    } else {
      field.classList.remove('invalid');
      span.textContent = '';
      span.classList.remove('show');
    }
  }

  function validateAll() {
    let ok = true;
    Object.keys(RULES).forEach(name => {
      const err = validate(form.elements[name]);
      setErr(name, err);
      if (err) ok = false;
    });
    return ok;
  }

  /* Inline validation */
  Object.keys(RULES).forEach(name => {
    const f = form.elements[name];
    if (!f) return;
    f.addEventListener('blur',  () => setErr(name, validate(f)));
    f.addEventListener('input', () => { if (f.classList.contains('invalid')) setErr(name, validate(f)); });
  });

  form.addEventListener('submit', async e => {
    e.preventDefault();

    /* Hide status */
    if (sb) { sb.style.display = 'none'; sb.textContent = ''; }
    if (!validateAll()) return;

    const payload = {
      name:    form.elements.name.value.trim(),
      email:   form.elements.email.value.trim(),
      service: form.elements.service?.value || '',
      budget:  form.elements.budget?.value  || '',
      message: form.elements.message.value.trim(),
    };

    if (btn) btn.disabled = true;
    if (lbl) lbl.textContent = 'Sending...';

    try {
      const ENDPOINT = '/api/contact'; /* ← replace with your Formspree URL */
      const res = await fetch(ENDPOINT, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body:    JSON.stringify(payload),
      });
      if (!res.ok) throw new Error(res.status);

      if (sb) {
        sb.textContent  = "Message sent — we'll be in touch within 24 hours.";
        sb.className    = 'form-status success';
        sb.style.display = 'block';
      }
      form.reset();

    } catch {
      if (sb) {
        sb.textContent  = 'Something went wrong. Email us at hello@mal-x.com';
        sb.className    = 'form-status error';
        sb.style.display = 'block';
      }
    } finally {
      if (btn) btn.disabled = false;
      if (lbl) lbl.textContent = 'Send message';
    }
  });
}

/* Delay form init until contact view could be visible */
setTimeout(initForm, 400);

})();