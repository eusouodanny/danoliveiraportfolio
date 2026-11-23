// Hero: forma preta com morphing, título por categoria, contador e seletor em pílula.
import { Spring, addTicker, reducedMotion, slidingIndicator } from './spring.js';

/*
  Formas em unidades de S (tamanho base). Vetor: [w, h, r0..r7, hx, hy, hw, hh, org]
  r0..r3 = raios horizontais (fração da largura) | r4..r7 = raios verticais (fração da altura)
  hx/hy = deslocamento do furo | hw/hh = tamanho do furo | org = intensidade da ondulação orgânica
*/
const SHAPES = {
  design:      [1.0, 1.0,  0.54, 0.46, 0.52, 0.48,  0.47, 0.55, 0.45, 0.53,  0.025, -0.02, 0.36, 0.36, 1],
  audiovisual: [1.5, 0.94, 0.135, 0.135, 0.135, 0.135, 0.215, 0.215, 0.215, 0.215, 0, -0.3, 0.9, 0.075, 0],
  fotografia:  [1.0, 1.0,  0.31, 0.31, 0.31, 0.31,  0.31, 0.31, 0.31, 0.31,  0, 0, 0.46, 0.46, 0],
  contato:     [1.62, 0.8, 0.247, 0.247, 0.247, 0.247, 0.5, 0.5, 0.5, 0.5,  0.41, 0, 0.6, 0.6, 0],
};
// Formas intermediárias da animação de entrada
const SEED   = [0.14, 0.14, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0, 0, 0, 0, 1];
const BLOB_A = [0.82, 0.92, 0.62, 0.38, 0.56, 0.44, 0.4, 0.6, 0.38, 0.62, 0.04, 0.03, 0.16, 0.16, 1.6];
const BLOB_B = [1.1, 0.94, 0.42, 0.58, 0.4, 0.6, 0.58, 0.42, 0.6, 0.4, -0.03, -0.02, 0.3, 0.3, 1.4];

const AUTOPLAY_MS = 3000;
const RESUME_MS = 7000;

