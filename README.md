# 🎆 Feliz Ano Novo 2027 — Homenagem C++20 & WebAssembly

Site comemorativo cinematográfico criado para celebrar a chegada de **2027**:

- **De:** Francisco Gambarra e família
- **Para:** Tiago Sarmento e família
- **Cenário:** Vale dos Dinossauros — Sousa, Paraíba
- **Duração:** Exatamente **3 minutos (180 segundos)** sincronizados à música de Ano Novo
- **Música:** MP3 local embutido (`web/assets/audio/musica.mp3` — *Santo Pra Sempre*, trecho de 3 minutos com *fade-out* suave)
- **Motor Gráfico:** C++20 compilado para **WebAssembly** (via Emscripten) + composição aditiva luminosa em 60+ FPS (fogos de artifício multiestágio, flores de luz em espiral áurea e poeira estelar)

---

## 🚀 Como usar sem complicação (1 clique)

### Opção 1 — Testar agora no seu computador
- **Windows:** dê um duplo clique em **`ABRIR_SITE.bat`**
- **Linux / macOS:** execute `chmod +x abrir_site.sh && ./abrir_site.sh`
- No navegador, clique no botão dourado único **`▶ INICIAR HOMENAGEM 2027`**.

### Opção 2 — Colocar no ar no GitHub Pages (com C++20/WASM compilado automaticamente!)
1. Crie um repositório vazio no GitHub (por exemplo, `feliz-ano-novo-2027`).
2. Execute **`publicar_github.bat`** (Windows) ou `./publicar_github.sh` (Linux/macOS) e cole o link do repositório.
3. No GitHub, abra **Settings → Pages → Build and deployment → Source** e escolha **GitHub Actions**.
4. O workflow em `.github/workflows/deploy-pages.yml` vai automaticamente:
   - Compilar e rodar os testes unitários em **C++20** (`g++`)
   - Compilar o motor gráfico em **WebAssembly** (`feliz2027.js` + `feliz2027.wasm`) via Emscripten
   - Publicar tudo no link do GitHub Pages para enviar direto para Tiago Sarmento e família!

---

## 🎵 Quer trocar qual trecho de 3 minutos da música toca?

Como o vídeo do YouTube tem **1h 34m 18s**, o site vem configurado para tocar automaticamente do `00:00` ao `03:00`.
Você pode escolher qualquer outro trecho de 3 minutos de duas formas:

1. **Pelo próprio link do site (mais rápido!):** adicione `?t=SEGUNDOS` ao final do endereço. Exemplo: `?t=300` toca de `05:00` até `08:00`.
2. **Fixo no código:** altere `"startSec"` e `"endSec"` em `web/config/tribute_config.json` (e em `config/tribute_config.json`).

---

## 🏗 Arquitetura Profissional

```text
feliz-ano-novo-2027/
├── .github/workflows/deploy-pages.yml   # CI/CD: testes C++20 + build WASM + deploy Pages
├── CMakeLists.txt                       # Build CMake (nativo + Emscripten/WebAssembly)
├── Makefile                             # Atalhos make test / make native / make wasm
├── config/tribute_config.json           # Metadados, música e roteiro das 16 cenas
├── include/
│   ├── core/                            # Math, Config (180s), Timeline
│   ├── graphics/                        # ColorPalette, ParticleSystem (fogos & flores)
│   └── app/                             # TributeEngine (orquestrador)
├── src/
│   ├── core/Timeline.cpp                # Sequenciador de 16 cenas e curva Ken Burns
│   ├── graphics/ParticleSystem.cpp      # Pool fixo de 1800 partículas (zero alocação por quadro)
│   ├── app/TributeEngine.cpp            # Controle automático + interatividade
│   ├── app/main_wasm.cpp                # API C ABI exportada para WebAssembly (HEAPF32)
│   └── main_native.cpp                  # Simulador nativo de 10.801 quadros (180s @ 60 FPS)
├── tests/test_engine.cpp                # Testes unitários C++20
└── web/
    ├── index.html                       # Interface automática com botão único
    ├── css/style.css                    # Visual cinematográfico ouro champanhe / azul-noite
    ├── js/
    │   ├── engine-bridge.js             # Ponte WASM zero-copy + espelho local automático
    │   ├── audio-player.js              # Player MP3 HTML5 (iPhone/Android) + fallback Web Audio
    │   ├── media-stage.js               # Palco Ken Burns + crossfade de fotos e vídeos
    │   └── main.js                      # Orquestração 1-clique
    ├── config/tribute_config.json       # Configuração carregada pelo navegador
    ├── build/                           # Saída automática do Emscripten (.js + .wasm)
    └── assets/media/
        ├── fotos/                       # As 5 fotos originais de Sousa/Vale dos Dinossauros
        ├── destaques/                   # 8 quadros curados dos vídeos
        └── videos/                      # 5 clipes WebM (VP8) leves e compatíveis
```

---

## 🛠 Compilar e testar manualmente (opcional)

```bash
# Testes unitários e simulação nativa de 3 minutos em C++20
make test
make native

# Compilar WebAssembly localmente (se tiver Emscripten instalado)
make wasm
```

## Prévia de imagem no WhatsApp (`og:image`)

O `web/index.html` já está configurado com tags Open Graph (`og:image`) e o workflow `.github/workflows/deploy-pages.yml` preenche automaticamente a URL absoluta do GitHub Pages na hora de publicar.
Basta salvar a imagem de capa em `web/assets/media/og-preview-2027.jpg` antes de enviar ao GitHub.
