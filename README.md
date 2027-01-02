# dsh-demurrage-ledger

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式） · Node `^24.22.3 || >=26.13.1` · 纯离线本地只读插件
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm 累计下载量：**5,678**（2026-10-07 至 2026-12-21，[官方 API 核验](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-demurrage-ledger)；npm 官方口径，含 CI/镜像/爬虫）
<!-- /automd:npm-downloads -->

## 简介

`dsh-demurrage-ledger` 是一款面向船务、报关与供应链结算岗的 DeepSeek Harness（DSH）纯本地只读核查插件。插件读取 JSON 或 YAML 格式的「表头 + 每箱一行」滞箱费台账，依据随包规则库 `rules/demurrage-ledger.yaml`（`DL-001`–`DL-007`）逐行核对箱号/提单号齐备性、起算日与还箱日先后关系、超期天数算术、滞箱费金额算术、币制代码格式、箱号唯一性与备注栏占位符残留，输出精确到行号与栏名的差异清单。

![dsh-demurrage-ledger 工具卡片截图](docs/assets/dsh-demurrage-ledger-tool-card-2026-12-13.png)

## 快速上手

### 1. 安装插件

```bash
dsh plugin --profile <name> add dsh-demurrage-ledger
```

### 装完后第一句试试

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(自带样例路径：`samples/quickstart/input/DL-001-unsafe.json`，零准备直接可测)*


或从 Git 通道安装最新主干版本：

```bash
dsh plugin --profile <name> add github:PerryLink/dsh-demurrage-ledger
```

### 2. 运行离线快速验证

仓库附带最小样例 `samples/quickstart/input/DL-001-unsafe.json`，构建后可直接运行离线验证脚本：

```bash
pnpm install && pnpm run build
node samples/quickstart/run.mjs
```

预期输出摘要为 `demurrage_ledger: 1 issue(s) — error 0, warn 1, info 0`（`skipped: 1`）。

![快速上手运行截图](docs/assets/quickstart.png)

### 3. 在 DSH 会话中调用

向 DeepSeek Harness 发送自然语言指令即可触发 `demurrage_ledger` 工具：

```text
请用 demurrage_ledger 核对 samples/quickstart/input/DL-001-unsafe.json 这份滞箱费台账。
```


### 从 DSH Desktop 市场安装

所有 PerryLink 插件均可在 DSH Desktop 内置市场中浏览：**市场 → 来源 → 添加来源 → 粘贴** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ 选中**。安装仍需通过市场的 npm 身份校验与你的确认。

## 核心能力

- **7 条数据驱动规则（`DL-001`–`DL-007`）**：覆盖箱号/提单号必填、起算日与还箱日可解析且先后成立、超期天数算术（`returnAt − startAt − freeDays`）、金额算术（`overdueDays × rate`）、3 位大写币制代码（GB/T 12406）、箱号唯一性与备注占位符排查。
- **中英文列名自动归一化**：内置箱号/`containerNo`、提单号/`blNo`、免箱期/`freeDays`、起算日期/`startAt`、还箱日期/`returnAt` 等别名映射，匹配时忽略大小写、空格、下划线与连字符，报告保留原始列名。
- **未执行检查显式透明**：缺列、规则被停用或算术所需字段凑不齐的规则均写入 `skipped` 并附明原因，空 `issues` 不会被误读为无差异。
- **引文与措辞护栏**：加载期校验规则库结构与严重级封顶约束（`derived-from-principle` 封顶 `warn`），渲染层附带解析 `warnings` 与免责声明。

## 工作原理

![dsh-demurrage-ledger 核验流程图](docs/assets/dsh-demurrage-ledger-flow-v5-light.svg)

1. 通过 `file` 路径或 `material` 内联文本只读加载 JSON/YAML 滞箱费台账，并解析带单位或千分位的数值单元格。
2. 将中英文表头映射至 10 个规范字段，并记录未知列名或无法解析的时间戳至 `warnings`。
3. 依次执行 `rules/demurrage-ledger.yaml` 中启用的规则，将命中项写入 `issues[]`（含 `locator`、`found`、`expected`、`fix`），将无法执行项写入 `skipped[]`。
4. 汇总 `error`、`warn`、`info` 计数并返回 `markdown` 报告与 `reportJson`。

