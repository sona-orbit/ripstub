// Tickets on the page tear the way they do in the app: pull 45px or tap. The first one needs its holes punched.
document.querySelectorAll('.tickets li').forEach(li => {
  const stub = li.querySelector('.stub'), back = li.querySelector('.back'), holes = [...li.querySelectorAll('.holes i')];
  const total = +li.dataset.n, start = +li.dataset.got, word = stub.dataset.tear;
  let got = start, from = null, moved = false, left = null;
  const draw = () => {
    holes.forEach((h, k) => h.classList.toggle('on', k < got));
    stub.textContent = got < total ? `${got}/${total}` : word;
    stub.setAttribute('aria-label', li.querySelector('.face span').textContent + ': ' + stub.textContent);
  };
  const ready = () => got >= total;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const tear = focus => {
    stub.classList.remove('home'); stub.classList.add('off'); li.classList.add('torn');
    clearTimeout(left);
    left = setTimeout(() => { stub.hidden = true; back.hidden = false; if (focus) back.focus(); }, still ? 0 : 420);
    if (navigator.vibrate) navigator.vibrate(12);
  };
  const home = () => { stub.classList.add('home'); stub.style.removeProperty('--x'); stub.style.removeProperty('--r'); };
  stub.addEventListener('pointerdown', e => {
    if (e.button || li.classList.contains('torn')) return;
    from = { x: e.clientX, y: e.clientY }; moved = false; stub.classList.remove('home');
  });
  stub.addEventListener('pointermove', e => {
    if (!from || !ready()) return;
    const dx = e.clientX - from.x;
    if (!moved && Math.abs(dx) < 6) return;
    if (!moved) { moved = true; stub.setPointerCapture(e.pointerId); }
    const x = Math.max(0, dx);
    stub.style.setProperty('--x', x + 'px'); stub.style.setProperty('--r', x * .12 + 'deg');
    if (dx > 45) { from = null; tear(false); }
  });
  ['pointerup', 'pointercancel'].forEach(t => stub.addEventListener(t, () => { if (from) { from = null; home(); } }));
  stub.addEventListener('click', e => {
    if (li.classList.contains('torn') || (moved && e.detail)) { moved = false; return; }
    if (!ready()) { got++; draw(); } else tear(e.detail === 0);
  });
  back.addEventListener('click', () => {
    clearTimeout(left); back.hidden = true; stub.hidden = false; stub.classList.remove('off'); home();
    li.classList.remove('torn'); moved = false; if (total) got = total; draw(); stub.focus({ preventScroll: true });
  });
  draw();
});
