(function () {
  const $ = (id) => document.getElementById(id);

  /* Numbers in the hero come from data/profile.json, so they are edited in one place.
     The values in the HTML are the fallback. */
  fetch('data/profile.json')
    .then((r) => (r.ok ? r.json() : {}))
    .then((data) => {
      document.querySelectorAll('[data-stat]').forEach((el) => {
        if (data[el.dataset.stat]) el.textContent = data[el.dataset.stat];
      });
    })
    .catch(() => {});

  /* Navigation */
  const navbar = $('navbar');
  const navToggle = $('navToggle');
  const navLinks = $('navLinks');
  const anchors = [...navLinks.querySelectorAll('a[data-nav]')];
  const sections = anchors.map((a) => $(a.dataset.nav));

  function setMenu(open) {
    navLinks.classList.toggle('open', open);
    navToggle.setAttribute('aria-expanded', open);
    navToggle.textContent = open ? 'Close' : 'Menu';
  }
  navToggle.addEventListener('click', () => setMenu(!navLinks.classList.contains('open')));
  navLinks.addEventListener('click', (e) => e.target.closest('a') && setMenu(false));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && navLinks.classList.contains('open')) {
      setMenu(false);
      navToggle.focus();
    }
  });

  function updateNav() {
    navbar.classList.toggle('scrolled', window.scrollY > 20);
    const line = navbar.offsetHeight + window.innerHeight * 0.25;
    let current = null;
    sections.forEach((s) => {
      if (s.getBoundingClientRect().top <= line) current = s.id;
    });
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) current = 'contact';
    anchors.forEach((a) => {
      const on = a.dataset.nav === current;
      a.classList.toggle('active', on);
      if (on) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
  }
  window.addEventListener('scroll', updateNav, { passive: true });
  updateNav();

  /* Jobs: all open on a wide screen; on a phone only the current one starts open. */
  const jobs = [...document.querySelectorAll('.job')];
  const toggleJobs = $('toggleJobs');

  function labelJobs() {
    const anyOpen = jobs.some((j) => j.open);
    toggleJobs.textContent = anyOpen ? 'Close all details' : 'Open all details';
    toggleJobs.setAttribute('aria-expanded', anyOpen);
  }
  function openFromHash() {
    const job = jobs.find((j) => '#' + j.id === location.hash);
    if (job) {
      job.open = true;
      job.scrollIntoView();
    }
  }
  if (window.matchMedia('(max-width: 760px)').matches) jobs.slice(1).forEach((j) => { j.open = false; });
  toggleJobs.hidden = false;
  toggleJobs.addEventListener('click', () => {
    const open = !jobs.some((j) => j.open);
    jobs.forEach((j) => { j.open = open; });
  });
  jobs.forEach((j) => j.addEventListener('toggle', labelJobs));
  labelJobs();
  window.addEventListener('hashchange', openFromHash);
  openFromHash();
  window.addEventListener('beforeprint', () => jobs.forEach((j) => { j.open = true; }));

  /* Seals. crypto.subtle needs https or localhost; without it the page simply has no seals. */
  if (!window.Seal || !window.crypto || !crypto.subtle) {
    $('verify').hidden = true;
    return;
  }
  document.querySelectorAll('[data-seal]').forEach((el) => Seal.draw(el, el.dataset.seal));

  const original = 'Aroh Sunday';
  const input = $('sealText');
  const change = $('sealChange');
  const verdict = $('verdict');
  let turn = 0;

  async function check() {
    const mine = ++turn;
    const text = input.value;
    const [a, b] = await Promise.all([Seal.hash(original), Seal.hash(text)]);
    if (mine !== turn) return;
    await Seal.draw($('sealB'), text);
    $('hashA').textContent = Seal.hex(a, 12);
    $('hashB').textContent = Seal.hex(b, 12);
    const same = Seal.hex(a, 64) === Seal.hex(b, 64);
    verdict.textContent = same ? 'The seals match' : 'The seals do not match';
    verdict.classList.toggle('broken', !same);
    change.textContent = same ? 'Change a letter' : 'Put it back';
  }
  input.addEventListener('input', check);
  change.addEventListener('click', () => {
    input.value = input.value === original ? 'Aroh Sundae' : original;
    check();
  });
  check();
})();
