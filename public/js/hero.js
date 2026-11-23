// Hero: silhueta SVG com morphing (GSAP MorphSVGPlugin + fallback gooey), título por categoria, contador e seletor em pílula.
import { Spring, reducedMotion, slidingIndicator } from './spring.js';

const PATHS = {
  design:
    'M135.56 98.1c94.46,-35.29 162.52,156.05 71.21,193.97 -95.5,39.79 -161.16,-160.37 -71.21,-193.97zm-57.99 -93.85c-104.11,22.11 -75.34,78.71 -69.56,159.62 2.24,31.28 4.92,50.24 2.17,90.07 -1.84,26.62 -9.38,62.01 0.98,87.54 51.92,127.89 376.07,21.02 359.5,-155.09 -4,-42.53 -25.95,-81.69 -57.56,-109.88 -53.35,-47.57 -150.11,-90.39 -235.53,-72.25z',
  audiovisual:
    'M44.0 168.0L327.0 168.0Q353.0 168.0 353.0 194.0L353.0 338.0Q353.0 372.0 319.0 372.0L52.0 372.0Q18.0 372.0 18.0 338.0L18.0 194.0Q18.0 168.0 44.0 168.0ZM29.9 97.0L321.4 40.4Q337.1 37.3 340.2 53.0L344.0 72.7Q347.1 88.4 331.4 91.4L39.8 148.1Q18.2 152.3 14.0 130.7L12.5 122.8Q8.3 101.2 29.9 97.0ZM55.1 98.3L81.8 93.1Q88.0 91.9 86.4 98.0L77.0 134.5Q76.4 136.9 73.9 137.4L47.2 142.6Q41.0 143.8 42.6 137.6L52.0 101.2Q52.6 98.7 55.1 98.3ZM127.8 84.1L154.4 79.0Q160.6 77.8 159.0 83.9L149.6 120.3Q149.0 122.8 146.5 123.3L119.9 128.5Q113.7 129.7 115.2 123.5L124.6 87.1Q125.3 84.6 127.8 84.1ZM200.4 70.0L227.0 64.8Q233.3 63.6 231.7 69.8L222.3 106.2Q221.6 108.7 219.2 109.2L192.5 114.3Q186.3 115.5 187.9 109.4L197.3 72.9Q197.9 70.5 200.4 70.0ZM273.0 55.9L299.7 50.7Q305.9 49.5 304.3 55.6L294.9 92.1Q294.3 94.6 291.8 95.0L265.2 100.2Q258.9 101.4 260.5 95.3L269.9 58.8Q270.6 56.4 273.0 55.9ZM66.0 222.0L242.0 222.0Q250.0 222.0 250.0 230.0L250.0 232.0Q250.0 240.0 242.0 240.0L66.0 240.0Q58.0 240.0 58.0 232.0L58.0 230.0Q58.0 222.0 66.0 222.0ZM66.0 264.0L310.0 264.0Q318.0 264.0 318.0 272.0L318.0 274.0Q318.0 282.0 310.0 282.0L66.0 282.0Q58.0 282.0 58.0 274.0L58.0 272.0Q58.0 264.0 66.0 264.0Z',
  fotografia:
    'M50.0 150.0L111.8 150.0Q118.0 150.0 120.8 144.5L138.1 109.7Q142.0 102.0 150.7 102.0L221.3 102.0Q230.0 102.0 233.9 109.7L251.2 144.5Q254.0 150.0 260.2 150.0L321.0 150.0Q355.0 150.0 355.0 184.0L355.0 316.0Q355.0 350.0 321.0 350.0L50.0 350.0Q16.0 350.0 16.0 316.0L16.0 184.0Q16.0 150.0 50.0 150.0ZM298.0 172.0L324.0 172.0Q330.0 172.0 330.0 178.0L330.0 184.0Q330.0 190.0 324.0 190.0L298.0 190.0Q292.0 190.0 292.0 184.0L292.0 178.0Q292.0 172.0 298.0 172.0ZM93.0 252.0a92 92 0 1 0 184 0a92 92 0 1 0 -184 0ZM115.0 252.0a70 70 0 1 0 140 0a70 70 0 1 0 -140 0ZM147.0 228.0a16 16 0 1 0 32 0a16 16 0 1 0 -32 0Z',
  contato:
    'M170.86 13.83C180.71 13.34 195.49 12.83 207.81 14.32C220.13 15.81 232.45 18.06 244.77 22.79C257.09 27.52 269.67 33.68 281.72 42.7C293.78 51.72 307.56 65.03 317.1 76.89C326.64 88.75 333.47 101.53 338.97 113.85C344.47 126.17 347.76 138.48 350.11 150.8C352.46 163.12 353.55 175.43 353.06 187.75C352.57 200.07 350.53 212.39 347.15 224.71C343.77 237.03 339.66 249.34 332.76 261.66C325.86 273.98 316.32 287.41 305.76 298.61C295.2 309.81 281.62 320.35 269.4 328.87C257.18 337.4 244.77 343.72 232.45 349.76C220.13 355.8 207.81 360.78 195.49 365.13C183.17 369.48 170.86 373.05 158.54 375.87C146.22 378.7 133.91 381.44 121.59 382.08C109.27 382.72 92.96 385.01 84.63 379.72C76.3 374.43 73.21 361.4 71.63 350.35C70.05 339.3 79.21 325.72 75.17 313.4C71.13 301.08 55.53 288.76 47.38 276.44C39.24 264.12 31.28 251.81 26.3 239.49C21.33 227.17 19.14 214.86 17.53 202.54C15.92 190.22 15.31 177.9 16.64 165.58C17.97 153.26 21.03 140.95 25.51 128.63C29.99 116.31 35.33 103.99 43.54 91.67C51.75 79.35 63.42 65.08 74.78 54.72C86.15 44.36 99.41 35.73 111.73 29.49C124.05 23.25 138.84 19.88 148.69 17.27C158.55 14.66 161.01 14.32 170.86 13.83Z',
};

