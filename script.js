(() => {
  const menu = document.querySelector('.menu');
  const nav = document.querySelector('#navigation');
  const small = matchMedia('(max-width: 640px)');
  function setMenu(open) {
    menu.setAttribute('aria-expanded', String(open));
    nav.hidden = small.matches && !open;
  }
  function syncMenu() {
    menu.hidden = !small.matches;
    setMenu(false);
  }
  syncMenu();
  if (small.addEventListener) small.addEventListener('change', syncMenu);
  else small.addListener(syncMenu);
  menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', e => {
    const link = e.target.closest('a');
    if (!link) return;
    setMenu(false);
    if (small.matches) document.getElementById(link.hash.slice(1))?.focus({preventScroll:true});
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') { setMenu(false); menu.focus(); } });
  document.querySelectorAll('.semester').forEach(semester => {
    const filters = semester.querySelector('.filters');
    const courses = [...semester.querySelectorAll('.course')];
    const status = semester.querySelector('.filter-status');
    if (!filters) return;
    const allButton = filters.querySelector('[data-filter="all"]');
    if (allButton) allButton.textContent = 'Všechny (' + courses.length + ')';
    filters.hidden = false;
    filters.addEventListener('click', e => {
      const button = e.target.closest('button[data-filter]');
      if (!button) return;
      filters.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b === button)));
      courses.forEach(course => course.hidden = button.dataset.filter !== 'all' && course.dataset.group !== button.dataset.filter);
      if (status) status.textContent = 'Zobrazeno předmětů: ' + courses.filter(c => !c.hidden).length + ' ze ' + courses.length;
    });
  });
  if ('IntersectionObserver' in window) {
    const links = [...nav.querySelectorAll('a')];
    const observer = new IntersectionObserver(entries => {
      entries.filter(e => e.isIntersecting).forEach(entry => {
        links.forEach(link => {
          if (link.hash === '#' + entry.target.id) link.setAttribute('aria-current', 'location');
          else link.removeAttribute('aria-current');
        });
      });
    }, {rootMargin: '-20% 0px -60% 0px'});
    document.querySelectorAll('main section[id]').forEach(section => observer.observe(section));
  }
})();
