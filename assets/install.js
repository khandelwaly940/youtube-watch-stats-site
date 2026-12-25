(() => {
  const firefox = /Firefox\//i.test(navigator.userAgent);
  for (const group of document.querySelectorAll('.installs')) {
    const [chrome, mozilla] = group.querySelectorAll('a');
    const pending = mozilla.pathname === '/support/';
    const [primary, secondary] = firefox ? [mozilla, chrome] : [chrome, mozilla];
    group.prepend(primary);
    primary.className = 'button primary';
    primary.textContent = firefox ? (pending ? 'Firefox availability' : 'Add to Firefox') : 'Add to Chrome';
    secondary.className = 'button secondary';
    secondary.textContent = firefox ? 'Chrome' : (pending ? 'Firefox info' : 'Firefox');
    secondary.setAttribute('aria-label', !firefox && pending ? secondary.textContent : 'Add to ' + secondary.textContent);
    primary.dataset.browser = firefox ? 'firefox' : 'chrome';
    secondary.dataset.browser = firefox ? 'chrome' : 'firefox';
  }
})();
