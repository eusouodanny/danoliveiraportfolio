# Painel de Edição — Portfólio Daniel Oliveira

Este site possui um painel visual (Decap CMS) em **`/admin`** para você adicionar, editar, reordenar e ocultar projetos, trocar imagens, colar links de vídeo e atualizar seus textos e links sem mexer em código.

---

## 1. Como entrar no `/admin` (primeira vez)

O painel usa sua própria conta do **GitHub** para fazer login. Para que o botão **"Entrar com o GitHub"** funcione na primeira vez, é preciso ativar a permissão entre o GitHub e a Netlify (leva cerca de 2 minutos e você só faz isso uma única vez):

1. **Criar o aplicativo de acesso no GitHub:**
   - Acesse [github.com/settings/developers](https://github.com/settings/developers) (logado na sua conta `eusouodanny`).
   - Clique em **OAuth Apps** → **New OAuth App**.
   - Preencha assim:
     - **Application name:** `Painel Portfolio Daniel`
     - **Homepage URL:** `https://danoliveiraportfolio.netlify.app`
     - **Authorization callback URL:** `https://api.netlify.com/auth/done`
   - Clique em **Register application**.
   - Copie o **Client ID** e clique em **Generate a new client secret** para gerar e copiar o **Client Secret**.

2. **Colar na Netlify:**
   - Abra o painel do projeto na Netlify: [app.netlify.com/projects/danoliveiraportfolio](https://app.netlify.com/projects/danoliveiraportfolio).
   - Vá em **Project configuration** → **Access & security** → **OAuth** → **Authentication providers** → **Install provider**.
   - Escolha **GitHub**, cole o **Client ID** e o **Client Secret** e salve.

3. **Garantir publicação automática ao salvar no painel:**
   - Ainda em **Project configuration** → **Build & deploy** → **Continuous deployment**, confira se o repositório `eusouodanny/danoliveiraportfolio` (branch `main`) está conectado, com comando de build `node scripts/build-data.mjs` e pasta de publicação `public`.
   - Pronto! Sempre que você salvar algo em `/admin`, o site atualiza sozinho em cerca de 1 minuto.

---

## 2. Como usar o painel no dia a dia

Acesse **`https://danoliveiraportfolio.netlify.app/admin`** (no computador ou no celular) e clique em **Entrar com o GitHub**.

### Adicionar um projeto
1. No menu lateral, clique em **Projetos** → **Novo Projeto**.
2. Preencha **Título**, **Categoria** (`Design`, `Audiovisual` ou `Fotografia`) e **Ano**.
3. Envie a **Imagem de capa** (ou deixe vazio se o projeto tiver um vídeo — a miniatura do vídeo será usada automaticamente).
4. Preencha a **Descrição curta**, **Descrição completa** e **Ferramentas usadas**.
5. Clique em **Publicar** → **Publicar agora** no topo.

### Trocar uma imagem
1. Abra o projeto desejado (ou vá em **Configurações do Site → Textos, Foto e Links** para trocar a sua foto da seção Sobre).
2. Clique em **Substituir imagem** (ou **Escolher uma imagem**), envie a nova foto do seu computador ou celular e clique em **Publicar**.
3. As imagens são salvas em `/images/uploads` e otimizadas automaticamente pelo Netlify Image CDN (WebP/AVIF e tamanhos responsivos).

### Colar um link do YouTube ou Vimeo
1. Dentro do projeto, vá até **Vídeos (YouTube ou Vimeo)** → **Adicionar Vídeos**.
2. Cole qualquer link do YouTube (`youtube.com/watch?v=...`, `youtu.be/...`, `youtube.com/shorts/...`, `embed/...`) ou do Vimeo (`vimeo.com/...`) e, se quiser, adicione uma legenda.
3. Não envie arquivos de vídeo — apenas cole o link. Se o link estiver incorreto, o painel exibirá um aviso antes de salvar.

### Reordenar e destacar projetos
- **Destaque:** ligue a opção **Destaque** para o projeto aparecer sempre nas primeiras posições do grid.
- **Ordem:** ajuste o número do campo **Ordem** (`1`, `2`, `3`...). Números menores aparecem primeiro.

### Despublicar (esconder) um projeto sem apagar
1. Abra o projeto no painel.
2. Desligue a chave **Publicado** e clique em **Publicar**.
3. O projeto some do site público em ~1 minuto, mas continua salvo no painel caso você queira reativar depois.
