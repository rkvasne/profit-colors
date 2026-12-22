# Registro de Decisões Arquiteturais (ADRs) — ProfitColors

Este documento registra as principais decisões arquiteturais observadas no repositório **ProfitColors**, no formato ADR (*Architecture Decision Record*).

---

## ADR-001: Aplicação estática em HTML/CSS/JS Vanilla sem framework nem build system

- **Status:** Aceito
- **Contexto:** O ProfitColors é uma ferramenta focada em conversão rápida de cores para traders que utilizam o ProfitChart. A adoção de frameworks SPA, bundlers ou backend adicionaria custo de manutenção, dependências de runtime e complexidade de deploy desproporcionais ao escopo.
- **Decisão:** Construir a aplicação integralmente em HTML5, CSS3 e JavaScript Vanilla (`index.html`, `app.html`, `404.html`, `css/*.css`, `js/*.js`), sem `package.json`, sem bundler e sem servidor de aplicação, pronta para servir diretamente no GitHub Pages.
- **Consequências:**
  - *Positivas:* zero etapa de build, deploy trivial em hospedagem estática, carregamento direto no navegador e baixa superfície de dependências.
  - *Negativas:* ausência de empacotamento/minificação automatizada, sem verificação de tipos em tempo de compilação e sem infraestrutura pronta para testes automatizados ou CI/CD.

---

## ADR-002: Separação entre Landing Page (`index.html`) e Conversor (`app.html`)

- **Status:** Aceito (commit `93d0772`)
- **Contexto:** Na versão inicial, a ferramenta ocupava diretamente `index.html`. Para apresentar o propósito do projeto, documentação rápida, FAQ e identidade visual sem poluir a área de trabalho do conversor, tornou-se necessário desacoplar a entrada institucional da aplicação interativa.
- **Decisão:** Dedicar `index.html` à landing page (com `css/landing.css` e animação de candles em `js/chart-bg.js`) e mover o conversor de cores para `app.html` (com `css/app.css` e `js/app.js`), compartilhando base visual (`css/style.css`) e utilitários/i18n (`js/main.js`).
- **Consequências:**
  - *Positivas:* separação clara de responsabilidades entre apresentação e uso da ferramenta; menor carregamento de scripts específicos do conversor na landing page e vice-versa.
  - *Negativas:* necessidade de manter metadados, cabeçalhos, dependências externas e referências de versão sincronizados entre múltiplas páginas HTML.

---

## ADR-003: Persistência exclusiva em `localStorage` sem backend, cookies ou telemetria

- **Status:** Aceito
- **Contexto:** O usuário precisa manter suas últimas cores copiadas e sua preferência de idioma entre sessões, sem exigir cadastro, autenticação ou envio de dados a servidores externos.
- **Decisão:** Persistir o estado exclusivamente no `localStorage` do navegador utilizando duas chaves: `colorHistory` (até 12 objetos `{ r, g, b, code }` validados com `Number.isFinite` em `js/app.js`) e `profit_lang` (`'pt-BR'` ou `'en'` em `js/main.js`), sem backend, sem cookies próprios e sem telemetria.
- **Consequências:**
  - *Positivas:* privacidade por padrão (dados permanecem locais), latência zero de leitura/escrita e custo zero de infraestrutura.
  - *Negativas:* o histórico e o idioma não são sincronizados entre dispositivos ou navegadores distintos e são perdidos caso o usuário limpe os dados do site.

---

## ADR-004: Fórmula de conversão RGB para inteiro ProfitChart e paletas em grade de 12 colunas

- **Status:** Aceito (commits `b40f94e`, `e312d19`)
- **Contexto:** O ProfitChart utiliza representação inteira de cor compatível com o formato BGR de 24 bits (Delphi/Windows `TColor`). Além da seleção livre, usuários precisam de acesso rápido às cores padrão da plataforma e a uma tabela de cores organizada visualmente.
- **Decisão:** Adotar a fórmula `ProfitCode = R + (G * 256) + (B * 65536)` em `rgbToProfitCode(r, g, b)` (`js/app.js`) e padronizar os blocos de cores padrão (`initProfitDefaults`), tabela de cores (`initColorTable`) e histórico (`colorHistory`, limite de 12 itens) em grades alinhadas a 12 colunas (`css/app.css`).
- **Consequências:**
  - *Positivas:* cálculo determinístico, imediato e sem dependências externas; interface consistente entre paletas pré-definidas e histórico recente.
  - *Negativas:* o fluxo atual é unidirecional (RGB/Hex → ProfitChart), não havendo conversão inversa implementada; a validação direta do código gerado no software ProfitChart da Nelogica permanece `não verificado` neste repositório.

---

## ADR-005: Página `404.html` 100% autocontida para publicação em subcaminho do GitHub Pages (`/profit-colors/`)

- **Status:** Aceito (v0.1.5)
- **Contexto:** No GitHub Pages, o projeto é publicado sob o subcaminho `/profit-colors/`. Quando um usuário acessa uma rota inexistente e aninhada (ex.: `/profit-colors/a/b/c`), caminhos relativos para `css/style.css` ou `index.html` falhariam ao resolver recursos locais.
- **Decisão:** Criar `404.html` como página autocontida com CSS e JS inline e links apontando explicitamente para o subcaminho `/profit-colors/` (mantendo apenas o carregamento externo de Font Awesome com SRI e Google Fonts `Inter`).
- **Consequências:**
  - *Positivas:* renderização íntegra e navegação de retorno funcional em qualquer profundidade de URL quebrada no GitHub Pages.
  - *Negativas:* duplicação de tokens de estilo e estrutura de layout em relação a `css/style.css`.

---

## ADR-006: Endurecimento client-side com SRI no Font Awesome e `rel="noopener noreferrer"`

- **Status:** Parcial / Em aberto
- **Contexto:** Como aplicação estática que carrega ativos de CDNs externas e abre links em novas abas, o projeto precisa reduzir riscos de comprometimento de recursos externos (*supply chain* em CDN) e *reverse tabnabbing*, além de manter consistência básica de segurança no DOM e nos metadados.
- **Decisão:** Aplicar Subresource Integrity (`integrity="sha512-..."`), `crossorigin="anonymous"` e `referrerpolicy="no-referrer"` no CSS do Font Awesome 6.4.2 (`cdnjs`), garantir `rel="noopener noreferrer"` em todos os links `target="_blank"`, e registrar explicitamente os débitos técnicos de segurança e consistência ainda abertos.
- **Consequências:**
  - *Positivas:* proteção contra adulteração do stylesheet do Font Awesome servido via CDN e prevenção de acesso à `window.opener` em links externos.
  - *Débitos técnicos abertos (não resolvidos no código atual):*
    - `js/main.js:162` ainda usa `element.innerHTML = translations[lang][key]` para aplicar traduções estáticas.
    - Ausência de `Content-Security-Policy` (CSP) e presença de handlers inline (`onclick` em `app.html`, `onload` no preload de fontes em `index.html`, `app.html` e `404.html`).
