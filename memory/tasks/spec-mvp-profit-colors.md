---
status: in-progress
type: spec
version: v0.1.5
---

# Especificação do MVP — ProfitColors (`v0.1.5`)

## 1. Problem Statement (Objetivo e Problema)

O **ProfitColors** (`v0.1.5`) já entrega a conversão básica unidirecional de cores RGB/Hex para o código inteiro do ProfitChart em hospedagem estática no GitHub Pages. Contudo, a auditoria do produto identificou **21 pendências reais de MVP** que comprometem confiabilidade, usabilidade, segurança e manutenção:

- **Bugs funcionais no núcleo do conversor:** inconsistências na edição manual de `#rgbSingle`, campos RGB e códigos Hex de 3 e 6 dígitos; falhas de escala/clamping e ausência de suporte consistente a toque no seletor Canvas 2D; desordenação e dessincronização do preview no histórico de cores; falta de resiliência quando `localStorage` está bloqueado ou indisponível.
- **Lacuna de funcionalidade prometida:** a landing page comunica conversão bidirecional, mas o aplicativo entrega apenas o fluxo `RGB/Hex → ProfitCode`, sem conversão inversa (`ProfitCode → RGB/Hex`).
- **Quebra de experiência em mobile e teclado:** navegação, paletas em grade de 12 colunas e controles perdem usabilidade em viewports móveis (`<= 768px`) e na operação por teclado.
- **Lacunas de segurança registradas no ADR-006:** persistência de `innerHTML` no módulo de i18n, falta de validação estrita de `currentLang`, presença de handlers inline (`onclick` e `onload`) e ausência de política `Content-Security-Policy` (CSP).
- **Ausência de rede de segurança automatizada e divergência documental:** não há suíte de testes automatizados nem pipeline de CI, e parte do README/FAQ descreve funcionamento offline que não corresponde ao carregamento real de fontes/ícones via CDN.

O objetivo desta especificação é fechar integralmente essas 21 pendências para consolidar um MVP estável, seguro, acessível e verificável, mantendo o deploy estático puro no GitHub Pages.

---

## 2. Solution (Escopo do MVP)

O escopo do MVP fecha os **21 achados obrigatórios** (`F-01` a `F-19`, `F-28` e `F-29`) organizados em **7 tasks verticais** (`T-01` a `T-07`) distribuídas em **4 ondas de entrega**:

- **Onda 1 (`T-01`):** extração do núcleo puro de conversão e validação em ES Modules nativos (sem bundler), incluindo validação/clamp de domínio e fórmula inversa `profitCodeToRgb`, criação da suíte de testes unitários com `node --test` e ativação do workflow de CI no GitHub Actions.
- **Onda 2 (`T-02`, `T-03`, `T-04`):** `T-02` (UI de entrada bidirecional `ProfitCode ↔ RGB/Hex`, listener em `#rgbSingle`, inputs RGB sem sobrescrita agressiva, Hex 3/6 dígitos e comportamento do atalho `Esc`); `T-03` (Canvas 2D com Pointer Events para mouse/touch, escala CSS→canvas, clamp e ordenação/sincronização do histórico); `T-04` (resiliência de `localStorage` e `navigator.clipboard`, chave i18n em `copyColorFromPreview` e preservação de `data-i18n` em `#result`).
- **Onda 3 (`T-05`, `T-06`):** `T-05` (menu mobile acessível em `<= 768px`, breakpoints nas paletas de 12 colunas, affordance e suporte a teclado nos controles interativos); `T-06` (fechamento completo do ADR-006: eliminação de `innerHTML`, validação de `currentLang`, remoção de handlers inline e adoção de meta CSP).
- **Onda 4 (`T-07`):** alinhamento da landing page/FAQ (dependência de rede/CDNs e chaves `colorHistory` + `profit_lang`) e sincronização final de `README.md`, `docs/arquitetura.md` e `docs/decisoes.md`.

Todo o trabalho preserva a arquitetura estática em HTML5, CSS3 e JavaScript Vanilla diretamente servível pelo GitHub Pages, sem introdução de framework, bundler ou backend.

