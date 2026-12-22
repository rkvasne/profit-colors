# Arquitetura — ProfitColors

Este documento descreve a arquitetura atual do **ProfitColors**, baseada estritamente nos arquivos presentes no repositório.

## 1. Visão Geral

O **ProfitColors** é uma aplicação web **100% estática e client-side**, escrita em HTML5, CSS3 e JavaScript Vanilla, sem backend, sem bundler, sem gerenciador de pacotes (`package.json`) e sem etapa de compilação.

- **Hospedagem alvo:** GitHub Pages em `https://rkvasne.github.io/profit-colors/`.
- **Execução:** todo o cálculo de cores, renderização em Canvas 2D, internacionalização (`pt-BR` / `en`) e persistência de histórico ocorre diretamente no navegador do usuário.
- **Estrutura de pastas:** páginas HTML na raiz (`index.html`, `app.html`, `404.html`), folhas de estilo em `css/` e scripts em `js/`.

## 2. Diagrama de Fluxo

```mermaid
flowchart TD
    User["Usuário no Navegador"]

    subgraph Pages["Páginas HTML"]
        Index["index.html (Landing Page)"]
        App["app.html (Conversor)"]
        Err404["404.html (Erro 404 Autocontida)"]
    end

    subgraph Styles["Estilos CSS"]
        StyleCSS["css/style.css (Tokens e Layout Global)"]
        LandingCSS["css/landing.css"]
        AppCSS["css/app.css"]
        Inline404["CSS/JS Inline (404.html)"]
    end

    subgraph Scripts["Scripts JS"]
        MainJS["js/main.js (i18n, Clipboard, Share)"]
        ChartJS["js/chart-bg.js (Canvas Candles)"]
        AppJS["js/app.js (Conversor, Canvas 2D, Histórico)"]
    end

    subgraph Storage["Persistência no Navegador (localStorage)"]
        HistKey["colorHistory (até 12 cores)"]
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

    Err404 --> Inline404

    MainJS <--> LangKey
    AppJS <--> HistKey
    AppJS --> MainJS
```

## 3. Módulos e Responsabilidades

| Arquivo(s) | Papel | Símbolos / Elementos Principais |
| :--- | :--- | :--- |
| `index.html`, `css/landing.css`, `js/chart-bg.js`, `js/main.js` | Landing page institucional, apresentação de recursos, FAQ accordion, animação de candles em fundo e alternância de idioma (`pt-BR` / `en`). | `requestAnimationFrame(animate)` (`js/chart-bg.js`), `updateLanguage`, `translations`, `currentLang` (`js/main.js`). |
| `app.html`, `css/app.css`, `js/app.js`, `js/main.js` | Ferramenta principal de conversão RGB/Hex para código inteiro do ProfitChart, seletor visual Canvas 2D, paletas pré-definidas, histórico persistente, cópia para área de transferência e atalhos de teclado. | `rgbToProfitCode`, `hexToRgb`, `rgbToHex`, `hsvToRgb`, `updateUI`, `initCanvas`, `drawColorPicker`, `pickHue`, `pickColor`, `#colorPicker`, `#huePicker`, `initProfitDefaults`, `initColorTable`, `HISTORY_KEY = 'colorHistory'`, `getStoredHistory`, `setStoredHistory`, `addToHistoryAndPersist`, `renderStoredHistory`, `setupShortcuts`, `copyToClipboard`, `shareUrl`. |
| `404.html` | Página de erro 404 totalmente autocontida (CSS e JS inline), desenhada para funcionar em rotas aninhadas sob o subcaminho `/profit-colors/` no GitHub Pages sem depender de caminhos relativos locais. | Estilos e script inline com links absolutos para `/profit-colors/` e `/profit-colors/app.html`. |
| `css/style.css` | Base visual global compartilhada entre `index.html` e `app.html`, definindo tokens CSS (`:root`), tema dark trading, navbar e footer. | Custom properties em `:root`, classes de navegação e rodapé globais. |

## 4. Fluxo de Conversão e Persistência

### 4.1 Fórmula de Conversão

Em `js/app.js`, a função `rgbToProfitCode(r, g, b)` converte os canais RGB (`0–255`) para o código inteiro esperado pelo ProfitChart (formato BGR little-endian de 24 bits):

```text
ProfitCode = R + (G * 256) + (B * 65536)
```

