# Rapid Template

Erzeugt Text aus einem **Template** und **CSV-Daten**. Eine der beiden Quellen ist der markierte Text, die andere die Zwischenablage. Für jede CSV-Zeile wird das Template einmal ausgefüllt.

## Beispiel

Template (markiert):

```
INSERT INTO t (id, name) VALUES ({{id}}, '{{name}}'); -- {{id}}
```

CSV (Zwischenablage, z. B. aus Excel kopiert):

```
1;Anna
2;Bob
```

Ergebnis:

```
INSERT INTO t (id, name) VALUES (1, 'Anna'); -- 1
INSERT INTO t (id, name) VALUES (2, 'Bob'); -- 2
```

## Commands

Alle Commands stehen in der Befehlspalette (`Ctrl+Shift+P`) unter **Rapid Template**. Zwei Eingabe-Varianten, jeweils mit drei Ausgabezielen:

| Eingabe | Ergebnis ersetzt Selektion | Ergebnis in Zwischenablage | Ergebnis in neuem Dokument |
|---|---|---|---|
| **Selektion = Template**, Zwischenablage = CSV | `selectionAsTemplate.replace` | `selectionAsTemplate.clipboard` | `selectionAsTemplate.newDocument` |
| **Selektion = CSV**, Zwischenablage = Template | `selectionAsCsv.replace` | `selectionAsCsv.clipboard` | `selectionAsCsv.newDocument` |

Das neue Dokument öffnet sich neben dem Editor. Bei mehreren Selektionen (Multi-Cursor) wird nur die erste verwendet.

## Wie Variablen den CSV-Spalten zugeordnet werden

1. **Nur Zahlen:** Sind *alle* Variablen im Template Zahlen, ist die Zahl die Spaltennummer, gezählt ab **1**. `{{2}}` ist die zweite Spalte.
2. **Kopfzeile** (Setting `csvHasHeader`): Die erste CSV-Zeile wird nicht ausgegeben. Entspricht der Name einer Variable genau einem Spaltentitel, wird diese Spalte verwendet.
3. **Reihenfolge:** Alle übrigen Variablen nehmen die Spalte, die ihrer Position entspricht. Maßgeblich ist das erste Auftreten im Template: die erste verschiedene Variable nimmt Spalte 1, die zweite Spalte 2 usw.

Kommt eine Variable mehrfach im Template vor, nimmt sie immer dieselbe Spalte.

Weitere Regeln:

- Hat eine CSV-Zeile weniger Spalten als gebraucht, bleibt der Wert leer und es erscheint eine Warnung. Überzählige Spalten werden ignoriert.
- Leere CSV-Zeilen werden übersprungen.
- Ein Template ohne Variablen, leere CSV-Daten oder eine reine Kopfzeile führen zu einer Fehlermeldung. Nichts wird verändert.
- Die Werte aus der CSV werden nicht erneut als Template ausgewertet.
- CSV-Felder dürfen in Anführungszeichen stehen (`"a;b"`, `""` für ein Anführungszeichen).

## Settings

| Setting | Standard | Bedeutung |
|---|---|---|
| `rapid-template.variablePrefix` | `{{` | Beginn einer Variable |
| `rapid-template.variableSuffix` | `}}` | Ende einer Variable |
| `rapid-template.csvDelimiter` | `auto` | Trennzeichen der CSV. `auto` erkennt Tab, `;` oder `,`. Für Tab `\t` eintragen. |
| `rapid-template.csvHasHeader` | `false` | Erste CSV-Zeile ist eine Kopfzeile |
| `rapid-template.copySeparator` | `auto` | Text zwischen den vervielfältigten Templates. `auto` ist ein Zeilenumbruch, oder nichts, wenn das Template selbst mit einem Zeilenumbruch endet. `\n` und `\t` sind erlaubt. |

Die automatische Erkennung des Trennzeichens vergleicht die ersten Zeilen: Ein Trennzeichen, das in jeder Zeile gleich oft vorkommt, gewinnt (Tab vor `;` vor `,`). So werden auch deutsche CSVs mit Dezimalkomma (`1,5;2,5`) richtig gelesen.

## Entwicklung

```
npm install
npm run test:unit   # schnelle Tests der Logik (ohne VS Code)
npm test            # alle Tests im VS-Code-Host
```

Aufbau:

- `src/core/` enthält die gesamte Logik und kennt `vscode` nicht.
  - `csv/CsvParser.ts` ist das Interface zum Lesen von CSV. `SimpleCsvParser` ist die mitgelieferte Implementierung. Eine Bibliothek (z. B. papaparse) lässt sich einsetzen, indem man das Interface damit implementiert und die Instanz an `new TextGenerator(parser)` übergibt.
  - `template/` enthält die Template-Analyse (`parseTemplate`) und die Spaltenzuordnung (`mapColumns`).
  - `TextGenerator.ts` verbindet alles.
- `src/editor/` ist die VS-Code-Anbindung: Settings, Selektion und Zwischenablage lesen, Ergebnis schreiben, Commands.
