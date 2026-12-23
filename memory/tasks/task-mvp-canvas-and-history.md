---
status: in-progress
id: T-03
wave: 2
prompt: "08"
estimate: M
blocked_by: [T-01]
---

# Task T-03: Correção do seletor Canvas 2D (escala, clamp, touch/pointer) e sincronização do histórico

## Objetivo

Corrigir o seletor visual em Canvas 2D para funcionar com precisão em mouse e toque (Pointer Events, escala CSS→canvas, clamp de coordenadas e atualização contínua de matiz/UI) e garantir ordenação cronológica correta e sincronização visual completa do histórico de cores.

## Descrição

O seletor visual (`#colorPicker` e `#huePicker`) e o histórico recente (`#colorHistory`) apresentam falhas funcionais diretas em desktop responsivo e dispositivos móveis:
1. **Escala CSS→canvas, clamp e atualização de UI no Canvas (F-02):**
   - `pickHue(e)` e `pickColor(e)` usam `e.clientX - rect.left` e `e.clientY - rect.top` diretamente como coordenadas de pixel do canvas, sem multiplicar pela razão `canvas.width / rect.width` e `canvas.height / rect.height`. Sempre que o CSS redimensiona o canvas (ex.: telas menores ou zoom), a cor capturada não corresponde ao ponto clicado.
   - Não há clamp para `[0, canvas.width - 1]` e `[0, canvas.height - 1]`, podendo ler fora da área útil ao arrastar até as bordas.
   - `pickHue(e)` apenas redesenha `#colorPicker` sem recalcular/atualizar `currentColor` e a UI (inclusive há comentário inacabado em `js/app.js:350-351`).
2. **Suporte a toque e Pointer Events no Canvas (F-03):**
   - Os listeners atuais usam apenas `mousedown`/`mousemove`/`mouseup`, ignorando dispositivos touch/caneta.
   - Falta `touch-action: none` em `css/app.css` nos elementos canvas do seletor, o que causa rolagem acidental da página ao tentar arrastar no mobile.
   - Migrar para Pointer Events (`pointerdown`, `pointermove`, `pointerup`, `pointercancel` com `setPointerCapture` / `releasePointerCapture`) garante comportamento unificado em mouse, touch e stylus.
3. **Ordem do histórico invertida após reload (F-06):**
   - `addToHistoryAndPersist` grava o item mais recente no índice `0` (`[novo, ...existing]`). Porém, `renderStoredHistory` percorre o array na ordem direta (`items.forEach`) chamando `addToHistory`, que insere cada elemento via `insertBefore(item, firstChild)`. Como resultado, ao recarregar a página, o item mais recente vai para o fim da lista e o mais antigo aparece primeiro.
4. **Sincronização do seletor visual ao carregar cor do histórico ou paleta (F-07):**
   - Ao clicar em um item do histórico (`js/app.js:87-90`), apenas `currentColor` e `updateUI()` são atualizados, sem redesenhar `#colorPicker`.
   - Em `loadColor(r, g, b)` (`js/app.js:425-429`), `drawColorPicker(\`rgb(${r},${g},${b})\`)` preenche o fundo do seletor 2D com a cor já dessaturada/escurecida em vez do matiz puro (`H` em `S=1, V=1`), distorcendo a paleta de saturação/brilho exibida no canvas.
   - Usando `rgbToHsv` + `hsvToRgb` (do módulo `js/color-core.js` da `T-01`), derivar o matiz puro (`hsvToRgb(h, 1, 1)`) para redesenhar `#colorPicker` corretamente tanto ao clicar no histórico quanto ao carregar cores padrão/tabela ou atualizar via inputs.

## Origem (Evidências)

- **F-02** — `pickHue` e `pickColor` sem conversão de escala CSS→canvas, sem clamp de coordenadas e `pickHue` sem atualizar a UI:
  - `js/app.js:344-362` (`pickHue` e `pickColor` usam `e.clientX - rect.left` / `e.clientY - rect.top` crus em `getImageData`, e `pickHue` não atualiza `currentColor`/`updateUI`)
- **F-03** — Canvas sem suporte a Pointer/Touch Events e sem `touch-action: none`:
  - `js/app.js:399-404` (apenas `mousedown`, `mousemove` e `mouseup` no `window`)
  - `css/app.css:178-186` (regras `canvas` e `#huePicker` sem `touch-action: none`)
