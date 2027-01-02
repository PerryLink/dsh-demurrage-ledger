# dsh-demurrage-ledger

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已適配 `0.4.1-alpha.1` PTC 預設模式） · Node `^24.22.3 || >=26.13.1` · 純離線本地唯讀外掛
<!-- /automd:compat -->

## 簡介

`dsh-demurrage-ledger` 是一款面向船務、報關與供應鏈結算崗的 DeepSeek Harness（DSH）純本地唯讀核查外掛。外掛讀取 JSON 或 YAML 格式的「表頭 + 每箱一行」滯箱費台帳，依據隨附規則庫 `rules/demurrage-ledger.yaml`（`DL-001`–`DL-007`）逐行核對箱號/提單號齊備性、起算日與還箱日先後關係、超期天數算術、滯箱費金額算術、幣別代碼格式、箱號唯一性與備註欄佔位符殘留，輸出精確到列號與欄名的差異清單。

![dsh-demurrage-ledger 工具卡片截圖](docs/assets/dsh-demurrage-ledger-tool-card-2026-12-13.png)

## 快速上手

### 1. 安裝外掛

```bash
dsh plugin --profile <name> add dsh-demurrage-ledger
```

### 裝完後第一句試試

> 用自帶樣例跑一次這項檢查，告訴我發現了幾條問題、分別是什麼級別。

*(自帶樣例路徑：`samples/quickstart/input/DL-001-unsafe.json`，零準備直接可測)*

### 2. 執行離線快速驗證

```bash
pnpm install && pnpm run build
node samples/quickstart/run.mjs
```

預期輸出摘要為 `demurrage_ledger: 1 issue(s) — error 0, warn 1, info 0`（`skipped: 1`）。

![快速上手執行截圖](docs/assets/quickstart.png)

### 3. 在 DSH 工作階段中呼叫

```text
請用 demurrage_ledger 核對 samples/quickstart/input/DL-001-unsafe.json 這份滯箱費台帳。
```

## 核心能力

- **7 條資料驅動規則（`DL-001`–`DL-007`）**：涵蓋箱號/提單號必填、起算日與還箱日先後成立、超期天數算術（`returnAt − startAt − freeDays`）、金額算術（`overdueDays × rate`）、3 位大寫幣別代碼（GB/T 12406）、箱號唯一性與備註佔位符排查。
- **中英文欄名自動歸一化**：內建 10 個規範欄位的中英文別名對應，比對時忽略大小寫、空白、底線與連字號，報告保留原始欄名。
- **未執行檢查顯式透明**：缺欄、規則被停用或算術欄位不全均寫入 `skipped[]` 並附明原因，避免空 `issues[]` 被誤讀為無差異。
- **引文與措辭護欄**：載入期校驗規則庫結構與嚴重級封頂約束（`derived-from-principle` 封頂 `warn`），並輸出解析 `warnings` 與免責聲明。

## 工作原理

![dsh-demurrage-ledger 核驗流程圖](docs/assets/dsh-demurrage-ledger-flow-v5-light.svg)

1. 透過 `file` 路徑或 `material` 內嵌文字唯讀載入 JSON/YAML 滯箱費台帳。
2. 將中英文表頭對應至 10 個規範欄位，並收集非致命解析提示至 `warnings`。
3. 依序執行 `rules/demurrage-ledger.yaml` 啟用的規則，分別輸出 `issues[]` 與 `skipped[]`。
4. 彙總 `error`、`warn`、`info` 計數並回傳 `markdown` 報告與 `reportJson`。

## 命令、工具與介面

外掛向 DeepSeek Harness 註冊 1 個唯讀工具（`R0` 級別）：

| 工具名 | 權限級別 | 主要作用 |
| --- | --- | --- |
| `demurrage_ledger` | `R0`（純唯讀） | 讀取本地 JSON/YAML 滯箱費台帳並輸出逐列差異報告與彙總計數 |

完整工具參數、10 個規範欄位對應及 7 條規則詳情請參閱 [docs/configuration.md](docs/configuration.md)。

## 配置

常用外掛配置項如下：

| 配置項 | 型別 | 預設值 | 說明 |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/demurrage-ledger.yaml` | 規則庫檔案路徑（相對外掛套件根目錄） |
| `disabledRules` | `string[]` | `[]` | 停用的規則 ID 清單（寫入 `skipped`） |
| `onlyRules` | `string[]` | `[]` | 僅執行的規則 ID 清單；留空執行全部規則 |
| `skipNotes` | `string` | `""` | 附加在每條 `skipped` 原因後的備註 |
| `timeoutMs` | `number` | `120000` | 協作式逾時預算（毫秒） |

完整配置與規則級參數見 [docs/configuration.md](docs/configuration.md)。

## 安全邊界、權限與已知限制

- **純唯讀與零外聯**：僅讀取呼叫端提供的本地檔案或內嵌文字，不修改原件、不寫入磁碟、不聯網、不呼叫模型。
- **不內建承運人費率與免箱期**：僅依據台帳自身數值核對算術自洽，不判定費用責任、費率合理性或可減免性。
- **分段費率需人工適配**：遞增分段費率會觸發 `DL-004` 差額提示，請停用 `DL-004` 或改填平均費率並在備註欄說明。
- **牆上時鐘口徑**：所有日期按原始字串直接比較，不做跨時區換算。

## 相容性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（已適配 `0.4.1-alpha.1` PTC 預設模式）
- **Node.js**：`^24.22.3 || >=26.13.1`（純 ESM 模組）
- **參考標準**：GB/T 12406（幣別代碼格式）與台帳算術/可追溯性原則

## 擴展與進階

- **自訂規則庫**：複製 `rules/demurrage-ledger.yaml` 調整容差（`DL-003`/`DL-004`）、幣別正規表示式或佔位符詞表，透過 `rulesFile` 指定自訂路徑。
- **批次台帳核對**：整月大台帳可搭配 `onlyRules` 聚焦核心算術規則。
- **解除安裝**：執行 `dsh plugin --profile <name> remove dsh-demurrage-ledger`。

## FAQ

**1. 某條規則沒有執行，是否代表該項沒有問題？**
不是。缺欄、規則被停用或算術要素不齊都會寫入 `skipped[]` 並說明原因；空 `issues[]` 僅表示已執行的規則未發現差異。

**2. 分段遞增費率導致 `DL-004` 報出差額怎麼辦？**
在 `disabledRules` 加入 `"DL-004"`，或改填平均費率並在備註欄註明分段計費口徑。

**3. 同一箱號因分批還箱出現兩列，`DL-006` 會報出嗎？**
會。`DL-006` 僅核對箱號唯一性並提示人工複核，確屬分批還箱可在備註欄說明。

## 生態與互操作

本外掛隸屬於 PerryLink DSH 外掛家族，僅註冊獨立命名空間工具 `demurrage_ledger`，可與 `dsh-customs-doc-check`、`dsh-lc-doc-check` 等外貿與供應鏈核查外掛組合執行。完整目錄見 [docs/family.md](docs/family.md)。

## 開發與授權

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` 依序執行 `typecheck`、`test`、`check:citations`、`check:readmes`、`verify:self-contained` 與 `check:lockfile`。本專案採用 [Apache-2.0](LICENSE) 授權條款。
