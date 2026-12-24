# dsh-demurrage-ledger

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [English](README-en.md) · [Español](README-es.md) · [Português](README-pt.md) · [हिन्दी](README-hi.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · Plugin local somente leitura offline
<!-- automd:compat -->

<!-- automd:npm-downloads -->
> Downloads acumulados no npm: **5,678** (2026-10-07 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-demurrage-ledger); contagem bruta do npm incl. CI/espelhos/bots)
<!-- /automd:npm-downloads -->

## Visão geral

`dsh-demurrage-ledger` é um plugin de verificação offline e somente leitura para DeepSeek Harness (DSH) voltado a equipes de transporte marítimo, desembaraço aduaneiro e liquidação logística. Ele lê um razão de demurrage de contêineres em JSON ou YAML (cabeçalho mais uma linha por contêiner) e avalia 7 regras orientadas a dados (`DL-001` a `DL-007`) cobrindo rastreabilidade de contêiner/B/L, ordenação de datas, aritmética de dias excedentes, multiplicação de taxas, códigos de moeda de 3 letras, unicidade do número de contêiner e placeholders residuais, retornando achados por linha e coluna.

![Captura do cartão de ferramenta dsh-demurrage-ledger](docs/assets/dsh-demurrage-ledger-tool-card-2026-12-13.png)

## Início rápido

### 1. Instalar o plugin

```bash
dsh plugin --profile <name> add dsh-demurrage-ledger
```

Ou instalar pelo canal Git:

```bash
dsh plugin --profile <name> add github:PerryLink/dsh-demurrage-ledger
```

### 2. Executar a verificação rápida offline

Compile o pacote e execute o exemplo incluído (`samples/quickstart/input/DL-001-unsafe.json`):

```bash
pnpm install && pnpm run build
node samples/quickstart/run.mjs
```

Saída resumida esperada: `demurrage_ledger: 1 issue(s) — error 0, warn 1, info 0` (`skipped: 1`).

![Captura de execução rápida](docs/assets/quickstart.png)

### 3. Invocar em uma sessão DSH

Peça ao DeepSeek Harness para executar `demurrage_ledger` no seu razão:

```text
Run demurrage_ledger on samples/quickstart/input/DL-001-unsafe.json.
```

## Capacidades principais

- **7 regras orientadas a dados (`DL-001`–`DL-007`)**: verifica presença de contêiner/B/L, validade entre data de início e devolução, cálculo de dias vencidos (`returnAt − startAt − freeDays`), cálculo de valor (`overdueDays × rate`), códigos de moeda de 3 letras maiúsculas (GB/T 12406), números de contêiner únicos e placeholders nas observações.
- **Normalização bilíngue de colunas**: reconhece aliases em chinês e inglês (ignorando maiúsculas, espaços, sublinhados e hífens) em 10 campos canônicos, relatando os achados com os cabeçalhos originais do razão.
- **Contabilização explícita de omissões**: colunas ausentes, regras desativadas ou entradas aritméticas incompletas são listadas em `skipped[]` com motivos, evitando que um `issues[]` vazio seja confundido com auditoria limpa.
- **Guardas de citação e redação**: valida metadados das regras e tetos de severidade (`derived-from-principle` limitado a `warn`) no carregamento e emite `warnings` não fatais do analisador.

## Como funciona

![Diagrama de fluxo de trabalho do dsh-demurrage-ledger](docs/assets/dsh-demurrage-ledger-flow-v5-light.svg)

1. Lê o razão JSON ou YAML via `file` ou `material` inline sem modificar arquivos de origem.
2. Normaliza cabeçalhos bilíngues em 10 campos canônicos e registra notas não fatais em `warnings`.
3. Executa as regras habilitadas de `rules/demurrage-ledger.yaml`, emitindo achados localizados em `issues[]` e verificações não executáveis em `skipped[]`.
4. Retorna relatório estruturado em `markdown`, `reportJson` e contagens `summary`.

## Comandos, ferramentas e interface

O plugin registra 1 ferramenta somente leitura (`R0`) no DeepSeek Harness:

