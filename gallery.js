// Keep direct links to the original PNGs for browsers without dialogs and modified clicks.
(() => {
  const dialog = document.querySelector('.picture-viewer');
  if (!dialog?.showModal) return;

  const frame = dialog.querySelector('[aria-live]');
  let pictures, current;

  function show(index) {
    current = (index + pictures.length) % pictures.length;
    const image = pictures[current].cloneNode();
    image.loading = 'eager';
    frame.replaceChildren(image);
  }

  document.querySelectorAll('[data-gallery]').forEach(gallery => {
    const images = gallery.querySelectorAll('a img');
    images.forEach((image, index) => {
      const link = image.closest('a');
      link.setAttribute('aria-haspopup', 'dialog');
      link.addEventListener('click', event => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        pictures = images;
        dialog.setAttribute('aria-label', gallery.dataset.gallery);
        dialog.classList.toggle('pixel-art', gallery.classList.contains('outtakes'));
        show(index);
        dialog.showModal();
      });
    });
  });

  dialog.querySelectorAll('[data-step]').forEach(button => {
    button.addEventListener('click', () => show(current + Number(button.dataset.step)));
  });
  dialog.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') show(current - 1);
    if (event.key === 'ArrowRight') show(current + 1);
  });
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
})();
