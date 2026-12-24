# dsh-demurrage-ledger

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [English](README-en.md) · [Español](README-es.md) · [Português](README-pt.md) · [हिन्दी](README-hi.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · Plugin local de solo lectura sin conexión
<!-- automd:compat -->

<!-- automd:npm-downloads -->
> Descargas acumuladas en npm: **5,678** (2026-10-07 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-demurrage-ledger); conteo bruto de npm incl. CI/espejos/bots)
<!-- /automd:npm-downloads -->

## Descripción general

`dsh-demurrage-ledger` es un plugin verificador local y de solo lectura para DeepSeek Harness (DSH) dirigido a equipos de transporte marítimo, aduanas y liquidación de cadena de suministro. Lee un registro de demoras de contenedores en JSON o YAML (encabezado más una fila por contenedor) y evalúa 7 reglas basadas en datos (`DL-001` a `DL-007`) que cubren trazabilidad de contenedor/B/L, orden de fechas, aritmética de días vencidos, multiplicación de tarifas, códigos de moneda de 3 letras, unicidad del número de contenedor y marcadores de posición residuales, devolviendo hallazgos por fila y columna.

![Captura de la tarjeta de herramienta dsh-demurrage-ledger](docs/assets/dsh-demurrage-ledger-tool-card-2026-12-13.png)

## Inicio rápido

### 1. Instalar el plugin

```bash
dsh plugin --profile <name> add dsh-demurrage-ledger
```

O instalar desde el canal Git:

```bash
dsh plugin --profile <name> add github:PerryLink/dsh-demurrage-ledger
```

### 2. Ejecutar la comprobación rápida sin conexión

Compila el paquete y ejecuta el ejemplo incluido (`samples/quickstart/input/DL-001-unsafe.json`):

```bash
pnpm install && pnpm run build
node samples/quickstart/run.mjs
```

Salida resumida esperada: `demurrage_ledger: 1 issue(s) — error 0, warn 1, info 0` (`skipped: 1`).

![Captura de ejecución rápida](docs/assets/quickstart.png)

### 3. Invocar dentro de una sesión DSH

Pide a DeepSeek Harness que ejecute `demurrage_ledger` sobre tu registro:

```text
Run demurrage_ledger on samples/quickstart/input/DL-001-unsafe.json.
```

## Capacidades principales

- **7 reglas basadas en datos (`DL-001`–`DL-007`)**: comprueba presencia de contenedor/B/L, validez entre fecha de inicio y devolución, cálculo de días vencidos (`returnAt − startAt − freeDays`), cálculo de importe (`overdueDays × rate`), códigos de moneda en 3 mayúsculas (GB/T 12406), unicidad de números de contenedor y marcadores de posición en notas.
- **Normalización bilingüe de columnas**: reconoce alias en chino e inglés (ignorando mayúsculas, espacios, guiones bajos y guiones) en 10 campos canónicos mientras informa los hallazgos con los encabezados originales del archivo.
- **Contabilidad explícita de omisiones**: columnas faltantes, reglas desactivadas o entradas aritméticas incompletas se registran en `skipped[]` con motivos para que un `issues[]` vacío nunca se confunda con una auditoría limpia.
- **Guardas de citas y redacción**: valida metadatos de reglas y topes de severidad (`derived-from-principle` limitado a `warn`) al cargar y emite `warnings` no fatales del analizador.

## Cómo funciona

![Diagrama de flujo de trabajo de dsh-demurrage-ledger](docs/assets/dsh-demurrage-ledger-flow-v5-light.svg)

1. Lee el registro JSON o YAML desde `file` o `material` en línea sin modificar los archivos fuente.
2. Normaliza los encabezados bilingües a 10 campos canónicos y recopila notas de análisis no fatales en `warnings`.
3. Ejecuta las reglas habilitadas de `rules/demurrage-ledger.yaml`, enviando hallazgos localizados a `issues[]` y comprobaciones no ejecutables a `skipped[]`.
4. Devuelve un informe estructurado `markdown`, `reportJson` y conteos `summary`.

## Comandos, herramientas e interfaz

El plugin registra 1 herramienta de solo lectura (`R0`) en DeepSeek Harness:

