# Rapid Template

Generate text from a **template** and **CSV data**. One source is the selected text and the other is the clipboard. The template is rendered once for each CSV row.

Rapid Template is useful for repetitive SQL, configuration, code, email, and other text where a CSV row supplies the values. It runs locally in VS Code and has no runtime dependencies.

## Quick start

1. Select the template text in an editor, for example `Hello {{name}}!`.
2. Copy CSV rows such as `Ada` and `Lin` to the clipboard.
3. Right-click the selection and choose **Rapid-Template → Template + Clipboard CSV: Replace Selection**.

Use the **CSV + Clipboard Template** commands when the selected text is the CSV and the clipboard contains the template. Choose **Copy Result** or **New Document** to keep the original selection unchanged.

## Example

Selected template:

```
INSERT INTO t (id, name) VALUES ({{id}}, '{{name}}'); -- {{id}}
```

CSV in the clipboard:

```
1;Anna
2;Bob
```

Result:

```
INSERT INTO t (id, name) VALUES (1, 'Anna'); -- 1
INSERT INTO t (id, name) VALUES (2, 'Bob'); -- 2
```

## Commands

All commands are available from the Command Palette (`Ctrl+Shift+P`) under **Rapid Template**, and from the editor context menu under **Rapid-Template**. There are two input modes, each with three output options:

| Input | Replace selection | Copy result to clipboard | Show result in new document |
|---|---|---|---|
| **Selection = template**, clipboard = CSV | `selectionAsTemplate.replace` | `selectionAsTemplate.clipboard` | `selectionAsTemplate.newDocument` |
| **Selection = CSV**, clipboard = template | `selectionAsCsv.replace` | `selectionAsCsv.clipboard` | `selectionAsCsv.newDocument` |

The new document opens beside the editor. With multiple selections (multi-cursor), only the first is used.

## Mapping variables to CSV columns

1. **Numeric variables only:** If every template variable is numeric, each number is its 1-based column index. `{{2}}` refers to the second column.
2. **Header row** (`csvHasHeader` setting): The first CSV row is skipped. A variable whose name exactly matches a column title uses that column.
3. **Order:** All other variables use columns in order of their first occurrence in the template. The first distinct variable uses column 1, the second uses column 2, and so on.

A variable used multiple times in the template always uses the same column.

Other rules:

- Missing values for required columns are empty and produce a warning. Extra columns are ignored.
- Empty CSV rows are skipped.
- A template without variables, empty CSV data, or a CSV containing only a header produces an error. No text is changed.
- CSV values are not evaluated as templates.
- CSV fields may be quoted (`"a;b"`; `""` represents a quote).

## Settings

| Setting | Default | Description |
|---|---|---|
| `rapid-template.variablePrefix` | `{{` | Text that starts a template variable. |
| `rapid-template.variableSuffix` | `}}` | Text that ends a template variable. |
| `rapid-template.csvDelimiter` | `auto` | CSV delimiter. `auto` detects tab, `;`, or `,`. Enter `\t` for a tab. |
| `rapid-template.csvHasHeader` | `false` | Treat the first CSV row as a header. |
| `rapid-template.copySeparator` | `auto` | Text between rendered templates. `auto` uses a line break, or nothing if the template already ends with one. `\n` and `\t` are supported. |

Automatic delimiter detection compares the first rows and selects a delimiter that occurs the same number of times in each (tab, then `;`, then `,`). This also handles decimal commas in semicolon-separated data, such as `1,5;2,5`.

## Development

```sh
npm install
npm run test:unit   # Fast logic tests (no VS Code host)
npm test            # All tests in the VS Code host
```

Architecture:

- `src/core/` contains the logic and does not depend on VS Code.
  - `csv/CsvParser.ts` defines the CSV parser interface. `SimpleCsvParser` is the included implementation. Another library can be used by implementing this interface and passing an instance to `new TextGenerator(parser)`.
  - `template/` contains template parsing (`parseTemplate`) and column mapping (`mapColumns`).
  - `TextGenerator.ts` connects these pieces.
- `src/editor/` contains the VS Code integration for settings, reading selections and the clipboard, writing results, and registering commands.

## Marketplace and support

See [CHANGELOG.md](CHANGELOG.md) for release notes. Report bugs or request features through the repository's issue tracker.
