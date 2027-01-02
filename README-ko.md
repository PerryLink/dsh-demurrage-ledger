# dsh-demurrage-ledger

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (`0.4.1-alpha.1` PTC 기본 모드 지원) · Node `^24.22.3 || >=26.13.1` · 완전 오프라인 로컬 읽기 전용 플러그인
<!-- /automd:compat -->

## 소개

`dsh-demurrage-ledger`는 해운·통관·공급망 정산 실무자를 위한 DeepSeek Harness(DSH) 완전 로컬 읽기 전용 점검 플러그인입니다. JSON 또는 YAML 형식의 체선료/체화료(디머리지) 대장을 읽어 내장 규칙 파일 `rules/demurrage-ledger.yaml`(`DL-001`–`DL-007`)에 따라 컨테이너 번호·B/L 번호 누락, 기산일과 반납일 순서, 초과 일수 계산, 금액 계산, 통화 코드 형식, 컨테이너 번호 중복, 비고란 템플릿 잔존 여부를 행·열 단위로 검증합니다.

![dsh-demurrage-ledger 도구 카드](docs/assets/dsh-demurrage-ledger-tool-card-2026-12-13.png)

## 빠른 시작

### 1. 플러그인 설치

```bash
dsh plugin --profile <name> add dsh-demurrage-ledger
```

### 설치 후 첫 질문 예시

> 내장 샘플로 이 검사를 한 번 실행해 보고, 몇 건의 문제가 어떤 수준으로 나왔는지 알려줘.

*(내장 샘플: `samples/quickstart/input/DL-001-unsafe.json`)*

### 2. 오프라인 빠른 검증

```bash
pnpm install && pnpm run build
node samples/quickstart/run.mjs
```

예상 출력: `demurrage_ledger: 1 issue(s) — error 0, warn 1, info 0` (`skipped: 1`).

![빠른 시작 실행 화면](docs/assets/quickstart.png)

### 3. DSH 세션에서 호출

```text
samples/quickstart/input/DL-001-unsafe.json 대장을 demurrage_ledger로 점검해 줘.
```

## 핵심 기능

- **7개 데이터 기반 규칙(`DL-001`–`DL-007`)**: 컨테이너/B/L 번호 필수, 기산일·반납일 선후 검증, 초과 일수 산술(`returnAt − startAt − freeDays`), 금액 산술(`overdueDays × rate`), 3자리 대문자 통화 코드(GB/T 12406), 컨테이너 번호 고유성, 비고란 플레이스홀더를 점검합니다.
- **중·영문 열 이름 자동 정규화**: 10개 표준 필드의 별칭을 대소문자·공백·기호와 무관하게 인식하며 보고서에는 원본 열 이름을 유지합니다.
- **건너뛴 검사 투명화**: 열 누락, 비활성화 규칙, 산술 입력 부족은 사유와 함께 `skipped[]`에 기록해 빈 `issues[]`가 무결함으로 오인되지 않게 합니다.
- **인용 및 문구 가드**: 로드 시 규칙 구조와 심각도 상한(`derived-from-principle`은 `warn` 상한)을 검증하고 파서 `warnings`를 출력합니다.

## 동작 원리

![dsh-demurrage-ledger 검증 흐름도](docs/assets/dsh-demurrage-ledger-flow-v5-light.svg)

1. `file` 경로 또는 `material` 인라인 텍스트에서 JSON/YAML 대장을 읽기 전용으로 불러옵니다.
2. 열 헤더를 10개 표준 필드로 정규화하고 비치명적 파싱 경고를 `warnings`에 수집합니다.
3. `rules/demurrage-ledger.yaml`의 활성 규칙을 순서대로 실행해 `issues[]`와 `skipped[]`를 생성합니다.
4. `error`·`warn`·`info` 집계와 함께 `markdown` 보고서 및 `reportJson`을 반환합니다.

## 명령어, 도구 및 UI

DeepSeek Harness에 읽기 전용 도구(`R0`) 1개를 등록합니다:

