# Registro de Decisões Arquiteturais (ADRs) — ProfitColors

Este documento registra as principais decisões arquiteturais observadas no repositório **ProfitColors**, no formato ADR (*Architecture Decision Record*).

---

## ADR-001: Aplicação estática em HTML/CSS/JS Vanilla sem framework nem build system

- **Status:** Aceito (evoluído pelo ADR-007)
- **Contexto:** O ProfitColors é uma ferramenta focada em conversão rápida de cores para traders que utilizam o ProfitChart. A adoção de frameworks SPA, bundlers ou backend adicionaria custo de manutenção, dependências de runtime e complexidade de deploy desproporcionais ao escopo.
- **Decisão:** Construir a aplicação integralmente em HTML5, CSS3 e JavaScript Vanilla (`index.html`, `app.html`, `404.html`, `css/*.css`, `js/*.js`), sem bundler e sem servidor de aplicação, pronta para servir diretamente no GitHub Pages. *(Nota de evolução — ADR-007: foi adicionado um `package.json` minimalista com `"type": "module"` e zero dependências apenas para viabilizar testes nativos via `node --test` e CI, preservando a ausência de bundler e de etapa de build.)*
- **Consequências:**
  - *Positivas:* zero etapa de build, deploy trivial em hospedagem estática, carregamento direto no navegador e baixa superfície de dependências.
  - *Negativas:* ausência de empacotamento/minificação automatizada e sem verificação de tipos em tempo de compilação (a lacuna original de testes automatizados e CI foi endereçada no ADR-007).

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
- **Decisão:** Persistir o estado exclusivamente no `localStorage` do navegador utilizando duas chaves protegidas por `try/catch`: `colorHistory` (até 12 objetos `{ r, g, b, code }` sanitizados via `sanitizeHistoryList` / `sanitizeHistoryItem` em `js/color-core.js`, chamados por `getStoredHistory()` em `js/app.js`) e `profit_lang` (`'pt-BR'` ou `'en'`, validado por `resolveLanguage` em `js/color-core.js` e persistido em `js/main.js`), sem backend, sem cookies próprios e sem telemetria.
- **Consequências:**
  - *Positivas:* privacidade por padrão (dados permanecem locais), latência zero de leitura/escrita e custo zero de infraestrutura.
  - *Negativas:* o histórico e o idioma não são sincronizados entre dispositivos ou navegadores distintos e são perdidos caso o usuário limpe os dados do site.

---

## ADR-004: Fórmula de conversão RGB para inteiro ProfitChart e paletas em grade responsiva (12/6/4 colunas)

- **Status:** Aceito (commits `b40f94e`, `e312d19`; conversão evoluída no ADR-008)
- **Contexto:** O ProfitChart utiliza representação inteira de cor compatível com o formato BGR de 24 bits (Delphi/Windows `TColor`). Além da seleção livre, usuários precisam de acesso rápido às cores padrão da plataforma e a uma tabela de cores organizada visualmente.
- **Decisão:** Adotar a fórmula `ProfitCode = R + (G * 256) + (B * 65536)` em `rgbToProfitCode(r, g, b)` (atualmente em `js/color-core.js`), organizar os blocos de cores padrão (`initProfitDefaults`) e a tabela de cores (`initColorTable`) em grade responsiva de **12/6/4 colunas** conforme breakpoint (`css/app.css`), e renderizar o histórico (`colorHistory`, limite de 12 itens) em `.history-grid` com `grid-template-columns: repeat(auto-fill, minmax(150px, 1fr))`. A conversão inicialmente unidirecional foi evoluída para conversão bidirecional completa no **ADR-008**.
- **Consequências:**
  - *Positivas:* cálculo determinístico, imediato e sem dependências externas; adaptação responsiva das paletas em desktop, tablet e mobile, com histórico fluido via `auto-fill`.
  - *Negativas:* a validação direta dos códigos gerados/decodificados no software ProfitChart da Nelogica permanece `não verificado` neste repositório.

---

## ADR-005: Página `404.html` autocontida para publicação em subcaminho do GitHub Pages (`/profit-colors/`)

- **Status:** Aceito (v0.1.5; atualizado na T-06 para compatibilidade com CSP)
- **Contexto:** No GitHub Pages, o projeto é publicado sob o subcaminho `/profit-colors/`. Quando um usuário acessa uma rota inexistente e aninhada (ex.: `/profit-colors/a/b/c`), caminhos relativos para `css/style.css` ou `index.html` falhariam ao resolver recursos locais.
- **Decisão:** Manter `404.html` com CSS inline e links apontando explicitamente para o subcaminho `/profit-colors/` (mantendo o carregamento externo de Font Awesome com SRI e Google Fonts `Inter`), mas extrair o script inline original para o arquivo externo `js/404.js`, carregado via `<script src="/profit-colors/js/404.js" defer>`, garantindo compatibilidade com a CSP estrita (`script-src 'self'`) adotada no ADR-006.
- **Consequências:**
  - *Positivas:* renderização íntegra e navegação de retorno funcional em qualquer profundidade de URL quebrada no GitHub Pages, sem necessidade de `'unsafe-inline'` em `script-src`.
  - *Negativas:* duplicação de tokens de estilo e estrutura de layout em relação a `css/style.css`, e dependência do caminho absoluto `/profit-colors/js/404.js` sob o subcaminho publicado.

---

