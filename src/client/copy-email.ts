import { byId } from './dom';

// Copy the email address, for visitors who do not use Gmail.
export function initCopyEmail(): void {
  const button = byId<HTMLButtonElement>('copy-email');
  if (!navigator.clipboard) return;
  button.hidden = false;
  button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(button.dataset.email ?? '');
      button.textContent = 'Copied';
    } catch {
      button.textContent = 'Copy failed, select the address';
    }
    setTimeout(() => (button.textContent = 'Copy Email'), 2500);
  });
}
