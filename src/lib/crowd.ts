/**
 * The crowd: a few thousand dots that follow simple rules.
 * "orbit" sends most of them one way round and a stubborn few the other.
 * Stages 0-4 are the five steps of the approach.
 */
export type Formation = "orbit" | 0 | 1 | 2 | 3 | 4;
type Options = { formation: Formation; count: number; colour: string; accent: string; animate: boolean };

const TAU = Math.PI * 2;
/** Repeatable per-dot randomness, worked out once: it is read several times per
 *  dot per frame. */
const MAX = 4096, KINDS = 9;
const table = Float32Array.from({ length: MAX * KINDS }, (_, n) => {
  const v = Math.sin(Math.floor(n / KINDS) * 127.1 + (n % KINDS) * 311.7) * 43758.5453;
  return v - Math.floor(v);
});
const rnd = (i: number, k: number) => table[(i % MAX) * KINDS + k]!;

/** Where dot `i` of `n` wants to be, in a 1x1 square centred on 0,0. */
export function place(stage: 0 | 1 | 2 | 3 | 4, i: number, n: number, t: number): [number, number] {
  const a = rnd(i, 1), b = rnd(i, 2);
  if (stage === 0) return [(a - 0.5) * 1.25 + Math.sin(t * 0.3 + a * TAU) * 0.03, (b - 0.5) * 1.05 + Math.cos(t * 0.27 + b * TAU) * 0.03];
  if (stage === 1) { // an orderly sample
    const cols = Math.ceil(Math.sqrt(n));
    return [((i % cols) / (cols - 1) - 0.5) * 0.92, (Math.floor(i / cols) / (cols - 1) - 0.5) * 0.92];
  }
  if (stage === 2) { // groups emerge
    const [cx, cy, r] = ([[-0.28, -0.2, 0.2], [0.26, -0.27, 0.14], [0.2, 0.2, 0.25], [-0.3, 0.3, 0.12]] as const)[i % 9 < 3 ? 0 : i % 9 < 5 ? 1 : i % 9 < 8 ? 2 : 3];
    const angle = a * TAU + t * 0.12, radius = Math.sqrt(b) * r;
    return [cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius];
  }
  if (stage === 3) { // someone looks at them: an eye
    const jitter = (b - 0.5) * 0.025;
    if (i % 5 < 3) {
      const x = a * 2 - 1, side = i % 2 ? 1 : -1;
      return [x * 0.52, side * (1 - x * x) * 0.29 + jitter];
    }
    const look = Math.sin(t * 0.6) * 0.07, r = i % 5 === 3 ? 0.17 + jitter : Math.sqrt(b) * 0.085;
    return [Math.cos(a * TAU) * r + look, Math.sin(a * TAU) * r];
  }
  // and something moves: an arrow
  if (i % 5 < 2) { const along = a * 0.78 - 0.42, across = (b - 0.5) * 0.13; return [along * 0.8 + across * 0.7, -along * 0.8 + across * 0.7]; }
  const w = 0.13;
  return i % 2 ? [0.42 - a * 0.6, -0.42 + b * w] : [0.42 - b * w, -0.42 + a * 0.6];
}

export class Crowd {
  formation: Formation;
  private ctx: CanvasRenderingContext2D;
  private x: Float32Array; private y: Float32Array; private vx: Float32Array; private vy: Float32Array;
  private w = 0; private h = 0; private frame = 0; private last = 0; private t = 0;
  private pointer = { x: -1e4, y: -1e4 };
  private placed = false;

  constructor(private canvas: HTMLCanvasElement, private o: Options) {
    this.ctx = canvas.getContext("2d")!;
    this.formation = o.formation;
    this.x = new Float32Array(o.count); this.y = new Float32Array(o.count);
    this.vx = new Float32Array(o.count); this.vy = new Float32Array(o.count);
  }

