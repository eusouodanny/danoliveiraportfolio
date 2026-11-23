// Trabalhos: grid a partir de /data/projects.json, filtros, modal do projeto e lightbox.
import { reducedMotion, slidingIndicator } from './spring.js';

const LABEL = { design: 'Design', audiovisual: 'Audiovisual', fotografia: 'Fotografia', todos: 'Todos' };

const esc = (s = '') => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ratioOf = (r = '4/5') => {
  const [a, b] = String(r).split('/').map(Number);
  return a && b ? [a, b] : [4, 5];
};

// Extrai provedor e ID de qualquer link do YouTube ou Vimeo
export function parseVideoUrl(raw = '') {
  const url = String(raw).trim();
  if (!url) return null;
  const yt = url.match(/(?:youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/);
  if (yt) return { provider: 'youtube', id: yt[1], url };
  const vm = url.match(/(?:player\.)?vimeo\.com\/(?:video\/|channels\/[^/]+\/)?(\d{6,12})/);
  if (vm) return { provider: 'vimeo', id: vm[1], url };
  return { error: `Link de vídeo inválido: "${url}". Use um link do YouTube ou Vimeo.`, url };
}

function videoThumb(v) {
  if (!v || v.error) return null;
  return v.provider === 'vimeo'
    ? `https://vumbnail.com/${encodeURIComponent(v.id)}.jpg`
    : `https://i.ytimg.com/vi/${encodeURIComponent(v.id)}/hqdefault.jpg`;
}

// Normaliza projeto (aceita formato legado e formato do Decap CMS)
function normalizeProject(raw) {
  const rawVideos = Array.isArray(raw.videos) && raw.videos.length
    ? raw.videos
    : raw.video?.id
      ? [{ url: raw.video.provider === 'vimeo' ? `https://vimeo.com/${raw.video.id}` : `https://www.youtube.com/watch?v=${raw.video.id}`, caption: '' }]
      : [];

  const videos = rawVideos
    .map((item) => {
      const parsed = parseVideoUrl(typeof item === 'string' ? item : item?.url);
      if (!parsed) return null;
      return { ...parsed, caption: item?.caption || '' };
    })
    .filter(Boolean);

  const firstValidVideo = videos.find((v) => !v.error) || null;
  const coverSrc = typeof raw.cover === 'string' ? raw.cover : raw.cover?.src || '';
  const coverAlt = raw.coverAlt || (typeof raw.cover === 'object' ? raw.cover?.alt : '') || raw.title || '';
  const coverRatio = raw.coverRatio || (typeof raw.cover === 'object' ? raw.cover?.ratio : '') || (firstValidVideo ? '16/9' : '4/5');
  const fallbackThumb = !coverSrc && firstValidVideo ? videoThumb(firstValidVideo) : '';

  const cover = {
    src: coverSrc || fallbackThumb || '/img/design-identidade.jpg',
    alt: coverAlt,
    ratio: coverRatio,
  };

  const gallery = (raw.gallery || [])
    .map((g) => (typeof g === 'string'
      ? { src: g, alt: raw.title || '', caption: '', ratio: '4/5' }
      : { src: g.src, alt: g.caption || g.alt || raw.title || '', caption: g.caption || '', ratio: g.ratio || '4/5' }))
    .filter((g) => g.src);

  return {
    ...raw,
    cover,
    gallery,
    videos,
    video: firstValidVideo,
  };
}

// Markdown simples e seguro para a descrição completa
function renderMarkdown(md = '') {
  const safe = esc(String(md).trim());
  if (!safe) return '';
  const inline = (t) => t
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a class="link-u" href="$2" target="_blank" rel="noopener">$1</a>');

  return safe
    .split(/\n{2,}/)
    .map((block) => {
      const lines = block.split('\n');
      if (lines.every((l) => /^[-*]\s+/.test(l))) {
        return `<ul>${lines.map((l) => `<li>${inline(l.replace(/^[-*]\s+/, ''))}</li>`).join('')}</ul>`;
      }
      return `<p>${inline(lines.join('<br>'))}</p>`;
    })
    .join('');
}

// Imagens otimizadas pela Netlify Image CDN (WebP/AVIF + srcset) para arquivos locais
const isRemote = (src = '') => /^https?:\/\//i.test(src);
const cdn = (src, w, fm, q = 72) => (isRemote(src) ? src : `/.netlify/images?url=${encodeURIComponent(src)}&w=${w}&fm=${fm}&q=${q}`);

function picture(img, { widths = [480, 800, 1200], sizes = '100vw', eager = false, cls = '' } = {}) {
  const [rw, rh] = ratioOf(img.ratio);
  const k = 1000 / Math.max(rw, rh);
  const wAttr = Math.round(rw * k);
  const hAttr = Math.round(rh * k);
  const attrs = `width="${wAttr}" height="${hAttr}" alt="${esc(img.alt)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async"`;

  if (isRemote(img.src)) {
    return `<picture><img class="${cls}" src="${esc(img.src)}" ${attrs}></picture>`;
  }

  const set = (fm) => widths.map((w) => `${cdn(img.src, w, fm)} ${w}w`).join(', ');
  return `<picture>
    <source type="image/avif" srcset="${set('avif')}" sizes="${sizes}">
    <img class="${cls}" src="${cdn(img.src, widths[1] || widths[0], 'webp')}" srcset="${set('webp')}" sizes="${sizes}" ${attrs}>
  </picture>`;
}

// Layout assimétrico: linhas de 6 colunas no desktop, sem buracos
const ROWS = [['wide', 'tall'], ['n', 'n', 'n'], ['half', 'half'], ['tall', 'wide'], ['n', 'n', 'n']];
function layoutClasses(n) {
  const out = [];
  let r = 0;
  while (out.length < n) {
    const rem = n - out.length;
    let row = ROWS[r % ROWS.length];
    if (rem === 1) row = ['full'];
    else if (rem < row.length || rem - row.length === 1) row = rem === 3 ? ['n', 'n', 'n'] : ['half', 'half'];
    out.push(...row);
    r++;
  }
  return out.slice(0, n);
}

const ICON_PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6.8v10.4L17.6 12Z"/></svg>';
const ICON_ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8"/></svg>';

export async function initWorks() {
  const grid = document.querySelector('[data-grid]');
  const filtersEl = document.querySelector('[data-filters]');
  const status = document.querySelector('[data-works-status]');
  if (!grid) return {};
  const filterBtns = [...filtersEl.querySelectorAll('[data-filter]')];
  const moveInd = slidingIndicator(filtersEl.querySelector('[data-find]'));

  let projects = [];
  try {
    const res = await fetch('/data/projects.json');
    const raw = (await res.json()).projects || [];
    projects = raw
      .filter((p) => p.published !== false)
      .sort((a, b) => {
        const fa = a.featured ? 1 : 0;
        const fb = b.featured ? 1 : 0;
        if (fb !== fa) return fb - fa;
        const oa = Number.isFinite(a.order) ? a.order : 100;
        const ob = Number.isFinite(b.order) ? b.order : 100;
        if (oa !== ob) return oa - ob;
        return (b.year || 0) - (a.year || 0);
      })
      .map(normalizeProject);
  } catch (e) {
    grid.innerHTML = '<li class="section__lead">Não foi possível carregar os projetos.</li>';
    return {};
  }

  let filter = 'todos';
  let list = projects;

  // Contadores nos filtros
  filtersEl.querySelectorAll('[data-n]').forEach((el) => {
    const k = el.dataset.n;
    el.textContent = k === 'todos' ? projects.length : projects.filter((p) => p.category === k).length;
  });

  const cardHTML = (p, cls) => {
    const sizes = cls === 'wide' || cls === 'full' ? '(min-width:1024px) 66vw, (min-width:680px) 100vw, 100vw'
      : cls === 'half' ? '(min-width:1024px) 50vw, (min-width:680px) 50vw, 100vw'
      : '(min-width:1024px) 33vw, (min-width:680px) 50vw, 100vw';
    const badge = p.video
      ? `<span class="card__badge">${ICON_PLAY}Vídeo</span>`
      : p.category === 'fotografia' && p.gallery?.length > 1
        ? `<span class="card__badge">${p.gallery.length} fotos</span>` : '';
    return `<li class="card card--${cls}" data-id="${esc(p.id)}">
      <a class="card__link" href="#projeto/${esc(p.id)}" data-open="${esc(p.id)}">
        <div class="card__media">
          ${picture(p.cover, { sizes, widths: [480, 800, 1200, 1600] })}
          ${badge}
          <span class="card__panel" aria-hidden="true"><span>${esc(p.title)}</span><span class="card__panel-go">${ICON_ARROW}</span></span>
        </div>
        <div class="card__meta">
          <h3 class="card__title">${esc(p.title)}</h3>
          <p class="card__info">${LABEL[p.category] || ''} · ${esc(p.year)}</p>
        </div>
      </a>
    </li>`;
  };

  const render = (animate) => {
    list = filter === 'todos' ? projects : projects.filter((p) => p.category === filter);
    const classes = layoutClasses(list.length);
    grid.innerHTML = list.map((p, i) => cardHTML(p, classes[i])).join('');
    status.textContent = `${list.length} projeto${list.length === 1 ? '' : 's'} em ${LABEL[filter]}`;
    const cards = [...grid.children];
    if (animate && !reducedMotion.matches) {
      cards.forEach((c, i) => { c.classList.add('is-entering'); c.style.transitionDelay = `${Math.min(i, 8) * 55}ms`; });
      requestAnimationFrame(() => requestAnimationFrame(() => cards.forEach((c) => c.classList.remove('is-entering'))));
      setTimeout(() => cards.forEach((c) => { c.style.transitionDelay = ''; }), 1400);
    }
  };

  let swapTimer = 0;
  const setFilter = (k, { instant = false } = {}) => {
    if (!LABEL[k]) k = 'todos';
    filterBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.filter === k)));
    moveInd(filterBtns.find((b) => b.dataset.filter === k), { instant });
    if (k === filter && grid.children.length) return;
    filter = k;
    clearTimeout(swapTimer);
    if (instant || reducedMotion.matches || !grid.children.length) return render(!instant);
    [...grid.children].forEach((c, i) => { c.style.transitionDelay = `${Math.min(i, 6) * 25}ms`; c.classList.add('is-leaving'); });
    swapTimer = setTimeout(() => render(true), 300);
  };

  filterBtns.forEach((b) => b.addEventListener('click', () => setFilter(b.dataset.filter)));
  render(false);
  moveInd(filterBtns[0], { instant: true });
  const reInd = () => moveInd(filterBtns.find((b) => b.dataset.filter === filter), { instant: true });
  window.addEventListener('resize', reInd, { passive: true });
  document.fonts?.ready.then(reInd);

  // Revela os cards ao rolar
  if ('IntersectionObserver' in window && !reducedMotion.matches) {
    grid.classList.add('reveal');
    new IntersectionObserver(([en], obs) => {
      if (en.isIntersecting) { grid.classList.add('is-in'); obs.disconnect(); }
    }, { threshold: 0.05 }).observe(grid);
  }

  // ======================= MODAL =======================
  const modal = document.querySelector('[data-modal]');
  const body = modal.querySelector('[data-modal-body]');
  const pos = modal.querySelector('[data-pos]');
  const lightbox = initLightbox();
  let navList = projects;
  let idx = 0;
  let opener = null;

  const factsHTML = (p) => {
    const rows = [
      ['Papel', p.role],
      ['Ferramentas', (p.tools || []).join(', ')],
      ['Cliente', p.client],
      ['Ano', p.year],
    ].filter(([, v]) => v);
    return `<dl class="p-facts glass">${rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>`;
  };

  const videoBlockHTML = (v, p, posterImg) => {
    if (v.error) {
      return `<p class="p-video-err" role="alert">${esc(v.error)}</p>`;
    }
    const img = posterImg || { src: videoThumb(v), alt: v.caption || p.title, ratio: '16/9' };
    return `<figure class="p-video-item">
      <div class="video" data-video="${esc(v.provider)}:${esc(v.id)}">
        <button type="button" class="video__poster" data-play aria-label="Reproduzir vídeo: ${esc(v.caption || p.title)}">
          ${picture(img, { sizes: '(min-width:900px) 1100px, 100vw', widths: [800, 1200, 1600], eager: true })}
          <span class="video__play"><span>${ICON_PLAY}</span><span>Assistir vídeo</span></span>
        </button>
      </div>
      ${v.caption ? `<figcaption class="p-video-cap">${esc(v.caption)}</figcaption>` : ''}
    </figure>`;
  };

  const projectHTML = (p) => {
    const photo = p.category === 'fotografia';
    const gallery = p.gallery || [];
    const head = `<header class="p-head">
        <span class="p-cat glass">${LABEL[p.category]} · ${esc(p.year)}</span>
        <h2 class="p-title" id="modal-title">${esc(p.title)}</h2>
        ${p.summary ? `<p class="p-summary">${esc(p.summary)}</p>` : ''}
      </header>`;

    const firstVideo = p.videos[0];
    const extraVideos = p.videos.slice(1);
    const hero = firstVideo
      ? videoBlockHTML(firstVideo, p, !firstVideo.error ? p.cover : null)
      : `<button type="button" class="p-hero p-hero--btn" data-lb="0" aria-label="Ampliar imagem: ${esc(p.cover.alt)}">
          ${picture(p.cover, { sizes: '(min-width:900px) 1100px, 100vw', widths: [800, 1200, 1600], eager: true })}
        </button>`;
    const moreVideos = extraVideos.length
      ? `<div class="p-videos">${extraVideos.map((v) => videoBlockHTML(v, p, null)).join('')}</div>`
      : '';
    const info = `<div class="p-grid"><div class="p-desc">${renderMarkdown(p.description)}</div>${factsHTML(p)}</div>`;
    const gal = gallery.length > 1 || (p.video && gallery.length)
      ? `<section aria-label="Galeria">
          <h3 class="p-gallery-title"><span>Galeria</span>${photo ? '<button type="button" class="btn-ghost glass" data-lb="0">Ver em tela cheia</button>' : ''}</h3>
          <div class="p-gallery ${photo ? 'p-gallery--photo' : ''}">
            ${gallery.map((g, i) => `<button type="button" data-lb="${i}" aria-label="Ampliar imagem ${i + 1}: ${esc(g.alt)}">${picture(g, { sizes: '(min-width:900px) 360px, 100vw', widths: [480, 800] })}</button>`).join('')}
          </div>
        </section>` : '';
    const prev = navList[(idx - 1 + navList.length) % navList.length];
    const next = navList[(idx + 1) % navList.length];
    const nav = navList.length > 1
      ? `<nav class="p-nav" aria-label="Navegar entre projetos">
          <button type="button" class="glass" data-go="-1"><small>← Anterior</small><strong>${esc(prev.title)}</strong></button>
          <button type="button" class="glass" data-go="1"><small>Próximo →</small><strong>${esc(next.title)}</strong></button>
        </nav>` : '';
    return head + hero + moreVideos + info + gal + nav;
  };

  const show = (i, { swap = false } = {}) => {
    idx = (i + navList.length) % navList.length;
    const p = navList[idx];
    body.innerHTML = projectHTML(p);
    pos.textContent = `${idx + 1} / ${navList.length}`;
    history.replaceState(null, '', `#projeto/${p.id}`);
    modal.scrollTop = 0;
    if (swap && !reducedMotion.matches) {
      body.classList.remove('is-swapping');
      void body.offsetWidth;
      body.classList.add('is-swapping');
    }
  };

  const open = (id, from) => {
    navList = list.some((p) => p.id === id) ? list : projects;
    const i = navList.findIndex((p) => p.id === id);
    if (i < 0) return;
    opener = from || document.activeElement;
    show(i);
    document.documentElement.classList.add('modal-open');
    if (!modal.open) modal.showModal();
    modal.querySelector('[data-close]').focus({ preventScroll: true });
  };

  const close = () => {
    if (!modal.open) return;
    const done = () => {
      modal.classList.remove('is-closing');
      modal.close();
      body.innerHTML = '';
      document.documentElement.classList.remove('modal-open');
      history.replaceState(null, '', '#trabalhos');
      opener?.focus?.({ preventScroll: true });
    };
    if (reducedMotion.matches) return done();
    modal.classList.add('is-closing');
    setTimeout(done, 320);
  };

  grid.addEventListener('click', (e) => {
    const a = e.target.closest('[data-open]');
    if (!a) return;
    e.preventDefault();
    open(a.dataset.open, a);
  });
  modal.querySelector('[data-close]').addEventListener('click', close);
  modal.querySelector('[data-prev]').addEventListener('click', () => show(idx - 1, { swap: true }));
  modal.querySelector('[data-next]').addEventListener('click', () => show(idx + 1, { swap: true }));
  modal.addEventListener('cancel', (e) => { e.preventDefault(); close(); });
  modal.addEventListener('close', () => document.documentElement.classList.remove('modal-open'));
  modal.addEventListener('click', (e) => {
    // clique fora da caixa (backdrop) fecha
    if (e.target === modal) {
      const r = modal.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) close();
    }
    const go = e.target.closest('[data-go]');
    if (go) show(idx + Number(go.dataset.go), { swap: true });
    const play = e.target.closest('[data-play]');
    if (play) {
      const box = play.parentElement;
      const [prov, vid] = box.dataset.video.split(':');
      const src = prov === 'vimeo'
        ? `https://player.vimeo.com/video/${encodeURIComponent(vid)}?autoplay=1&dnt=1`
        : `https://www.youtube-nocookie.com/embed/${encodeURIComponent(vid)}?autoplay=1&rel=0`;
      box.innerHTML = `<iframe src="${src}" title="Vídeo: ${esc(navList[idx].title)}" allow="autoplay; fullscreen; picture-in-picture; encrypted-media" allowfullscreen></iframe>`;
      box.querySelector('iframe').focus();
    }
    const lb = e.target.closest('[data-lb]');
    if (lb) {
      const p = navList[idx];
      const imgs = p.gallery?.length ? p.gallery : [p.cover];
      lightbox.open(imgs, Number(lb.dataset.lb), lb);
    }
  });
  modal.addEventListener('keydown', (e) => {
    if (lightbox.isOpen()) return;
    if (e.target.matches('input, textarea, select, iframe')) return;
    if (e.key === 'ArrowRight') show(idx + 1, { swap: true });
    if (e.key === 'ArrowLeft') show(idx - 1, { swap: true });
  });

  // Link direto: /#projeto/slug
  const fromHash = () => {
    const m = location.hash.match(/^#projeto\/(.+)$/);
    if (m) open(decodeURIComponent(m[1]));
  };
  fromHash();
  window.addEventListener('hashchange', fromHash);

  return { setFilter };
}

