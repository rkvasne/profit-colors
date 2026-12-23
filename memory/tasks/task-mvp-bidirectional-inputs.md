---
status: in-progress
id: T-02
wave: 2
prompt: "08"
estimate: M
blocked_by: [T-01]
---

# Task T-02: Entrada bidirecional completa, validação não-destrutiva e atalho Esc consistente

## Objetivo

Entregar entrada bidirecional completa na interface do conversor (código inteiro ProfitChart, canais RGB numéricos, string `#rgbSingle` e Hex de 3 ou 6 dígitos) com validação sem sobrescrita agressiva durante a digitação e comportamento consistente do atalho `Esc`.

## Descrição

Embora a landing page apresente o ProfitColors como ferramenta de "Conversão Bidirecional", o usuário atualmente não consegue digitar ou colar um código inteiro do ProfitChart para descobrir o RGB/Hex correspondente, o campo `#rgbSingle` não possui nenhum listener de entrada, os inputs numéricos R/G/B sobrescrevem o valor enquanto o usuário digita (dificultando apagar e digitar novos números), o parser de Hex ignora formatos de 3 dígitos (`#FFF`) falhando silenciosamente, e o atalho `Esc` é rotulado como "Resetar" / "Limpar/Resetar", mas na prática apenas chama `document.activeElement.blur()` (sem guarda de método).

Esta task depende do módulo puro extraído na `T-01` (especialmente `profitCodeToRgb`, `hexToRgb` e sanitização de canais) e implementa:
1. **Entrada de código Profit inteiro (Bidirecional real — F-16):**
   - Disponibilizar campo editável dedicado para o código Profit (`0` a `16777215`) na UI de `app.html` (ou tornar o valor Profit editável preservando cópia rápida), sincronizado nos dois sentidos com RGB, `#rgbSingle`, Hex, preview e seletor visual via `profitCodeToRgb`.
   - Exibir feedback visual não-intrusivo (ex.: estado inválido no campo / `aria-invalid`) quando o valor digitado estiver fora de `[0..16777215]` ou não for inteiro válido, sem apagar o texto em digitação.
2. **Parser e listener para `#rgbSingle` (F-01):**
   - Adicionar listener de entrada no `#rgbSingle` aceitando formatos comuns como `255, 128, 0`, `255 128 0` e `rgb(255, 128, 0)` (com espaços opcionais), validando os 3 canais em `[0..255]` e atualizando `currentColor` e os demais campos sem sobrescrever o próprio `#rgbSingle` enquanto está em foco.
3. **Edição não-destrutiva nos inputs R/G/B (F-04):**
   - Evitar que `updateUI()` sobrescreva o campo atualmente focado durante digitação intermediária (ex.: campo vazio ao apagar antes de digitar `128`).
   - Normalizar/clamar o valor final no evento `blur` ou `change` (garantindo que o campo nunca fique inconsistente após perder o foco).
4. **Suporte a Hex de 3 e 6 dígitos com feedback de validação (F-05):**
   - Expandir `hexToRgb` (em `js/color-core.js` + testes) para suportar `#RGB` / `RGB` (3 dígitos hexadecimais, expandindo cada dígito como `#F0A -> #FF00AA`) além de `#RRGGBB` / `RRGGBB`.
   - Não sobrescrever `#hexInput` enquanto o usuário digita um Hex parcial/inválido; sinalizar estado inválido (`aria-invalid="true"` + classe visual) até que o valor seja válido ou restaurar o valor canônico no `blur`.
5. **Atalho `Esc` consistente e seguro (F-13):**
   - Alinhar comportamento e rótulo do atalho `Esc` (`app.html:62-65`, `app.html:157`, `js/main.js`, `js/app.js:452-456`): definir claramente se `Esc` reseta a cor para o estado inicial (`#000000` / `0, 0, 0`) + fecha o tooltip de ajuda (além de desfocar de forma segura) OU atualizar os textos/i18n se optar por apenas desfocar/fechar; em qualquer caso, usar guarda segura `document.activeElement?.blur?.()`.

## Origem (Evidências)

- **F-16** — Promessa de conversão bidirecional sem entrada para código Profit inteiro na UI:
  - `index.html:72` (título "Conversão Bidirecional")
  - `app.html:111` (elemento `#result` apenas exibe o código, sem input para conversão inversa Profit → RGB/Hex)
  - `js/app.js:29-44` (apenas `rgbToProfitCode` existe; sem integração inversa na UI)