  resize() {
    const box = this.canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    this.w = box.width; this.h = box.height;
    this.canvas.width = Math.round(box.width * dpr); this.canvas.height = Math.round(box.height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.settle();
  }
  point(clientX: number, clientY: number) {
    const box = this.canvas.getBoundingClientRect();
    this.pointer.x = clientX - box.left; this.pointer.y = clientY - box.top;
  }
  leave() { this.pointer.x = this.pointer.y = -1e4; }
  setFormation(f: Formation) { this.formation = f; if (!this.o.animate) this.settle(); }

  /** Put every dot where it belongs and draw one still frame. */
  private settle() {
    for (let i = 0; i < this.o.count; i++) { const [x, y] = this.target(i); this.x[i] = x; this.y[i] = y; }
    this.placed = true;
    this.draw();
  }
  start() {
    if (!this.o.animate || this.frame) return;
    this.last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min((now - this.last) / 16.67, 3);
      this.last = now; this.t += dt / 60;
      this.step(dt); this.draw();
      this.frame = requestAnimationFrame(tick);
    };
    this.frame = requestAnimationFrame(tick);
  }
  stop() { cancelAnimationFrame(this.frame); this.frame = 0; }

  private contrarian(i: number) { return i % 23 === 0; }

  private target(i: number): [number, number] {
    if (this.formation === "orbit") {
      const ring = Math.floor(Math.sqrt(rnd(i, 3)) * 11) + 1;
      const r = (ring + (rnd(i, 4) - 0.5) * 0.85 * rnd(i, 5)) / 11;
      const direction = this.contrarian(i) ? -1.7 : 1;
      const angle = rnd(i, 6) * TAU + direction * this.t * (0.05 + 0.09 / ring);
      const wobble = 1 + Math.sin(angle * 3 + ring) * 0.035;
      const rx = Math.max(this.w * 0.66, 420) * r * wobble;
      return [this.w / 2 + Math.cos(angle) * rx, this.h * 0.56 + Math.sin(angle) * Math.min(rx * 0.36, this.h * 0.62 * r)];
    }
    const [px, py] = place(this.formation, i, this.o.count, this.t);
    const size = Math.min(this.w, this.h) * 0.94;
    return [this.w / 2 + px * size, this.h / 2 + py * size];
  }

  private step(dt: number) {
    const pull = this.formation === "orbit" ? 0.02 : 0.014;
    const damp = Math.pow(0.86, dt);
    const reach = 120, reach2 = reach * reach;
    for (let i = 0; i < this.o.count; i++) {
      const [tx, ty] = this.target(i);
      const lag = 0.6 + rnd(i, 7) * 0.8;
      let ax = (tx - this.x[i]!) * pull * lag, ay = (ty - this.y[i]!) * pull * lag;
      const dx = this.x[i]! - this.pointer.x, dy = this.y[i]! - this.pointer.y, d2 = dx * dx + dy * dy;
      if (d2 < reach2) {
        const d = Math.sqrt(d2) || 1, push = (1 - d / reach) * 2.6 * (this.contrarian(i) ? -0.5 : 1);
        ax += (dx / d) * push; ay += (dy / d) * push;
      }
      this.vx[i] = (this.vx[i]! + ax * dt) * damp; this.vy[i] = (this.vy[i]! + ay * dt) * damp;
      this.x[i] = this.x[i]! + this.vx[i]! * dt; this.y[i] = this.y[i]! + this.vy[i]! * dt;
    }
  }

  private draw() {
    if (!this.placed) return;
    const { ctx } = this;
    ctx.clearRect(0, 0, this.w, this.h);
    const orbit = this.formation === "orbit";
    for (const accent of [false, true]) {
      ctx.fillStyle = accent ? this.o.accent : this.o.colour;
      for (let i = 0; i < this.o.count; i++) {
        const chosen = orbit ? this.contrarian(i) : i % 11 === 0;
        if (chosen !== accent) continue;
        const near = orbit ? 0.7 + (this.y[i]! / this.h) * 1.1 : 1;
        const s = (accent ? 5 : 1.8 + rnd(i, 8) * 1.7) * near;
        ctx.fillRect(this.x[i]! - s / 2, this.y[i]! - s / 2, s, s);
      }
    }
  }
}
