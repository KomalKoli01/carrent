(() => {
  const screen = document.querySelector('#safar-intro');
  if (!screen) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const app = document.querySelector('#app');
  let closing = false;

  document.body.classList.add('intro-open');
  if (app) app.inert = true;

  const close = () => {
    if (closing) return;
    closing = true;
    clearTimeout(autoClose);
    screen.classList.add('is-leaving');
    document.body.classList.remove('intro-open');
    if (app) app.inert = false;
    setTimeout(() => screen.remove(), 350);
  };

  const autoClose = setTimeout(close, reducedMotion ? 1200 : 2800);
  screen.querySelectorAll('[data-intro-dismiss]').forEach(button => button.addEventListener('click', close));
  screen.addEventListener('keydown', event => {
    if (event.key === 'Escape') close();
  });
  screen.querySelector('[data-intro-dismiss]')?.focus();
})();
