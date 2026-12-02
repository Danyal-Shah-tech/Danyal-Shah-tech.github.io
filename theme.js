(() => {
  const key = 'danyal-portfolio-theme';
  const root = document.documentElement;
  try {
    const saved = localStorage.getItem(key);
    if (saved === 'dark' || saved === 'light') root.dataset.theme = saved;
  } catch {}
  document.addEventListener('DOMContentLoaded', () => {
    const button = document.querySelector('.theme');
    if (!button) return;
    button.hidden = false;
    const pref = window.matchMedia('(prefers-color-scheme: dark)');
    function update() {
      const active = root.dataset.theme || (pref.matches ? 'dark' : 'light');
      button.setAttribute('aria-label', 'Use ' + (active === 'dark' ? 'light' : 'dark') + ' theme');
      return active;
    }
    update();
    pref.addEventListener('change', update);
    button.addEventListener('click', () => {
      root.dataset.theme = update() === 'light' ? 'dark' : 'light';
      try { localStorage.setItem(key, root.dataset.theme); } catch {}
      update();
    });
  });
})();
