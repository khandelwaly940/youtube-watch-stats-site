const cat = document.querySelector('.brewcat');
document.addEventListener('pointermove', event => {
  if (!cat || document.documentElement.dataset.motion === 'off') return;
  const box = cat.getBoundingClientRect();
  const offset = (event.clientX - box.left - box.width / 2) / 55;
  cat.style.setProperty('--look', Math.max(-4, Math.min(4, offset)) + 'px');
});