- **F-01** — Campo `#rgbSingle` renderizado como editável, mas sem listener de entrada:
  - `app.html:77-79` (`<input type="text" id="rgbSingle" class="app-input w-rgb" value="0, 0, 0">`)
  - `js/app.js:55` (`rgbSingle.value = ...` apenas escrita em `updateUI`)
  - `js/app.js:412-417` (listeners registrados apenas para `[redInput, greenInput, blueInput]` e `hexInput`, omitindo `rgbSingle`)
- **F-04** — Inputs numéricos RGB sobrescrevem o texto durante a digitação:
  - `js/app.js:373-385` (`handleInputUpdate` converte campo vazio via `parseInt('') || 0` e chama `updateUI()`, reescrevendo imediatamente `redInput.value = 0` etc.)
- **F-05** — `hexToRgb` sem suporte a 3 dígitos (`#FFF`) e falha silenciosa sem feedback:
  - `js/app.js:33-40` (regex `/^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i` só aceita 6 dígitos)
  - `js/app.js:387-393` (`handleHexUpdate` ignora silenciosamente retorno `null` sem indicar erro ao usuário)
- **F-13** — Inconsistência do atalho `Esc` ("Resetar" vs `blur()`) e chamada insegura `document.activeElement.blur()`:
  - `app.html:62-65` (barra de atalhos anuncia `Esc` como `shortcuts.reset` = "Resetar")
  - `app.html:157` (tooltip anuncia `Esc` como `tooltip.reset` = "Limpar/Resetar")
  - `js/app.js:452-456` (handler apenas executa `document.activeElement.blur()` sem guarda `?.blur?.()` e fecha `helpContent`)

## Critérios de Aceitação

- O usuário pode digitar ou colar um código Profit inteiro válido (`0` a `16777215`) na interface de `app.html` e observar atualização imediata dos campos R, G, B, `#rgbSingle`, `#hexInput` e do preview da cor.
- Digitar ou colar em `#rgbSingle` (ex.: `46, 147, 250`, `46 147 250`, `rgb(46, 147, 250)`) atualiza corretamente `currentColor`, R/G/B, Hex, código Profit e preview.
- Apagar o conteúdo de `R`, `G` ou `B` para digitar um novo número não força `0` imediatamente durante a digitação; o valor é normalizado/clampado no `blur`/`change` sem travar a experiência de digitação.
- `#hexInput` aceita formatos de 3 dígitos (`#FFF`, `0AF`) e 6 dígitos (`#FFFFFF`, `00AAFF`), aplicando conversão correta e sinalizando visualmente (`aria-invalid="true"`) entradas inválidas sem apagar o que está sendo digitado; ao sair do foco (`blur`), normaliza ou restaura o valor canônico.
- O atalho `Esc` executa comportamento 100% alinhado com os rótulos exibidos na barra de atalhos e no tooltip (em `pt-BR` e `en`) e utiliza `document.activeElement?.blur?.()` sem risco de `TypeError`.
- Testes unitários em `node --test` cobrem parsing de `#rgbSingle`, Hex de 3 e 6 dígitos e `profitCodeToRgb` com entradas válidas e inválidas.

## Metadados de Execução

- **Prompt executor:** `08`
- **Dependências:** `T-01` (`blocked_by: [T-01]`)
- **Estimativa:** `M`
- **Onda:** `2`

## Checklist

- [x] Adicionar parser puro de string RGB (`parseRgbString`) e suporte a Hex de 3 dígitos em `hexToRgb` no módulo `js/color-core.js`, com testes em `node --test`.
- [x] Adicionar campo/controle editável de código Profit inteiro em `app.html` (com rótulo i18n em `pt-BR` e `en`) conectado a `profitCodeToRgb`.
- [x] Registrar listener de entrada e normalização no `blur` para `#rgbSingle`.
- [x] Refatorar `updateUI()` e `handleInputUpdate()` para não sobrescrever o input atualmente em foco durante a digitação, normalizando no `blur`/`change`.
- [x] Adicionar indicação visual e acessível (`aria-invalid`) para entradas inválidas em Hex, `#rgbSingle`, RGB e código Profit.
- [x] Alinhar comportamento e textos i18n do atalho `Esc` e aplicar guarda `document.activeElement?.blur?.()`.
- [ ] Validar fluxo completo no navegador (digitação parcial, colagem, valores fora de faixa, `Esc` com e sem foco em input) e rodar `node --test`. *(Nota: `node --test` passou 29/29; validação interativa no navegador segue `não verificado`.)*

## Pendências

- Validação manual interativa no navegador para digitação parcial, colagem, valores inválidos e atalho `Esc`.
- Decisões fechadas nesta rodada: `Esc` reseta a cor para `#000000` + fecha tooltip + `activeElement?.blur?.()`; `#profitCodeInput` adicionado em `.input-section` preservando clique rápido em `#result`.
