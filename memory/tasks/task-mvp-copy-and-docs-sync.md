---
status: pending
id: T-07
wave: 4
prompt: "17"
estimate: P
blocked_by:
  - T-02
  - T-03
  - T-04
  - T-05
  - T-06
---

# Task T-07: Alinhamento de Copy do FAQ e Sincronização Documental do MVP

## Objetivo

Alinhar copy do FAQ e documentação técnica ao comportamento real entregue no MVP.

## Descrição

Esta tarefa realiza o fechamento documental e de copy do MVP após a conclusão das ondas de correção e endurecimento:

1. **Alinhamento do FAQ na landing (`F-17`):** Corrigir as afirmações imprecisas no FAQ em `index.html:111-116,129-134` quanto ao funcionamento offline (o MVP não possui Service Worker e ainda depende de CDN para fontes) e quanto aos dados salvos localmente (documentar corretamente o uso de `profit_lang` além das chaves de histórico/preferências, mantendo coerência com `README.md:168-171`).
2. **Sincronização documental final:** Revisar e atualizar `README.md`, `docs/arquitetura.md` e `docs/decisoes.md` para refletir com exatidão o estado final entregue pelo MVP após `T-02`, `T-03`, `T-04`, `T-05` e `T-06` (incluindo fechamento do ADR-006, comportamento de CSP, responsividade/acessibilidade e armazenamento local).

## Origem (Evidências)

- `F-17`: `index.html:111-116`, `index.html:129-134`, `README.md:168-171`
- Documentação de fechamento do MVP: `README.md`, `docs/arquitetura.md`, `docs/decisoes.md`

## Critérios de Aceitação

- O FAQ em `index.html` (em todos os idiomas suportados) descreve com precisão o comportamento real de conectividade (sem prometer modo offline via Service Worker ainda não implementado) e lista corretamente as chaves persistidas em `localStorage`, incluindo `profit_lang`.
- `README.md`, `docs/arquitetura.md` e `docs/decisoes.md` estão sincronizados com o código entregue ao final das Ondas 1–3, sem contradições com o comportamento real da aplicação.
- O ADR-006 em `docs/decisoes.md` reflete o status concluído após `T-06`.

## Metadados de Execução

- **ID:** `T-07`
- **Onda:** 4
- **Prompt sugerido:** `17`
- **Estimativa:** `P`
- **Dependências (`blocked_by`):** `T-02`, `T-03`, `T-04`, `T-05`, `T-06`

## Checklist

- [ ] Atualizar copy do FAQ em `index.html:111-116,129-134` (e traduções correspondentes em `js/main.js`, se aplicável) sobre modo offline e `profit_lang` (`F-17`)
- [ ] Alinhar informações de armazenamento local e comportamento real em `README.md` (`README.md:168-171`)
- [ ] Sincronizar `docs/arquitetura.md` com as alterações finais do MVP
- [ ] Atualizar `docs/decisoes.md` refletindo a conclusão do ADR-006 e demais decisões vigentes do MVP
- [ ] Revisar consistência cruzada entre landing, `README.md` e `docs/`

## Pendências

- Aguardar conclusão das tasks bloqueadoras `T-02`, `T-03`, `T-04`, `T-05` e `T-06` para executar a sincronização final com base no estado definitivo do MVP.
