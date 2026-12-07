(() => {
  // παλιά anchors της single-page έκδοσης (/#iatros κ.λπ.) → οι νέες σελίδες
  const moved = { '#iatros': '/iatros', '#episkepsi': '/epikoinonia#episkepsi', '#iatreio': '/epikoinonia' };
  if (location.pathname === '/' && moved[location.hash] && !document.querySelector(location.hash)) {
    location.replace(moved[location.hash]);
    return;
  }
  const header = document.querySelector('header.site');
  const menuBtn = document.querySelector('.menu-btn');
  const menu = document.getElementById('mobile-menu');
  const fab = document.querySelector('.call-fab');
  const yr = document.getElementById('yr');
  if (yr) yr.textContent = new Date().getFullYear();

  // σκιά στο header μόλις φύγει το hero από την κορυφή
  const top = document.getElementById('top');
  if (header && top && 'IntersectionObserver' in window) {
    const sentinel = document.createElement('div');
    sentinel.style.cssText = 'position:absolute;top:0;height:1px;width:1px';
    top.prepend(sentinel);
    new IntersectionObserver(([e]) => header.classList.toggle('scrolled', !e.isIntersecting)).observe(sentinel);
  }

  // μενού κινητού
  const setMenu = (open) => {
    menu.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
  };
  menuBtn?.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
  menu?.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

  // reveal στο scroll, με fail-safe: ό,τι δεν εμφανίστηκε σε 2,5΄΄ εμφανίζεται έτσι κι αλλιώς
  const items = [...document.querySelectorAll('.reveal')];
  const showAll = () => items.forEach((el) => el.classList.add('shown'));
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('shown'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    items.forEach((el) => io.observe(el));
    setTimeout(() => items.forEach((el) => {
      if (el.getBoundingClientRect().top < innerHeight) el.classList.add('shown');
    }), 2500);
  } else showAll();

  // ενεργό link στο nav ανάλογα με την ενότητα
  // μόνο τα #anchors της αρχικής· στις εσωτερικές σελίδες τα links είναι /#… ή /pathiseis
  const links = [...document.querySelectorAll('nav.main a[href^="#"]')];
  const sections = links.map((a) => document.querySelector(a.getAttribute('href'))).filter(Boolean);
  if ('IntersectionObserver' in window) {
    const so = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        links.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id));
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach((s) => so.observe(s));
  }

  // σελίδες παθήσεων: τονίζει στο «Σε αυτή τη σελίδα» την ερώτηση που διαβάζεται
  const toc = [...document.querySelectorAll('.toc a')];
  if (toc.length && 'IntersectionObserver' in window) {
    const to = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (e.isIntersecting) toc.forEach((a) => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id));
    }), { rootMargin: '-25% 0px -65% 0px' });
    toc.forEach((a) => { const s = document.getElementById(a.getAttribute('href').slice(1)); if (s) to.observe(s); });
  }

  // το σταθερό κουμπί κλήσης κρύβεται όταν φαίνεται ήδη το CTA ή το footer
  if (fab && 'IntersectionObserver' in window) {
    const targets = document.querySelectorAll('.hero-cta, .cta-band, footer.site');
    const visible = new Set();
    const fo = new IntersectionObserver((entries) => {
      entries.forEach((e) => (e.isIntersecting ? visible.add(e.target) : visible.delete(e.target)));
      fab.classList.toggle('hide', visible.size > 0);
    });
    targets.forEach((t) => fo.observe(t));
  }
})();
