<div align="center">

# 🎨 ProfitColors (ProfitChart Color Converter)

**Ferramenta web estática client-side para traders converterem cores RGB e Hex para o código inteiro usado no ProfitChart (`R + G * 256 + B * 65536`), com seletor visual em Canvas 2D, paletas prontas e histórico local.**

[![Versão](https://img.shields.io/badge/vers%C3%A3o-v0.1.5-2563eb?style=for-the-badge)](./CHANGELOG.md)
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

- **Status atual:** `v0.1.5` em `main` / GitHub Pages.
- **Histórico de alterações:** mantido exclusivamente em [`CHANGELOG.md`](./CHANGELOG.md) (fonte única da verdade).

---

## ✨ Funcionalidades

### 🔄 Conversão e Sincronização
- **RGB → Inteiro ProfitChart:** aceita valores inteiros de `R`, `G` e `B` (`0–255`) e calcula o código numérico pela fórmula `R + G * 256 + B * 65536`.
- **RGB ↔ Hex (`#RRGGBB`):** sincronização bidirecional entre os campos RGB e o campo Hex de 6 dígitos.
- **Limitação explícita:** não existe conversão inversa (*Profit integer → RGB/Hex*) e o campo `#rgbSingle` não é editável.

### 🎨 Seletor Visual e Paletas
- **Seletor Canvas 2D:** escolha visual de matiz e saturação via `#colorPicker` e `#huePicker` (interação por eventos de mouse).
- **Paletas em `<details>`:**
  - **Cores Padrão ProfitChart:** 60 cores HSV com 5 destaques Profit + 12 tons neutros/dark.
  - **Tabela de Cores Hue:** 60 cores HSV + 12 tons de cinza.
- **Histórico local:** armazena automaticamente as últimas 12 cores copiadas em `localStorage` (`colorHistory`), sem envio de dados a servidores externos.

### ⚡ Produtividade e Interface
- **Atalhos de teclado no app:**
  - `Alt + C`: copiar o código Profit da cor atual.
  - `Alt + H`: focar o campo Hex.
  - `Alt + R` / `Alt + G` / `Alt + B`: focar os campos R, G ou B.
  - `Esc`: remover o foco atual e fechar o modal de ajuda.
- **Idioma (PT-BR / EN):** alternância disponível na landing page e no app, persistida em `localStorage` (`profit_lang`). As paletas de cores permanecem em PT-BR.
- **Compartilhamento:** usa a Web Share API quando disponível, com fallback para cópia da URL.
- **Landing page e 404:** `index.html` conta com fundo animado de candles (`js/chart-bg.js`) e FAQ em formato accordion; `404.html` é uma página autocontida para o GitHub Pages.

---

## 🧮 Fórmula de Conversão

```javascript
const profitCode = r + g * 256 + b * 65536;
```

Onde `r`, `g` e `b` são inteiros entre `0` e `255`.

---

## 🛠️ Stack Tecnológica

- **Núcleo:** HTML5, CSS3 e JavaScript Vanilla (ES6+), sem frameworks, sem bundler e sem `package.json`.
- **Dependências externas via CDN:**
  - Font Awesome `6.4.2` via cdnjs (com Subresource Integrity — SRI).
  - Google Fonts (`Inter`).

---

## 🚀 Como Executar

### 1. Versão Online (GitHub Pages)
- **Landing page:** [https://rkvasne.github.io/profit-colors/](https://rkvasne.github.io/profit-colors/)
- **Aplicativo:** [https://rkvasne.github.io/profit-colors/app.html](https://rkvasne.github.io/profit-colors/app.html)

### 2. Execução Local
Clone o repositório e abra `index.html` ou `app.html` diretamente no navegador:

```bash
git clone https://github.com/rkvasne/profit-colors.git
cd profit-colors
```

Opcionalmente, sirva os arquivos estáticos com um servidor HTTP local (como `python -m http.server 8000` ou a extensão Live Server do VS Code):

```bash
python -m http.server 8000
```

Depois acesse `http://localhost:8000/` ou `http://localhost:8000/app.html`.

---

## 🧪 Scripts, Build e Testes

Este projeto **não possui**:
- `package.json` ou scripts npm;
- pipeline de build ou empacotamento;
- linter configurado;
- suíte de testes automatizados.

---

## 🔐 Variáveis de Ambiente

Nenhuma variável de ambiente é lida no código-fonte. Consulte [`.env.example`](./.env.example) para referência formal.

---

## 📁 Estrutura de Pastas

```text
profit-colors/
├── .github/
│   └── ISSUE_TEMPLATE/
│       ├── bug_report.md
│       └── feature_request.md
├── css/
│   ├── app.css
│   ├── landing.css
│   └── style.css
├── docs/
│   ├── arquitetura.md
│   └── decisoes.md
├── js/
│   ├── app.js
│   ├── chart-bg.js
│   └── main.js
├── .env.example
├── 404.html
├── app.html
├── CHANGELOG.md
├── CODE_OF_CONDUCT.md
├── CONTRIBUTING.md
├── index.html
├── LICENSE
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

Para manter a documentação estritamente alinhada ao que foi verificado no código-fonte, os pontos abaixo são marcados explicitamente como **`não verificado`**:

- **Funcionamento offline completo:** `não verificado` — não há Service Worker; o uso sem rede depende do cache do navegador e do carregamento prévio de fontes/ícones de CDN.
- **Validação direta no ProfitChart (Nelogica):** `não verificado` — a conferência do inteiro gerado dentro da plataforma proprietária não foi executada neste ambiente.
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
