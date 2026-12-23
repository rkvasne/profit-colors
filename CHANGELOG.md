# Changelog

Todas as mudanças notáveis neste projeto serão documentadas neste arquivo.

O formato é baseado em [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/),
e este projeto adere ao [Versionamento Semântico](https://semver.org/lang/pt-BR/).

## [Não lançado]

## [0.2.1] - 2026-12-22

### Alterado

- Fechamento das tasks `T-01`..`T-06` e de `memory/tasks/spec-mvp-profit-colors.md` como `status: complete` após validação em navegador em produção (`v0.2.0`).
- Alinhamento de `README.md`, `docs/arquitetura.md` e `memory/tasks/task-mvp-security-csp-adr006.md` ao resultado do QA em produção (`index.html`, `app.html`, rota `404`, mobile `375x812`, teclado e 0 violações de CSP).

### Aprendizado da release

- **Fato observado:** nova rodada de revisão independente pós-QA capturou contradições remanescentes entre o fechamento das tasks e seções `não verificado` em `README.md`/`docs/arquitetura.md`.
- **Opinião/ação futura:** revisar `README.md` e `docs/arquitetura.md` sempre que evidências de QA mudarem o status de itens `não verificado`.

## [0.2.0] - 2026-12-22

### Adicionado

- Especificação do MVP (`memory/tasks/spec-mvp-profit-colors.md`), 7 tasks priorizadas em 4 ondas (`T-01`..`T-07`) e backlog pós-MVP/descartes (`memory/tasks/backlog-pos-mvp.md`) a partir da auditoria completa do repositório.
- Decisões arquiteturais `ADR-007` (núcleo puro em ES Modules + `node --test` e CI sem bundler) e `ADR-008` (conversão bidirecional `ProfitCode ↔ RGB/Hex`) em `docs/decisoes.md`.
- Núcleo puro em ES Modules (`js/color-core.js`), `package.json` (`"type": "module"`, zero dependências), suíte unitária em `tests/color-core.test.js` (`node --test`) e workflow de CI em `.github/workflows/ci.yml` (`node --check` + `node --test`) (`T-01`).
- Conversão bidirecional `ProfitCode ↔ RGB/Hex` com campo `#profitCodeInput`, parser interativo em `#rgbSingle`, suporte a Hex de 3 e 6 dígitos com validação via `aria-invalid` e atalho `Esc` consistente (`T-02`).
- Navegação mobile (`<= 768px`) com acesso preservado a `#lang-toggle` e "Abrir App", paletas responsivas em 12/6/4 colunas e acessibilidade por teclado (`Tab`, `Enter`, `Space` e `:focus-visible`) (`T-05`).
- Script externo `js/404.js` para `404.html` e política `<meta http-equiv="Content-Security-Policy">` com `script-src 'self'` em `index.html`, `app.html` e `404.html` (`T-06`).

### Alterado

- Inputs R/G/B ajustados para edição não-destrutiva durante a digitação (`T-02`).
- Seletor Canvas 2D migrado para Pointer Events unificados (mouse e touch) com `clientToCanvasCoords`, *clamp* nas bordas e `touch-action: none` (`T-03`).
- Alinhamento do FAQ (`index.html` e `js/main.js`) e da documentação (`README.md`, `docs/arquitetura.md` e `docs/decisoes.md`) às entregas do MVP (`T-07`).

### Corrigido

- Ordem do histórico de cores no reload (mais recente primeiro) e sincronização do matiz puro em `loadColor` ao restaurar uma cor (`T-03`).
- Resiliência de `localStorage` com `try/catch`, `copyToClipboard` com guarda de contexto seguro e fallback legado, chaves i18n nas mensagens de cópia, preservação de `data-i18n` em `#result` e correção de timer em `showCopyMessage` (`T-04`).

### Segurança

- Fechamento integral do `ADR-006`: `0` usos de `innerHTML`, validação de idioma por *allowlist* (`resolveLanguage`), remoção de handlers e scripts inline (`js/404.js`) e aplicação de `<meta http-equiv="Content-Security-Policy">` com `script-src 'self'` (`T-06`).

### Aprendizado da release

- **Fato observado:** a revisão formal independente pós-implementação capturou bugs reais como ausência de `:focus-visible` no accordion, coerção implícita em `clientToCanvasCoords`, timer concorrente em `showCopyMessage` e drift em `CHANGELOG.md`/âncoras; os testes nativos com `node --test` eliminaram regressões no núcleo puro sem adicionar bundler.
- **Opinião/ação futura:** manter o ciclo multiagente com revisão independente antes de todo checkpoint e executar validação manual em navegador via servidor HTTP local.

## [0.1.5] - 2026-12-22

### Adicionado

- Página `404.html` autocontida no visual do ProfitColors com caminhos absolutos `/profit-colors/` para rotas aninhadas no GitHub Pages.
- Documentação padronizada segundo o Hub: `CHANGELOG.md`, `docs/arquitetura.md`, `docs/decisoes.md` e `.env.example`.

### Alterado

- Reestruturação do `README.md` com Hero Section e alinhamento ao código real, movendo a fonte única da verdade (SSoT) do histórico para `CHANGELOG.md`.
- Ajustes de higiene em `CONTRIBUTING.md`, `SECURITY.md` e `.github/ISSUE_TEMPLATE/bug_report.md`.

### Corrigido

- Alinhamento das versões estáticas em `index.html` (antes `v0.1.3`), `app.html`, `404.html` e `js/main.js` para `v0.1.5`.

### Aprendizado da release

- **Fato observado:** links de stylesheet absolutos (`/profit-colors/css/...`) quebraram no preview local e foram substituídos por CSS autocontido em `404.html`; a auditoria código×docs revelou divergências entre promessas antigas da documentação e a implementação real (incluindo versão estática defasada em `index.html`).
- **Opinião/ação futura:** apenas observação — manter a checagem cruzada de versões entre páginas estáticas durante o preparo de releases futuras pode evitar recorrência de divergências sem introduzir automação ou build system.

## [0.1.4] - 2025-12-28

> *Nota: versão registrada no commit `d5fa97e`, sem tag Git publicada (tag `v0.1.4` pendente).*

### Alterado

- Padronização da documentação do projeto e do perfil do desenvolvedor (`210c171`, `d5fa97e`).
- Títulos de páginas ajustados para o padrão `[App] v[Versão] - Kvasne.com` *(nota histórica: à época, `index.html` mantinha `v0.1.3` no `<title>` estático; corrigido na `v0.1.5`)*.
- Botões de ação com ícones isolados e tooltips.
- Atalhos de teclado com visual estilo keycap e indicador `+`.

## [0.1.3] - 2025-12-28

> *Nota: versão registrada no commit `35dbf6b`, sem tag Git publicada (tag `v0.1.3` pendente).*

### Adicionado

- Efeito de animação "candle" e borda dinâmica nos cards da landing page.
- Títulos com gradientes animados.

### Alterado

- Layout dos inputs numéricos sem setas padrão.
- Unificação da documentação.

### Segurança

- Adicionado `rel="noopener noreferrer"` em links externos com `target="_blank"`.
- Adicionado SRI (Subresource Integrity) no CDN do Font Awesome 6.4.2.
- Uso de criação segura de nós DOM em `js/app.js` *(nota factual: `js/main.js` ainda utiliza `innerHTML` para strings estáticas de i18n)*.

## [0.1.2] - 2025-12-26

> *Nota: versão registrada nos commits `e312d19`, `e5d6ebb` e `cb3947d`, sem tag Git publicada (tag `v0.1.2` pendente).*

### Alterado

- Padronização dos blocos de cores (Profit e Hue) em 12 colunas e múltiplos de 12.
- Atualização da documentação.

### Corrigido

- Imagem de preview no `README.md`.

## [0.1.1] - 2025-12-24

### Corrigido

- Tag `<style>` malformada em `app.html` que causava vazamento de CSS (`6e997e1`, tag `v0.1.1`).

## [0.1.0] - 2025-12-24

### Adicionado

- Lançamento inicial do conversor RGB/Hex para código inteiro do ProfitChart (`b40f94e` até `b4b2a01`, tag `v0.1.0`).
- Landing page dedicada (`index.html`) separada do aplicativo principal (`app.html`).
- Tema escuro com seção do desenvolvedor.
- Arquivos de saúde da comunidade: `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `LICENSE`, `SECURITY.md` e `.github/ISSUE_TEMPLATE/`.

### Corrigido

- Compatibilidade cross-browser da propriedade `background-clip`.

[Não lançado]: https://github.com/rkvasne/profit-colors/compare/v0.2.1...HEAD
[0.2.1]: https://github.com/rkvasne/profit-colors/compare/v0.2.0...v0.2.1
[0.2.0]: https://github.com/rkvasne/profit-colors/compare/v0.1.5...v0.2.0
[0.1.5]: https://github.com/rkvasne/profit-colors/compare/d5fa97e...v0.1.5
[0.1.4]: https://github.com/rkvasne/profit-colors/compare/35dbf6b...d5fa97e
[0.1.3]: https://github.com/rkvasne/profit-colors/compare/cb3947d...35dbf6b
[0.1.2]: https://github.com/rkvasne/profit-colors/compare/v0.1.1...cb3947d
[0.1.1]: https://github.com/rkvasne/profit-colors/compare/v0.1.0...v0.1.1
[0.1.0]: https://github.com/rkvasne/profit-colors/compare/b40f94e...v0.1.0
