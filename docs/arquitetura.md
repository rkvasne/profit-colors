# Arquitetura — ProfitColors

Este documento descreve a arquitetura atual do **ProfitColors**, baseada estritamente nos arquivos presentes no repositório ao final das Ondas 1–3 (`T-01`..`T-06`).

## 1. Visão Geral

O **ProfitColors** é uma aplicação web **100% estática e client-side**, escrita em HTML5, CSS3 e JavaScript Vanilla com **ES Modules nativos** (`<script type="module">`), sem backend, sem frameworks e sem bundler/etapa de compilação.

- **Hospedagem alvo:** GitHub Pages em `https://rkvasne.github.io/profit-colors/`.
- **Execução:** todo o cálculo bidirecional de cores, renderização e interação em Canvas 2D, internacionalização (`pt-BR` / `en`) e persistência de histórico ocorre diretamente no navegador do usuário.
- **Empacotamento e Qualidade:** possui `package.json` minimalista (`"type": "module"`, `"private": true`, zero dependências, sem bundler), suíte de testes unitários nativa via `node --test` em `tests/color-core.test.js` (**33 testes**) e pipeline de CI em `.github/workflows/ci.yml` (verificação de sintaxe `node --check` em todos os arquivos de `js/` + execução de `node --test`).
- **Estrutura de pastas:** páginas HTML na raiz (`index.html`, `app.html`, `404.html`), folhas de estilo em `css/`, scripts em `js/`, testes em `tests/` e automação de CI em `.github/workflows/`.

## 2. Diagrama de Fluxo

```mermaid
flowchart TD
    User["Usuário no Navegador"]

    subgraph Pages["Páginas HTML"]
        Index["index.html (Landing Page)"]
        App["app.html (Conversor)"]
        Err404["404.html (Erro 404)"]
    end

    subgraph Styles["Estilos CSS"]
        StyleCSS["css/style.css (Tokens e Layout Global)"]
        LandingCSS["css/landing.css"]
        AppCSS["css/app.css"]
        Inline404CSS["CSS Inline (404.html)"]
    end

    subgraph Scripts["Scripts JS"]
        ColorCore["js/color-core.js (Núcleo Puro ESM)"]
        MainJS["js/main.js (i18n, Clipboard, Share, FAQ)"]
        ChartJS["js/chart-bg.js (Canvas Candles)"]
        AppJS["js/app.js (Conversor, Canvas 2D, Histórico)"]
        Script404["js/404.js (defer: ano e #pathChip)"]
    end

    subgraph Quality["Testes e CI"]
        Tests["tests/color-core.test.js (node --test, 33 testes)"]
        CI[".github/workflows/ci.yml (Node 22)"]
    end

    subgraph Storage["Persistência no Navegador (localStorage)"]
        HistKey["colorHistory (até 12 cores sanitizadas)"]
        LangKey["profit_lang ('pt-BR' | 'en')"]
    end

    User --> Index
    User --> App
    User --> Err404

    Index --> StyleCSS
    Index --> LandingCSS
    Index --> ChartJS
    Index --> MainJS

    App --> StyleCSS
    App --> AppCSS
    App --> MainJS
    App --> AppJS

    Err404 --> Inline404CSS
    Err404 --> Script404

    MainJS --> ColorCore
    AppJS --> ColorCore
    AppJS --> MainJS
    MainJS <--> LangKey
    AppJS <--> HistKey

    Tests --> ColorCore
    CI --> Tests
```

## 3. Módulos e Responsabilidades

