(() => {
  const firefox = /Firefox\//i.test(navigator.userAgent);
  for (const group of document.querySelectorAll('.installs')) {
    const [chrome, mozilla] = group.querySelectorAll('a');
    const [primary, secondary] = firefox ? [mozilla, chrome] : [chrome, mozilla];
    group.prepend(primary);
    primary.className = 'button primary';
    primary.textContent = firefox ? 'Add to Firefox' : 'Add to Chrome';
    secondary.className = 'button secondary';
    secondary.textContent = firefox ? 'Chrome' : 'Firefox';
    secondary.setAttribute('aria-label', 'Add to ' + secondary.textContent);
    primary.dataset.browser = firefox ? 'firefox' : 'chrome';
    secondary.dataset.browser = firefox ? 'chrome' : 'firefox';
  }
})();
