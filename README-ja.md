# dsh-demurrage-ledger

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（`0.4.1-alpha.1` PTC デフォルトモード対応済み） · Node `^24.22.3 || >=26.13.1` · 完全オフライン・ローカル読み取り専用プラグイン
<!-- /automd:compat -->

## 概要

`dsh-demurrage-ledger` は、海運・通関・サプライチェーン精算担当者向けの DeepSeek Harness（DSH）完全ローカル読み取り専用チェックプラグインです。JSON または YAML 形式のデマレージ（滞船料・ディテンション）台帳を読み込み、同梱ルールセット `rules/demurrage-ledger.yaml`（`DL-001`–`DL-007`）に基づきコンテナ番号・B/L 番号の有無、起算日と返却日の前後関係、超過日数計算、料金計算、通貨コード形式、コンテナ番号の一意性、備考欄のテンプレート残存を行・列単位で検証します。

![dsh-demurrage-ledger ツールカード](docs/assets/dsh-demurrage-ledger-tool-card-2026-12-13.png)

## クイックスタート

### 1. プラグインのインストール

```bash
dsh plugin --profile <name> add dsh-demurrage-ledger
```

### インストール後まず試すプロンプト

> 同梱サンプルでチェックを 1 回実行し、検出された件数と重要度を教えてください。

*(同梱サンプル：`samples/quickstart/input/DL-001-unsafe.json`)*

### 2. オフライン動作確認

```bash
pnpm install && pnpm run build
node samples/quickstart/run.mjs
```

期待出力：`demurrage_ledger: 1 issue(s) — error 0, warn 1, info 0`（`skipped: 1`）。

![クイックスタート実行画面](docs/assets/quickstart.png)

### 3. DSH セッションでの呼び出し

```text
samples/quickstart/input/DL-001-unsafe.json に対して demurrage_ledger を実行してください。
```

## 主な機能

- **7 つのデータ駆動ルール（`DL-001`–`DL-007`）**：コンテナ番号/B/L 番号必須、起算日・返却日の妥当性、超過日数算術（`returnAt − startAt − freeDays`）、金額算術（`overdueDays × rate`）、3 文字大文字通貨コード（GB/T 12406）、コンテナ番号重複、備考欄プレースホルダーを検査します。
- **日中英ヘッダー自動正規化**：10 個の標準項目に対して別名を大文字小文字・記号無視で正規化し、レポートには元の列名を保持します。
- **スキップの明示化**：列不足・無効化ルール・計算項目欠落は理由付きで `skipped[]` に記録され、空の `issues[]` が問題なしと誤認されるのを防ぎます。
- **引用・表現ガード**：ロード時にルール定義と重要度上限（`derived-from-principle` は `warn` 上限）を検証し、`warnings` と免責事項を出力します。

## 動作の仕組み

![dsh-demurrage-ledger 検証フロー](docs/assets/dsh-demurrage-ledger-flow-v5-light.svg)

1. `file` パスまたは `material` テキストから JSON/YAML 台帳を読み取り専用でロードします。
2. 列ヘッダーを 10 個の標準フィールドへ正規化し、解析上の注意点を `warnings` に記録します。
3. `rules/demurrage-ledger.yaml` の有効ルールを順次実行し、`issues[]` と `skipped[]` を生成します。
4. `error` / `warn` / `info` 件数と `markdown` レポート・`reportJson` を返します。

## コマンド・ツール・UI

DeepSeek Harness に読み取り専用ツール（`R0`）を 1 つ登録します：

| ツール名 | 権限レベル | 主な役割 |
| --- | --- | --- |
| `demurrage_ledger` | `R0`（読み取り専用） | ローカル JSON/YAML 滞箱費台帳を読み取り、行別差異レポートと集計を返す |

詳細は [docs/configuration.md](docs/configuration.md) を参照してください。

## 設定

主なプラグイン設定項目：

| 設定項目 | 型 | デフォルト値 | 説明 |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/demurrage-ledger.yaml` | ルールファイルの相対パス |
| `disabledRules` | `string[]` | `[]` | 無効化するルール ID（`skipped` に記録） |
| `onlyRules` | `string[]` | `[]` | 実行対象ルール ID の限定リスト（空で全件実行） |
| `skipNotes` | `string` | `""` | 各 `skipped` 理由に付与するメモ |
| `timeoutMs` | `number` | `120000` | 協調タイムアウト予算（ミリ秒） |

ルール別パラメータは [docs/configuration.md](docs/configuration.md) を参照してください。

## セキュリティ境界・権限・既知の制限

- **完全読み取り専用・オフライン**：指定ファイルまたはテキストの読み取りのみで、ファイル変更・ディスク書き込み・ネットワーク通信・外部モデル呼び出しは一切行いません。
- **船社タリフ非内蔵**：フリータイムや日額料率は各船社の契約に依存するため、本プラグインは台帳内部の算術整合性のみを検証し、責任所在や減免可否は判定しません。
- **段階料率への対応**：逓増段階料率は単一 `rate` 列で表せないため `DL-004` が反応します。`DL-004` を無効化するか平均料率を入力してください。
- **タイムゾーン非変換**：日付は入力文字列をそのまま比較します。

## 互換性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（`0.4.1-alpha.1` PTC デフォルトモード対応済み）
- **Node.js**：`^24.22.3 || >=26.13.1`（純 ESM）
- **参照基準**：GB/T 12406（通貨コード形式）および台帳算術・トレーサビリティ原則

## 拡張と応用

- **カスタムルール適用**：`rules/demurrage-ledger.yaml` を複製して許容誤差や通貨パターンを調整し、`rulesFile` で指定できます。
- **大規模台帳の重点検査**：`onlyRules` で算術ルールのみを高速に検証できます。
- **アンインストール**：`dsh plugin --profile <name> remove dsh-demurrage-ledger` を実行します。

## FAQ

**1. スキップされたルールは問題なしという意味ですか？**
いいえ。列不足や無効化ルールは理由付きで `skipped[]` に記録されます。空の `issues[]` は実行されたルールで差異がなかったことのみを意味します。

**2. 段階料率で `DL-004` が警告を出す場合は？**
`disabledRules` に `"DL-004"` を追加するか、平均料率を入力して備考欄に明記してください。

**3. 分割返却で同一コンテナ番号が 2 行あると `DL-006` に掛かりますか？**
はい。`DL-006` は重複を目視確認用に通知します。正当な分割返却であれば備考欄に理由を残してください。

## エコシステムと相互運用

PerryLink DSH プラグインファミリーの一員で、`dsh-customs-doc-check` や `dsh-lc-doc-check` と組み合わせて利用できます。全カタログは [docs/family.md](docs/family.md) を参照してください。

## 開発とライセンス

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` は `typecheck`、`test`、`check:citations`、`check:readmes`、`verify:self-contained`、`check:lockfile` を順に実行します。ライセンスは [Apache-2.0](LICENSE) です。