export function initHero({ onSeeWorks, onStartProject } = {}) {
  const hero = document.querySelector('[data-hero]');
  if (!hero) return;
  const shape = hero.querySelector('[data-shape]');
  const hole = hero.querySelector('[data-hole]');
  const stage = hero.querySelector('[data-stage]');
  const panel = hero.querySelector('[data-panel]');
  const count = hero.querySelector('[data-count]');
  const tablist = hero.querySelector('[data-tabs]');
  const tabs = [...tablist.querySelectorAll('[role="tab"]')];
  const moveInd = slidingIndicator(tablist.querySelector('[data-ind]'));
  const seeWorks = hero.querySelector('[data-see-works]');
  const start = hero.querySelector('[data-start]');

  let S = 150;
  let cur = 0;
  let time = 0;
  let geo = [...SHAPES.design];
  let jel = [0, 1, 1];

  // ---------- Renderização da forma ----------
  const render = () => {
    const [w, h, ...rest] = geo;
    const r = rest.slice(0, 8);
    const [hx, hy, hw, hh, org] = rest.slice(8);
    const W = Math.max(0, w) * S;
    const H = Math.max(0, h) * S;
    const o = reducedMotion.matches ? 0 : Math.max(0, org);
    const rr = r.map((v, i) => {
      const wob = o * 0.04 * Math.sin(time * 0.0012 + i * 1.7);
      return Math.min(0.62, Math.max(0, v + wob)) * (i < 4 ? W : H);
    });
    shape.style.width = `${W}px`;
    shape.style.height = `${H}px`;
    shape.style.borderRadius = `${rr[0]}px ${rr[1]}px ${rr[2]}px ${rr[3]}px / ${rr[4]}px ${rr[5]}px ${rr[6]}px ${rr[7]}px`;
    const wx = o * 0.015 * Math.sin(time * 0.0009);
    const wy = o * 0.015 * Math.cos(time * 0.0011);
    hole.style.width = `${Math.max(0, hw) * S}px`;
    hole.style.height = `${Math.max(0, hh) * S}px`;
    hole.style.transform = `translate(-50%,-50%) translate(${(hx + wx) * S}px, ${(hy + wy) * S}px)`;
    shape.style.transform = `rotate(${jel[0]}deg) scale(${jel[1]}, ${jel[2]})`;
  };

  const geoSpring = new Spring(geo, { stiffness: 150, damping: 15, onUpdate: (x) => { geo = x; render(); } });
  const jelSpring = new Spring(jel, { stiffness: 230, damping: 9, onUpdate: (x) => { jel = x; render(); } });

  // ---------- Tamanho responsivo ----------
  const resize = () => {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    S = Math.round(Math.max(112, Math.min(300, Math.min(vw * 0.36, vh * 0.25))));
    hero.style.setProperty('--S', `${S}px`);
    render();
    moveInd(tabs[cur], { instant: true });
  };
  resize();
  window.addEventListener('resize', resize, { passive: true });
  document.fonts?.ready.then(() => moveInd(tabs[cur], { instant: true }));

  // Ondulação orgânica contínua (somente quando visível e sem reduced-motion)
  let stopTicker = null;
  let heroVisible = true;
  const syncTicker = () => {
    const want = heroVisible && !document.hidden && !reducedMotion.matches;
    if (want && !stopTicker) stopTicker = addTicker((t) => { time = t; render(); });
    if (!want && stopTicker) { stopTicker(); stopTicker = null; }
  };

  // ---------- Título ----------
  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const wordsHTML = (text) =>
    `<span class="hero__line">${text.split(/\s+/).map((w) => `<span class="hero__w">${esc(w)}</span>`).join(' ')}</span>`;

  let titleEl = panel.querySelector('[data-title]');
  titleEl.classList.toggle('is-long', titleEl.textContent.trim().length > 40);
  titleEl.innerHTML = wordsHTML(titleEl.textContent.trim());

  const animateWordsIn = (el, delay = 0) => {
    el.querySelectorAll('.hero__w').forEach((w, i) => {
      w.animate(
        [
          { opacity: 0, filter: 'blur(14px)', transform: 'translateY(0.32em)' },
          { opacity: 1, filter: 'blur(0px)', transform: 'none' },
        ],
        { duration: 760, delay: delay + i * 42, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' }
      );
    });
  };

  const setTitle = (text) => {
    if (reducedMotion.matches) {
      titleEl.classList.toggle('is-long', text.length > 40);
      titleEl.innerHTML = wordsHTML(text);
      return;
    }
    panel.querySelectorAll('.hero__title-out').forEach((n) => n.remove());
    const old = titleEl;
    const neu = old.cloneNode(false);
    neu.classList.toggle('is-long', text.length > 40);
    neu.innerHTML = wordsHTML(text);
    old.classList.add('hero__title-out');
    old.removeAttribute('data-title');
    old.setAttribute('aria-hidden', 'true');
    panel.appendChild(neu);
    titleEl = neu;
    old.animate(
      [
        { opacity: 1, filter: 'blur(0px)', transform: 'none' },
        { opacity: 0, filter: 'blur(12px)', transform: 'translateY(-0.2em)' },
      ],
      { duration: 420, easing: 'cubic-bezier(.55,0,.7,.2)', fill: 'forwards' }
    ).onfinish = () => old.remove();
    animateWordsIn(neu, 110);
  };

  const setCount = (n) => {
    count.textContent = String(n);
    if (!reducedMotion.matches) {
      count.animate(
        [{ opacity: 0, transform: 'translateY(6px)', filter: 'blur(4px)' }, { opacity: 1, transform: 'none', filter: 'blur(0)' }],
        { duration: 420, easing: 'cubic-bezier(.22,1,.36,1)' }
      );
    }
  };

  // ---------- Seleção ----------
  const select = (i, { dir = 1, focus = false } = {}) => {
    i = (i + tabs.length) % tabs.length;
    if (i === cur) return;
    cur = i;
    const tab = tabs[i];
    tabs.forEach((t, k) => {
      t.setAttribute('aria-selected', String(k === i));
      t.tabIndex = k === i ? 0 : -1;
    });
    if (focus) tab.focus();
    panel.setAttribute('aria-labelledby', tab.id);
    moveInd(tab);
    setCount(i + 1);
    setTitle(tab.dataset.title);

    // morphing com "massa": gira, achata e estabiliza
    geoSpring.to(SHAPES[tab.dataset.key]);
    jelSpring.kick([dir * 420, 1.6, -1.4]);
    hero.dataset.active = tab.dataset.key;
  };
  hero.dataset.active = 'design';

  // ---------- Rotação automática ----------
  let timer = 0;
  let pausedUntil = 0;
  let introDone = false;
  let focusInside = false;
  const canAutoplay = () => introDone && !reducedMotion.matches && heroVisible && !document.hidden && !focusInside;
  const schedule = (ms = AUTOPLAY_MS) => {
    clearTimeout(timer);
    if (reducedMotion.matches) return;
    timer = setTimeout(() => {
      if (Date.now() < pausedUntil) return schedule(pausedUntil - Date.now());
      if (canAutoplay()) select(cur + 1, { dir: 1 });
      schedule();
    }, ms);
  };
  const userSelect = (i, opts) => {
    pausedUntil = Date.now() + RESUME_MS;
    select(i, opts);
    schedule(RESUME_MS);
  };

  tabs.forEach((t, i) => {
    t.addEventListener('click', () => userSelect(i, { dir: i > cur ? 1 : -1 }));
  });
  tablist.addEventListener('keydown', (e) => {
    const map = { ArrowRight: cur + 1, ArrowLeft: cur - 1, Home: 0, End: tabs.length - 1 };
    if (!(e.key in map)) return;
    e.preventDefault();
    const dir = e.key === 'ArrowLeft' || e.key === 'Home' ? -1 : 1;
    userSelect(map[e.key], { dir, focus: true });
  });
  hero.addEventListener('focusin', () => { focusInside = true; });
  hero.addEventListener('focusout', (e) => { if (!hero.contains(e.relatedTarget)) focusInside = false; });

  // Swipe horizontal (mobile)
  let sx = 0, sy = 0, st = 0, tracking = false;
  hero.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse') return;
    tracking = true; sx = e.clientX; sy = e.clientY; st = Date.now();
  }, { passive: true });
  hero.addEventListener('pointerup', (e) => {
    if (!tracking) return;
    tracking = false;
    const dx = e.clientX - sx;
    const dy = e.clientY - sy;
    if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy) * 1.4 && Date.now() - st < 800) {
      userSelect(cur + (dx < 0 ? 1 : -1), { dir: dx < 0 ? 1 : -1 });
    }
  }, { passive: true });
  hero.addEventListener('pointercancel', () => { tracking = false; });

  // Visibilidade
  new IntersectionObserver(([en]) => { heroVisible = en.isIntersecting; syncTicker(); }, { threshold: 0.25 }).observe(hero);
  document.addEventListener('visibilitychange', syncTicker);
  reducedMotion.addEventListener?.('change', () => { syncTicker(); render(); });

  // ---------- Botões ----------
  const key = () => tabs[cur].dataset.key;
  seeWorks.addEventListener('click', () => {
    const k = key();
    onSeeWorks?.(k === 'contato' ? 'todos' : k);
  });
  start.addEventListener('click', () => onStartProject?.(key()));

  // ---------- Entrada ----------
  const root = document.documentElement;
  const finishIntro = () => {
    introDone = true;
    syncTicker();
    schedule();
  };

  const skipIntro = reducedMotion.matches || !root.classList.contains('intro') || window.scrollY > window.innerHeight * 0.4;
  if (skipIntro) {
    root.classList.remove('intro');
    geoSpring.jump(SHAPES.design);
    finishIntro();
    return;
  }

  // 1) só a forma, no centro da tela, pulsando e fazendo morphing
  const rect = stage.getBoundingClientRect();
  const offset = window.innerHeight / 2 - (rect.top + rect.height / 2);
  stage.style.transform = `translate3d(0, ${offset}px, 0) scale(1.08)`;
  geoSpring.jump(SEED);

  const at = (ms, fn) => setTimeout(fn, ms);
  at(80, () => { geoSpring.to(BLOB_A, { stiffness: 120, damping: 11 }); jelSpring.kick([160, 1.2, -1]); });
  at(520, () => { geoSpring.to(BLOB_B, { stiffness: 140, damping: 12 }); jelSpring.kick([-220, -1.4, 1.6]); });
  at(950, () => { geoSpring.to(SHAPES.design, { stiffness: 150, damping: 15 }); jelSpring.kick([260, 1.4, -1.2]); });

  // 2) a forma sobe; título, contador, seletor e botão entram em cascata; o céu surge
  at(1200, () => {
    const anim = stage.animate(
      [{ transform: `translate3d(0, ${offset}px, 0) scale(1.08)` }, { transform: 'translate3d(0,0,0) scale(1)' }],
      { duration: 1000, easing: 'cubic-bezier(.7,0,.2,1)', fill: 'forwards' }
    );
    anim.onfinish = () => { stage.style.transform = ''; anim.cancel(); };

    root.classList.remove('intro');
    const ease = 'cubic-bezier(.22,1,.36,1)';
    const reveal = (el, delay) =>
      el.animate(
        [{ opacity: 0, transform: 'translateY(16px)', filter: 'blur(8px)' }, { opacity: 1, transform: 'none', filter: 'blur(0)' }],
        { duration: 800, delay, easing: ease, fill: 'backwards' }
      );
    panel.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 10, delay: 380, fill: 'backwards' });
    animateWordsIn(titleEl, 380);
    reveal(hero.querySelector('[data-reveal="1"]'), 640);
    reveal(tablist, 780);
    reveal(start, 900);
    reveal(seeWorks, 1010);
    moveInd(tabs[0], { instant: true });
    hero.querySelector('.hero__sky').animate([{ opacity: 0 }, { opacity: 1 }], { duration: 2000, delay: 450, easing: 'ease-out', fill: 'backwards' });
    document.querySelector('[data-nav]').animate([{ opacity: 0, transform: 'translateY(-10px)' }, { opacity: 1, transform: 'none' }], { duration: 800, delay: 1000, easing: ease, fill: 'backwards' });
  });
  at(2500, finishIntro);
}
