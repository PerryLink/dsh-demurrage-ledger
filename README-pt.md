# dsh-demurrage-ledger

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adaptado ao modo PTC padrão do `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Plugin local somente leitura e offline
<!-- /automd:compat -->

## Visão geral

`dsh-demurrage-ledger` é um plugin local somente leitura e offline para DeepSeek Harness (DSH) voltado a equipes de transporte marítimo, despacho aduaneiro e liquidação logística. Ele lê planilhas/registros de demurrage em JSON ou YAML e aplica 7 regras orientadas a dados (`DL-001` a `DL-007`) verificando número do contêiner e B/L, ordem de datas, aritmética de dias excedentes e valores, códigos de moeda, unicidade de contêineres e marcadores residuais por linha e coluna.

![Captura do cartão de ferramenta dsh-demurrage-ledger](docs/assets/dsh-demurrage-ledger-tool-card-2026-12-13.png)

## Início rápido

### 1. Instalar o plugin

```bash
dsh plugin --profile <name> add dsh-demurrage-ledger
```

### Primeiro prompt após instalar

> Execute esta verificação na amostra incluída e diga quantos problemas foram encontrados e qual é a severidade de cada um.

*(Amostra incluída: `samples/quickstart/input/DL-001-unsafe.json`)*

### 2. Verificação rápida offline

```bash
pnpm install && pnpm run build
node samples/quickstart/run.mjs
```

Saída esperada: `demurrage_ledger: 1 issue(s) — error 0, warn 1, info 0` (`skipped: 1`).

![Captura de execução rápida](docs/assets/quickstart.png)

### 3. Invocar em uma sessão DSH

```text
Execute demurrage_ledger em samples/quickstart/input/DL-001-unsafe.json.
```

## Capacidades principais

- **7 regras orientadas a dados (`DL-001`–`DL-007`)**: verifica presença de contêiner/B/L, datas de início e devolução, cálculo de dias excedentes (`returnAt − startAt − freeDays`), cálculo de valor (`overdueDays × rate`), códigos de moeda de 3 letras (GB/T 12406), unicidade de contêiner e placeholders em observações.
- **Normalização bilíngue de colunas**: reconhece apelidos em chinês e inglês para 10 campos canônicos preservando os títulos originais no relatório.
- **Contabilização transparente de omissões**: colunas ausentes, regras desativadas ou campos incompletos são registrados em `skipped[]` com justificativa.
- **Guardas de citação e severidade**: valida metadados e limites de severidade (`derived-from-principle` limitado a `warn`) ao carregar.

## Como funciona

![Fluxograma dsh-demurrage-ledger](docs/assets/dsh-demurrage-ledger-flow-v5-light.svg)

1. Lê em modo somente leitura o registro JSON/YAML de `file` ou texto `material`.
2. Normaliza cabeçalhos em 10 campos canônicos e registra alertas de análise em `warnings`.
3. Executa as regras ativas de `rules/demurrage-ledger.yaml`, separando `issues[]` e `skipped[]`.
4. Retorna o relatório `markdown`, `reportJson` e a contagem `summary`.

## Comandos, ferramentas e interface

O plugin registra 1 ferramenta somente leitura (`R0`) no DeepSeek Harness:

| Ferramenta | Nível de permissão | Finalidade |
| --- | --- | --- |
| `demurrage_ledger` | `R0` (somente leitura) | Lê um registro local JSON/YAML de demurrage e retorna divergências por linha |

Veja parâmetros e regras completas em [docs/configuration.md](docs/configuration.md).

## Configuração

Principais opções de configuração:

| Opção | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/demurrage-ledger.yaml` | Caminho do arquivo YAML de regras relativo à raiz do plugin |
| `disabledRules` | `string[]` | `[]` | IDs de regras a desativar (listadas em `skipped`) |
| `onlyRules` | `string[]` | `[]` | Lista de regras permitidas; vazio executa todas |
| `skipNotes` | `string` | `""` | Observação opcional anexada a cada motivo em `skipped` |
| `timeoutMs` | `number` | `120000` | Tempo limite cooperativo em milissegundos |

Detalhes completos em [docs/configuration.md](docs/configuration.md).

## Limites de segurança, permissões e limitações conhecidas

- **Somente leitura e offline**: lê apenas os dados fornecidos pelo chamador; nunca grava em disco, acessa a rede ou chama modelos externos.
- **Sem tabelas tarifárias embutidas**: free time e diárias dependem do contrato com o armador; o plugin audita apenas a consistência aritmética interna.
- **Tarifas escalonadas**: faixas progressivas acionam `DL-004`; desative `DL-004` ou informe a taxa média com anotação nas observações.
- **Datas sem conversão de fuso**: as datas são comparadas literalmente como fornecidas.

## Compatibilidade

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (adaptado ao modo PTC padrão do `0.4.1-alpha.1`)
- **Node.js**: `^24.22.3 || >=26.13.1` (ESM puro)
- **Base de referência**: GB/T 12406 (códigos de moeda) e princípios de aritmética/rastreabilidade

## Extensões e uso avançado

- **Pacotes de regras personalizados**: copie `rules/demurrage-ledger.yaml`, ajuste tolerâncias ou padrões e aponte via `rulesFile`.
- **Execuções focadas**: use `onlyRules` para auditar grandes registros mensais.
- **Desinstalação**: execute `dsh plugin --profile <name> remove dsh-demurrage-ledger`.

## FAQ

**1. Uma regra em `skipped` significa que o registro foi aprovado nela?**
Não. Colunas ausentes ou regras desativadas são registradas em `skipped[]` com motivo; `issues[]` vazio significa apenas que as regras executadas não encontraram divergências.

**2. Como lidar com tarifas progressivas na regra `DL-004`?**
Adicione `"DL-004"` em `disabledRules` ou preencha a taxa média explicando a tabela escalonada nas observações.

**3. O que ocorre se o mesmo contêiner aparecer em duas linhas por devolução parcial?**
`DL-006` sinaliza duplicidade para revisão manual; mantenha ambas se válidas e documente na coluna de notas.

## Ecossistema e interoperabilidade

Pertence à família de plugins DSH da PerryLink e combina com `dsh-customs-doc-check` e `dsh-lc-doc-check`. Catálogo completo em [docs/family.md](docs/family.md).

## Desenvolvimento e licença

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` executa `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` e `check:lockfile`. Licenciado sob [Apache-2.0](LICENSE).
