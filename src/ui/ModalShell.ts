import type { GameApp } from '../core/GameApp';
export class ModalShell {
  element: HTMLDialogElement;
  body: HTMLElement;
  private title: HTMLElement;
  constructor(private app: GameApp) {
    this.element = document.createElement('dialog');
    this.element.setAttribute('aria-labelledby', 'modal-title');
    this.element.innerHTML =
      '<header><h2 id="modal-title"></h2><button class="close" aria-label="合上这一页">×</button></header><div class="modalBody"></div>';
    document.getElementById('dialogs')!.append(this.element);
    this.title = this.element.querySelector('h2')!;
    this.body = this.element.querySelector('.modalBody')!;
    this.element.querySelector('button')!.onclick = () => this.close();
    this.element.addEventListener('cancel', () => {
      this.app.paused = false;
    });
    this.element.addEventListener('close', () => {
      this.app.paused = false;
      this.app.canvas.focus({ preventScroll: true });
    });
  }
  open(title: string, kind: string) {
    this.title.textContent = title;
    this.body.replaceChildren();
    this.element.dataset.kind = kind;
    this.app.paused = true;
    if (!this.element.open) this.element.showModal();
    this.element.scrollTop = 0;
    return this.body;
  }
  close() {
    if (this.element.open) this.element.close();
    this.app.paused = false;
  }
}
export function node<K extends keyof HTMLElementTagNameMap>(tag: K, text = '', cls = '') {
  const e = document.createElement(tag);
  if (text) e.textContent = text;
  if (cls) e.className = cls;
  return e;
}
export function action(title: string, fn: () => void, cls = '') {
  const b = node('button', title, cls);
  b.type = 'button';
  b.onclick = fn;
  return b;
}
