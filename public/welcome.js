(() => {
  const key = 'yallpass_welcome_acknowledged';
  const app = document.getElementById('app');
  const dialog = document.getElementById('welcome-dialog');
  const button = document.getElementById('welcome-acknowledge');
  let acknowledged = false;
  try {
    acknowledged = localStorage.getItem(key) === 'true';
  } catch {
    // The dialog still works for this page when storage is unavailable.
  }

  if (acknowledged) {
    app.inert = false;
    return;
  }

  const previousFocus = document.activeElement;
  document.documentElement.classList.add('welcome-open');
  dialog.showModal();
  button.focus();

  // Native dialogs can be closed with Escape unless cancel is prevented.
  dialog.addEventListener('cancel', event => event.preventDefault());
  dialog.addEventListener('keydown', event => {
    if (event.key === 'Tab') {
      event.preventDefault();
      button.focus();
    }
  });
  button.addEventListener(
    'click',
    () => {
      try {
        localStorage.setItem(key, 'true');
      } catch {
        // Acknowledgment lasts until this page is reloaded.
      }
      dialog.close();
      app.inert = false;
      document.documentElement.classList.remove('welcome-open');
      const target =
        previousFocus instanceof HTMLElement && previousFocus !== document.body
          ? previousFocus
          : app.querySelector('h1');
      if (target instanceof HTMLElement) target.focus({ preventScroll: true });
    },
    { once: true }
  );
})();
