---
status: pending
type: backlog
---

# Backlog Pós-MVP e Itens Descartados

Este documento consolida os **12 itens Pós-MVP** (melhorias de qualidade, i18n, performance, self-hosting, documentação e higiene de código não bloqueantes para o lançamento do MVP) e os **2 itens descartados** com suas respectivas justificativas.

## Itens Pós-MVP (12 itens)

| ID | Origem (`arquivo:linha`) | Descrição | Prompt sugerido | Estimativa |
| --- | --- | --- | --- | --- |
| `F-20` | `js/main.js:211-219` | Tratar `AbortError` em `navigator.share` para não registrar/exibir erro quando o usuário cancelar intencionalmente a folha de compartilhamento nativa. | `08` | `P` |
| `F-21` | `js/main.js:190-199` | Corrigir race condition de `setTimeout` em `showCopyMessage` armazenando o identificador do timer e cancelando o agendamento anterior (`clearTimeout`) antes de iniciar um novo. | `08` | `P` |
| `F-22` | `js/app.js:138,211-238,274-287`, `404.html:1-506` | Internacionalizar textos PT-BR hardcoded em paletas e mensagens de erro do histórico em `js/app.js`, além de adicionar suporte i18n completo em `404.html`. | `08` | `M` |
| `F-23` | `css/app.css:302-309`, `app.html:126` | Corrigir a rotação do ícone chevron no 2º accordion (`#colorTable`) ao expandir/recolher. | `08` | `P` |
| `F-24` | `app.html:59-61,157`, `js/app.js:474-482` | Atualizar `.shortcuts-hint` para listar também os atalhos `Alt + G` e `Alt + B`, que já existem em `js/app.js` mas estão omitidos na dica visual. | `08` | `P` |
| `F-25` | `js/chart-bg.js:10,114-145` | Adicionar guard `if (!ctx) return;` em `js/chart-bg.js` e respeitar `prefers-reduced-motion` e `visibilitychange` para pausar/desativar a animação de fundo quando apropriado. | `08` | `P` |
| `F-26` | `index.html:10`, `app.html:8`, `404.html:10` | Aplicar percent-encoding nos caracteres `<` e `>` do favicon inline `data:image/svg+xml` nas três páginas HTML. | `08` | `P` |
| `F-27` | `index.html:16-17`, `app.html:14-15`, `404.html:16-17` | Fazer self-host da fonte Google Fonts `Inter` (`.woff2`) para eliminar a dependência de CDN sem SRI e, como evolução futura desmembrada de `F-17`, implementar Service Worker/PWA para suporte offline real. | `08` | `M` |
| `F-30` | `CHANGELOG.md:33,44,64` | Centralizar a versão hardcoded (atualmente espalhada em 9 pontos do projeto) e avaliar a criação de tags Git retroativas `v0.1.2`–`v0.1.4`, se desejado. | `08` | `P` |
| `F-31` | `docs/decisoes.md:44`, `css/app.css:516-520`, `docs/arquitetura.md:69-70`, `README.md:168-171` | Realizar ajustes menores de documentação técnica: alinhar `ADR-004` (grade de 12 colunas vs `auto-fill`), completar `docs/arquitetura.md` (incluindo `window.loadColor`, `#pathChip` e `#helpButton`) e revisar itens marcados como `não verificado` em `README.md`. | `17` | `P` |
| `F-32` | `ROADMAP.md`, `docs/missoes/`, `memory/project-status.md` | Implantar governança documental ampliada (ROADMAP, `docs/missoes/` e `memory/project-status.md`). | `17` | `M` |
| `F-33` | `js/app.js:70-71`, `js/chart-bg.js:90`, `js/main.js:11,44,86,119`, `css/app.css:106-135,357-420,533-553`, `css/style.css:36-51` | Remover código JavaScript, chaves de i18n e regras CSS mortos/não utilizados identificados na auditoria. | `08` | `P` |

## Itens Descartados (com justificativa)

| ID | Origem (`arquivo:linha`) | Item | Justificativa do Descarte |
| --- | --- | --- | --- |
| `F-34` | `404.html:425,430,432,471,475` | Links `/profit-colors/` em `404.html` | Comportamento coberto intencionalmente pelo ADR-005. |
| `F-35` | `CODE_OF_CONDUCT.md:43` | `CODE_OF_CONDUCT.md` v1.4 | Ponto puramente administrativo, sem impacto técnico, funcional ou de segurança. |
