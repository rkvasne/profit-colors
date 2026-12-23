---
status: pending
id: T-06
wave: 3
prompt: "08"
estimate: M
blocked_by:
  - T-01
  - T-04
---

# Task T-06: Endurecimento Client-Side, Remoção de innerHTML e CSP (ADR-006)

## Objetivo

Concluir o endurecimento client-side previsto no ADR-006 com CSP estrita para scripts e eliminação de `innerHTML`.

## Descrição

Esta tarefa conclui as medidas de segurança client-side definidas no ADR-006 (`F-19`), eliminando superfícies desnecessárias de XSS e habilitando uma política de Content Security Policy sem `'unsafe-inline'` para scripts:

1. **Eliminação de `innerHTML`:** Substituir o uso de `innerHTML` em `js/main.js:162` por construção segura de DOM (`textContent` e/ou criação explícita de elementos).
2. **Validação de idioma (`currentLang`):** Validar `currentLang` contra as chaves suportadas em `translations` (`js/main.js:147-164`), garantindo fallback seguro para o idioma padrão caso o valor persistido em `localStorage` seja inválido ou adulterado.
3. **Remoção de handlers inline:** Eliminar todos os atributos `onclick` e `onload` inline presentes em `app.html:14,42,106`, `index.html:16` e `404.html:16,488-503`, migrando o comportamento para scripts externos com `addEventListener` (e carregamento de folhas de estilo compatível com CSP).
4. **Aplicação de CSP estrita para scripts:** Adicionar `<meta http-equiv="Content-Security-Policy">` em `index.html`, `app.html` e `404.html` restringindo `script-src` sem `'unsafe-inline'` (nem `'unsafe-eval'`), mantendo o funcionamento integral de estilos, fontes, scripts locais e navegação.

## Origem (Evidências)

- `F-19`:
  - `js/main.js:147-164` (validação de `currentLang` e uso de `innerHTML` em `js/main.js:162`)
  - `app.html:14,42,106` (handlers inline `onload`/`onclick`)
  - `index.html:16` (handler inline `onload`)
  - `404.html:16,488-503` (handler inline `onload` e script/handlers inline)
  - `docs/decisoes.md:62-71` (ADR-006)

## Critérios de Aceitação

- Não há mais chamadas a `innerHTML` em `js/main.js` (nem introdução de novos usos em outros scripts).
- `currentLang` é validado explicitamente contra as chaves existentes em `translations`, com fallback seguro quando `localStorage` contém valor inválido.
- Não existem handlers inline (`onclick`, `onload` ou equivalentes) em `index.html`, `app.html` e `404.html`.
- `index.html`, `app.html` e `404.html` possuem `<meta http-equiv="Content-Security-Policy">` com `script-src` sem `'unsafe-inline'`.
- Todas as páginas carregam e executam suas funcionalidades normalmente sem nenhuma violação de CSP ou erro no console do navegador.

## Metadados de Execução

- **ID:** `T-06`
- **Onda:** 3
- **Prompt sugerido:** `08`
- **Estimativa:** `M`
- **Dependências (`blocked_by`):** `T-01`, `T-04`

## Checklist

- [ ] Substituir `innerHTML` em `js/main.js:162` por manipulação segura de DOM (`F-19`)
- [ ] Validar `currentLang` contra `translations` em `js/main.js:147-164` (`F-19`)
- [ ] Remover handlers inline `onclick`/`onload` em `app.html:14,42,106`, `index.html:16` e `404.html:16,488-503` (`F-19`)
- [ ] Adicionar `<meta http-equiv="Content-Security-Policy">` sem `'unsafe-inline'` para scripts em `index.html`, `app.html` e `404.html` (`F-19`)
- [ ] Validar no navegador (DevTools Console) a ausência total de violações de CSP e o funcionamento completo das páginas

## Pendências

- Aguardar conclusão das tasks bloqueadoras `T-01` e `T-04` antes da execução.
- A atualização documental final do ADR-006 em `docs/decisoes.md` deve ser conferida/sincronizada em `T-07`.
