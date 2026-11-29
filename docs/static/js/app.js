/* =============================================================
   Tanaghom Gardenia — shared interactions
   ============================================================= */

(() => {
  /* ---- custom cursor ---- */
  const dot  = document.createElement('div'); dot.className  = 'cursor-dot';
  const ring = document.createElement('div'); ring.className = 'cursor-ring';
  document.body.appendChild(dot);
  document.body.appendChild(ring);

  let mx = window.innerWidth / 2, my = window.innerHeight / 2;
  let rx = mx, ry = my;
  window.addEventListener('mousemove', (e) => {
    mx = e.clientX; my = e.clientY;
    dot.style.transform = `translate(${mx}px, ${my}px) translate(-50%, -50%)`;
  });
  (function animate() {
    rx += (mx - rx) * 0.18;
    ry += (my - ry) * 0.18;
    ring.style.transform = `translate(${rx}px, ${ry}px) translate(-50%, -50%)`;
    requestAnimationFrame(animate);
  })();
  // hover states
  const hoverables = 'a, button, .magnetic, [data-cursor="hover"]';
  document.addEventListener('mouseover', (e) => {
    if (e.target.closest(hoverables)) ring.classList.add('hover');
    if (e.target.closest('input, textarea')) ring.classList.add('text');
  });
  document.addEventListener('mouseout', (e) => {
    if (e.target.closest(hoverables)) ring.classList.remove('hover');
    if (e.target.closest('input, textarea')) ring.classList.remove('text');
  });

  /* ---- nav scroll ---- */
  const nav = document.getElementById('navbar');
  if (nav) {
    const onScroll = () => {
      if (window.scrollY > 80) nav.classList.add('scrolled');
      else nav.classList.remove('scrolled');
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ---- hamburger ---- */
  const ham = document.getElementById('hamburger');
  const navLinks = document.getElementById('navLinks');
  if (ham && navLinks) {
    ham.addEventListener('click', () => {
      ham.classList.toggle('open');
      navLinks.classList.toggle('open');
    });
    navLinks.querySelectorAll('a').forEach(a =>
      a.addEventListener('click', () => {
        ham.classList.remove('open');
        navLinks.classList.remove('open');
      })
    );
  }

  /* ---- language toggle ---- */
  // Sync the toggle buttons' highlighted state to whatever language is
  // actually in effect (set server-side via cookie, or by the early
  // localStorage fallback script for the static export) -- otherwise the
  // widget could show "EN" highlighted while the page is actually Arabic.
  (function syncToggleButtons() {
    const current = document.documentElement.lang === 'ar' ? 'ar' : 'en';
    document.querySelectorAll('.lang-toggle button').forEach(b => {
      b.classList.toggle('active', b.dataset.lang === current);
    });
  })();

  // Persists the choice two ways: a cookie the live server reads on every
  // request (so the next page loads already correct, no flash -- see
  // app/__init__.py's inject_lang), and localStorage, which base.html's
  // early inline script reads client-side as a fallback for the static
  // export build (which has no per-visitor request to read a cookie from).
  document.querySelectorAll('.lang-toggle button').forEach(btn =>
    btn.addEventListener('click', () => {
      btn.parentElement.querySelectorAll('button').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const lang = btn.dataset.lang;
      document.documentElement.lang = lang;
      document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
      try {
        document.cookie = 'lang=' + lang + '; path=/; max-age=31536000; samesite=lax';
        localStorage.setItem('lang', lang);
      } catch (e) {}
    })
  );

  /* ---- reveal on scroll ---- */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll('.reveal, .reveal-stagger').forEach(el => io.observe(el));

  /* ---- page curtain (entrance + exit) ---- */
  const curtain = document.createElement('div');
  curtain.className = 'page-curtain entering';
  curtain.innerHTML = '<div class="curtain-mark">𝄞</div>';
  document.body.appendChild(curtain);
  setTimeout(() => curtain.classList.remove('entering'), 1000);

  document.querySelectorAll('a[href]').forEach((a) => {
    const href = a.getAttribute('href');
    if (!href || href.startsWith('#') || href.startsWith('http') || href.startsWith('mailto:') || a.target === '_blank') return;
    a.addEventListener('click', (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      curtain.classList.add('active');
      setTimeout(() => { window.location.href = href; }, 550);
    });
  });

  /* ---- magnetic buttons ---- */
  document.querySelectorAll('.magnetic').forEach((el) => {
    el.addEventListener('mousemove', (e) => {
      const r = el.getBoundingClientRect();
      const dx = (e.clientX - r.left - r.width / 2) * 0.25;
      const dy = (e.clientY - r.top - r.height / 2) * 0.25;
      el.style.transform = `translate(${dx}px, ${dy}px)`;
    });
    el.addEventListener('mouseleave', () => { el.style.transform = ''; });
  });

  /* ---- animated counters ---- */
  const counters = document.querySelectorAll('[data-counter]');
  if (counters.length) {
    const cio = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        const el = e.target;
        const target = parseFloat(el.dataset.counter);
        const dur = 1400;
        const t0 = performance.now();
        const fmt = el.dataset.format || '';
        function tick(now) {
          const p = Math.min(1, (now - t0) / dur);
          const eased = 1 - Math.pow(1 - p, 3);
          const v = Math.round(target * eased);
          el.textContent = v + fmt;
          if (p < 1) requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
        cio.unobserve(el);
      });
    }, { threshold: 0.5 });
    counters.forEach(c => cio.observe(c));
  }
})();
