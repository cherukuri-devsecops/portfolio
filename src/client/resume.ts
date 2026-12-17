import { all } from './dom';

/** The "Resume" button opens a preview. Without JavaScript it links straight to the PDF. */
export function initResume(): void {
  const dialog = document.getElementById('resume-dialog') as HTMLDialogElement | null;
  if (!dialog) return;

  for (const link of all('[data-resume]')) {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      dialog.showModal();
    });
  }
  dialog.querySelector('[data-close]')!.addEventListener('click', () => dialog.close());
  // A click on the dimmed area outside the box closes it.
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) dialog.close();
  });
}