| 도구 이름 | 권한 수준 | 주요 역할 |
| --- | --- | --- |
| `demurrage_ledger` | `R0`(읽기 전용) | 로컬 JSON/YAML 체화료 대장을 읽고 행별 차이 보고서와 집계 반환 |

상세 매개변수와 규칙 정의는 [docs/configuration.md](docs/configuration.md)를 참고하세요.

## 구성

주요 플러그인 구성 옵션:

| 옵션 | 타입 | 기본값 | 설명 |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/demurrage-ledger.yaml` | 규칙 파일 경로(플러그인 루트 기준) |
| `disabledRules` | `string[]` | `[]` | 비활성화할 규칙 ID 목록(`skipped` 기록) |
| `onlyRules` | `string[]` | `[]` | 실행할 규칙 ID 허용 목록(비우면 전체 실행) |
| `skipNotes` | `string` | `""` | 각 `skipped` 사유에 덧붙일 메모 |
| `timeoutMs` | `number` | `120000` | 협력적 타임아웃 예산(밀리초) |

세부 규칙 옵션은 [docs/configuration.md](docs/configuration.md)를 참고하세요.

## 보안 경계, 권한 및 알려진 제한 사항

- **읽기 전용·오프라인**: 호출자가 지정한 파일 또는 텍스트만 읽으며 원본 수정, 디스크 쓰기, 네트워크 통신, 외부 모델 호출을 수행하지 않습니다.
- **선사 요율표 미내장**: 프리타임과 일일 요율은 선사 계약에 따르므로 대장 내부의 산술 정합성만 검증하며 책임 귀속이나 감면 여부는 판단하지 않습니다.
- **구간별 누진 요율**: 단일 `rate` 열로 표현되지 않는 누진 요율은 `DL-004` 차이를 유발할 수 있으므로 `DL-004`를 비활성화하거나 평균 요율을 기입하세요.
- **타임존 미변환**: 날짜는 입력 문자열 그대로 비교합니다.

## 호환성

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (`0.4.1-alpha.1` PTC 기본 모드 지원)
- **Node.js**: `^24.22.3 || >=26.13.1` (순수 ESM)
- **참고 기준**: GB/T 12406(통화 코드 형식) 및 대장 산술·추적성 원칙

## 확장 및 고급 사용법

- **사용자 지정 규칙 팩**: `rules/demurrage-ledger.yaml`을 복사해 허용 오차나 통화 패턴을 조정한 뒤 `rulesFile`로 지정할 수 있습니다.
- **집중 배치 점검**: 월간 대형 대장은 `onlyRules`로 핵심 산술 규칙만 실행할 수 있습니다.
- **제거**: `dsh plugin --profile <name> remove dsh-demurrage-ledger`를 실행하세요.

## FAQ

**1. 건너뛴 규칙은 문제가 없다는 뜻인가요?**
아니요. 열 누락, 비활성화, 필드 부족은 사유와 함께 `skipped[]`에 기록되며, 빈 `issues[]`는 실행된 규칙에서 차이가 없었음을 의미할 뿐입니다.

**2. 구간별 누진 요율 때문에 `DL-004`가 경고를 띄우면 어떻게 하나요?**
`disabledRules`에 `"DL-004"`를 추가하거나 평균 요율을 입력하고 비고란에 구간 기준을 기재하세요.

**3. 분할 반납으로 동일 컨테이너 번호가 두 행에 나오면 `DL-006`이 탐지하나요?**
네. `DL-006`은 수동 확인을 위해 중복을 알리며, 실제 분할 반납이라면 비고란에 사유를 남기면 됩니다.

## 생태계 및 상호 운용성

PerryLink DSH 플러그인 제품군에 속하며 `dsh-customs-doc-check`, `dsh-lc-doc-check` 등과 함께 사용할 수 있습니다. 전체 목록은 [docs/family.md](docs/family.md)를 참고하세요.

## 개발 및 라이선스

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check`는 `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained`, `check:lockfile`을 순차 실행합니다. 라이선스는 [Apache-2.0](LICENSE)입니다.
