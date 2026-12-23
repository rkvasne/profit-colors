---
status: in-progress
id: T-01
wave: 1
prompt: "08"
estimate: M
blocked_by: []
---

# Task T-01: Extração do núcleo puro de cores (ES Modules) e suíte de testes unitários + CI

## Objetivo

Extrair o núcleo puro de conversão, validação e formatação de cores para ES Modules nativos (sem bundler, conforme ADR-007/ADR-008), eliminar a duplicação entre `createProfitTile` e `createColorTile` e globais desnecessários, implementar a fórmula inversa `profitCodeToRgb` no domínio e instituir a suíte de testes unitários com `node --test` executada automaticamente em CI via GitHub Actions.

## Descrição

Atualmente toda a lógica do conversor está acoplada ao DOM e ao escopo global em `js/app.js` e `js/main.js`, impedindo importação isolada para testes automatizados e dificultando a evolução segura das demais tasks do MVP (Ondas 2+). Além disso, o domínio não possui a conversão inversa de código inteiro ProfitChart para RGB, apresenta duplicação na geração de tiles de paleta e não conta com testes nem pipeline de validação contínua.

Esta task estabelece a fundação técnica da Onda 1:
1. Criar módulo puro de domínio (ex.: `js/color-core.js` como ES Module nativo, sem dependência de `window`/`document`) contendo:
   - `clampChannel(value)` / validação e sanitização de canais RGB inteiros no intervalo `[0..255]`.
   - `rgbToProfitCode(r, g, b)` com validação de entrada e cálculo determinístico `r + (g * 256) + (b * 65536)` (equivalente a `r + (g << 8) + (b << 16)` com inteiros sanitizados).
   - `profitCodeToRgb(code)` implementando a fórmula inversa para inteiros no intervalo `[0..16777215]` (`r = code & 0xFF`, `g = (code >> 8) & 0xFF`, `b = (code >> 16) & 0xFF`), retornando `null` (ou erro explícito documentado) para valores fora do domínio, `NaN`, negativos ou não-inteiros.
   - `hexToRgb(hex)` e `rgbToHex(r, g, b)` (preparando suporte limpo a validação estrita e garantindo invariante round-trip).
   - `hsvToRgb(h, s, v)` e `rgbToHsv(r, g, b)` (necessário para sincronização fiel de matiz no Canvas na Onda 2).
   - Validação/normalização de entradas de histórico (`sanitizeHistoryItem` / validação de faixa `[0..255]` e coerência de `code`).
2. Refatorar `js/app.js` (e a integração com `js/main.js` e `app.html` via `<script type="module">` mantendo compatibilidade estática no GitHub Pages sem bundler):
   - Consumir o módulo puro em vez de duplicar lógica inline.
   - Unificar `createProfitTile` (`js/app.js:188-206`) e `createColorTile` (`js/app.js:257-275`) em um único helper reutilizável de criação de tile.
   - Remover exposição desnecessária de globais (`window.loadColor`, `window.copyColorFromPreview`, variáveis de topo de script) substituindo por listeners registrados via JS onde aplicável.
   - Garantir que `rgbToProfitCode`, `rgbToHex` e `getStoredHistory` validem faixa `[0..255]` e integridade numérica, sem aceitar valores fora de domínio.
3. Criar suíte de testes unitários com `node --test` (ex.: `tests/color-core.test.js`) cobrindo casos normais, fronteiras (`0`, `255`, `16777215`), round-trip (`rgb -> profitCode -> rgb`, `rgb -> hex -> rgb`), entradas inválidas (`-1`, `256`, `16777216`, `NaN`, strings malformadas, `null`/`undefined`) e sanitização de histórico.
4. Adicionar workflow mínimo de CI em `.github/workflows/ci.yml` executando `node --test` em push e pull requests.

## Origem (Evidências)

- **F-28** — Arquitetura monolítica acoplada ao DOM e ao escopo global, com duplicação entre `createProfitTile` e `createColorTile`:
  - `js/app.js:6-18` (captura de elementos DOM e contextos Canvas no topo do arquivo, acoplando inicialização ao carregamento do módulo)
  - `js/app.js:188-206` (`createProfitTile` em `initProfitDefaults`)
  - `js/app.js:257-275` (`createColorTile` em `initColorTable`, implementação idêntica à `createProfitTile`)
  - `js/main.js` (funções e estado `translations`, `currentLang`, `copyToClipboard`, `showCopyMessage` no escopo global implícito)
- **F-29** — Ausência de testes automatizados e pipeline de CI/CD:
  - `docs/decisoes.md:7-16` (ADR-001 registra explicitamente ausência de infraestrutura para testes automatizados e CI/CD)
