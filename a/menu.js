// Les listes du haut (langue, menu) se ferment au clic ailleurs, avec Échap, ou quand l'autre s'ouvre.
(() => {
  const lists = [...document.querySelectorAll('.langs')];
  const close = (except) => lists.forEach((d) => { if (d !== except) d.open = false; });
  document.addEventListener('pointerdown', (e) => close(e.target.closest('.langs')));
  document.addEventListener('focusin', (e) => close(e.target.closest('.langs')));
  document.addEventListener('keydown', (e) => {
    const open = e.key === 'Escape' && lists.find((d) => d.open);
    if (open) { open.open = false; open.querySelector('summary').focus(); }
  });
  addEventListener('pageshow', () => close()); // retour en arrière dans le navigateur
})();
