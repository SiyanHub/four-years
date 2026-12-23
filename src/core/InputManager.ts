import { clamp } from './types';
export type Gesture = {
  kind: 'down' | 'move' | 'up' | 'wheel' | 'key';
  x: number;
  y: number;
  px: number;
  py: number;
  dx: number;
  dy: number;
  speed: number;
  key: string;
  held: boolean;
};
export class InputManager {
  x = 720;
  y = 405;
  nx = 0;
  ny = 0;
  isDown = false;
  touch = false;
  holdDuration = 0;
  speed = 0;
  constructor(canvas: HTMLCanvasElement, send: (e: Gesture) => void, unlock: () => void) {
    let active: number | null = null,
      last = 0;
    const point = (e: PointerEvent | WheelEvent) => {
      const r = canvas.getBoundingClientRect();
      return [((e.clientX - r.left) * 1440) / r.width, ((e.clientY - r.top) * 810) / r.height];
    };
    const emit = (kind: Gesture['kind'], x: number, y: number, key = '', wheel = 0) => {
      const px = this.x,
        py = this.y,
        now = performance.now();
      this.speed = Math.hypot(x - px, y - py) / Math.max(0.012, (now - last) / 1000);
      last = now;
      this.x = x;
      this.y = y;
      this.nx = clamp(x / 1440) - 0.5;
      this.ny = clamp(y / 810) - 0.5;
      send({
        kind,
        x,
        y,
        px,
        py,
        dx: x - px,
        dy: kind === 'wheel' ? wheel : y - py,
        speed: this.speed,
        key,
        held: this.isDown,
      });
    };
    canvas.addEventListener('pointerdown', (e) => {
      if (active !== null) return;
      e.preventDefault();
      unlock();
      canvas.focus({ preventScroll: true });
      active = e.pointerId;
      canvas.setPointerCapture(e.pointerId);
      this.isDown = true;
      this.touch = e.pointerType === 'touch';
      this.holdDuration = 0;
      const [x, y] = point(e);
      emit('down', x, y);
    });
    canvas.addEventListener('pointermove', (e) => {
      if (active !== null && e.pointerId !== active) return;
      const [x, y] = point(e);
      emit('move', x, y);
    });
    const release = (e: PointerEvent) => {
      if (e.pointerId !== active) return;
      const [x, y] = point(e);
      active = null;
      this.isDown = false;
      emit('up', x, y);
      this.holdDuration = 0;
    };
    canvas.addEventListener('pointerup', release);
    canvas.addEventListener('pointercancel', release);
    canvas.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault();
        unlock();
        const [x, y] = point(e);
        emit('wheel', x, y, '', e.deltaY);
      },
      { passive: false },
    );
    window.addEventListener('keydown', (e) => {
      if (
        e.ctrlKey ||
        e.metaKey ||
        e.altKey ||
        document.querySelector('dialog[open]') ||
        (e.target instanceof HTMLElement && /BUTTON|INPUT|SELECT/.test(e.target.tagName))
      )
        return;
      if (['Backspace', ' ', 'Enter', 'ArrowUp', 'ArrowDown'].includes(e.key)) {
        e.preventDefault();
        unlock();
        emit('key', this.x, this.y, e.key);
      }
    });
  }
  update(dt: number) {
    if (this.isDown) this.holdDuration += dt;
  }
}
