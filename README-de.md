# dsh-demurrage-ledger

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (angepasst an den Standard-PTC-Modus von `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Rein lokales Offline-Plugin (nur lesend)
<!-- /automd:compat -->

## Überblick

`dsh-demurrage-ledger` ist ein rein lokales, schreibgeschütztes Offline-Plugin für DeepSeek Harness (DSH) für Reederei-, Zoll- und Supply-Chain-Abrechnungsteams. Es liest JSON- oder YAML-Demurrage-Register und prüft anhand von 7 datengetriebenen Regeln (`DL-001`–`DL-007`) Container-/B/L-Nummern, Datumsreihenfolge, Überliegetage, Gebührenarithmetik, 3-stellige Währungscodes, eindeutige Containernummern sowie verbliebene Platzhalter zeilen- und spaltengenau.

![dsh-demurrage-ledger Tool-Karte](docs/assets/dsh-demurrage-ledger-tool-card-2026-12-13.png)

## Schnellstart

### 1. Plugin installieren

```bash
dsh plugin --profile <name> add dsh-demurrage-ledger
```

### Erster Beispiel-Prompt

> Führe diese Prüfung mit dem mitgelieferten Beispiel aus und nenne mir die Anzahl der Befunde sowie deren Schweregrade.

*(Mitgeliefertes Beispiel: `samples/quickstart/input/DL-001-unsafe.json`)*

### 2. Offline-Schnellprüfung ausführen

```bash
pnpm install && pnpm run build
node samples/quickstart/run.mjs
```

Erwartete Ausgabe: `demurrage_ledger: 1 issue(s) — error 0, warn 1, info 0` (`skipped: 1`).

![Schnellstart-Screenshot](docs/assets/quickstart.png)

### 3. In einer DSH-Sitzung aufrufen

```text
Führe demurrage_ledger für samples/quickstart/input/DL-001-unsafe.json aus.
```

## Kernfunktionen

- **7 datengetriebene Regeln (`DL-001`–`DL-007`)**: prüft Container-/B/L-Angaben, Start- und Rückgabedaten, Überliegetage (`returnAt − startAt − freeDays`), Betragsrechnung (`overdueDays × rate`), 3-stellige Währungscodes (GB/T 12406), Containernummern-Eindeutigkeit und Platzhalter in Bemerkungen.
- **Zweisprachige Spaltennormalisierung**: erkennt chinesische und englische Aliase für 10 kanonische Felder und behält die Originalüberschriften im Bericht bei.
- **Transparentes `skipped[]`-Protokoll**: fehlende Spalten, deaktivierte Regeln oder unvollständige Rechenfelder werden mit Begründung in `skipped[]` ausgewiesen.
- **Zitations- und Schweregrad-Schutz**: validiert Regelmetadaten und Schweregradobergrenzen (`derived-from-principle` maximal `warn`) beim Laden.

## Funktionsweise

![dsh-demurrage-ledger Prüfablauf](docs/assets/dsh-demurrage-ledger-flow-v5-light.svg)

1. Lädt das JSON-/YAML-Register schreibgeschützt aus `file` oder Inline-Text `material`.
2. Normalisiert Spaltenköpfe auf 10 kanonische Felder und sammelt Hinweise in `warnings`.
3. Führt aktive Regeln aus `rules/demurrage-ledger.yaml` aus und trennt `issues[]` von `skipped[]`.
4. Gibt `markdown`-Bericht, `reportJson` und `summary`-Zähler zurück.

## Befehle, Tools & Oberfläche

Das Plugin registriert 1 schreibgeschütztes (`R0`) Tool in DeepSeek Harness:

| Tool-Name | Berechtigungsstufe | Zweck |
| --- | --- | --- |
| `demurrage_ledger` | `R0` (nur lesend) | Liest ein lokales JSON-/YAML-Demurrage-Register und meldet zeilenweise Abweichungen |

Alle Parameter und Regeldefinitionen stehen in [docs/configuration.md](docs/configuration.md).

## Konfiguration

Wichtige Konfigurationsoptionen:

| Option | Typ | Standard | Beschreibung |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/demurrage-ledger.yaml` | Pfad zur YAML-Regeldatei relativ zum Plugin-Stammverzeichnis |
| `disabledRules` | `string[]` | `[]` | Zu deaktivierende Regel-IDs (werden unter `skipped` aufgeführt) |
| `onlyRules` | `string[]` | `[]` | Positivliste auszuführender Regel-IDs; leer führt alle aus |
| `skipNotes` | `string` | `""` | Optionaler Hinweis für jeden `skipped`-Eintrag |
| `timeoutMs` | `number` | `120000` | Kooperatives Zeitbudget in Millisekunden |

Details siehe [docs/configuration.md](docs/configuration.md).

## Sicherheitsgrenzen, Berechtigungen & bekannte Einschränkungen

- **Nur lesend & offline**: liest ausschließlich übergebene Dateien oder Texte; keine Schreibzugriffe, kein Netzwerk, keine externen Modelle.
- **Keine integrierten Reedereitarife**: Freitage und Tagessätze richten sich nach dem Frachtvertrag; das Plugin prüft nur die interne Rechenkonsistenz.
- **Staffeltarife**: progressive Staffelsätze lösen `DL-004` aus; deaktivieren Sie `DL-004` oder tragen Sie einen Durchschnittssatz mit Vermerk ein.
- **Keine Zeitzonenkonvertierung**: Datumsangaben werden unverändert als Zeichenketten verglichen.

## Kompatibilität

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (angepasst an den Standard-PTC-Modus von `0.4.1-alpha.1`)
- **Node.js**: `^24.22.3 || >=26.13.1` (reines ESM)
- **Referenzbasis**: GB/T 12406 (Währungscodes) sowie Register-Arithmetik- und Nachvollziehbarkeitsprinzipien

## Erweiterung & Fortgeschrittenes

- **Eigene Regelpakete**: `rules/demurrage-ledger.yaml` kopieren, Toleranzen oder Muster anpassen und per `rulesFile` einbinden.
- **Fokussierte Läufe**: mit `onlyRules` große Monatsregister gezielt prüfen.
- **Deinstallation**: `dsh plugin --profile <name> remove dsh-demurrage-ledger` ausführen.

## FAQ

**1. Bedeutet eine übersprungene Regel, dass die Prüfung bestanden wurde?**
Nein. Fehlende Spalten oder deaktivierte Regeln stehen mit Grund in `skipped[]`; leere `issues[]` bedeuten nur, dass die ausgeführten Regeln keine Abweichung fanden.

**2. Wie gehe ich bei Staffeltarifen mit `DL-004` um?**
Fügen Sie `"DL-004"` zu `disabledRules` hinzu oder verwenden Sie den Mischsatz mit Hinweis in den Bemerkungen.

**3. Meldet `DL-006` doppelte Containernummern bei Teilrückgaben?**
Ja. `DL-006` markiert Duplikate zur manuellen Prüfung; bei berechtigter Teilrückgabe genügt ein Vermerk in den Bemerkungen.

## Ökosystem & Interoperabilität

Gehört zur PerryLink-DSH-Plugin-Familie und arbeitet konfliktfrei mit `dsh-customs-doc-check` und `dsh-lc-doc-check` zusammen. Gesamtkatalog siehe [docs/family.md](docs/family.md).

## Entwicklung & Lizenz

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` führt `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` und `check:lockfile` aus. Lizenziert unter [Apache-2.0](LICENSE).
