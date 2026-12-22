# dsh-demurrage-ledger 配置与规则参考

本文档列出 `dsh-demurrage-ledger` 的完整插件配置项、工具输入参数、台账字段别名以及 7 条内置规则（`DL-001`–`DL-007`）。

## 插件配置（`src/config.ts`）

在 `cordis.yml` 或 profile patch 中通过 `config` 覆盖以下键：

| 配置项 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/demurrage-ledger.yaml` | 规则库文件路径（相对插件包根目录） |
| `disabledRules` | `string[]` | `[]` | 停用的规则 ID 列表；停用规则会在报告 `skipped` 中列明 |
| `onlyRules` | `string[]` | `[]` | 仅运行指定的规则 ID 列表；留空表示执行全部规则 |
| `skipNotes` | `string` | `""` | 附加在每条 `skipped` 原因后的机构备注 |
| `timeoutMs` | `number` | `120000` | 协作式超时预算（毫秒） |

### Profile Patch 覆盖示例

```yaml
- insert:
    - id: dsh-demurrage-ledger
      name: dsh-demurrage-ledger
      config:
        onlyRules: [DL-001, DL-002, DL-003, DL-004]
        skipNotes: 按本机构实施细则复核
```

## 工具参数（`demurrage_ledger`）

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `file` | `string` | 本地 JSON 或 YAML 滞箱费台账路径（与 `material` 二选一） |
| `material` | `string` | 内联 JSON 或 YAML 台账文本（与 `file` 二选一） |
| `only` | `string[]` | 单次调用临时限定运行的规则 ID 列表 |

返回结果包含 `markdown` 报告、`reportJson`（含 `issues`、`skipped`、`warnings`）与 `summary`（`error` / `warn` / `info` 计数）。

## 台账字段与中英文列名

列名匹配忽略大小写、空格、下划线与连字符，并在报告中保留台账原始列名：

| 规范字段 | 常见中文/英文列名 |
| --- | --- |
| `containerNo` | 箱号、`containerNo` |
| `blNo` | 提单号、`blNo` |
| `freeDays` | 免箱期、`freeDays` |
| `startAt` | 起算日期、`startAt` |
| `returnAt` | 还箱日期、`returnAt` |
| `overdueDays` | 超期天数、`overdueDays` |
| `rate` | 费率、`rate` |
| `amount` | 滞箱费金额、金额、`amount` |
| `currency` | 币制、`currency` |
| `note` | 备注、`note` |

## 规则一览（`rules/demurrage-ledger.yaml`）

| 规则 ID | 核对内容 | 级别 | 依据 | 可调规则参数 |
| --- | --- | --- | --- | --- |
| `DL-001` | 每行至少填写箱号或提单号 | `warn` | 台账可追溯性 | — |
| `DL-002` | 起算日与还箱日可解析且先后成立（同一天视为不晚于） | `warn` | 日期自洽 | — |
| `DL-003` | 超期天数等于 `returnAt − startAt − freeDays` | `warn` | 算术自洽 | `daysField` / `fromField` / `toField` / `subtractField` / `tolerance`（默认 `0`） |
| `DL-004` | 滞箱费金额等于 `overdueDays × rate` | `warn` | 算术自洽 | `resultField` / `factorFields` / `tolerance`（默认 `0.01`） |
| `DL-005` | 币制符合 3 位大写字母代码格式 | `warn` | GB/T 12406 | `pattern`（默认 `^[A-Z]{3}$`） |
| `DL-006` | 箱号在台账内唯一（忽略空白字符） | `warn` | 台账唯一性 | — |
| `DL-007` | 备注栏无未替换的模板占位符 | `warn` | 台账完整性 | `terms`（占位符词表） |

## 说明与限制

- 滞期费与滞箱费的免箱期和费率由承运人运价本及运输合同约定，本插件不内置承运人费率表；字段缺失时对应规则写入 `skipped`。
- 若台账采用分段递增费率，单一 `rate` 栏会导致 `DL-004` 报出差额，可在配置中停用 `DL-004` 或填写平均费率并在备注栏说明。
- 日期按原始墙上时钟字符串比较，不做跨时区换算。
