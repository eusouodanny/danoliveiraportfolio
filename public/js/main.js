import { initHero } from './hero.js';
import { initWorks } from './works.js';

const root = document.documentElement;
const year = document.querySelector('[data-year]');
if (year) year.textContent = new Date().getFullYear();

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
