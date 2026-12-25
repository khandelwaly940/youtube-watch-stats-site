(() => {
  const copy = document.getElementById('copy-email');
  const address = document.getElementById('contact-address');
  const result = document.getElementById('copy-result');
  copy.hidden = false;
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(address.textContent.trim());
      result.textContent = 'Email copied.';
    } catch {
      result.textContent = 'Select the address above and copy it manually.';
      window.getSelection()?.selectAllChildren(address);
    }
  });
})();