| Nombre de herramienta | Nivel de permiso | Propósito |
| --- | --- | --- |
| `demurrage_ledger` | `R0` (solo lectura) | Lee un registro local JSON/YAML de demoras y devuelve discrepancias por fila y conteos resumidos |

Para parámetros completos de la herramienta, mapeo de columnas y las 7 definiciones de reglas, consulta [docs/configuration.md](docs/configuration.md).

## Configuración

A continuación se resumen las opciones principales de configuración del plugin:

| Opción | Tipo | Valor predeterminado | Descripción |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/demurrage-ledger.yaml` | Ruta al paquete de reglas YAML relativa a la raíz del plugin |
| `disabledRules` | `string[]` | `[]` | IDs de reglas a desactivar (informados en `skipped`) |
| `onlyRules` | `string[]` | `[]` | Lista blanca de IDs de reglas a ejecutar; vacío ejecuta todas |
| `skipNotes` | `string` | `""` | Nota opcional añadida a cada motivo en `skipped` |
| `timeoutMs` | `number` | `120000` | Presupuesto de tiempo de espera cooperativo en milisegundos |

Consulta [docs/configuration.md](docs/configuration.md) para ejemplos completos de configuración y parámetros por regla (`tolerance`, `pattern`, `terms`).

## Límites de seguridad, permisos y limitaciones conocidas

- **Solo lectura y sin conexión**: lee únicamente archivos locales o texto en línea proporcionados; nunca escribe en disco, accede a la red ni invoca modelos externos.
- **Sin tarifas de navieras integradas**: los días libres y tarifas diarias dependen de cada naviera y contrato; el plugin solo comprueba aritmética interna y no determina responsabilidad, equidad tarifaria ni exenciones.
- **Tarifas escalonadas de demora**: las tarifas progresivas no caben en una única columna `rate` y activarán `DL-004`; desactiva `DL-004` o introduce una tarifa media con una nota.
- **Fechas de reloj local**: las fechas se comparan tal como se proporcionan sin conversión de zona horaria; ajusta la tolerancia de `DL-003` o desactívala para facturación por días hábiles u horas.

## Compatibilidad

- **DeepSeek Harness**: `>=0.4.0-alpha.1 <0.5.0-0`
- **Node.js**: `>=24.9.0 <25` (ESM puro)
- **Base de referencia**: GB/T 12406 (formato de código de moneda) y principios de aritmética y trazabilidad de registros

## Extensiones y uso avanzado

- **Paquetes de reglas personalizados**: copia `rules/demurrage-ledger.yaml` para ajustar tolerancias (`DL-003`, `DL-004`), patrones de moneda (`DL-005`) o términos de marcador (`DL-007`), y configura `rulesFile`.
- **Ejecuciones por lotes focalizadas**: usa `onlyRules` para restringir auditorías mensuales a las comprobaciones aritméticas clave.
- **Desinstalar**: ejecuta `dsh plugin --profile <name> remove dsh-demurrage-ledger` o elimina la entrada de tu parche de perfil.

## Preguntas frecuentes

**1. ¿Una regla omitida significa que el registro superó esa comprobación?**  
No. Las columnas faltantes, reglas desactivadas o campos incompletos se registran en `skipped[]` con explicaciones; un `issues[]` vacío solo indica que las reglas ejecutadas no hallaron discrepancias.

**2. ¿Cómo manejar tarifas escalonadas de navieras con `DL-004`?**  
Añade `"DL-004"` a `disabledRules`, o introduce la tarifa promedio combinada y anota el esquema escalonado en la columna de observaciones.

**3. ¿Qué pasa si el mismo contenedor aparece en dos filas por devoluciones parciales?**  
`DL-006` marca números de contenedor duplicados para confirmación manual; conserva ambas filas si son válidas y documenta la devolución parcial en notas.

## Ecosistema e interoperabilidad

Este plugin pertenece a la familia PerryLink DSH y solo registra la herramienta con espacio de nombres `demurrage_ledger` sin ocupar claves de servicio, slots ni rutas compartidas. Explora el catálogo completo de 99 plugins en [docs/family.md](docs/family.md).

## Desarrollo y licencia

### Desarrollo local y verificación

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` ejecuta `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` y `check:lockfile`.

### Licencia

Licenciado bajo la Licencia [Apache-2.0](LICENSE).

<!-- automd:footer -->