## 命令、工具与界面

插件向 DeepSeek Harness 注册 1 个只读工具（`R0` 级别）：

| 工具名 | 权限级别 | 主要作用 |
| --- | --- | --- |
| `demurrage_ledger` | `R0`（纯只读） | 读取本地 JSON/YAML 滞箱费台账并输出逐行差异报告与汇总计数 |

完整的工具输入参数、10 个规范字段映射及 7 条规则详情请参阅 [docs/configuration.md](docs/configuration.md)。

## 配置

常用插件配置项概览如下：

| 配置项 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/demurrage-ledger.yaml` | 规则库文件路径（相对插件包根目录） |
| `disabledRules` | `string[]` | `[]` | 停用的规则 ID 列表（写入 `skipped`） |
| `onlyRules` | `string[]` | `[]` | 仅运行的规则 ID 列表；留空执行全部规则 |
| `skipNotes` | `string` | `""` | 附加在每条 `skipped` 原因后的备注 |
| `timeoutMs` | `number` | `120000` | 协作式超时预算（毫秒） |

完整配置示例与规则级参数（如 `DL-003` / `DL-004` 的 `tolerance`、`DL-005` 的 `pattern`、`DL-007` 的 `terms`）详见 [docs/configuration.md](docs/configuration.md)。

## 安全边界、权限与已知限制

- **纯只读与零外联**：仅读取调用方提供的本地文件或内联文本，不修改原件、不写盘、不联网、不调用模型。
- **不内置承运人费率与免箱期**：滞期费与滞箱费由各承运人运价本与运输合同确定，插件仅依据台账自身数值核对算术自洽，不判定费用责任、费率合理性或可减免性。
- **分段费率需人工适配**：若运价本按分段递增计费，单一 `rate` 栏会触发 `DL-004` 差额提示；请停用 `DL-004` 或改填平均费率并在备注栏说明。
- **墙上时钟口径**：所有日期按原始字符串直接比较，不做跨时区换算；按工作日或小时计费时请调大 `DL-003` 容差或停用该条。

## 兼容性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式）
- **Node.js**：`^24.22.3 || >=26.13.1`（纯 ESM 模块）
- **参考标准**：GB/T 12406（币制代码格式）与台账算术/可追溯性原则

## 扩展与进阶

- **自定义规则库**：复制 `rules/demurrage-ledger.yaml` 调整 `DL-003` / `DL-004` 容差、`DL-005` 币制正则或 `DL-007` 占位符词表，通过 `rulesFile` 指定自定义路径即可生效。
- **批量台账核对**：整月大台账建议结合 `onlyRules` 聚焦核心算术规则，或在脚本中通过 DSH CLI 批量运行。
- **卸载插件**：运行 `dsh plugin --profile <name> remove dsh-demurrage-ledger` 或从 profile patch 移除对应条目即可。

## FAQ

**1. 某条规则没有执行，是否代表该项没有问题？**  
不是。缺列、规则被停用或算术四要素不齐都会写入 `skipped` 并说明原因；空 `issues` 仅表示已执行的规则未发现差异。

**2. 分段递增费率导致 `DL-004` 报出差额怎么办？**  
在配置中通过 `disabledRules: ["DL-004"]` 停用该条，或在台账中改填平均费率并在备注栏注明分段计费口径。

**3. 同一箱号因分批还箱出现两行，`DL-006` 会报出吗？**  
会。`DL-006` 仅核对箱号唯一性并提示人工复核，确属分批还箱可在备注栏说明原因。

## 生态与互操作

本插件隶属于 PerryLink DSH 插件家族，仅注册独立命名空间工具 `demurrage_ledger`，不占用共享服务键、slot 或路由，可与 `dsh-customs-doc-check`、`dsh-lc-doc-check` 等外贸与供应链核查插件组合运行。完整 99 插件目录见 [docs/family.md](docs/family.md)。

## 开发与许可证

### 本地开发与验证

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` 会依次执行 `typecheck`、`test`、`check:citations`、`check:readmes`、`verify:self-contained` 与 `check:lockfile`。

### 许可证

本项目基于 [Apache-2.0](LICENSE) 许可证开源。

<!-- automd:footer -->
<!-- /automd:footer -->
