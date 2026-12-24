(() => {
  const toggle = document.querySelector('[data-motion-toggle]');
  const root = document.documentElement;
  function update(playing) {
    root.dataset.motion = playing ? 'on' : 'off';
    toggle.title = playing ? 'Pause animations' : 'Play animations';
    toggle.setAttribute('aria-label', toggle.title);
    for (const poster of document.querySelectorAll('picture source[media]')) {
      poster.media = playing ? 'not all' : 'all';
    }
    document.dispatchEvent(new Event('motionchange'));
  }
  let playing = true;
  try { playing = sessionStorage.getItem('watch-motion') !== 'off'; } catch {}
  update(playing);
  toggle.hidden = false;
  toggle.addEventListener('click', () => {
    update(root.dataset.motion !== 'on');
    try { sessionStorage.setItem('watch-motion', root.dataset.motion); } catch {}
  });
  const features = document.getElementById('features');
  if (!features) return;
  const demo = features.querySelector('.resume-demo');
  if (demo && 'IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      demo.classList.toggle('offscreen', !entry.isIntersecting);
    }).observe(demo);
  }
  const [home, section] = document.querySelectorAll('.site-header nav a');
  function select(inFeatures) {
    const current = inFeatures ? section : home;
    if (current.hasAttribute('aria-current')) return;
    (inFeatures ? home : section).removeAttribute('aria-current');
    current.setAttribute('aria-current', inFeatures ? 'location' : 'page');
  }
  const check = () => select(features.getBoundingClientRect().top < innerHeight * .32);
  addEventListener('scroll', check, {passive:true});
  addEventListener('pageshow', check);
  addEventListener('resize', check);
  check();
})();