| Arquivo(s) | Papel | Símbolos / Elementos Principais |
| :--- | :--- | :--- |
| `js/color-core.js` | Núcleo puro de domínio em ES Modules, sem dependência de DOM, compartilhado entre navegador e testes unitários. | `rgbToProfitCode`, `profitCodeToRgb`, `hexToRgb`, `rgbToHex`, `parseRgbString`, `hsvToRgb`, `rgbToHsv`, `clientToCanvasCoords`, `sanitizeHistoryItem`, `sanitizeHistoryList`, `resolveLanguage`, `clampChannel`, `isValidChannel`, `normalizeRgb`. |
| `js/main.js` | Utilitários globais compartilhados: i18n `textContent`-only (sem `innerHTML`), persistência de idioma com `try/catch`, cópia para área de transferência com fallback, compartilhamento de URL e FAQ acessível por teclado. | `readStoredLang`, `writeStoredLang`, `t`, `updateLanguage`, `copyToClipboard`, `fallbackCopyText`, `showCopyMessage`, `shareUrl`, `translations`. |
| `js/app.js` | Controlador da ferramenta de conversão em `app.html`: inputs bidirecionais não-destrutivos (RGB, `#rgbSingle`, Hex e código ProfitChart), Pointer Events no Canvas 2D (mouse, toque e caneta), paletas, histórico ordenado/sincronizado, atalhos e a11y de teclado. | `setColorState`, `updateUI`, `syncColorPickerHue`, `initCanvas`, `drawColorPicker`, `pickHue`, `pickColor`, `bindCanvasPointerEvents`, `handleProfitCodeInput`, `handleRgbSingleInput`, `handleChannelInput`, `handleHexInput`, `initProfitDefaults`, `initColorTable`, `getStoredHistory`, `setStoredHistory`, `addToHistoryAndPersist`, `renderStoredHistory`, `setupShortcuts`, `copyCurrentResult`, `copyColorFromPreview`. |
| `js/404.js` | Script externo carregado via `<script src="/profit-colors/js/404.js" defer>` em `404.html`, mantendo compatibilidade com CSP estrita (`script-src 'self'`). | Atualização de `#currentYear` e exibição condicional da rota acessada em `#requestedPath` / `#pathChip`. |
| `index.html`, `css/landing.css`, `js/chart-bg.js` | Landing page institucional, apresentação de recursos, FAQ accordion, animação de candles em fundo e alternância de idioma (`pt-BR` / `en`). | `requestAnimationFrame(animate)` (`js/chart-bg.js`), integração com `js/main.js`. |
| `app.html`, `css/app.css` | Estrutura e estilização da interface do conversor, seletores Canvas 2D (`#colorPicker`, `#huePicker`), grades responsivas de paletas (12/6/4 colunas) e grade fluida do histórico (`.history-grid` com `auto-fill`). | Inputs `#profitCodeInput`, `#red`, `#green`, `#blue`, `#rgbSingle`, `#hexInput`, `#colorPicker`, `#huePicker`, `.history-grid`. |
| `404.html` | Página de erro 404 com CSS inline e links absolutos para `/profit-colors/` e `/profit-colors/app.html`, projetada para rotas aninhadas no GitHub Pages, delegando a lógica JS ao módulo externo `js/404.js`. | CSS autocontido + `<script src="/profit-colors/js/404.js" defer>`. |
| `css/style.css` | Base visual global compartilhada entre `index.html` e `app.html`, definindo tokens CSS (`:root`), tema dark trading, navbar e footer. | Custom properties em `:root`, classes de navegação e rodapé globais. |
| `package.json`, `tests/color-core.test.js`, `.github/workflows/ci.yml` | Manifesto minimalista (`"type": "module"`, zero dependências), suíte de **33 testes unitários** sobre `js/color-core.js` e CI em GitHub Actions (Node 22). | `npm test` (`node --test`), `node --check` nos 5 scripts de `js/`. |

## 4. Fluxo de Conversão e Persistência

### 4.1 Fórmula de Conversão (Direta e Inversa)

Em `js/color-core.js`, a conversão entre canais RGB (`0–255`) e o código inteiro do ProfitChart (formato BGR little-endian de 24 bits, intervalo válido `[0..16777215]`) é bidirecional:

```text
Direta (RGB -> ProfitCode):
ProfitCode = R + (G * 256) + (B * 65536)

Inversa (ProfitCode -> RGB, para inteiro em [0..16777215]):
R = code & 255
G = (code >> 8) & 255
B = (code >> 16) & 255
```

O controlador `js/app.js` sincroniza entradas numéricas RGB (`#red`, `#green`, `#blue`), campo combinado (`#rgbSingle` via `parseRgbString`), campo hexadecimal (`#hexInput` de 3 ou 6 dígitos via `hexToRgb`/`rgbToHex`), campo do código ProfitChart (`#profitCodeInput` via `profitCodeToRgb`), Canvas 2D com Pointer Events (`pickHue`, `pickColor` usando `clientToCanvasCoords`, `hsvToRgb` e `rgbToHsv`) e paletas (`initProfitDefaults`, `initColorTable`). A digitação usa validação não-destrutiva (não sobrescreve o campo atualmente em foco enquanto o usuário digita) e normaliza no commit/blur.