---

## 3. User Stories

1. **Como trader usuário do ProfitChart**, quero colar ou digitar um código inteiro do ProfitChart (`0` a `16777215`) no conversor e ver imediatamente os valores correspondentes em RGB, Hex e preview visual, **para que** eu consiga identificar e reutilizar cores extraídas de indicadores ou layouts existentes.
2. **Como trader**, quero inserir valores de cor usando o campo compacto `#rgbSingle`, os campos individuais R/G/B ou códigos Hex de 3 e 6 dígitos (com ou sem `#`), **para que** qualquer formato de entrada seja interpretado de forma previsível, com normalização e clamping seguros.
3. **Como usuário de desktop ou celular**, quero selecionar cores arrastando o cursor ou o dedo sobre o seletor Canvas 2D sem rolagem acidental da tela nem deslocamento incorreto das coordenadas, **para que** a escolha visual de cores seja precisa tanto com mouse quanto com touch.
4. **Como usuário recorrente**, quero que as cores copiadas ou aplicadas sejam salvas no histórico em ordem cronológica consistente (mais recente primeiro, sem duplicatas desalinhadas) e que clicar em um item restaure integralmente o preview e todos os campos, **para que** eu alterne rapidamente entre minhas cores favoritas.
5. **Como usuário em ambiente restrito** (navegação privada, cookies/storage bloqueados ou abertura local), quero que o conversor continue funcionando sem lançar exceções não tratadas ao ler ou gravar `localStorage`, **para que** a ferramenta nunca quebre por restrições do navegador.
6. **Como usuário em tela mobile (`<= 768px`)**, quero acessar o menu, o seletor de cores, as paletas padrão e o histórico sem estouro horizontal nem elementos sobrepostos, **para que** eu consiga usar o ProfitColors confortavelmente no smartphone.
7. **Como usuário que navega por teclado**, quero percorrer controles, paletas e botões de cópia com `Tab`/`Enter`/`Espaço` e ter comportamento claro e documentado para a tecla `Esc`, **para que** o uso seja ágil e acessível.
8. **Como mantenedor e usuário preocupado com segurança**, quero que a aplicação opere sem `innerHTML` em traduções, sem handlers JS inline, com validação do código de idioma e protegida por `Content-Security-Policy` sem erros no console, **para que** a superfície de XSS e injeção de conteúdo seja minimizada.
9. **Como novo usuário lendo a landing page, FAQ e README**, quero que as descrições sobre conversão bidirecional, uso online/CDNs e execução local reflitam fielmente o comportamento do aplicativo, **para que** não haja expectativas incorretas sobre modo offline ou recursos inexistentes.

---

## 4. Implementation Decisions

As decisões abaixo definem as diretrizes arquiteturais do MVP sem acoplar esta especificação a trechos de código frágeis:

- **Núcleo puro em ES Modules nativos + CI sem bundler ([ADR-007](../../docs/decisoes.md#adr-007-núcleo-puro-em-es-modules--testes-nativos-node---test-e-ci-sem-bundler)):** extrair a lógica determinística de conversão, parsing, normalização, clamping e sanitização de histórico para módulo(s) ES puros (sem dependência de DOM), importados tanto pelo browser via `<script type="module">` quanto pela suíte de testes em Node.js (`node --test`), mantendo zero etapa de build no deploy para o GitHub Pages.
- **Conversão bidirecional completa `ProfitCode ↔ RGB/Hex` ([ADR-008](../../docs/decisoes.md#adr-008-conversão-bidirecional-completa-profitcode--rgbhex)):** estender a fórmula BGR de 24 bits do ADR-004 para suportar o sentido inverso em inteiros válidos no intervalo `[0..16777215]`, decompondo o inteiro em `R = code & 255`, `G = (code >> 8) & 255` e `B = (code >> 16) & 255`, atualizando de forma sincronizada os campos RGB, `#rgbSingle`, Hex, seletor visual e preview, com tratamento explícito de entradas inválidas ou fora da faixa.
- **Fechamento integral do [ADR-006](../../docs/decisoes.md#adr-006-endurecimento-client-side-com-sri-no-font-awesome-e-relnoopener-noreferrer):**
  - Substituir o uso de `innerHTML` na aplicação de traduções por manipulação segura de nós de texto (`textContent` ou construção explícita de nós DOM quando houver formatação estrutural).
  - Validar `currentLang` contra a lista fechada de idiomas suportados (`pt-BR`, `en`) com fallback seguro ao ler `localStorage`.
  - Remover todos os handlers inline (`onclick`, `onload` em preloads de fonte) de `index.html`, `app.html` e `404.html`, migrando listeners para scripts externos e carregamento padrão de stylesheets.
  - Adicionar `<meta http-equiv="Content-Security-Policy" ...>` compatível com execução estática e com os domínios estritamente necessários (Google Fonts e cdnjs Font Awesome com SRI), sem `unsafe-inline` para scripts.
- **Unificação de interação no Canvas 2D:** substituir eventos separados de mouse/touch por **Pointer Events** (`pointerdown`, `pointermove`, `pointerup`/`pointercancel` com captura de ponteiro), aplicar `touch-action: none` no canvas para impedir scroll concorrente em dispositivos móveis, converter coordenadas levando em conta a razão entre tamanho CSS renderizado (`getBoundingClientRect`) e resolução interna do canvas, e aplicar *clamp* rigoroso aos limites do retângulo ativo.
- **Resiliência de persistência e histórico:** encapsular leitura/escrita de `localStorage` em camada segura com tratamento de exceções (`SecurityError`, `QuotaExceededError`), garantindo operação em memória quando o storage estiver indisponível; padronizar a ordenação do histórico (mais recente no topo, deduplicação por código/cor, limite de 12 itens) e sincronizar todos os elementos de preview ao restaurar um item.
- **Alinhamento documental sem Service Worker:** corrigir FAQ, textos da landing e `README.md` para declarar claramente que a aplicação é 100% client-side sem backend/telemetria, mas depende de conexão para carregar fontes (Google Fonts) e ícones (Font Awesome via CDN), não implementando cache offline/Service Worker no MVP.

---

## 5. Testing Decisions (Seams e Critérios de Aceitação Verificáveis)

### Seam Principal de Testes Automatizados

O principal *seam* testável é o **módulo puro de domínio** (conversão, parsing, validação e sanitização de estado), isolado do DOM e executado via `node --test` localmente e no **GitHub Actions** a cada push/PR. Os testes devem verificar exclusivamente o **comportamento externo** (contratos de entrada e saída), sem acoplamento a detalhes internos de implementação:

- Fórmula direta `RGB → ProfitCode` em casos extremos (`(0,0,0) → 0`, `(255,0,0) → 255`, `(0,255,0) → 65280`, `(0,0,255) → 16711680`, `(255,255,255) → 16777215`) e valores intermediários.
- Fórmula inversa `ProfitCode → RGB/Hex` e propriedade de ida e volta (*round-trip*) para múltiplos valores em `[0..16777215]`, além de rejeição/tratamento de negativos, valores `> 16777215`, decimais, `NaN` e strings não numéricas.
- Parsing e clamping de canais RGB, `#rgbSingle` e Hex de 3 dígitos (`#f0a` → `#ff00aa`) e 6 dígitos (com e sem `#`, maiúsculas/minúsculas).
- Sanitização, deduplicação, ordenação e limite de 12 itens do histórico de cores a partir de payloads válidos e corrompidos.
- Validação de idioma permitido com fallback para `pt-BR`.

### Critérios de Aceitação Verificáveis

1. **CI verde:** workflow do GitHub Actions executa `node --test` sem dependências externas e passa 100% dos casos de teste de domínio.
2. **Conversão bidirecional funcional:** digitar um `ProfitCode` válido em `app.html` atualiza RGB, `#rgbSingle`, Hex, preview e canvas; editar qualquer formato de cor atualiza `ProfitCode` de forma consistente.
3. **Canvas 2D consistente:** arrastar com mouse (desktop) e touch (emulação/dispositivo mobile) seleciona cores até as bordas sem drift de coordenada e sem rolar a página durante o arraste.
4. **Histórico íntegro:** adicionar cores mantém ordem do mais recente ao mais antigo até 12 itens, sem duplicatas, restaurando preview e campos ao clique; bloquear `localStorage` no navegador não gera erros no console nem impede o uso do conversor.
5. **Responsividade e teclado:** checklist manual aprovado em **Chrome, Firefox e Edge** (desktop) e em viewport mobile `<= 768px` (ex.: `360x800` e `390x844`), sem overflow horizontal e com navegação funcional por teclado (`Tab`, `Enter`, `Espaço`, `Esc`).
6. **Segurança e CSP limpos:** zero ocorrências de `innerHTML` em i18n, zero atributos `onclick`/`onload` inline nas páginas HTML e **zero violações de CSP ou erros no console** ao carregar e operar `index.html`, `app.html` e `404.html`.
7. **Documentação coerente:** `README.md`, landing page e FAQ descrevem corretamente conversão bidirecional, dependência de rede/CDNs e necessidade de servidor HTTP local para desenvolvimento com ES Modules.

---

## 6. Out of Scope (Não Objetivos)

Os itens abaixo estão explicitamente fora do escopo deste MVP (registrados para avaliação futura em `backlog-pos-mvp.md` quando aplicável):

- **Service Worker / PWA offline real** (cache de assets e execução offline completa).
- **Self-host de fontes `.woff2` e ícones locais** (`F-27`).
- **Tradução completa das paletas de cores e da página `404.html`** (`F-22`).
- **Limpeza abrangente de CSS morto / refatoração estética fora das correções de responsividade** (`F-33`).
- **Adoção de frameworks SPA, TypeScript ou bundlers** (mantém-se ADR-001 + ADR-007).
- **Backend, contas de usuário, sincronização em nuvem, cookies ou telemetria** (mantém-se ADR-003).
- **Validação direta em execução no software proprietário Nelogica ProfitChart** (permanece registrada como `não verificado`).

---

## 7. Dependências, Riscos e Decisões Pendentes

### Dependências entre Ondas

```text
Onda 1: T-01 (Núcleo puro ES Modules + domínio/inversa + node --test + CI)
   │
   ▼
Onda 2: T-02 (UI bidirecional + #rgbSingle/RGB/Hex + Esc)
        T-03 (Canvas Pointer Events/escala/clamp + Histórico ordenado/sincronizado)
        T-04 (Resiliência localStorage/clipboard + i18n em #result/toasts)
   │
   ▼
Onda 3: T-05 (Navegação mobile <= 768px + paletas responsivas + teclado/affordance)
        T-06 (Fechamento ADR-006: sem innerHTML, sem inline, CSP)
   │
   ▼
Onda 4: T-07 (Alinhamento FAQ/README/docs ao MVP entregue)
```

- `T-02`, `T-03` e `T-04` dependem de `T-01` para consumir o núcleo puro e estender a suíte automatizada.
- `T-05` e `T-06` consolidam a camada de UI, acessibilidade e segurança após a estabilização dos fluxos principais da Onda 2.
- `T-07` encerra o ciclo após todas as mudanças de comportamento e segurança estarem integradas.

### Riscos e Mitigações

| Risco | Impacto | Mitigação |
| --- | --- | --- |
| **ES Modules abertos via `file://`:** navegadores bloqueiam `<script type="module">` em `file://` por restrição de CORS. | Desenvolvedor que abre `app.html` diretamente do disco vê falha de carregamento. | Documentar no `README.md` (`T-07`) e no ADR-007 o uso de servidor HTTP local simples (ex.: `npx serve`, `python -m http.server` ou Live Server) para dev; em produção no GitHub Pages o serviço é sempre HTTPS. |
| **Restrição excessiva de meta CSP sobre Google Fonts e Font Awesome:** diretivas incorretas de `style-src` ou `font-src` podem bloquear fontes/ícones. | Degradação visual de tipografia e ícones em produção. | Definir diretivas explícitas para `fonts.googleapis.com`, `fonts.gstatic.com` e `cdnjs.cloudflare.com`, e validar carregamento sem violações de CSP em Chrome, Firefox e Edge (`T-06` e `T-07`). |
| **Regressão em `404.html` autocontida (ADR-005):** remover handlers inline e aplicar CSP sem quebrar o funcionamento independente em subcaminhos do GitHub Pages. | Quebra de fallback de rota inexistente. | Validar `404.html` isoladamente sob subcaminho simulado `/profit-colors/a/b/c`. |

### Decisões Pendentes

1. **Comportamento exato da tecla `Esc` (a confirmar em `T-02`):** decidir durante a implementação de `T-02` se pressionar `Esc` deve resetar a cor ativa para preto `(0, 0, 0)` ou apenas remover foco dos campos / fechar painel de ajuda, ajustando o rótulo e a documentação da UI para corresponder exatamente à opção implementada.
2. **Validação direta no software Nelogica ProfitChart:** permanece marcada como **`não verificado`** (fora do ambiente automatizado do repositório), dependendo de confirmação manual externa no aplicativo proprietário.

---

## 8. Rastreabilidade Completa

### Tasks do MVP (21 achados obrigatórios)

| Onda | Task | Escopo Vertical | Achados Cobertos | ADRs Relacionados |
| --- | --- | --- | --- | --- |
| **Onda 1** | **T-01** | Extração do núcleo puro em ES Modules, validação/clamp de domínio, fórmula inversa `profitCodeToRgb`, testes nativos (`node --test`) e CI no GitHub Actions | `F-28`, `F-29`, `F-08`, `F-16` *(domínio)* | ADR-001, ADR-007, ADR-008 |
| **Onda 2** | **T-02** | UI bidirecional `ProfitCode ↔ RGB/Hex`, listener em `#rgbSingle`, inputs RGB sem sobrescrita agressiva, Hex 3/6 dígitos e atalho `Esc` | `F-16` *(UI)*, `F-01`, `F-04`, `F-05`, `F-13` | ADR-004, ADR-007, ADR-008 |
| **Onda 2** | **T-03** | Canvas 2D com Pointer Events, `touch-action: none`, escala CSS→canvas e clamp + histórico ordenado e sincronizado com `#colorPicker` | `F-02`, `F-03`, `F-06`, `F-07` | ADR-002, ADR-003 |
| **Onda 2** | **T-04** | Resiliência de `localStorage` e `navigator.clipboard` + chave i18n em `copyColorFromPreview` e preservação de `data-i18n` em `#result` | `F-09`, `F-10`, `F-11`, `F-12` | ADR-003, ADR-007 |
| **Onda 3** | **T-05** | Navegação mobile (`<= 768px`), breakpoints responsivos nas paletas de 12 colunas, affordance em `#colorPreview`/`#result` e acessibilidade por teclado | `F-14`, `F-15`, `F-18` | ADR-002, ADR-004 |
| **Onda 3** | **T-06** | Fechamento do ADR-006: remoção de `innerHTML`, validação de `currentLang`, remoção de handlers inline e meta CSP | `F-19` | ADR-005, ADR-006 |
| **Onda 4** | **T-07** | Alinhamento do FAQ (rede/CDNs sem Service Worker e `profit_lang`) e sincronização final de `README.md`, `docs/arquitetura.md` e `docs/decisoes.md` | `F-17` | ADR-001, ADR-007, ADR-008 |

### Itens Fora do MVP (Referência ao Backlog Pós-MVP)

Os demais achados registrados na auditoria estão consolidados em [`backlog-pos-mvp.md`](./backlog-pos-mvp.md):

- **Backlog pós-MVP (melhorias futuras):** `F-20`, `F-21`, `F-22`, `F-23`, `F-24`, `F-25`, `F-26`, `F-27`, `F-30`, `F-31`, `F-32`, `F-33`.
- **Descartados / Não aplicáveis:** `F-34`, `F-35`.
