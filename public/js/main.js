import { initHero } from './hero.js';
import { initWorks } from './works.js';

const root = document.documentElement;
const year = document.querySelector('[data-year]');
if (year) year.textContent = new Date().getFullYear();

// Carrega configurações do CMS (/data/settings.json) mantendo o layout idêntico
async function applySiteSettings() {
  try {
    const res = await fetch('/data/settings.json');
    if (!res.ok) return;
    const s = await res.json();

    if (s.name) {
      document.querySelectorAll('.nav__name, [data-site-name]').forEach((el) => { el.textContent = s.name; });
      const firstName = s.name.trim().split(/\s+/)[0];
      const sobreTitulo = document.getElementById('sobre-titulo');
      if (sobreTitulo && firstName) sobreTitulo.textContent = `Oi, eu sou o ${firstName}.`;
    }

    if (s.heroTitles) {
      for (const key of ['design', 'audiovisual', 'fotografia', 'contato']) {
        const tab = document.getElementById(`tab-${key}`);
        if (tab && s.heroTitles[key]) tab.dataset.title = s.heroTitles[key];
      }
      const heroTitle = document.querySelector('[data-title]');
      if (heroTitle && s.heroTitles.design) heroTitle.textContent = s.heroTitles.design;
    }

    if (s.bio) {
      const bioEl = document.querySelector('.about__bio');
      if (bioEl) bioEl.textContent = s.bio;
    }

    if (s.photo) {
      const pic = document.querySelector('.about__photo picture');
      if (pic) {
        const cdn = (w, fm) => `/.netlify/images?url=${encodeURIComponent(s.photo)}&w=${w}&fm=${fm}`;
        const source = pic.querySelector('source');
        const img = pic.querySelector('img');
        if (source) source.srcset = `${cdn(480, 'avif')} 480w, ${cdn(800, 'avif')} 800w`;
        if (img) {
          img.src = cdn(800, 'webp');
          img.srcset = `${cdn(480, 'webp')} 480w, ${cdn(800, 'webp')} 800w`;
          if (s.photoAlt) img.alt = s.photoAlt;
        }
      }
      const cap = document.querySelector('.about__photo figcaption');
      if (cap && s.photoCaption) cap.textContent = s.photoCaption;
    }

    const channels = [...document.querySelectorAll('.channels .channel')];
    const setChannel = (match, href, val) => {
      const a = channels.find((el) => el.querySelector('.channel__k')?.textContent.toLowerCase().includes(match));
      if (!a) return;
      if (!href) { a.parentElement.hidden = true; return; }
      a.parentElement.hidden = false;
      a.href = href;
      if (val) a.querySelector('.channel__v').textContent = val;
    };
    if (s.email) setChannel('e-mail', `mailto:${s.email}`, s.email);
    if (s.whatsapp) {
      const digits = s.whatsapp.replace(/\D/g, '');
      const wa = digits.startsWith('55') ? digits : `55${digits}`;
      setChannel('whatsapp', `https://wa.me/${wa}`, s.whatsapp);
    }
    if (s.socials) {
      setChannel('instagram', s.socials.instagram, s.socials.instagramLabel);
      setChannel('behance', s.socials.behance);
      setChannel('linkedin', s.socials.linkedin);
      setChannel('youtube', s.socials.youtube);
    }
  } catch {
    // fallback silencioso para o conteúdo estático do HTML
  }
}

await applySiteSettings();

// Tema
const tbtn = document.querySelector('[data-theme-toggle]');
const syncTheme = () => {
  const dark = root.dataset.theme === 'dark';
  tbtn?.setAttribute('aria-pressed', String(dark));
  tbtn?.setAttribute('aria-label', dark ? 'Ativar modo claro' : 'Ativar modo escuro');
};
tbtn?.addEventListener('click', () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  try { localStorage.setItem('theme', root.dataset.theme); } catch (e) {}
  syncTheme();
});
syncTheme();

// Navbar ganha blur ao rolar
const nav = document.querySelector('[data-nav]');
const onScroll = () => nav?.classList.toggle('is-scrolled', window.scrollY > 24);
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

// Revelação ao rolar
const io = 'IntersectionObserver' in window ? new IntersectionObserver((ens) => ens.forEach((e) => {
  if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
}), { threshold: 0.12 }) : null;
document.querySelectorAll('.reveal').forEach((el) => (io ? io.observe(el) : el.classList.add('is-in')));

const works = await initWorks().catch(() => ({}));
const go = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
initHero({
  onSeeWorks: (k) => { works.setFilter?.(k); go('trabalhos'); },
  onStartProject: () => go('contato'),
});
document.querySelector('[data-see-works]')?.addEventListener('click', (e) => e.preventDefault());
document.querySelector('[data-start]')?.addEventListener('click', (e) => e.preventDefault());

// Formulário (Netlify Forms via AJAX)
const form = document.querySelector('[data-form]');
const success = document.querySelector('[data-success]');
if (form) {
  const msgs = {
    nome: 'Informe seu nome.', email: 'Informe um e-mail válido.',
    tipo: 'Selecione o tipo de projeto.', mensagem: 'Escreva uma mensagem (mín. 10 caracteres).',
  };
  const check = (f) => {
    const ok = f.checkValidity();
    f.setAttribute('aria-invalid', String(!ok));
    const err = document.getElementById(f.getAttribute('aria-describedby'));
    if (err) err.textContent = ok ? '' : msgs[f.name] || 'Campo inválido.';
    return ok;
  };
  const fields = [...form.querySelectorAll('input[required], select, textarea')];
  fields.forEach((f) => f.addEventListener('blur', () => check(f)));
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const bad = fields.filter((f) => !check(f));
    if (bad.length) return bad[0].focus();
    const btn = form.querySelector('[data-submit]');
    const out = form.querySelector('[data-form-msg]');
    btn.disabled = true; out.textContent = '';
    try {
      const r = await fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(new FormData(form)).toString() });
      if (!r.ok) throw new Error();
      form.hidden = true; success.hidden = false; success.focus();
    } catch { out.textContent = 'Não foi possível enviar agora. Tente novamente ou use o e-mail ao lado.'; }
    btn.disabled = false;
  });
  document.querySelector('[data-again]')?.addEventListener('click', () => { form.reset(); success.hidden = true; form.hidden = false; });
}