### 4.2 Persistência em `localStorage`

A aplicação não utiliza backend nem banco de dados; todo estado persistido fica no `localStorage` do navegador, com proteção via `try/catch` para ambientes com armazenamento restrito:

- **`colorHistory`** (`HISTORY_KEY` em `js/app.js`): array JSON com no máximo **12** objetos no formato `{ r, g, b, code }`. A leitura (`getStoredHistory`) sanitiza cada item via `sanitizeHistoryItem` / `sanitizeHistoryList` (`js/color-core.js`), validando canais, recalculando/conferindo o código, deduplicando e truncando em 12 itens; em caso de JSON inválido ou erro de acesso, remove ou ignora a chave corrompida sem quebrar a interface. A gravação (`setStoredHistory`) persiste a lista ordenada (mais recente primeiro) sincronizada com a UI.
- **`profit_lang`** (`js/main.js`): preferência de idioma (`'pt-BR'` ou `'en'`), lida por `readStoredLang()` (validada via `resolveLanguage` em `js/color-core.js` com fallback `'pt-BR'`) e gravada por `writeStoredLang(lang)`, ambas protegidas por `try/catch`.

## 5. Dependências Externas e Segurança

### 5.1 Dependências Carregadas via CDN

- **Font Awesome 6.4.2 (`cdnjs.cloudflare.com`)**: carregado em `index.html`, `app.html` e `404.html` com Subresource Integrity (`integrity="sha512-..."`), `crossorigin="anonymous"` e `referrerpolicy="no-referrer"`.
- **Google Fonts (`Inter`)**: carregado em `index.html`, `app.html` e `404.html` via `<link rel="stylesheet">` (sem handler `onload` inline), **sem SRI** (comportamento esperado do Google Fonts devido à entrega dinâmica de CSS por user-agent).

### 5.2 Controles de Segurança Concluídos (ADR-006)

O endurecimento previsto no **ADR-006** foi concluído na `T-06`:

- **Zero `innerHTML`:** `js/main.js` aplica traduções exclusivamente via `textContent` e manipulação segura de DOM; não há uso de `innerHTML` no projeto.
- **Zero handlers e scripts inline:** todos os handlers inline (`onclick`, `onload`) e o script inline de `404.html` foram removidos e migrados para listeners em `js/app.js`, `js/main.js` e `js/404.js` (`defer`).
- **Validação de idioma:** `resolveLanguage` (`js/color-core.js`) garante lista fechada de idiomas suportados (`['pt-BR', 'en']`) com fallback determinístico.
- **Content Security Policy (CSP):** `<meta http-equiv="Content-Security-Policy">` configurada nas três páginas (`index.html`, `app.html` e `404.html`) com `script-src 'self'`, `object-src 'none'`, `base-uri 'self'` e `form-action 'self'`.
- **Links externos e SRI:** todos os links `target="_blank"` usam `rel="noopener noreferrer"` e o CSS do Font Awesome 6.4.2 utiliza SRI (`sha512`).
- **Pendências documentadas fora do escopo do ADR-006:** Google Fonts permanece sem SRI por limitação do provedor, e não há Service Worker/manifesto PWA implementado.

## 6. Limitações Conhecidas e Itens Não Verificados

### 6.1 Pendências Reais Pós-MVP

- **Sem Service Worker / PWA offline:** a aplicação não inclui Service Worker nem manifesto web app para uso offline garantido.
- **Google Fonts via CDN externa:** a fonte `Inter` depende de carregamento via `fonts.googleapis.com` / `fonts.gstatic.com` sem SRI (com fallback para fontes do sistema quando indisponível).
- **Nomes das paletas apenas em PT-BR:** os rótulos das paletas pré-definidas em `js/app.js` (`initProfitDefaults`, `initColorTable`) ainda estão definidos apenas em português (`pt-BR`).

### 6.2 Itens Não Verificados

- **Validação direta no software ProfitChart (Nelogica):** `não verificado` (a equivalência visual dos códigos gerados e decodificados pela fórmula BGR de 24 bits não foi testada diretamente dentro do aplicativo ProfitChart da Nelogica neste ambiente).
- **Checagem visual e de console em navegador pós-MVP:** `não verificado` (a verificação manual em navegador real para conferência visual de layout, CSP sem avisos no console e comportamento em dispositivos móveis/touch permanece pendente pós-MVP).
