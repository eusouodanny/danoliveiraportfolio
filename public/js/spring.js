// Pequeno motor de molas (spring physics) — sem dependências.
export const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

const active = new Set();
const tickers = new Set();
let raf = 0;
let last = 0;

function loop(t) {
  const dt = Math.min(0.05, Math.max(0.001, (t - last) / 1000));
  last = t;
  for (const s of active) if (s._step(dt)) active.delete(s);
  for (const fn of tickers) fn(t);
  raf = active.size || tickers.size ? requestAnimationFrame(loop) : 0;
}
function wake() {
  if (!raf) {
    last = performance.now();
    raf = requestAnimationFrame(loop);
  }
}

/** Ticker contínuo (ex.: ondulação orgânica). Retorna função para remover. */
export function addTicker(fn) {
  tickers.add(fn);
  wake();
  return () => tickers.delete(fn);
}

export class Spring {
  /**
   * @param {number[]} initial valores iniciais
   * @param {{stiffness?:number, damping?:number, mass?:number, precision?:number, onUpdate:(x:number[])=>void}} opts
   */
  constructor(initial, { stiffness = 170, damping = 18, mass = 1, precision = 0.0005, onUpdate }) {
    this.x = [...initial];
    this.v = initial.map(() => 0);
    this.target = [...initial];
    this.k = stiffness;
    this.c = damping;
    this.m = mass;
    this.p = precision;
    this.onUpdate = onUpdate;
    onUpdate(this.x);
  }
  to(target, { stiffness, damping } = {}) {
    if (stiffness) this.k = stiffness;
    if (damping) this.c = damping;
    this.target = [...target];
    if (reducedMotion.matches) return this.jump(target);
    active.add(this);
    wake();
    return this;
  }
  jump(target = this.target) {
    this.target = [...target];
    this.x = [...target];
    this.v.fill(0);
    active.delete(this);
    this.onUpdate(this.x);
    return this;
  }
  kick(dv) {
    if (reducedMotion.matches) return this;
    dv.forEach((d, i) => { this.v[i] += d; });
    active.add(this);
    wake();
    return this;
  }
  _step(dt) {
    const steps = Math.ceil(dt / (1 / 240));
    const h = dt / steps;
    let rest = true;
    for (let s = 0; s < steps; s++) {
      for (let i = 0; i < this.x.length; i++) {
        const f = -this.k * (this.x[i] - this.target[i]) - this.c * this.v[i];
        this.v[i] += (f / this.m) * h;
        this.x[i] += this.v[i] * h;
      }
    }
    for (let i = 0; i < this.x.length; i++) {
      if (Math.abs(this.v[i]) > this.p * 10 || Math.abs(this.x[i] - this.target[i]) > this.p) { rest = false; break; }
    }
    if (rest) { this.x = [...this.target]; this.v.fill(0); }
    this.onUpdate(this.x);
    return rest;
  }
}

/** Indicador deslizante (pílula preta) para tablists/filtros. */
export function slidingIndicator(ind) {
  const spring = new Spring([0, 0], {
    stiffness: 320,
    damping: 26,
    onUpdate: ([x, w]) => {
      ind.style.transform = `translate3d(${x}px,0,0)`;
      ind.style.width = `${Math.max(0, w)}px`;
    },
  });
  let first = true;
  return (btn, { instant = false } = {}) => {
    if (!btn) return;
    const t = [btn.offsetLeft, btn.offsetWidth];
    if (first || instant) { spring.jump(t); first = false; } else spring.to(t);
  };
}
