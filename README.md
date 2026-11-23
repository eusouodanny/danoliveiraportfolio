# Daniel Oliveira — Portfólio

Portfólio estático (HTML, CSS e JS puros, sem build) de Design, Audiovisual e Fotografia, hospedado na Netlify.
Usa Netlify Forms (contato) e Netlify Image CDN (WebP/AVIF com srcset).

## Rodar localmente
```
netlify dev --port 8889
```
(ou qualquer servidor estático apontando para `public/`; as imagens otimizadas só funcionam com `netlify dev`.)

## Como atualizar
- **Projetos:** edite `public/data/projects.json`. Cada item vira um card. `category`: `design`, `audiovisual` ou `fotografia`. Vídeo: `"video": {"provider": "youtube"|"vimeo", "id": "..."}`. Itens com `"_exemplo": true` são fictícios — substitua.
- **Imagens:** coloque arquivos em `public/img/` e aponte `src` no JSON; informe `ratio` (largura/altura) e `alt`.
- **Textos do hero:** atributos `data-title` dos botões do seletor em `public/index.html`.
- **Bio, serviços, redes:** seção Sobre e Contato em `public/index.html` (troque Behance, LinkedIn e Vimeo pelos seus links).
- **Cores:** variáveis em `:root` e `[data-theme="dark"]` no início de `public/css/styles.css`.
- **Foto do Sobre:** substitua `public/img/sobre-daniel.jpg`.

## Roadmap
Veja `PLAN.md`.
