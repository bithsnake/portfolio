import {
  AfterViewInit,
  Directive,
  ElementRef,
  Inject,
  NgZone,
  OnDestroy,
  PLATFORM_ID,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

const GRID = 24; // blocks per side once fully pixelated
const PIXELATE_END = 0.3; // share of the scroll range spent pixelating
const FALL_HEIGHTS = 2.2; // how far blocks fall, in image heights

/**
 * Put on a wrapper around an <img>: as the page scrolls, the image turns
 * into large pixels which then rain down out of the frame. It is driven by
 * scroll position rather than time, so scrolling back up rebuilds it.
 *
 * The <img> stays in the DOM (server render, alt text, layout); the canvas
 * is only laid over it in browsers that can run the effect.
 */
@Directive({ selector: '[pixelRain]' })
export class PixelRainDirective implements AfterViewInit, OnDestroy {
  private canvas?: HTMLCanvasElement;
  private ctx?: CanvasRenderingContext2D;
  private img?: HTMLImageElement;
  private colors: string[] = [];
  private seeds: number[] = [];
  private small?: HTMLCanvasElement;
  private frame = 0;
  private startScroll = 0;
  private range = 1;
  private lastProgress = -1;

  constructor(
    private el: ElementRef<HTMLElement>,
    private zone: NgZone,
    @Inject(PLATFORM_ID) private platformId: object,
  ) {}

  ngAfterViewInit(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const img = this.el.nativeElement.querySelector('img');
    if (!img) return;
    this.img = img;
    const start = () => this.zone.runOutsideAngular(() => this.setup());
    if (img.complete && img.naturalWidth) start();
    else img.addEventListener('load', start, { once: true });
  }

  ngOnDestroy(): void {
    if (!this.canvas) return; // never set up (server render, reduced motion)
    window.removeEventListener('scroll', this.schedule);
    window.removeEventListener('resize', this.onResize);
    cancelAnimationFrame(this.frame);
    this.canvas?.remove();
  }

  private setup(): void {
    const img = this.img!;
    // One sample per block: these colours are what falls.
    const sample = document.createElement('canvas');
    sample.width = sample.height = GRID;
    const sctx = sample.getContext('2d', { willReadFrequently: true });
    if (!sctx) return;
    sctx.drawImage(img, ...this.crop(), 0, 0, GRID, GRID);
    const data = sctx.getImageData(0, 0, GRID, GRID).data;
    for (let i = 0; i < GRID * GRID; i++) {
      this.colors.push(`rgb(${data[i * 4]},${data[i * 4 + 1]},${data[i * 4 + 2]})`);
      // Stable pseudo-random per block, so the rain looks the same each pass.
      this.seeds.push(((Math.sin(i * 12.9898) * 43758.5453) % 1 + 1) % 1);
    }

    this.small = document.createElement('canvas');
    this.canvas = document.createElement('canvas');
    this.canvas.setAttribute('aria-hidden', 'true');
    Object.assign(this.canvas.style, {
      position: 'absolute',
      left: '0',
      top: '0',
      pointerEvents: 'none',
      zIndex: '2',
    });
    this.ctx = this.canvas.getContext('2d') ?? undefined;
    if (!this.ctx) return;
    this.el.nativeElement.appendChild(this.canvas);
    this.el.nativeElement.classList.add('pixel-rain-on');

    this.onResize();
    window.addEventListener('scroll', this.schedule, { passive: true });
    window.addEventListener('resize', this.onResize);
  }

  private onResize = (): void => {
    const img = this.img!;
    const w = img.clientWidth;
    const h = img.clientHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const canvas = this.canvas!;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * (1 + FALL_HEIGHTS) * dpr);
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h * (1 + FALL_HEIGHTS)}px`;
    this.ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Start once the image reaches the middle of the screen (or right away if
    // it already sits above that), and finish over about one image height.
    const docTop = img.getBoundingClientRect().top + window.scrollY;
    this.startScroll = Math.max(0, docTop - window.innerHeight * 0.45);
    this.range = h * 1.3;
    this.lastProgress = -1;
    this.draw();
  };

  /** Source rectangle matching CSS object-fit: cover, so the canvas shows
   *  exactly what the <img> shows instead of a stretched photo. */
  private crop(): [number, number, number, number] {
    const img = this.img!;
    const scale = Math.max(img.clientWidth / img.naturalWidth, img.clientHeight / img.naturalHeight);
    const sw = img.clientWidth / scale;
    const sh = img.clientHeight / scale;
    return [(img.naturalWidth - sw) / 2, (img.naturalHeight - sh) / 2, sw, sh];
  }

  private schedule = (): void => {
    cancelAnimationFrame(this.frame);
    this.frame = requestAnimationFrame(() => this.draw());
  };

  private draw(): void {
    const p = Math.min(1, Math.max(0, (window.scrollY - this.startScroll) / this.range));
    if (p === this.lastProgress) return;
    this.lastProgress = p;

    const ctx = this.ctx!;
    const img = this.img!;
    const w = img.clientWidth;
    const h = img.clientHeight;
    ctx.clearRect(0, 0, w, h * (1 + FALL_HEIGHTS));

    if (p < PIXELATE_END) {
      // Pixelate: shrink the photo to fewer and fewer blocks, then scale it
      // back up without smoothing. At p = 0 this is the photo itself.
      const t = p / PIXELATE_END;
      if (t === 0) {
        ctx.save();
        ctx.beginPath();
        ctx.roundRect(0, 0, w, h, 20);
        ctx.clip();
        ctx.drawImage(img, ...this.crop(), 0, 0, w, h);
        ctx.restore();
        return;
      }
      const blocks = Math.max(GRID, Math.round(w * (1 - t) ** 3 + GRID));
      const small = this.small!;
      small.width = small.height = blocks;
      const sctx = small.getContext('2d')!;
      sctx.drawImage(img, ...this.crop(), 0, 0, blocks, blocks);
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(0, 0, w, h, 20);
      ctx.clip();
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(small, 0, 0, w, h);
      ctx.restore();
      return;
    }

    // Rain: bottom rows let go first, each block on its own slight delay,
    // and falls with gravity while fading out.
    const t = (p - PIXELATE_END) / (1 - PIXELATE_END);
    const cw = w / GRID;
    const ch = h / GRID;
    const fall = h * FALL_HEIGHTS;
    for (let row = 0; row < GRID; row++) {
      for (let col = 0; col < GRID; col++) {
        const i = row * GRID + col;
        const delay = (1 - row / (GRID - 1)) * 0.45 + this.seeds[i] * 0.3;
        const local = Math.min(1, Math.max(0, (t - delay) / (1 - delay)));
        const alpha = 1 - local ** 0.9;
        if (alpha <= 0) continue;
        const gap = local > 0 ? 1 : 0;
        ctx.globalAlpha = alpha;
        ctx.fillStyle = this.colors[i];
        ctx.fillRect(
          col * cw + (this.seeds[i] - 0.5) * local * cw * 2,
          row * ch + local * local * fall,
          cw - gap,
          ch - gap,
        );
      }
    }
    ctx.globalAlpha = 1;
  }
}