// ======================= LIGHTBOX =======================
function initLightbox() {
  const lb = document.querySelector('[data-lightbox]');
  const fig = lb.querySelector('[data-lb-fig]');
  const countEl = lb.querySelector('[data-lb-count]');
  let imgs = [];
  let i = 0;
  let opener = null;

  const preload = (k) => {
    const g = imgs[(k + imgs.length) % imgs.length];
    if (g) new Image().src = cdn(g.src, 1800, 'webp', 80);
  };
  const show = (k, dir = 0) => {
    i = (k + imgs.length) % imgs.length;
    const g = imgs[i];
    const set = isRemote(g.src) ? '' : [800, 1200, 1800].map((w) => `${cdn(g.src, w, 'webp', 80)} ${w}w`).join(', ');
    fig.innerHTML = `<img src="${cdn(g.src, 1800, 'webp', 80)}" ${set ? `srcset="${set}" sizes="100vw"` : ''} alt="${esc(g.alt)}" class="${dir > 0 ? 'is-in-r' : dir < 0 ? 'is-in-l' : ''}" decoding="async">`;
    const cap = g.caption ? ` — ${g.caption}` : '';
    countEl.textContent = imgs.length > 1 ? `${i + 1} / ${imgs.length}${cap}` : g.caption || '';
    const multi = imgs.length > 1;
    lb.querySelector('[data-lb-prev]').hidden = !multi;
    lb.querySelector('[data-lb-next]').hidden = !multi;
    preload(i + 1);
    preload(i - 1);
  };
  const close = () => {
    lb.close();
    fig.innerHTML = '';
    opener?.focus?.({ preventScroll: true });
  };

  lb.querySelector('[data-lb-prev]').addEventListener('click', () => show(i - 1, -1));
  lb.querySelector('[data-lb-next]').addEventListener('click', () => show(i + 1, 1));
  lb.querySelector('[data-lb-close]').addEventListener('click', close);
  lb.addEventListener('cancel', (e) => { e.preventDefault(); close(); });
  lb.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); show(i + 1, 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); show(i - 1, -1); }
  });
  let swiped = false;
  lb.addEventListener('click', (e) => {
    if (swiped) { swiped = false; return; }
    if (e.target === lb || e.target === fig) close();
  });

  // Swipe
  let sx = 0, sy = 0, on = false;
  lb.addEventListener('pointerdown', (e) => { on = true; swiped = false; sx = e.clientX; sy = e.clientY; });
  lb.addEventListener('pointerup', (e) => {
    if (!on) return;
    on = false;
    const dx = e.clientX - sx;
    const dy = e.clientY - sy;
    if (Math.abs(dx) > 12 || Math.abs(dy) > 12) swiped = true;
    if (imgs.length > 1 && Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) show(i + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
    else if (dy > 90 && Math.abs(dy) > Math.abs(dx)) { swiped = false; close(); }
  });
  lb.addEventListener('pointercancel', () => { on = false; });

  return {
    open(list, k = 0, from) {
      imgs = list;
      opener = from;
      show(k);
      lb.showModal();
      lb.querySelector('[data-lb-close]').focus({ preventScroll: true });
    },
    isOpen: () => lb.open,
  };
}
