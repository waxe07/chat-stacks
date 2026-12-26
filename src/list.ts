/**
 * The chat list that can be folded: all channels become one row, all groups become another one, people stay where they are.
 * A stack stands in the place of its newest chat, so nothing jumps.
 */
import { CHATS, STACKS, type Chat, type Kind } from './chats';
import { clamp, lerp, part, smooth, Spring } from './motion';
import { el } from './screen';

export const ROW = 76, TOP = 160;
const HEAD = 38;                                   // pt: the title above an open stack
const PILE = [[-6, 0.8], [5, 0.667], [15, 0.533], [18, 0.42]];      // avatars in a stack: shift and size
const short = (n: number) => n < 1000 ? String(n) : `${(n / 1000).toFixed(1)}K`;

type Row = { chat: Chat; node: HTMLElement; text: HTMLElement[]; line: HTMLElement; back: HTMLElement; pic: HTMLElement; stack?: Stack; k: number; y: number };
type Stack = { kind: Kind; node: HTMLElement; name: HTMLElement; text: HTMLElement[]; line: HTMLElement; fold: HTMLElement; rows: Row[]; open: Spring; y: number; h: number };

function picture(parent: Element, c: Chat) {
  const n = el('pic', parent);
  if (c.picture) n.style.backgroundImage = `url(${c.picture})`;
  else { n.style.backgroundImage = `linear-gradient(${c.colors![0]},${c.colors![1]})`; n.textContent = c.name.split(' ').map((w) => w[0]).join(''); }
  return n;
}

export class ChatList {
  rows: Row[];
  stacks: Stack[];
  /** 0 - every chat has its row, 1 - folded. */
  readonly fold = new Spring(0, { stiffness: 210, damping: 25 });
  height = 0;
  scroll = 0;

  constructor(private root: HTMLElement) {
    this.stacks = STACKS.map(({ kind, name }) => {
      const all = CHATS.filter((c) => c.kind === kind), node = el('row stack', root), rest = all.length - 2;
      node.innerHTML = `<div class="name">${name}</div><div class="note">${all[0].name}, ${all[1].name}${rest > 0 ? ` and ${rest} more` : ''}</div><div class="when">${all[0].when}</div><div class="count">${short(all.reduce((a, c) => a + (c.unread ?? 0), 0))}</div><div class="line"></div><div class="fold"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#8d8e93" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"><path d="M5 15l7-7 7 7"/></svg></div>`;
      const q = (s: string) => node.querySelector<HTMLElement>(s)!;
      return { kind, node, name: q('.name'), text: [q('.note'), q('.when'), q('.count')], line: q('.line'), fold: q('.fold'), rows: [], open: new Spring(0, { stiffness: 200, damping: 25 }), y: 0, h: 0 };
    });
    this.rows = CHATS.map((chat) => {
      const node = el('row', root, `<div class="back"></div><div class="name">${chat.name}</div><div class="note">${chat.note}</div><div class="when">${chat.when}</div>${chat.unread ? `<div class="count${chat.kind === 'person' ? ' own' : ''}">${short(chat.unread)}</div>` : ''}<div class="line"></div>`);
      const stack = this.stacks.find((s) => s.kind === chat.kind), row: Row = { chat, node, text: [...node.querySelectorAll<HTMLElement>('.name,.note,.when,.count')], line: node.querySelector<HTMLElement>('.line')!, back: node.firstElementChild as HTMLElement, pic: picture(root, chat), stack, k: stack ? stack.rows.length : 0, y: 0 };
      stack?.rows.push(row);
      return row;
    });
    this.measure(); this.draw();
  }

  get resting() { return this.fold.resting && this.stacks.every((s) => s.open.resting); }
  step(dt: number) { this.fold.step(dt); for (const s of this.stacks) s.open.step(dt); }

  /** The rows of a stack go in one after another, the nearest first. */
  private inside(r: Row) { const n = r.stack!.rows.length, lag = 0.24 * (r.k - 1) / Math.max(1, n - 2); return smooth(part(this.fold.value, lag * 0.9, 0.76 + lag)); }

  private measure() {
    let y = 0;
    for (const r of this.rows) {
      const s = r.stack;
      if (!s) { r.y = y; y += ROW; continue; }
      const open = s.open.value;
      if (r.k === 0) {
        const head = HEAD * open;
        s.y = y; r.y = y + head; y += ROW + head;
        s.rows.forEach((m, j) => { if (j) m.y = s.y + head + j * ROW * open; });
        y += (s.rows.length - 1) * ROW * Math.max(0, open);
        s.h = y - s.y;
      } else if (open < 0.001) { r.y = y; y += ROW * (1 - this.inside(r)); }
    }
    this.height = y;
  }

  /** What is under this point of the list. */
  under(y: number): { stack?: Stack; head?: boolean } {
    if (this.fold.target !== 1) return {};
    const stack = this.stacks.find((s) => y >= s.y && y < s.y + (s.open.target ? HEAD : ROW));
    return { stack, head: !!stack?.open.target };
  }

  draw() {
    this.measure();
    const P = this.fold.value, top = TOP - this.scroll, px = (v: number) => v.toFixed(2);
    for (const r of this.rows) {
      const s = r.stack;
      if (!s) {
        const y = top + r.y;
        r.node.style.transform = `translateY(${px(y)}px)`; r.node.style.zIndex = '60';
        r.pic.style.transform = `translate(16px,${px(y + 8)}px)`; r.pic.style.zIndex = '61';
        continue;
      }
      const first = r.k === 0, open = s.open.value, wide = clamp(open), q = first ? smooth(P) : this.inside(r), [dx, size] = PILE[Math.min(r.k, 3)], pile = clamp(q, 0, 1.1) * (1 - open);
      const y = top + (first || open > 0.001 ? r.y : lerp(r.y, s.y, q)), k = lerp(1, size, pile), seen = first ? Math.max(1 - P * 2.1, wide * 2.2 - 1.2) : Math.max(1 - q * 1.7, wide * 2.2 - 1.2);
      r.node.style.transform = `translateY(${px(y)}px)`; r.node.style.zIndex = String(first ? 40 : 30 - r.k);
      r.pic.style.transform = `translate(${px(16 + dx * pile)}px,${px(y + 8)}px) scale(${k.toFixed(4)})`; r.pic.style.zIndex = String(50 - r.k);
      r.pic.style.opacity = r.k > 2 ? String(clamp(Math.max(1 - q * 1.3, wide * 3))) : '1';
      for (const t of r.text) t.style.opacity = String(clamp(seen));
      r.line.style.opacity = String(first ? clamp(1 - P + wide) : clamp(seen));
      r.back.style.opacity = first || seen > 0.02 ? '1' : '0';
    }
    for (const s of this.stacks) {
      const open = clamp(s.open.value), move = smooth(part(open, 0.3, 0.95)), on = clamp(P * 2.4 - 1.1);
      s.node.style.transform = `translateY(${px(top + s.y)}px)`; s.node.style.zIndex = '62'; s.node.style.opacity = String(on); s.node.style.visibility = on < 0.004 ? 'hidden' : '';
      s.name.style.transform = `translateX(${px(-70 * move)}px)`; s.name.style.color = `rgb(${[255, 255, 255].map((v, i) => Math.round(lerp(v, [141, 142, 147][i], move))).join(' ')})`;
      for (const t of s.text) t.style.opacity = String(clamp(1 - open * 3));
      s.line.style.opacity = String(clamp(1 - open * 2)); s.fold.style.opacity = String(clamp(open * 2 - 1));
    }
  }
}
