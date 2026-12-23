import type { GameApp } from '../core/GameApp';
import { LifeScrollRenderer } from '../ink/LifeScrollRenderer';
import { node, ModalShell } from './ModalShell';
export class TicketModal {
  private url = '';
  private revision = 0;
  private renderer: LifeScrollRenderer;
  constructor(
    private g: GameApp,
    private shell: ModalShell,
  ) {
    this.renderer = new LifeScrollRenderer(g.compositor.manifest);
    shell.element.addEventListener('close', () => this.release());
  }
  private release() {
    this.revision++;
    if (this.url) URL.revokeObjectURL(this.url);
    this.url = '';
  }
  open() {
    const s = this.g.state;
    if (!s.resolvedEnding) return;
    this.release();
    const version = this.revision,
      body = this.shell.open('人生水墨长卷', 'scroll');
    this.g.audio.sfx('ticketStamp');
    const canvas = this.renderer.render(s);
    const a = node('a', '下载 PNG　900 × 1600', 'download'),
      img = node('img');
    img.className = 'scroll-preview';
    img.alt = '本局四年轨迹、毕业插画与结局诗';
    a.download = '四年-' + s.resolvedEnding + '-' + s.scrollSerial + '.png';
    body.append(a, img);
    const assign = (blob: Blob | null) => {
      if (this.revision !== version || !this.shell.element.open) return;
      const href = blob ? (this.url = URL.createObjectURL(blob)) : canvas.toDataURL('image/png');
      img.src = href;
      a.href = href;
    };
    if (canvas.toBlob) canvas.toBlob(assign, 'image/png');
    else assign(null);
  }
}
