/**
 * Telegram for iOS where the chat list folds under two fingers: channels become one row, groups become another one, people stay in sight.
 * Spread the fingers, and the list is as it was. A tap opens a stack in its place.
 */
import { settled } from './glass';
import { ICONS } from './icons';
import { ChatList, TOP } from './list';
import { clamp, Scroller, Tracker } from './motion';
import { el, screen } from './screen';

const W = 402, H = 874, FOOT = 96;
if (/iPhone|iPad|Macintosh/.test(navigator.userAgent)) document.body.classList.add('apple');
const phone = document.getElementById('phone')!, bare = new URLSearchParams(location.search).has('bare');
const WAY = 190;                                   // pt between the fingers for the whole fold

let list: ChatList;
const scroll = new Scroller();

async function start() {
  await document.fonts.ready;
  list = new ChatList(screen(phone));
  el('island', phone); el('clock', phone, '14:24'); el('system', phone, ICONS.system);
  listen(); fit(); wake();
  Object.assign(window, { __settled: settled, __scene: { list, scroll, get running() { return running; } }, __ready: true });
}

function frame(dt: number) {
  list.step(dt);
  scroll.max = Math.max(0, list.height - (H - TOP - FOOT));
  scroll.step(dt);
  if (scroll.resting && scroll.value > scroll.max) { scroll.grab(); scroll.release(0); }
  list.scroll = scroll.value;
  list.draw();
}

// ---------- gestures ----------
type Finger = { x: number; y: number };
const fingers = new Map<number, Finger>();
let mode: 'idle' | 'tap' | 'scroll' | 'pinch' = 'idle', from = { x: 0, y: 0 }, last = 0, wide = 0, base = 0, folded = false;
const track = new Tracker(), local = (e: PointerEvent): Finger => { const b = phone.getBoundingClientRect(), k = b.width / W; return { x: (e.clientX - b.left) / k, y: (e.clientY - b.top) / k }; };
const span = () => { const [a, b] = [...fingers.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };

function listen() {
  phone.addEventListener('pointerdown', (e) => {
    const p = local(e);
    phone.setPointerCapture(e.pointerId);
    fingers.set(e.pointerId, p);
    if (fingers.size === 1) {
      if (p.y < 156 || p.y > 790) return;
      mode = 'tap'; from = p; last = p.y; track.reset(p.y, performance.now()); scroll.grab();
    } else if (fingers.size === 2 && mode !== 'idle') {
      if (mode === 'scroll' || mode === 'tap') scroll.release(0);
      mode = 'pinch'; wide = span(); base = list.fold.value; folded = base > 0.5;
      for (const s of list.stacks) s.open.to(0);
      track.reset(base, performance.now());
    }
    wake();
  });
  phone.addEventListener('pointermove', (e) => {
    if (!fingers.has(e.pointerId)) return;
    const p = local(e);
    fingers.set(e.pointerId, p);
    if (mode === 'pinch' && fingers.size > 1) {
      const v = base + (wide - span()) / WAY, soft = (d: number) => 0.16 * (1 - 1 / (d * 2.4 + 1));
      list.fold.set(v < 0 ? -soft(-v) * 0.2 : v > 1 ? 1 + soft(v - 1) * 0.4 : v);
      track.push(list.fold.value, performance.now());
      if (list.fold.value > 0.5 !== folded) { folded = !folded; navigator.vibrate?.(10); }
    } else if (mode === 'tap' && Math.hypot(p.x - from.x, p.y - from.y) > 8) mode = 'scroll';
    if (mode === 'scroll') { track.push(p.y, performance.now()); scroll.drag(last - p.y); }
    last = p.y;
    wake();
  });
  const finish = (e: PointerEvent) => {
    if (!fingers.delete(e.pointerId)) return;
    if (mode === 'pinch') { settle(track.velocity(performance.now())); mode = 'idle'; } else if (mode === 'scroll' && !fingers.size) { scroll.release(-track.velocity(performance.now())); mode = 'idle'; } else if (mode === 'tap') {
      scroll.release(0); mode = 'idle';
      const { stack } = list.under(from.y - TOP + scroll.value);
      if (stack) { const open = stack.open.target ? 0 : 1; for (const s of list.stacks) s.open.to(s === stack ? open : 0); navigator.vibrate?.(6); }
    }
    wake();
  };
  phone.addEventListener('pointerup', finish);
  phone.addEventListener('pointercancel', finish);
  // Two fingers on a trackpad, or Ctrl and the wheel.
  let wait = 0;
  phone.addEventListener('wheel', (e) => {
    e.preventDefault();
    if (!e.ctrlKey) { scroll.grab(); scroll.drag(e.deltaY); scroll.release(0); wake(); return; }
    for (const s of list.stacks) s.open.to(0);
    list.fold.set(clamp(list.fold.value + clamp(e.deltaY, -40, 40) / 160));
    clearTimeout(wait); wait = window.setTimeout(() => { settle(0); wake(); }, 90);
    wake();
  }, { passive: false });
}
/** The fingers are gone: the list goes to the nearer end, a quick movement decides by itself. */
function settle(velocity: number) {
  const v = list.fold.value;
  list.fold.velocity = clamp(velocity, -7, 7);
  list.fold.to(v + velocity * 0.12 > 0.5 ? 1 : 0);
}

// ---------- the loop runs only while something moves ----------
let running = false, before = 0;
function wake() {
  if (running || !list) return;
  running = true; before = 0;
  requestAnimationFrame(loop);
}
function loop(now: number) {
  frame(before ? Math.min((now - before) / 1000, 1 / 24) : 1 / 60);
  before = now;
  if (fingers.size || !list.resting || !scroll.resting) requestAnimationFrame(loop); else running = false;
}

/** On a computer - a phone in a frame, on a phone - the whole screen. */
function fit() {
  const w = innerWidth, h = innerHeight, framed = !bare && w > 520, k = bare ? 1 : framed ? Math.min(1.15, (h - 60) / (H + 24)) : Math.min(w / W, h / H);
  document.body.classList.toggle('framed', framed);
  document.body.classList.toggle('film', bare);          // recording without a graphics card: the blur needs a page to the right of the screen
  phone.style.transform = k === 1 ? '' : `scale(${k})`;
  if (bare) phone.style.cssText = 'left:0;top:0;margin:0';
}
addEventListener('contextmenu', (e) => e.preventDefault());
addEventListener('resize', () => { fit(); wake(); });
start();