## ADR-006: Endurecimento client-side com SRI, DOM seguro e CSP estrita (`script-src 'self'`)

- **Status:** Aceito / Concluído
- **Contexto:** Como aplicação estática que carrega ativos de CDNs externas e abre links em novas abas, o projeto precisa reduzir riscos de comprometimento de recursos externos (*supply chain* em CDN), *reverse tabnabbing*, injeção via DOM e execução de scripts não autorizados.
- **Decisão:** Aplicar Subresource Integrity (`integrity="sha512-..."`), `crossorigin="anonymous"` e `referrerpolicy="no-referrer"` no CSS do Font Awesome 6.4.2 (`cdnjs`), garantir `rel="noopener noreferrer"` em todos os links `target="_blank"`, eliminar qualquer uso de `innerHTML` e de handlers/scripts inline, validar o idioma em lista fechada (`resolveLanguage`) e publicar `<meta http-equiv="Content-Security-Policy">` com `script-src 'self'` em todas as páginas (`index.html`, `app.html` e `404.html`).
- **Consequências:**
  - *Positivas:* proteção contra adulteração do stylesheet do Font Awesome servido via CDN, prevenção de acesso à `window.opener` em links externos e mitigação de XSS via DOM seguro + CSP estrita (`script-src 'self'`).
  - *Fechamento dos débitos na `T-06`:*
    - `innerHTML` eliminado em `js/main.js` (traduções aplicadas exclusivamente via `textContent`).
    - Validação de idioma centralizada em `resolveLanguage` (`js/color-core.js`) com persistência protegida por `try/catch`.
    - Remoção completa de handlers inline (`onclick` em `app.html`, `onload` no carregamento de fontes) e extração do script inline de `404.html` para `js/404.js` (`defer`).
    - Adição de `<meta http-equiv="Content-Security-Policy">` com `script-src 'self'`, `object-src 'none'`, `base-uri 'self'` e `form-action 'self'` em `index.html`, `app.html` e `404.html`.

---

## ADR-007: Núcleo puro em ES Modules + testes nativos (`node --test`) e CI sem bundler

- **Status:** Aceito (estende ADR-001)
- **Contexto:** O ADR-001 manteve a aplicação 100% estática em HTML/CSS/JS Vanilla sem build system, mas teve como consequência negativa a ausência de testes automatizados e de CI/CD. Com o crescimento das regras de conversão bidirecional, parsing de formatos (`#rgbSingle`, RGB, Hex de 3 e 6 dígitos), clamping e sanitização de histórico, tornou-se necessário validar a lógica de domínio automaticamente sem introduzir frameworks, bundlers ou dependências de runtime.
- **Decisão:** Extrair a lógica pura de conversão, validação e sanitização para módulos **ES Modules** nativos (`import`/`export`, sem dependência de DOM), carregados diretamente pelo navegador via `<script type="module">` e testados diretamente com o runner nativo do Node.js (`node --test`) em um workflow de CI no GitHub Actions, preservando zero etapa de build para publicação no GitHub Pages.
- **Consequências:**
  - *Positivas:* testes unitários rápidos e determinísticos sem instalar frameworks de teste externos; prevenção de regressões via CI em cada PR/push; manutenção da arquitetura estática pura do ADR-001 e separação clara entre lógica de domínio e manipulação de DOM.
  - *Negativas:* navegadores aplicam restrições de CORS ao carregar `<script type="module">` diretamente via protocolo `file://`; portanto, o desenvolvimento local exige servir os arquivos por meio de um servidor HTTP local simples (ex.: `python -m http.server`, `npx serve` ou extensão Live Server), enquanto a produção no GitHub Pages já opera sobre HTTPS sem impacto para o usuário final.

---

## ADR-008: Conversão bidirecional completa (`ProfitCode ↔ RGB/Hex`)

- **Status:** Aceito (evolui ADR-004)
- **Contexto:** O ADR-004 definiu a conversão unidirecional de RGB para o inteiro BGR de 24 bits usado pelo ProfitChart (`ProfitCode = R + (G * 256) + (B * 65536)`). Entretanto, a landing page já comunicava conversão bidirecional e traders frequentemente precisam inspecionar ou ajustar cores a partir de um código inteiro obtido diretamente de indicadores, scripts ou regras de coloração do ProfitChart.
- **Decisão:** Estender o conversor para suportar conversão bidirecional completa (`ProfitCode ↔ RGB/Hex`), implementando a fórmula inversa para inteiros válidos no intervalo `[0..16777215]`:
  - `R = code & 255`
  - `G = (code >> 8) & 255`
  - `B = (code >> 16) & 255`
  Entradas fora do intervalo, decimais ou não numéricas são rejeitadas ou tratadas sem corromper o estado atual da interface, e códigos válidos sincronizam imediatamente os campos RGB, `#rgbSingle`, Hex, preview visual e seletor Canvas 2D.
- **Consequências:**
  - *Positivas:* alinha o comportamento real do aplicativo à proposta apresentada na landing page; habilita engenharia reversa imediata de códigos de cor do ProfitChart; permite validação matemática de ida e volta (*round-trip*) na suíte de testes automatizados.
  - *Negativas:* aumenta o número de pontos de entrada sincronizados na UI (exigindo controle cuidadoso para evitar loops de eventos ao atualizar campos interdependentes); a validação direta dos códigos gerados e decodificados no software proprietário Nelogica ProfitChart permanece `não verificado` neste repositório.
