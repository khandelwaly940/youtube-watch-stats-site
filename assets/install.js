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
    if (!firefoxUrl && !firefox && !hero) continue;
    const link = document.createElement('a');
    link.href = firefoxUrl || '/support/#firefox';
    if (!firefoxUrl) link.setAttribute('aria-label', 'Firefox availability and requirements');
    link.rel = 'noreferrer';
    link.className = other.className;
    if (!firefox) link.textContent = hero ? 'Firefox' : 'Try on Firefox instead';
    else if (!firefoxUrl) link.textContent = 'Firefox availability';
    else link.textContent = hero ? 'Add to Firefox' : 'View in Firefox Add-ons';
    other.replaceWith(link);
  }
})();
