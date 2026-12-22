(() => {
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  const toggle = document.querySelector('[data-motion-toggle]');
  const root = document.documentElement;
  function update(play = false) {
    const optedIn = preference.matches && play;
    toggle.hidden = !preference.matches;
    toggle.textContent = optedIn ? 'Stop animations' : 'Play animations';
    root.dataset.motion = !preference.matches || optedIn ? 'on' : 'off';
    for (const poster of document.querySelectorAll('picture source[media]')) {
      poster.media = optedIn ? 'not all' : '(prefers-reduced-motion: reduce)';
    }
    document.dispatchEvent(new Event('motionchange'));
  }
  toggle.addEventListener('click', () => update(root.dataset.motion !== 'on'));
  const reset = () => update();
  if (preference.addEventListener) preference.addEventListener('change', reset);
  else preference.addListener(reset);
  update();
})();
