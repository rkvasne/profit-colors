# Changelog

Todas as mudanças notáveis neste projeto serão documentadas neste arquivo.

O formato é baseado em [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/),
e este projeto adere ao [Versionamento Semântico](https://semver.org/lang/pt-BR/).

## [Não lançado]

### Adicionado

- Especificação do MVP (`memory/tasks/spec-mvp-profit-colors.md`), 7 tasks priorizadas em 4 ondas (`T-01`..`T-07`) e backlog pós-MVP/descartes (`memory/tasks/backlog-pos-mvp.md`) a partir da auditoria completa do repositório.
- Decisões arquiteturais `ADR-007` (núcleo puro em ES Modules + `node --test` e CI sem bundler) e `ADR-008` (conversão bidirecional `ProfitCode ↔ RGB/Hex`) em `docs/decisoes.md`.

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

[Não lançado]: https://github.com/rkvasne/profit-colors/compare/v0.1.5...HEAD
[0.1.5]: https://github.com/rkvasne/profit-colors/compare/d5fa97e...v0.1.5
[0.1.4]: https://github.com/rkvasne/profit-colors/compare/35dbf6b...d5fa97e
[0.1.3]: https://github.com/rkvasne/profit-colors/compare/cb3947d...35dbf6b
[0.1.2]: https://github.com/rkvasne/profit-colors/compare/v0.1.1...cb3947d
[0.1.1]: https://github.com/rkvasne/profit-colors/compare/v0.1.0...v0.1.1
[0.1.0]: https://github.com/rkvasne/profit-colors/compare/b40f94e...v0.1.0
