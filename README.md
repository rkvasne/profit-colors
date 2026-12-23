<div align="center">

# 🎨 ProfitColors (ProfitChart Color Converter)

**Ferramenta web estática client-side para traders converterem cores bidirecionalmente entre RGB, Hex, RGB String e o código inteiro do ProfitChart (`0–16777215`), com seletor visual em Canvas 2D (mouse e touch), paletas responsivas e histórico local.**

[![Versão](https://img.shields.io/badge/vers%C3%A3o-v0.2.1-2563eb?style=for-the-badge)](./CHANGELOG.md)
[![Licença](https://img.shields.io/github/license/rkvasne/profit-colors?style=for-the-badge)](./LICENSE)
[![GitHub Stars](https://img.shields.io/github/stars/rkvasne/profit-colors?style=for-the-badge)](https://github.com/rkvasne/profit-colors/stargazers)
[![GitHub Issues](https://img.shields.io/github/issues/rkvasne/profit-colors?style=for-the-badge)](https://github.com/rkvasne/profit-colors/issues)
[![GitHub Pages](https://img.shields.io/badge/GitHub%20Pages-online-16a34a?style=for-the-badge)](https://rkvasne.github.io/profit-colors/)

[**🚀 Abrir Aplicativo**](https://rkvasne.github.io/profit-colors/app.html) •
[**🌐 Landing Page**](https://rkvasne.github.io/profit-colors/) •
[**📋 Changelog**](./CHANGELOG.md) •
[**🏗️ Arquitetura**](./docs/arquitetura.md) •
[**🧭 Decisões**](./docs/decisoes.md)

<br />

<img src="./preview-image.png" alt="Preview da interface do ProfitColors" width="100%" />

</div>

---

## 📌 Visão Geral e Status

O **ProfitColors** é uma aplicação web 100% estática (*client-side*), sem backend e sem telemetria, hospedada no GitHub Pages em [`rkvasne.github.io/profit-colors/`](https://rkvasne.github.io/profit-colors/) (aplicativo direto em [`app.html`](https://rkvasne.github.io/profit-colors/app.html)).

- **Status atual:** release `v0.2.1` (MVP) em `main` / GitHub Pages.
- **Histórico de alterações:** mantido exclusivamente em [`CHANGELOG.md`](./CHANGELOG.md) (fonte única da verdade).

---

## ✨ Funcionalidades

### 🔄 Conversão Bidirecional Completa
- **RGB (`0–255`), `#rgbSingle` (RGB String), `Hex` (3 e 6 dígitos) ↔ Código Profit inteiro (`0–16777215`):** todos os campos sincronizam nos dois sentidos a partir do núcleo puro em `js/color-core.js`.
- **Validação não-destrutiva:** entradas parciais ou inválidas não sobrescrevem o texto durante a digitação e sinalizam o estado visual e semântico via `aria-invalid`.

### 🎨 Seletor Visual, Paletas e Histórico
- **Seletor Canvas 2D (mouse e touch):** interação unificada com Pointer Events em `#colorPicker` e `#huePicker`, conversão precisa de escala CSS→canvas, *clamp* nas bordas e `touch-action: none`.
- **Paletas responsivas em `<details>`:** grid adaptativo (**12 colunas** no desktop, **6** no tablet e **4** no mobile) para:
  - **Cores Padrão ProfitChart:** 60 cores HSV com 5 destaques Profit + 12 tons neutros/dark.
  - **Tabela de Cores Hue:** 60 cores HSV + 12 tons de cinza.
- **Histórico local ordenado:** salva até **12 cores** recentes em `localStorage['colorHistory']` com ordenação da mais recente para a mais antiga e sincronização do matiz puro ao selecionar um item.

### ⚡ Navegação Mobile, Teclado e Acessibilidade
- **Navegação mobile (`<= 768px`):** mantém `#lang-toggle` e o botão **"Abrir App"** acessíveis em telas pequenas.
- **Acessibilidade por teclado:** suporte a `Tab`, `Enter`, `Space`, indicadores de foco com `:focus-visible`, além dos atalhos do app:
  - `Alt + C`: copiar o código Profit da cor atual.
  - `Alt + H`: focar o campo Hex.
  - `Alt + R` / `Alt + G` / `Alt + B`: focar os campos R, G ou B.
  - `Esc`: resetar a cor atual para `#000000`, fechar o painel de ajuda e remover o foco do campo ativo.
- **Idioma (PT-BR / EN):** alternância disponível na landing page e no app, persistida em `localStorage['profit_lang']` com validação segura (`resolveLanguage`). As paletas de cores permanecem em PT-BR.
- **Compartilhamento e clipboard resilientes:** usa Web Share API e Clipboard API quando disponíveis, com fallback legado para cópia.

### 🛡️ Segurança Client-Side (ADR-006)
- **Zero `innerHTML`** e **zero handlers/scripts inline** (`onclick`, `<script>` inline removidos; `js/404.js` externo na página `404.html`).
- **Content Security Policy (CSP):** todas as páginas declaram `<meta http-equiv="Content-Security-Policy">` com `script-src 'self'`.
- **Validação de entrada e estado:** idioma validado por *allowlist* (`resolveLanguage`) e manipulação segura de `localStorage` com fallback em memória.

---

## 🧮 Fórmula de Conversão

```javascript
// RGB -> Inteiro ProfitChart (0 a 16777215)
const profitCode = r + g * 256 + b * 65536;

// Inteiro ProfitChart -> RGB
const r = profitCode & 255;
const g = (profitCode >> 8) & 255;
const b = (profitCode >> 16) & 255;
```

Onde `r`, `g` e `b` são inteiros entre `0` e `255`.

---

## 🛠️ Stack Tecnológica

- **Núcleo:** HTML5, CSS3 e JavaScript Vanilla com **ES Modules nativos** (`type="module"`), sem frameworks, sem bundler e com zero dependências externas em `package.json`.
- **Dependências externas via CDN:**
  - Font Awesome `6.4.2` via cdnjs (com Subresource Integrity — SRI).
  - Google Fonts (`Inter`).

---

## 🚀 Como Rodar Localmente

### 1. Versão Online (GitHub Pages)
- **Landing page:** [https://rkvasne.github.io/profit-colors/](https://rkvasne.github.io/profit-colors/)
- **Aplicativo:** [https://rkvasne.github.io/profit-colors/app.html](https://rkvasne.github.io/profit-colors/app.html)

### 2. Execução Local (Servidor HTTP obrigatório)
Por utilizar **ES Modules nativos (`<script type="module">`)**, abrir os arquivos diretamente via `file://` faz o navegador bloquear os imports ESM por política de CORS. Utilize sempre um servidor HTTP local (como `python -m http.server 8000` ou a extensão **Live Server** do VS Code):

```bash
git clone https://github.com/rkvasne/profit-colors.git
cd profit-colors
python -m http.server 8000
```

Depois acesse `http://localhost:8000/` ou `http://localhost:8000/app.html`.

---

## 🧪 Scripts e Qualidade

O repositório possui um [`package.json`](./package.json) minimalista (`"type": "module"`, zero dependências e sem bundler) dedicado à execução de testes com o runner nativo do Node.js:

```bash
npm test
```

- **Suíte unitária:** executa `node --test` com **33 testes unitários** em [`tests/color-core.test.js`](./tests/color-core.test.js) cobrindo conversões RGB/Hex/Profit, parsing, validação, histórico e idioma.
- **Integração Contínua (CI):** o workflow [`.github/workflows/ci.yml`](./.github/workflows/ci.yml) roda automaticamente em `push` para `main` e em `pull_request` (Node 22), validando sintaxe com `node --check` nos 5 arquivos JS e executando `node --test`.

---

## 🔐 Variáveis de Ambiente

Nenhuma variável de ambiente é lida no código-fonte. Consulte [`.env.example`](./.env.example) para referência formal.

---

## 📁 Estrutura de Pastas

```text
profit-colors/
├── .github/
│   ├── ISSUE_TEMPLATE/
│   │   ├── bug_report.md
│   │   └── feature_request.md
│   └── workflows/
│       └── ci.yml
├── css/
│   ├── app.css
│   ├── landing.css
│   └── style.css
├── docs/
│   ├── arquitetura.md
│   └── decisoes.md
├── js/
│   ├── 404.js
│   ├── app.js
│   ├── chart-bg.js
│   ├── color-core.js
│   └── main.js
├── memory/
│   └── tasks/
├── tests/
│   └── color-core.test.js
├── .env.example
├── 404.html
├── app.html
├── CHANGELOG.md
├── CODE_OF_CONDUCT.md
├── CONTRIBUTING.md
├── index.html
├── LICENSE
├── package.json
├── preview-image.png
├── README.md
└── SECURITY.md
```

---

## 📚 Documentação e Governança

| Documento | Descrição |
| --- | --- |
| [`CHANGELOG.md`](./CHANGELOG.md) | Histórico oficial de versões (SSoT) |
| [`docs/arquitetura.md`](./docs/arquitetura.md) | Arquitetura, módulos e fluxo de dados |
| [`docs/decisoes.md`](./docs/decisoes.md) | Decisões técnicas e trade-offs registrados |
| [`CONTRIBUTING.md`](./CONTRIBUTING.md) | Guia para contribuições e pull requests |
| [`CODE_OF_CONDUCT.md`](./CODE_OF_CONDUCT.md) | Código de conduta da comunidade |
| [`SECURITY.md`](./SECURITY.md) | Política de divulgação de vulnerabilidades |
| [`LICENSE`](./LICENSE) | Licença MIT |

---

## ⚠️ Itens Não Verificados

Para manter a documentação estritamente alinhada ao que foi verificado no código-fonte e na suíte automatizada, os pontos abaixo permanecem marcados explicitamente como **`não verificado`**:

- **Validação direta no software ProfitChart (Nelogica):** `não verificado` — a conferência do inteiro gerado dentro da plataforma proprietária não foi executada neste ambiente.
- **Suíte E2E automatizada em navegador:** `não verificado` — o QA interativo manual em navegador foi concluído com **PASS** em produção na `v0.2.0` (`index.html`, `app.html`, rota `404`, mobile `375x812`, navegação por teclado e 0 violações de CSP), mas não há suíte E2E automatizada implementada.
- **Disponibilidade em tempo real de links externos:** `não verificado`.
- **SLA de resposta de 48h descrito em `SECURITY.md`:** `não verificado`.

---

## 👤 Autor e Licença

Desenvolvido por **Raphael Kvasne**

- 🌐 Site: [kvasne.com](https://kvasne.com)
- 💻 GitHub: [@rkvasne](https://github.com/rkvasne)
- 💼 LinkedIn: [Raphael Kvasne](https://www.linkedin.com/in/raphael-kvasne/)
- 📸 Instagram: [@rkvasne](https://www.instagram.com/rkvasne/)
- 📧 E-mail: `rkvasne@gmail.com`

Distribuído sob a licença **MIT**. Veja [`LICENSE`](./LICENSE) para mais detalhes.

---

<p align="center">
  <small>Este projeto é independente e não possui afiliação oficial com a Nelogica ou com a plataforma ProfitChart.</small>
</p>