O fluxo na interface (`app.html` + `js/app.js`) sincroniza entradas numéricas RGB, campo hexadecimal (`handleHexUpdate` / `hexToRgb` / `rgbToHex`), seletores de Canvas 2D (`pickHue`, `pickColor`) e cliques em paletas (`initProfitDefaults`, `initColorTable`), atualizando o preview e o código final via `updateUI()`.

### 4.2 Persistência em `localStorage`

A aplicação não utiliza backend nem banco de dados; todo estado persistido fica no `localStorage` do navegador:

- **`colorHistory`** (`HISTORY_KEY` em `js/app.js`): array JSON com no máximo **12** objetos no formato `{ r, g, b, code }`. Ao ler (`getStoredHistory`), cada entrada é validada com `Number.isFinite` para `r`, `g`, `b` e `code`; em caso de dados corrompidos, a chave é removida via `localStorage.removeItem(HISTORY_KEY)`. Ao gravar (`setStoredHistory`), a lista é truncada com `.slice(0, 12)`.
- **`profit_lang`** (`js/main.js`): string de preferência de idioma (`'pt-BR'` ou `'en'`), lida na inicialização (`localStorage.getItem('profit_lang') || 'pt-BR'`) e gravada em `updateLanguage(lang)`.

## 5. Dependências Externas e Segurança

### 5.1 Dependências Carregadas via CDN

- **Font Awesome 6.4.2 (`cdnjs.cloudflare.com`)**: carregado em `index.html`, `app.html` e `404.html` com Subresource Integrity (`integrity="sha512-..."`), `crossorigin="anonymous"` e `referrerpolicy="no-referrer"`.
- **Google Fonts (`Inter`)**: carregado em `index.html`, `app.html` e `404.html` via `<link rel="preload" ... onload="this.onload=null;this.rel='stylesheet'">` com fallback `<noscript>`, **sem SRI** (comportamento comum no Google Fonts devido à entrega dinâmica por user-agent).

### 5.2 Controles Presentes e Lacunas Observadas no Código

- **Links externos:** todos os links `target="_blank"` utilizam `rel="noopener noreferrer"`.
- **Lacunas reais identificadas no código atual:**
  - `js/main.js:162` atribui `element.innerHTML = translations[lang][key]` para aplicar traduções (strings estáticas internas, mas ainda utilizando `innerHTML` em vez de `textContent`/DOM seguro).
  - Ausência de cabeçalho ou meta tag `Content-Security-Policy` (CSP).
  - Uso de handlers inline em HTML (`onclick="shareUrl()"`, `onclick="copyColorFromPreview()"` em `app.html` e `onload="..."` no preload de fontes em `index.html`, `app.html` e `404.html`), o que dificultaria uma CSP estrita sem `unsafe-inline`.
  - Ausência de Service Worker ou manifesto PWA.

## 6. Limitações Conhecidas e Itens Não Verificados

### 6.1 Limitações Conhecidas (Verificadas no Código)

- **Sem conversão inversa:** não há funcionalidade para converter um código inteiro ProfitChart de volta para RGB/Hex.
- **Campo `#rgbSingle` somente leitura funcionalmente:** o elemento `<input id="rgbSingle">` em `app.html` exibe a string `"R, G, B"`, mas não possui listener de entrada em `js/app.js` para aplicar valores digitados diretamente nele.
- **Canvas sem suporte a toque:** `#colorPicker` e `#huePicker` não registram eventos touch (`touchstart` / `touchmove`), limitando o arraste em dispositivos móveis.
- **Comportamento da tecla `Esc`:** em `setupShortcuts()` (`js/app.js`), `Escape` apenas remove o foco do elemento ativo (`blur()`) e fecha `#helpContent`, não resetando a cor selecionada.
- **Qualidade e automação:** o repositório não possui suíte de testes automatizados nem pipelines de CI/CD.

### 6.2 Itens Não Verificados

- **Funcionamento offline após cache do navegador:** `não verificado` (não há Service Worker implementado e o comportamento de cache HTTP em diferentes navegadores não foi testado).
- **Validação direta no software ProfitChart (Nelogica):** `não verificado` (a equivalência visual dos códigos gerados pela fórmula `R + (G * 256) + (B * 65536)` não foi testada diretamente dentro do aplicativo ProfitChart neste ambiente).