const SUBPATH_COUNT = {
  design: 2,
  audiovisual: 8,
  fotografia: 5,
  contato: 1,
};

const AUTOPLAY_MS = 3000;
const RESUME_MS = 7000;

let gsapReady = null;
function loadMorphEngine() {
  if (!gsapReady) {
    gsapReady = Promise.all([
      import('https://cdn.jsdelivr.net/npm/gsap@3.13.0/index.js'),
      import('https://cdn.jsdelivr.net/npm/gsap@3.13.0/MorphSVGPlugin.js'),
    ])
      .then(([{ gsap }, { MorphSVGPlugin }]) => {
        gsap.registerPlugin(MorphSVGPlugin);
        return gsap;
      })
      .catch(() => null);
  }
  return gsapReady;
}

export function initHero({ onSeeWorks, onStartProject } = {}) {
  const hero = document.querySelector('[data-hero]');
  if (!hero) return;
  const shape = hero.querySelector('[data-shape]');
  const svg = hero.querySelector('[data-svg]');
  const pathEl = hero.querySelector('[data-path]');
  const clapGroup = hero.querySelector('[data-clap]');
  const clapBody = hero.querySelector('[data-clap-body]');
  const clapArm = hero.querySelector('[data-clap-arm]');
  const flashEl = hero.querySelector('[data-flash]');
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
  let currentKey = 'design';
  let jel = [0, 1, 1];
  let morphGen = 0;
  let activeTween = null;
  let activeFallback = null;
  let gsapInstance = null;

  loadMorphEngine().then((g) => { gsapInstance = g; });

  const renderTransform = () => {
    shape.style.transform = `rotate(${jel[0]}deg) scale(${jel[1]}, ${jel[2]})`;
  };
  const jelSpring = new Spring(jel, {
    stiffness: 200,
    damping: 10,
    onUpdate: (x) => { jel = x; renderTransform(); },
  });

  // ---------- Tamanho responsivo ----------
  const resize = () => {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    S = Math.round(Math.max(112, Math.min(300, Math.min(vw * 0.36, vh * 0.25))));
    hero.style.setProperty('--S', `${S}px`);
    moveInd(tabs[cur], { instant: true });
  };
  resize();
  window.addEventListener('resize', resize, { passive: true });
  document.fonts?.ready.then(() => moveInd(tabs[cur], { instant: true }));

  // ---------- Animações extras por categoria ----------
  const resetExtras = () => {
    clapGroup.hidden = true;
    clapGroup.style.display = 'none';
    clapBody.removeAttribute('d');
    clapArm.removeAttribute('d');
    pathEl.style.display = '';
    clapArm.getAnimations().forEach((a) => a.cancel());
    flashEl.getAnimations().forEach((a) => a.cancel());
    svg.getAnimations().forEach((a) => a.cancel());
    flashEl.style.opacity = '0';
  };

  const playClap = (gen) => {
    if (gen !== morphGen || reducedMotion.matches) return;
    clapBody.setAttribute('d', PATHS.audiovisual);
    clapArm.setAttribute('d', PATHS.audiovisual);
    pathEl.style.display = 'none';
    clapGroup.hidden = false;
    clapGroup.style.display = '';
    const anim = clapArm.animate(
      [
        { transform: 'rotate(0deg)' },
        { transform: 'rotate(8deg)', offset: 0.3 },
        { transform: 'rotate(-2.2deg)', offset: 0.68 },
        { transform: 'rotate(0deg)' },
      ],
      { duration: 380, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
    );
    anim.onfinish = () => {
      if (gen === morphGen) {
        clapGroup.hidden = true;
        clapGroup.style.display = 'none';
        clapBody.removeAttribute('d');
        clapArm.removeAttribute('d');
        pathEl.style.display = '';
      }
    };
  };

  const playCameraFlash = (gen) => {
    if (gen !== morphGen || reducedMotion.matches) return;
    flashEl.animate(
      [
        { opacity: 0, transform: 'scale(0.85)' },
        { opacity: 1, transform: 'scale(1.3)', offset: 0.4 },
        { opacity: 0, transform: 'scale(1)' },
      ],
      { duration: 150, easing: 'ease-out' }
    );
    svg.animate(
      [
        { scale: '1' },
        { scale: '1.055', offset: 0.35 },
        { scale: '1' },
      ],
      { duration: 340, easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)' }
    );
  };

  const playBubblePop = (gen) => {
    if (gen !== morphGen || reducedMotion.matches) return;
    svg.animate(
      [
        { transform: 'rotate(0deg) scale(1)' },
        { transform: 'rotate(-4deg) scale(1.05)', offset: 0.35 },
        { transform: 'rotate(2deg) scale(0.99)', offset: 0.7 },
        { transform: 'rotate(0deg) scale(1)' },
      ],
      { duration: 360, easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)' }
    );
  };

  const triggerExtra = (key, gen) => {
    if (key === 'audiovisual') playClap(gen);
    else if (key === 'fotografia') playCameraFlash(gen);
    else if (key === 'contato') playBubblePop(gen);
  };

  // ---------- Morphing da forma ----------
  const gooeySwap = (key, gen) => {
    const out = shape.animate(
      [
        { transform: 'scale(1)', filter: 'blur(0px)', opacity: 1 },
        { transform: 'scale(0.66)', filter: 'blur(10px)', opacity: 0 },
      ],
      { duration: 240, easing: 'cubic-bezier(0.55, 0, 0.7, 0.2)', fill: 'forwards' }
    );
    activeFallback = out;
    out.onfinish = () => {
      if (gen !== morphGen) return;
      pathEl.setAttribute('d', PATHS[key]);
      const inn = shape.animate(
        [
          { transform: 'scale(0.68)', filter: 'blur(8px)', opacity: 0 },
          { transform: 'scale(1.06)', filter: 'blur(0px)', opacity: 1, offset: 0.7 },
          { transform: 'scale(1)', filter: 'blur(0px)', opacity: 1 },
        ],
        { duration: 360, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' }
      );
      activeFallback = inn;
      inn.onfinish = () => {
        if (gen !== morphGen) return;
        shape.style.filter = '';
        shape.style.opacity = '';
        inn.cancel();
        triggerExtra(key, gen);
      };
    };
  };

  const morphTo = (key, dir = 1) => {
    const prevKey = currentKey;
    currentKey = key;
    const gen = ++morphGen;
    resetExtras();
    if (activeTween) { activeTween.kill(); activeTween = null; }
    if (activeFallback) { activeFallback.cancel(); activeFallback = null; }

    if (reducedMotion.matches) {
      jelSpring.jump([0, 1, 1]);
      pathEl.setAttribute('d', PATHS[key]);
      shape.animate([{ opacity: 0.45 }, { opacity: 1 }], { duration: 180, easing: 'ease-out' });
      return;
    }

    // Deformação tipo massa de modelar durante a troca
    jelSpring.kick([dir * 260, 1.35, -1.2]);

    const sameSubpaths = SUBPATH_COUNT[prevKey] === SUBPATH_COUNT[key];
    if (gsapInstance && sameSubpaths) {
      try {
        activeTween = gsapInstance.to(pathEl, {
          duration: 0.9,
          morphSVG: { shape: PATHS[key], shapeIndex: 'auto' },
          ease: 'elastic.out(1, 0.58)',
          onComplete: () => {
            activeTween = null;
            pathEl.setAttribute('d', PATHS[key]);
            triggerExtra(key, gen);
          },
        });
        return;
      } catch {
        // cai para o fallback gooey caso o morph falhe
      }
    }
    gooeySwap(key, gen);
  };

  // ---------- Título ----------
  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const wordsHTML = (text) =>
    text
      .split('\n')
      .map((line) => `<span class="hero__line">${line.trim().split(/\s+/).map((w) => `<span class="hero__w">${esc(w)}</span>`).join(' ')}</span>`)
      .join('<br>');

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
    morphTo(tab.dataset.key, dir);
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
    t.addEventListener('click', (e) => {
      userSelect(i, { dir: i > cur ? 1 : -1 });
      if (t.matches('[data-scroll-contato]')) {
        e.preventDefault();
        document.getElementById('contato')?.scrollIntoView({ behavior: 'smooth' });
      }
    });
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
  let heroVisible = true;
  new IntersectionObserver(([en]) => { heroVisible = en.isIntersecting; }, { threshold: 0.25 }).observe(hero);
  reducedMotion.addEventListener?.('change', () => {
    if (reducedMotion.matches) jelSpring.jump([0, 1, 1]);
  });

  // ---------- Botões ----------
  const key = () => tabs[cur].dataset.key;
  seeWorks?.addEventListener('click', () => {
    const k = key();
    onSeeWorks?.(k === 'contato' ? 'todos' : k);
  });
  start?.addEventListener('click', () => onStartProject?.(key()));

  // ---------- Entrada ----------
  const root = document.documentElement;
  const finishIntro = () => {
    introDone = true;
    schedule();
  };

  const skipIntro = reducedMotion.matches || !root.classList.contains('intro') || window.scrollY > window.innerHeight * 0.4;
  if (skipIntro) {
    root.classList.remove('intro');
    finishIntro();
    return;
  }

  // 1) só a forma, no centro da tela, surgindo com elasticidade
  const rect = stage.getBoundingClientRect();
  const offset = window.innerHeight / 2 - (rect.top + rect.height / 2);
  stage.style.transform = `translate3d(0, ${offset}px, 0) scale(1.08)`;
  jelSpring.jump([0, 0.14, 0.14]);

  const at = (ms, fn) => setTimeout(fn, ms);
  at(80, () => { jelSpring.to([0, 1, 1], { stiffness: 120, damping: 10 }); jelSpring.kick([180, 1.3, -1.1]); });
  at(560, () => { jelSpring.kick([-200, -1.2, 1.4]); });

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
    if (start) reveal(start, 900);
    if (seeWorks) reveal(seeWorks, 1010);
    moveInd(tabs[0], { instant: true });
    hero.querySelector('.hero__sky').animate([{ opacity: 0 }, { opacity: 1 }], { duration: 2000, delay: 450, easing: 'ease-out', fill: 'backwards' });
    document.querySelector('[data-nav]').animate([{ opacity: 0, transform: 'translateY(-10px)' }, { opacity: 1, transform: 'none' }], { duration: 800, delay: 1000, easing: ease, fill: 'backwards' });
  });
  at(2500, finishIntro);
}
