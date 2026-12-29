// Le geste de Toukar : on lance la photo vers le haut, elle atterrit sur l'écran.
(() => {
  const demo = document.querySelector('.demo');
  if (!demo) return;
  const card = demo.querySelector('.throw');
  const img = card.querySelector('img');
  const screen = demo.querySelector('.screen');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let photo = 1;
  let flying = false;
  let drag = null;
  let touched = false;

  const move = (x, y, s, ms, ease) => {
    card.style.transition = ms && !calm ? `transform ${ms}ms ${ease}` : 'none';
    card.style.transform = `translate(${x}px, ${y}px) scale(${s})`;
  };
  const home = () => move(0, 0, 1, 350, 'cubic-bezier(.2,1.4,.4,1)');

  function launch() {
    if (flying) return;
    flying = true;
    const now = new DOMMatrix(getComputedStyle(card).transform);
    const c = card.getBoundingClientRect();
    // La photo se pose au-dessus du texte « Arrivée sur l'ordinateur », jamais dessus.
    const s = screen.getBoundingClientRect();
    const top = s.top + screen.clientTop;
    const room = screen.querySelector('span').getBoundingClientRect().top - top;
    const gap = Math.max(8, room * 0.07);
    const x = now.e + (s.left + s.width / 2) - (c.left + c.width / 2);
    const y = now.f + (top + room / 2) - (c.top + c.height / 2);
    move(x, y, (room - gap * 2) / card.offsetHeight, 620, 'cubic-bezier(.16,1.12,.3,1)');
    setTimeout(() => demo.classList.add('landed'), calm ? 0 : 480);
    setTimeout(() => {
      demo.classList.remove('landed');
      card.style.transition = 'opacity .25s';
      card.style.opacity = 0;
      setTimeout(() => {
        photo = (photo % 3) + 1;
        img.src = `/a/photo-${photo}.svg`;
        move(0, 60, 0.8);
        card.getBoundingClientRect(); // la carte repart du téléphone
        card.style.opacity = 1;
        home();
        flying = false;
      }, 260);
    }, 2300);
  }

  card.addEventListener('pointerdown', (e) => {
    touched = true;
    if (flying) return;
    drag = { x: e.clientX, y: e.clientY, last: e.clientY, at: e.timeStamp, speed: 0, moved: false };
    card.setPointerCapture(e.pointerId);
  });
  card.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const dt = Math.max(1, e.timeStamp - drag.at);
    drag.speed = (drag.last - e.clientY) / dt;
    drag.last = e.clientY;
    drag.at = e.timeStamp;
    const dx = e.clientX - drag.x;
    const dy = e.clientY - drag.y;
    if (Math.hypot(dx, dy) > 6) drag.moved = true;
    move(dx, Math.min(dy, 30), 1);
  });
  const end = (e) => {
    if (!drag) return;
    const up = drag.y - e.clientY;
    const go = up > 90 || (up > 20 && drag.speed > 0.4);
    const moved = drag.moved;
    drag = null;
    if (go) launch();
    else if (moved) home();
  };
  card.addEventListener('pointerup', end);
  card.addEventListener('pointercancel', () => { if (drag) { drag = null; home(); } });
  card.addEventListener('dragstart', (e) => e.preventDefault());
  // Clavier, lecteur d'écran, ou simple clic.
  card.addEventListener('click', () => { if (card.style.transform === '' || /translate\(0px, 0px\)/.test(card.style.transform)) launch(); });

  // Une première fois toute seule, pour montrer le geste.
  if (!calm) setTimeout(() => { if (!touched) launch(); }, 1400);
})();
