# AGENTS

Site estático sem build; `netlify.toml` publica `public/`. Veja `PLAN.md` para o que falta.

- `public/index.html` — toda a marcação (hero, seções, `<dialog>` do modal e lightbox, formulário `contato` com Netlify Forms + honeypot).
- `public/css/styles.css` — tokens em `:root`/`[data-theme=dark]`; classe `.glass` com fallback via `@supports`.
- `public/js/spring.js` — motor de molas próprio (sem GSAP) + indicador deslizante.
- `public/js/hero.js` — formas como vetores `[w,h,8 raios,furo x/y/w/h,org]` interpolados por mola; intro temporizada.
- `public/js/works.js` — renderiza `public/data/projects.json`; imagens via `/.netlify/images`; deep link `#projeto/<id>`.
- `public/js/main.js` — tema, navbar, reveal, envio AJAX do formulário (POST url-encoded para `/`).

Convenções: JS em módulos ES, sem dependências; textos em pt-BR; respeitar `prefers-reduced-motion`.
