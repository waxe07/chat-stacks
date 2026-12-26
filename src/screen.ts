/** The screen around the list: title, search, tab bar. Sizes for a 402 x 874 screen. */
import { Glass } from './glass';
import { TABS } from './tabs';

export const el = (cls: string, parent: Element, html = '') => {
  const node = document.createElement('div');
  node.className = cls; node.innerHTML = html;
  parent.append(node);
  return node;
};
const PANEL = { blur: 3.5, bezel: 14, thickness: 17, detail: 2, tint: 'rgb(72 72 72 / .5)', saturate: 1.15, shadow: 0.08 };
const panel = (parent: Element, x: number, y: number, w: number, h: number, more = {}) => new Glass(parent, { ...PANEL, ...more }).setShape({ x, y, w, h, r: h / 2 });
const put = (node: HTMLElement, x: number, y: number, w: number, h: number) => { node.style.transform = `translate(${x}px,${y}px)`; node.style.width = `${w}px`; node.style.height = `${h}px`; };
const PEN = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.900" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5H7a3 3 0 0 0-3 3v9a3 3 0 0 0 3 3h9a3 3 0 0 0 3-3v-4M10 14l1-3.500L18.500 3a1.800 1.800 0 0 1 2.500 2.500L13.500 13z"/></svg>';

export function screen(parent: Element) {
  const root = el('screen', parent), list = el('list', root);
  el('head', root, '<div class="big">Chats</div><div class="find">Search</div>');
  el('foot', root);
  panel(root, 16, 60, 62, 44); put(el('label edit', root, 'Edit'), 16, 60, 62, 44);
  panel(root, 342, 60, 44, 44); put(el('label', root, PEN), 342, 60, 44, 44);
  panel(root, 25, 791, 352, 62);
  const mark = el('mark', root);
  mark.style.cssText = 'width:86px;height:54px;border-radius:27px;background:#ffffff1c'; mark.style.transform = `translate(${29 + 2 * 86.3}px,795px)`;
  TABS.forEach(({ name, icon }, i) => { const t = el(`tab${i === 2 ? ' on' : ''}`, root, `${icon}<b>${name}</b>${i === 2 ? '<u>3</u>' : ''}`); t.style.transform = `translate(${29 + 86.3 * i + 1.6}px,791px)`; });
  return list;
}
