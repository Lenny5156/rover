/** Reveal obfuscated mailto links (reversed base64 in data-mail). */

function decodeMail(token: string): string {
  try {
    return atob(token).split('').reverse().join('');
  } catch {
    return '';
  }
}

function reveal(anchor: HTMLAnchorElement) {
  const token = anchor.dataset.mail;
  if (!token) return;

  const address = decodeMail(token);
  if (!address || !address.includes('@')) return;

  anchor.href = `mailto:${address}`;
  anchor.textContent = address;
  delete anchor.dataset.mail;
  anchor.removeAttribute('aria-label');
}

function bind(anchor: HTMLAnchorElement) {
  anchor.addEventListener(
    'click',
    (event) => {
      if (!anchor.dataset.mail) return;
      event.preventDefault();
      reveal(anchor);
      window.location.href = anchor.href;
    },
    { once: true },
  );
}

document.querySelectorAll<HTMLAnchorElement>('a[data-mail]').forEach(bind);
