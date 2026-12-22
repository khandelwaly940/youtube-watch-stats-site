(() => {
  // Set only after verifying the published AMO listing.
  const firefoxUrl = '';
  const firefox = /Firefox\//i.test(navigator.userAgent);
  for (const group of document.querySelectorAll('.installs')) {
    const hero = group.closest('.hero');
    const chrome = group.querySelector('a');
    const other = group.querySelector('.alternate');
    if (firefox) {
      chrome.textContent = hero ? 'Chrome' : 'Try on Chrome instead';
      chrome.className = 'alternate';
      group.prepend(other);
      other.className = 'button primary';
    }
    if (!firefoxUrl) {
      if (firefox) {
        other.textContent = 'Firefox · Coming soon';
        other.classList.add('pending');
      }
      if (firefox || !hero) continue;
    }
    const link = document.createElement('a');
    link.href = firefoxUrl || '/support/#firefox';
    if (!firefoxUrl) link.setAttribute('aria-label', 'Firefox availability and requirements');
    link.rel = 'noreferrer';
    link.className = other.className;
    link.textContent = !firefox ? (hero ? 'Firefox' : 'Try on Firefox instead')
      : group.closest('.final-cta') ? 'View in Firefox Add-ons' : 'Add to Firefox';
    other.replaceWith(link);
  }
})();