| Nome da ferramenta | Nível de permissão | Finalidade |
| --- | --- | --- |
| `demurrage_ledger` | `R0` (somente leitura) | Lê um razão local JSON/YAML de demurrage e retorna discrepâncias por linha e contagens resumidas |

Para parâmetros completos da ferramenta, mapeamento de colunas e todas as 7 definições de regras, consulte [docs/configuration.md](docs/configuration.md).

## Configuração

As principais opções de configuração do plugin estão resumidas abaixo:

| Opção | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/demurrage-ledger.yaml` | Caminho para o pacote de regras YAML relativo à raiz do plugin |
| `disabledRules` | `string[]` | `[]` | IDs de regras a desativar (registrados em `skipped`) |
| `onlyRules` | `string[]` | `[]` | Lista de permissão de IDs de regras a executar; vazio executa todas |
| `skipNotes` | `string` | `""` | Nota opcional anexada a cada motivo em `skipped` |
| `timeoutMs` | `number` | `120000` | Orçamento cooperativo de timeout em milissegundos |

Consulte [docs/configuration.md](docs/configuration.md) para exemplos completos de configuração e parâmetros por regra (`tolerance`, `pattern`, `terms`).

## Limites de segurança, permissões e limitações conhecidas

- **Somente leitura e offline**: lê apenas arquivos locais ou texto inline fornecidos; nunca grava em disco, acessa a rede ou chama modelos externos.
- **Sem tarifas de armadores embutidas**: dias livres e tarifas diárias dependem dos contratos e tabelas de cada armador; o plugin verifica apenas a aritmética interna e não define responsabilidade, justiça tarifária ou isenções.
- **Tarifas escalonadas de demurrage**: tarifas progressivas não cabem em uma única coluna `rate` e acionarão `DL-004`; desative `DL-004` ou informe a tarifa média com observação.
- **Datas em relógio local**: as datas são comparadas conforme fornecidas, sem conversão de fuso horário; ajuste a tolerância de `DL-003` ou desative-a para cobrança em dias úteis ou horas.

## Compatibilidade

- **DeepSeek Harness**: `>=0.4.0-alpha.1 <0.5.0-0`
- **Node.js**: `>=24.9.0 <25` (ESM puro)
- **Base de referência**: GB/T 12406 (formato de código de moeda) e princípios de aritmética e rastreabilidade de razões

## Extensões e uso avançado

- **Pacotes de regras personalizados**: copie `rules/demurrage-ledger.yaml` para ajustar tolerâncias (`DL-003`, `DL-004`), padrões de moeda (`DL-005`) ou termos placeholder (`DL-007`), e defina `rulesFile`.
- **Execuções em lote focadas**: use `onlyRules` para restringir auditorias mensais às verificações aritméticas principais.
- **Desinstalar**: execute `dsh plugin --profile <name> remove dsh-demurrage-ledger` ou remova a entrada do patch do perfil.

## Perguntas frequentes

**1. Uma regra ignorada significa que o razão passou nessa verificação?**  
Não. Colunas ausentes, regras desativadas ou campos incompletos ficam registrados em `skipped[]` com explicações; `issues[]` vazio indica apenas que as regras executadas não encontraram discrepâncias.

**2. Como lidar com tarifas escalonadas de armadores com `DL-004`?**  
Adicione `"DL-004"` a `disabledRules`, ou informe a tarifa média combinada e registre a tabela escalonada na coluna de observações.

**3. E se o mesmo contêiner aparecer em duas linhas devido a devolução fracionada?**  
`DL-006` sinaliza números de contêiner duplicados para confirmação manual; mantenha ambas as linhas se forem válidas e documente a devolução fracionada nas notas.

## Ecossistema e interoperabilidade

Este plugin pertence à família PerryLink DSH e registra apenas a ferramenta com namespace `demurrage_ledger`, sem ocupar chaves de serviço, slots ou rotas compartilhadas. Explore o catálogo completo de 99 plugins em [docs/family.md](docs/family.md).

## Desenvolvimento e licença

### Desenvolvimento local e verificação

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` executa `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` e `check:lockfile`.

### Licença

Licenciado sob a Licença [Apache-2.0](LICENSE).

<!-- automd:footer -->
