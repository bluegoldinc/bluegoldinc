/* MASIVER — interactions */

(function () {
  'use strict';

  // --- Header background on scroll ---
  const header = document.getElementById('header');
  const onScroll = () => {
    if (window.scrollY > 24) header.classList.add('scrolled');
    else header.classList.remove('scrolled');
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // --- Mobile nav toggle ---
  const toggle = document.getElementById('navToggle');
  const nav = document.querySelector('.nav');
  if (toggle && nav) {
    toggle.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(open));
    });
    nav.querySelectorAll('a').forEach((a) =>
      a.addEventListener('click', () => {
        nav.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
      })
    );
  }

  // --- Scroll reveal (fade in AND out as elements enter/leave the viewport) ---
  const revealEls = document.querySelectorAll(
    '.card, .section-title, .hero-cols, .token-inner, .cta-inner, .dash-head, .panel, .leaderboard'
  );
  revealEls.forEach((el) => el.setAttribute('data-reveal', ''));

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          entry.target.classList.toggle('in', entry.isIntersecting);
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -8% 0px' }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('in'));
  }

  // --- Hero panels that form a left → right travelling wave ---
  const barsHost = document.getElementById('heroBars');
  if (barsHost) {
    const PITCH = 150;   // bar width (80) + gap (70)
    const STEP = 0.34;   // phase offset per bar → controls wavelength (period 3s)
    const build = () => {
      const count = Math.ceil(window.innerWidth / PITCH) + 3;
      if (barsHost.childElementCount === count) return;
      const frag = document.createDocumentFragment();
      for (let i = 0; i < count; i++) {
        const bar = document.createElement('span');
        bar.className = 'bar';
        // left bars lead → the crest travels left → right; negative = already running
        bar.style.animationDelay = (-((count - 1 - i) * STEP)).toFixed(2) + 's';
        frag.appendChild(bar);
      }
      barsHost.replaceChildren(frag);
    };
    build();
    let resizeTimer;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(build, 200);
    });
  }

  // --- Fit the hero title so it spans the full width (left → right) ---
  const fitHeroTitle = () => {
    const t = document.querySelector('.hero-title');
    if (!t) return;
    if (window.innerWidth <= 860) { t.style.fontSize = ''; return; } // let CSS handle mobile wrapping
    const parent = t.parentElement;
    const cs = getComputedStyle(parent);
    const avail = parent.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) - 2;
    if (avail <= 0) return;
    t.style.fontSize = '100px';            // measure at a known size
    const natural = t.scrollWidth;
    if (!natural) return;
    const size = Math.max(40, Math.min((avail / natural) * 100, 260));
    t.style.fontSize = size.toFixed(1) + 'px';
  };
  fitHeroTitle();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitHeroTitle);
  let fitTimer;
  window.addEventListener('resize', () => {
    clearTimeout(fitTimer);
    fitTimer = setTimeout(fitHeroTitle, 120);
  });

  // --- $BEGICOIN token: live countdown + copy contract address ---
  const cd = document.getElementById('countdown');
  if (cd) {
    const deadline = new Date(cd.dataset.deadline).getTime();
    const els = {
      d: document.getElementById('cd-days'),
      h: document.getElementById('cd-hours'),
      m: document.getElementById('cd-mins'),
      s: document.getElementById('cd-secs'),
    };
    const target = document.querySelector('.cd-target');
    const pad = (n) => String(n).padStart(2, '0');
    let timer;
    const tick = () => {
      const diff = deadline - Date.now();
      if (diff <= 0) {
        els.d.textContent = els.h.textContent = els.m.textContent = els.s.textContent = '00';
        if (target) target.textContent = '🚀 $BEGICOIN is now live!';
        clearInterval(timer);
        return;
      }
      els.d.textContent = pad(Math.floor(diff / 86400000));
      els.h.textContent = pad(Math.floor((diff / 3600000) % 24));
      els.m.textContent = pad(Math.floor((diff / 60000) % 60));
      els.s.textContent = pad(Math.floor((diff / 1000) % 60));
    };
    tick();
    timer = setInterval(tick, 1000);
  }

  const caCopy = document.getElementById('caCopy');
  if (caCopy) {
    caCopy.addEventListener('click', async () => {
      const node = document.getElementById('caAddr');
      const addr = (node.textContent || '').trim();
      try {
        await navigator.clipboard.writeText(addr);
      } catch (err) {
        const range = document.createRange();
        range.selectNode(node);
        const sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(range);
        try { document.execCommand('copy'); } catch (e) {}
        sel.removeAllRanges();
      }
      caCopy.textContent = 'Copied!';
      caCopy.classList.add('copied');
      setTimeout(() => {
        caCopy.textContent = 'Copy';
        caCopy.classList.remove('copied');
      }, 1600);
    });
  }

  // --- $BEGICOIN: build the "Buy on pump.fun" link from the CA (edit only #caAddr) ---
  const buyPump = document.getElementById('buyPump');
  const caForBuy = document.getElementById('caAddr');
  if (buyPump && caForBuy) {
    const ca = (caForBuy.textContent || '').trim();
    const real = ca && !/^coming\s*soon$/i.test(ca);
    buyPump.href = real ? 'https://pump.fun/coin/' + encodeURIComponent(ca) : 'https://pump.fun';
  }

  // --- Demo form handling ---
  const form = document.getElementById('ctaForm');
  const note = document.getElementById('formNote');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }
      if (note) note.hidden = false;
      form.querySelectorAll('input').forEach((i) => (i.value = ''));
    });
  }
})();
