# dsh-demurrage-ledger

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adaptado al modo PTC predeterminado de `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Plugin local de solo lectura y sin conexión
<!-- /automd:compat -->

## Descripción general

`dsh-demurrage-ledger` es un plugin local de solo lectura y sin conexión para DeepSeek Harness (DSH) orientado a equipos de navieras, aduanas y liquidación logística. Lee registros de demoras/detención de contenedores en JSON o YAML y evalúa 7 reglas basadas en datos (`DL-001` a `DL-007`) que verifican trazabilidad de contenedor y B/L, orden de fechas, aritmética de días vencidos e importes, códigos de moneda, unicidad de contenedores y marcadores residuales por fila y columna.

![Captura de tarjeta de herramienta dsh-demurrage-ledger](docs/assets/dsh-demurrage-ledger-tool-card-2026-12-13.png)

## Inicio rápido

### 1. Instalar el plugin

```bash
dsh plugin --profile <name> add dsh-demurrage-ledger
```

### Primer prompt recomendado

> Ejecuta esta verificación con la muestra incluida e indícame cuántos hallazgos aparecen y su nivel de severidad.

*(Muestra incluida: `samples/quickstart/input/DL-001-unsafe.json`)*

### 2. Verificación rápida sin conexión

```bash
pnpm install && pnpm run build
node samples/quickstart/run.mjs
```

Salida esperada: `demurrage_ledger: 1 issue(s) — error 0, warn 1, info 0` (`skipped: 1`).

![Captura de ejecución rápida](docs/assets/quickstart.png)

### 3. Invocar en una sesión DSH

```text
Ejecuta demurrage_ledger sobre samples/quickstart/input/DL-001-unsafe.json.
```

## Capacidades principales

- **7 reglas basadas en datos (`DL-001`–`DL-007`)**: valida presencia de contenedor/B/L, fechas de inicio y devolución, aritmética de días de demora (`returnAt − startAt − freeDays`), importes (`overdueDays × rate`), códigos de moneda de 3 letras (GB/T 12406), unicidad de contenedor y marcadores en observaciones.
- **Normalización bilingüe de columnas**: reconoce alias en chino e inglés para 10 campos canónicos conservando los encabezados originales en el informe.
- **Registro explícito de omisiones**: columnas faltantes, reglas desactivadas o campos incompletos se registran en `skipped[]` con su motivo para evitar falsos positivos de conformidad.
- **Guardas de citas y severidad**: valida metadatos de reglas y topes de severidad (`derived-from-principle` limitado a `warn`) al cargar.

## Cómo funciona

![Diagrama de flujo dsh-demurrage-ledger](docs/assets/dsh-demurrage-ledger-flow-v5-light.svg)

1. Carga en modo solo lectura el registro JSON/YAML desde `file` o texto `material`.
2. Normaliza encabezados en 10 campos canónicos y recopila avisos no fatales en `warnings`.
3. Ejecuta las reglas activas de `rules/demurrage-ledger.yaml`, separando `issues[]` y `skipped[]`.
4. Devuelve el informe `markdown`, `reportJson` y el resumen `summary`.

## Comandos, herramientas e interfaz

El plugin registra 1 herramienta de solo lectura (`R0`) en DeepSeek Harness:

| Herramienta | Nivel de permiso | Propósito |
| --- | --- | --- |
| `demurrage_ledger` | `R0` (solo lectura) | Lee un registro local JSON/YAML de demoras y devuelve hallazgos fila por fila |

Consulta parámetros completos y reglas en [docs/configuration.md](docs/configuration.md).

## Configuración

Opciones principales del plugin:

| Opción | Tipo | Valor predeterminado | Descripción |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/demurrage-ledger.yaml` | Ruta del archivo YAML de reglas relativa a la raíz del plugin |
| `disabledRules` | `string[]` | `[]` | IDs de reglas a desactivar (registradas en `skipped`) |
| `onlyRules` | `string[]` | `[]` | Lista blanca de reglas a ejecutar; vacío ejecuta todas |
| `skipNotes` | `string` | `""` | Nota opcional añadida a cada motivo en `skipped` |
| `timeoutMs` | `number` | `120000` | Tiempo máximo cooperativo en milisegundos |

Más detalles en [docs/configuration.md](docs/configuration.md).

## Límites de seguridad, permisos y limitaciones conocidas

- **Solo lectura y sin conexión**: únicamente lee el archivo o texto indicado; no escribe en disco, no accede a la red ni invoca modelos externos.
- **Sin tarifas de navieras integradas**: los días libres y tarifas dependen de cada contrato; el plugin solo comprueba consistencia aritmética interna y no determina responsabilidad ni exenciones.
- **Tarifas escalonadas**: las tarifas progresivas activarán `DL-004`; desactiva `DL-004` o introduce la tarifa promedio documentándolo en notas.
- **Fechas sin conversión horaria**: las fechas se comparan tal cual sin conversión de zona horaria.

## Compatibilidad

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (adaptado al modo PTC predeterminado de `0.4.1-alpha.1`)
- **Node.js**: `^24.22.3 || >=26.13.1` (ESM puro)
- **Referencia**: GB/T 12406 (códigos de moneda) y principios de aritmética y trazabilidad de registros

## Extensiones y uso avanzado

- **Paquetes de reglas personalizados**: copia `rules/demurrage-ledger.yaml`, ajusta tolerancias o patrones y configúralo mediante `rulesFile`.
- **Auditorías focalizadas**: usa `onlyRules` en registros mensuales extensos.
- **Desinstalación**: ejecuta `dsh plugin --profile <name> remove dsh-demurrage-ledger`.

## FAQ

**1. ¿Una regla omitida significa que el registro pasó esa comprobación?**
No. Las columnas faltantes o reglas desactivadas aparecen en `skipped[]` con su motivo; un `issues[]` vacío solo indica que las reglas ejecutadas no hallaron discrepancias.

**2. ¿Qué hago si las tarifas escalonadas disparan `DL-004`?**
Añade `"DL-004"` a `disabledRules` o introduce la tarifa media y anótalo en observaciones.

**3. ¿Se marca `DL-006` si un contenedor aparece en dos filas por devolución parcial?**
Sí. `DL-006` señala duplicados para revisión manual; si corresponde a devolución dividida, documéntalo en la columna de notas.

## Ecosistema e interoperabilidad

Forma parte de la familia de plugins DSH de PerryLink y se integra sin conflictos con `dsh-customs-doc-check` y `dsh-lc-doc-check`. Catálogo completo en [docs/family.md](docs/family.md).

## Desarrollo y licencia

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` ejecuta `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` y `check:lockfile`. Bajo licencia [Apache-2.0](LICENSE).
