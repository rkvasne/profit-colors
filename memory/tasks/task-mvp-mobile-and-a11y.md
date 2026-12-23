---
status: complete
id: T-05
wave: 3
prompt: "08"
estimate: M
blocked_by:
  - T-02
  - T-03
---

# Task T-05: Navegação Mobile, Paletas Responsivas e Acessibilidade por Teclado

## Objetivo

Garantir navegação mobile completa, paletas responsivas e acessibilidade por teclado nos controles interativos.

## Descrição

Esta tarefa resolve três lacunas de responsividade e acessibilidade identificadas na auditoria do MVP:

1. **Navegação mobile ocultando controles essenciais (`F-14`):** Em viewports `<= 768px`, a regra `.nav-links { display: none; }` oculta completamente o seletor de idioma (`#lang-toggle`) e o link/CTA "Abrir App" (tanto na landing quanto no app). É necessário manter esses controles acessíveis em telas pequenas (por exemplo, exibindo controles essenciais no header mobile ou oferecendo um menu/layout compacto responsivo e acessível).
2. **Grade rígida nas paletas de cores (`F-15`):** As grades de paletas estão fixas em `repeat(12, ...)` sem breakpoints para telas menores, o que comprime excessivamente os swatches ou provoca quebra de layout em dispositivos móveis. É necessário definir breakpoints responsivos adequados para reduzir o número de colunas conforme a largura da tela.
3. **Affordance e acessibilidade por teclado (`F-18`):** Os elementos `#colorPreview` e `#result` precisam de affordance clara de interatividade, e os controles interativos `.faq-item`, `.history-item`, `.color-item-std` e `#result` devem ser plenamente operáveis por teclado (`tabindex` ou elemento semântico `<button>`, suporte às teclas `Enter` e `Space`, além de indicador visual de foco `:focus-visible`).

## Origem (Evidências)

- `F-14`: `css/style.css:195-197`, `index.html:31-37`, `app.html:30-35`
- `F-15`: `css/app.css:312-317`, `css/app.css:351-356`
- `F-18`: `app.html:103`, `app.html:109`, `css/app.css:203-216`, `css/app.css:235-247`

## Critérios de Aceitação

- Em larguras `<= 768px` (ex.: `375px` e `414px`), o botão `#lang-toggle` e o acesso "Abrir App" permanecem visíveis e utilizáveis em `index.html` e `app.html`, sem sobreposição ou overflow horizontal.
- As grades de paletas de cores em `app.html` adaptam a quantidade de colunas em breakpoints mobile/tablet, mantendo área de toque adequada e sem scroll horizontal indesejado.
- `#colorPreview` e `#result` apresentam feedback visual claro de interatividade (cursor, hover/focus e dica/estado coerente).
- Todos os controles interativos (`.faq-item`, `.history-item`, `.color-item-std`, `#result`) são alcançáveis via `Tab`/`Shift+Tab`, exibem estado `:focus-visible` nítido e podem ser acionados via `Enter` e `Space`.
- Nenhuma regressão visual ou funcional no layout desktop (`> 768px`).

## Metadados de Execução

- **ID:** `T-05`
- **Onda:** 3
- **Prompt sugerido:** `08`
- **Estimativa:** `M`
- **Dependências (`blocked_by`):** `T-02`, `T-03`

## Checklist

- [x] Ajustar estilos e estrutura de navegação mobile em `css/style.css`, `index.html` e `app.html` para expor `#lang-toggle` e "Abrir App" em `<= 768px` (`F-14`)
- [x] Adicionar breakpoints responsivos nas grades de paletas (`repeat(12, ...)`) em `css/app.css` (`F-15`)
- [x] Melhorar affordance interativa em `#colorPreview` e `#result` (`F-18`)
- [x] Garantir semântica/foco/acionamento por teclado (`Enter`/`Space` e `:focus-visible`) em `.faq-item`, `.history-item`, `.color-item-std` e `#result` (`F-18`)
- [x] Validar em viewports mobile (`375px`, `768px`) e desktop, além de navegação completa apenas por teclado *(Validação em navegador **PASS** em produção: `https://rkvasne.github.io/profit-colors/` `v0.2.0` em 2026-12-22 — mobile `375x812` sem overflow, paletas em 4 colunas, navegação por teclado no FAQ/app e 0 violações de CSP em `index.html`, `app.html` e rota `404`.)*

## Pendências

Nenhuma.
