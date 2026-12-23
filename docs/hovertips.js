// Shows an element's title in a small bubble soon after the mouse is over it. The browser's own
// bubble takes about a second, so the title is set aside while the mouse is there.
const WAIT_MS = 80;

export function hoverTips() {
  const box = document.createElement('div');
  box.className = 'hovertip';
  box.popover = 'manual'; // above open windows too
  box.ariaHidden = 'true'; // screen readers have the title itself
  document.body.append(box);
  let on = null, text = '', timer;

  const hide = () => { clearTimeout(timer); if (box.matches(':popover-open')) box.hidePopover(); };
  const leave = () => {
    hide();
    if (on && !on.title) on.title = text; // unless the page has given it a new one
    on = null;
  };
  const show = () => {
    if (!on?.isConnected) return;
    box.textContent = text;
    box.showPopover();
    const r = on.getBoundingClientRect(), w = box.offsetWidth, h = box.offsetHeight, below = r.bottom + 8;
    box.style.left = Math.max(8, Math.min(document.documentElement.clientWidth - w - 8, r.left + r.width / 2 - w / 2)) + 'px';
    box.style.top = (below + h > innerHeight - 8 ? Math.max(8, r.top - h - 8) : below) + 'px';
  };
  document.addEventListener('pointerover', e => {
    if (e.pointerType !== 'mouse') return;
    if (on && !on.isConnected) leave();
    if (on?.contains(e.target) && !e.target.closest('[title]:not([title=""])')) return;
    const at = e.target.closest('[title]:not([title=""])');
    if (at === on && at) return;
    leave();
    if (!at) return;
    on = at;
    text = at.title;
    at.removeAttribute('title');
    timer = setTimeout(show, WAIT_MS);
  });
  document.documentElement.addEventListener('pointerleave', leave);
  document.addEventListener('pointerdown', hide, true);
  document.addEventListener('keydown', hide, true);
  addEventListener('scroll', hide, true);
}