- **F-08** — Falta de validação/sanitização de faixa `[0..255]` nas conversões e na leitura do histórico:
  - `js/app.js:29-44` (`rgbToProfitCode`, `hexToRgb`, `rgbToHex` sem validação/clamp de faixa `[0..255]` ou inteiros)
  - `js/app.js:116-129` (`getStoredHistory` checa apenas `Number.isFinite`, aceitando valores negativos ou > 255 e códigos inconsistentes)
  - `js/app.js:425-429` (`window.loadColor` atribui `r, g, b` diretamente sem validação/normalização)
- **F-16** — Conversão bidirecional prometida na landing page sem fórmula inversa no domínio:
  - `index.html:72` (card "Conversão Bidirecional")
  - `js/main.js:21,91` (chaves `features.card1.title` em `pt-BR` e `en`: "Conversão Bidirecional" / "Bidirectional Conversion")

## Critérios de Aceitação

- Existe um módulo puro ES Module (`js/color-core.js` ou equivalente documentado) importável diretamente em Node.js (`node --test`) e no navegador (`<script type="module">`) sem bundler nem dependências externas de runtime.
- `profitCodeToRgb(code)` converte corretamente qualquer inteiro em `[0..16777215]` para `{ r, g, b }` com `r, g, b ∈ [0..255]`, satisfazendo `rgbToProfitCode(r, g, b) === code` (round-trip exato), e rejeita (retornando `null`) entradas inválidas (`< 0`, `> 16777215`, decimais, `NaN`, strings não numéricas).
- `rgbToProfitCode(r, g, b)` e `rgbToHex(r, g, b)` validam/normalizam canais para inteiros no intervalo `[0..255]` sem gerar códigos ou strings Hex corrompidas.
- `getStoredHistory()` descarta ou sanitiza itens cujo `r`, `g`, `b` estejam fora de `[0..255]`, não sejam inteiros válidos ou possuam `code` fora de `[0..16777215]`.
- `createProfitTile` e `createColorTile` estão unificadas em uma única função compartilhada, sem duplicação de criação de DOM.
- Nenhum handler inline ou variável global desnecessária (`window.loadColor`, `window.copyColorFromPreview`) permanece exposto como acoplamento obrigatório entre HTML e JS.
- A suíte de testes unitários executa com sucesso via `node --test` com 100% de aprovação, cobrindo conversões diretas, inversas, bordas e casos inválidos.
- Existe workflow GitHub Actions ativo (`.github/workflows/ci.yml`) que executa `node --test` em `push` e `pull_request`.

## Metadados de Execução

- **Prompt executor:** `08`
- **Dependências:** Nenhuma (`blocked_by: []`)
- **Estimativa:** `M`
- **Onda:** `1`

## Checklist

- [x] Criar módulo ES Module puro de domínio de cores (`js/color-core.js`) sem dependência de DOM/globais.
- [x] Implementar e exportar `rgbToProfitCode`, `profitCodeToRgb` (`[0..16777215]`), `hexToRgb`, `rgbToHex`, `hsvToRgb`, `rgbToHsv` e validadores/sanitizadores de canal e histórico.
- [x] Unificar `createProfitTile` (`js/app.js:188-206`) e `createColorTile` (`js/app.js:257-275`) em um único helper reutilizável.
- [x] Migrar carregamento dos scripts de `app.html` (e `js/app.js`/`js/main.js` conforme necessário) para ES Modules nativos, removendo globais desnecessários (`window.loadColor`, `window.copyColorFromPreview` e handlers inline correspondentes).
- [x] Aplicar validação de faixa `[0..255]` nas conversões, em `getStoredHistory` e no carregamento de cores (`loadColor`).
- [x] Criar suíte de testes unitários com `node --test` cobrindo casos válidos, fronteiras (`0`, `255`, `16777215`), round-trip e entradas inválidas.
- [x] Criar workflow `.github/workflows/ci.yml` executando `node --test`.
- [ ] Executar `node --test` localmente e validar abertura estática de `index.html` e `app.html` em servidor local HTTP sem erros de console/CORS. *(Nota: `node --test` passou 22/22; abertura em navegador com servidor HTTP local segue `não verificado`.)*

## Pendências

- Validação manual em navegador via servidor HTTP local (ex.: `python -m http.server 8000`) de `index.html` e `app.html` sem erros de console/CORS (ES Modules).
- Decisão fechada nesta rodada: adotado `package.json` minimalista (`"type": "module"`, zero dependências, sem bundler) para compatibilidade nativa entre `node --test` e arquivos `.js` no GitHub Pages.
