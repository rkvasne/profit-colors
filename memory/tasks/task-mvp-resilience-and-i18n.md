---
status: in-progress
id: T-04
wave: 2
prompt: "08"
estimate: P
blocked_by: [T-01]
---

# Task T-04: Resiliência de storage/clipboard e integridade de i18n em `#result` e toasts

## Objetivo

Tornar a inicialização de `localStorage`, a cópia para área de transferência (`clipboard`) e a atualização dinâmica de `#result` e mensagens toast resilientes a restrições de ambiente (modo privado/contexto não-seguro) e trocas de idioma em tempo de execução.

## Descrição

Há quatro falhas pontuais de robustez e internacionalização no fluxo compartilhado entre `js/main.js` e `js/app.js` que podem quebrar a inicialização em navegadores com armazenamento restrito, falhar em ambientes HTTP/legados sem `navigator.clipboard` ou exibir textos hardcoded que ignoram a troca de idioma (`pt-BR` / `en`):

1. **Proteção de `localStorage` em `js/main.js` (F-09):**
   - A leitura inicial `localStorage.getItem('profit_lang')` (`js/main.js:159`) e a escrita `localStorage.setItem('profit_lang', lang)` (`js/main.js:163`) ocorrem sem `try/catch`. Em modo privado estrito, iframes sandboxed ou com armazenamento desabilitado, isso lança `SecurityError` na carga do script e interrompe a inicialização da página.
   - Encapsular leitura/escrita em helpers seguros com fallback em memória (`'pt-BR'` como padrão).
2. **Clipboard resiliente com checagem de contexto seguro e fallback (F-10):**
   - `copyToClipboard` (`js/main.js:187`) chama `navigator.clipboard.writeText(text)` diretamente sem verificar `navigator.clipboard && window.isSecureContext`. Em contextos não seguros (ex.: acesso via IP local HTTP ou `file://`) ou navegadores sem Clipboard API, ocorre `TypeError` síncrono antes mesmo do `.catch()`.
   - Implementar checagem explícita de disponibilidade da Clipboard API com fallback seguro (ex.: `textarea` temporária + `document.execCommand('copy')` em `try/catch`) e exibição da mensagem traduzida `copy.error` caso ambos falhem.
3. **Chave i18n correta em `copyColorFromPreview()` (F-11):**
   - `js/app.js:492` chama `copyToClipboard(..., 'Código Profit Copiado!')` passando uma string literal em português no parâmetro `messageKey`, enquanto `copyToClipboard` (`js/main.js:185`) busca `translations[currentLang][messageKey]`. Como a chave literal não existe no dicionário, cai no fallback genérico `'copy.success'` ou exibe texto inconsistente.
   - Passar uma chave i18n válida (ex.: `'copy.profit_success'` definida em `pt-BR` e `en`, ou `'copy.success'`) e garantir que `showCopyMessage` / `setStoredHistory` também utilizem chaves traduzidas.
4. **Preservação do `<span data-i18n="result.profit">` em `#result` (F-12):**
   - Em `app.html:109`, `#result` contém `<span data-i18n="result.profit">Profit:</span> <strong>0</strong>`. Contudo, `updateUI()` (`js/app.js:64-68`) limpa todo `#result` e recria texto fixo `'Profit: '` sem o atributo `data-i18n`, quebrando a re-tradução ao alternar idioma e impedindo tradução futura de rótulos.
   - Preservar o `<span data-i18n="result.profit">` e atualizar apenas o `textContent` do elemento `<strong>` (ex.: `#profitCodeValue` ou `resultDiv.querySelector('strong')`).

## Origem (Evidências)

- **F-09** — Acesso a `localStorage` sem `try/catch` na inicialização e troca de idioma:
  - `js/main.js:159` (`let currentLang = localStorage.getItem('profit_lang') || 'pt-BR';`)
  - `js/main.js:163` (`localStorage.setItem('profit_lang', lang);`)
- **F-10** — `navigator.clipboard.writeText` chamado sem verificação de disponibilidade/contexto seguro nem fallback:
  - `js/main.js:187` (`navigator.clipboard.writeText(text)` sem guarda `if (navigator.clipboard && window.isSecureContext)`)
- **F-11** — `copyColorFromPreview()` passa texto literal em português no parâmetro `messageKey`:
  - `js/app.js:492` (`copyToClipboard(rgbToProfitCode(r, g, b).toString(), 'Código Profit Copiado!')`)
  - `js/main.js:185` (`translations[currentLang][messageKey]` espera chave de dicionário, não texto literal)
- **F-12** — `updateUI()` destrói `<span data-i18n="result.profit">` dentro de `#result`:
  - `app.html:109` (`<div id="result"><span data-i18n="result.profit">Profit:</span> <strong>0</strong></div>`)
  - `js/app.js:64-68` (`clearElement(resultDiv); resultDiv.append('Profit: '); ...`)

## Critérios de Aceitação

- Com `localStorage` bloqueado (lançando `SecurityError` em `getItem`/`setItem`), tanto `index.html` quanto `app.html` carregam sem exceções não tratadas e permitem alternar idioma na sessão atual em memória.
- `copyToClipboard` verifica `navigator.clipboard?.writeText` e `window.isSecureContext`; quando indisponível ou rejeitado, tenta fallback compatível (`textarea` temporária + `execCommand('copy')`) e, se falhar, exibe toast traduzido com `copy.error` sem lançar exceção não tratada.
- A cópia pelo botão de preview (`copyColorFromPreview` / `Alt+C`) utiliza chave i18n válida presente em `pt-BR` e `en` no dicionário de traduções, exibindo mensagem no idioma ativo.
- Após qualquer atualização de cor em `updateUI()`, o elemento `<span data-i18n="result.profit">` permanece intacto no DOM de `#result` e alternar o idioma (`EN`/`PT`) continua traduzindo corretamente todos os elementos com `data-i18n`.
- Testes unitários (quando aplicável aos helpers de storage/tradução) passam com `node --test`.

## Metadados de Execução

- **Prompt executor:** `08`
- **Dependências:** `T-01` (`blocked_by: [T-01]`)
- **Estimativa:** `P`
- **Onda:** `2`

## Checklist

- [x] Encapsular leitura e escrita de `profit_lang` em `js/main.js:159,163` com `try/catch` e fallback em memória.
- [x] Atualizar `copyToClipboard` (`js/main.js:184-196`) com verificação de `navigator.clipboard?.writeText` / `window.isSecureContext`, fallback seguro e tratamento de erro traduzido.
- [x] Substituir o literal `'Código Profit Copiado!'` (`js/app.js:492`) por chave i18n válida definida em `pt-BR` e `en` em `js/main.js` (e verificar demais chamadas a `showCopyMessage`, como erro de persistência do histórico).
- [x] Refatorar atualização de `#result` (`js/app.js:64-68`) para preservar `<span data-i18n="result.profit">` (`app.html:109`) e atualizar apenas o valor em `<strong>`.
- [ ] Validar troca de idioma antes e depois de alterar cores, cópia via preview/resultado e comportamento simulando `localStorage` indisponível e `navigator.clipboard = undefined`. *(Validação manual no navegador segue `não verificado`.)*

## Pendências

- Validação manual no navegador da troca de idioma após alterar cores e da simulação de `localStorage` bloqueado / `navigator.clipboard = undefined`.
