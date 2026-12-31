# 🎆 Feliz Ano Novo 2027 — Painel Gerador + Homenagem Automática

Projeto completo em **2 páginas** prontas para publicar no GitHub Pages:

1. **`web/index.html` (Site 1 — Painel Gerador):** você entra, escolhe **Igreja Nova Dimensão**, **Tiago Sarmento e família** ou qualquer outro nome, define se quer usar apenas paisagens (`semfotos=1`), informa opcionalmente o seu WhatsApp para retorno, e gera o link ou envia direto no WhatsApp.
2. **`web/homenagem.html` (Site 2 — Homenagem Automática):** link enviado para a pessoa. Abre sem barras nem botões, tenta iniciar a música (*Santo Pra Sempre*, 3 minutos) e os fogos automaticamente (exibindo apenas um `▶` discreto se o navegador bloquear o som automático), entra em tela cheia ao tocar quando suportado pelo aparelho (Android/PC) e, ao final dos 3 minutos, oferece o retorno direto para o **WhatsApp**.

- **Capa incluída:** `web/assets/media/og-preview-2027.jpg` (1280×720, arte *"Somente pela Fé"* sem figuras humanas/santos).
- **Ícones PWA incluídos:** `web/assets/media/icon-192.png`, `icon-512.png` e `web/manifest.webmanifest` (`display: fullscreen`).
- **Música incluída:** `web/assets/audio/musica.mp3` (*Santo Pra Sempre*, trecho de 3 minutos com *fade-out* suave).
- **Motor Gráfico:** C++20 compilado para **WebAssembly** no GitHub Actions + espelho local automático.

## 🚀 Publicar no GitHub Pages (1 comando)

1. Extraia o `.zip` e crie um repositório vazio no GitHub.
2. Execute **`publicar_github.bat`** (Windows) ou `./publicar_github.sh` (Linux/macOS) e cole a URL do repositório.
3. No GitHub, ative **Settings → Pages → Build and deployment → Source: GitHub Actions**.
4. Aguarde ~2 minutos e abra:
   - **Seu painel:** `https://SEU_USUARIO.github.io/SEU_REPOSITORIO/`
   - **Exemplo gerado para a Igreja:** `https://SEU_USUARIO.github.io/SEU_REPOSITORIO/homenagem.html?para=Igreja+Nova+Dimens%C3%A3o&semfotos=1`
   - **Exemplo gerado para Tiago:** `https://SEU_USUARIO.github.io/SEU_REPOSITORIO/homenagem.html?para=Tiago+Sarmento+e+fam%C3%ADlia`

## 💻 Testar no computador

- **Windows:** duplo clique em `ABRIR_SITE.bat`
- **Linux / macOS:** `chmod +x abrir_site.sh && ./abrir_site.sh`

## ℹ️ Sobre limites naturais de navegadores

Por regras de segurança do Safari (iPhone) e Chrome (Android/PC):
- Um link de navegador comum não pode burlar o primeiro toque para áudio com som nem ocultar à força a barra de endereço antes do toque do usuário. Em `homenagem.html`, caso o autoplay com som seja bloqueado, aparece somente um `▶` minimalista sobre os fogos ao vivo, e o toque já ativa som e tela cheia (Android/PC).
- Da mesma forma, um site comum não pode fechar sozinho o navegador e pular de volta ao WhatsApp sem um toque do usuário no final (exceto quando aberto via `window.open`). Ao final dos 3 minutos, a página tenta fechar automaticamente se permitido e exibe o botão direto **Voltar para o WhatsApp** (que já abre sua conversa se você preencher o seu número no painel).
