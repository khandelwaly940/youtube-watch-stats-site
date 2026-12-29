(() => {
  if (!/Firefox\//i.test(navigator.userAgent)) return;
  for (const group of document.querySelectorAll('.installs')) {
    const chrome = group.querySelector('[data-browser="chrome"]');
    const firefox = group.querySelector('[data-browser="firefox"]');
    if (!chrome || !firefox) continue;
    group.prepend(firefox);
    firefox.className = 'button primary';
    firefox.textContent = 'Firefox · Coming soon';
    chrome.className = 'button secondary';
    chrome.textContent = 'Chrome v2.5';
    chrome.setAttribute('aria-label', 'Chrome Web Store');
  }
})();