- **F-06** — Ordem do histórico invertida ao recarregar a página:
  - `js/app.js:109` (`historyContainer.insertBefore(item, historyContainer.firstChild)` em `addToHistory`)
  - `js/app.js:144` (`addToHistoryAndPersist` persiste mais recente no início do array `[novo, ...existing]`)
  - `js/app.js:150-156` (`renderStoredHistory` itera `items.forEach` chamando `addToHistory`, invertendo a ordem persistida no DOM)
- **F-07** — Clique no histórico não sincroniza `#colorPicker` e `loadColor` distorce matiz no canvas:
  - `js/app.js:87-90` (`item.onclick` no histórico só atualiza `currentColor` e chama `updateUI()`, omitindo sincronização do canvas)
  - `js/app.js:425-429` (`loadColor` chama `drawColorPicker(\`rgb(${r},${g},${b})\`)` usando a cor final em vez do matiz puro)

## Critérios de Aceitação

- Em `pickHue` e `pickColor`, as coordenadas de ponteiro são convertidas corretamente pela escala `(canvas.width / rect.width)` e `(canvas.height / rect.height)` e clampadas em `[0, width - 1]` e `[0, height - 1]`, mantendo precisão mesmo com canvas redimensionado via CSS ou arraste além das bordas.
- Ao arrastar ou clicar em `#huePicker`, `#colorPicker` é redesenhado com o matiz selecionado e `currentColor` + UI (RGB, Hex, Profit, preview) são atualizados mantendo a posição (saturação/valor) coerente.
- Ambos os canvas (`#colorPicker` e `#huePicker`) respondem a mouse, toque e caneta via Pointer Events (`pointerdown`/`pointermove`/`pointerup`/`pointercancel`) com captura de ponteiro, e possuem `touch-action: none` em `css/app.css` evitando scroll durante o arraste.
- Após copiar/salvar cores em sequência (ex.: A, depois B, depois C) e recarregar a página, o histórico renderiza exatamente na ordem mais recente primeiro (C, B, A), idêntica à ordem exibida antes do reload.
- Clicar em um item do histórico ou em uma cor das paletas padrão/tabela atualiza `currentColor`, a UI e redesenha `#colorPicker` usando o matiz puro derivado via `rgbToHsv` (sem distorcer o gradiente de saturação/brilho), mantendo o estado coerente para cores acromáticas (preto/branco/cinza).
- Testes unitários em `node --test` validam o mapeamento de coordenadas/clamp (helper puro) e a preservação de ordem do histórico.

## Metadados de Execução

- **Prompt executor:** `08`
- **Dependências:** `T-01` (`blocked_by: [T-01]`)
- **Estimativa:** `M`
- **Onda:** `2`

## Checklist

- [x] Criar helper puro de conversão de coordenadas cliente → canvas com escala e clamp (`[0, max - 1]`) e cobrir com testes em `node --test`.
- [x] Atualizar `pickHue` e `pickColor` (`js/app.js:344-362`) para usar o helper de coordenadas e atualizar `currentColor` + UI continuamente ao alterar o matiz.
- [x] Substituir listeners `mousedown`/`mousemove`/`mouseup` (`js/app.js:399-404`) por Pointer Events com `setPointerCapture`/`releasePointerCapture`.
- [x] Adicionar `touch-action: none` (e `user-select: none` se aplicável) aos canvas do seletor em `css/app.css:178-186`.
- [x] Corrigir `renderStoredHistory` (`js/app.js:150-156`) para renderizar os itens persistidos preservando a ordem mais-recente-primeiro no DOM.
- [x] Unificar carregamento de cor (`loadColor`) usando `rgbToHsv`/`hsvToRgb` para redesenhar `#colorPicker` com o matiz puro, e reutilizá-lo no clique de itens do histórico (`js/app.js:87-90`).
- [ ] Validar em desktop e emulação mobile (DevTools touch) o arraste nos canvas, reload do histórico e clique em itens salvos. *(Nota: testes unitários passaram 29/29; validação interativa em navegador/touch segue `não verificado`.)*

## Pendências

- Validação manual em desktop e emulação touch (DevTools) do arraste em `#colorPicker`/`#huePicker`, reload do histórico e clique em itens salvos.
