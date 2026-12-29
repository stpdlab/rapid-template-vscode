# Rapid Template

[View Rapid Template on the Visual Studio Marketplace](https://marketplace.visualstudio.com/items?itemName=Schocktools.rapid-template).

Generate text from a **template** and **CSV data**. One source is the selected text and the other is the clipboard. The template is rendered once for each CSV row.

Rapid Template is useful for repetitive SQL, configuration, code, email, and other text where a CSV row supplies the values. It runs locally in VS Code and has no runtime dependencies.

## Quick start

1. Select the template text in an editor, for example `Hello {{name}}!`.
2. Copy CSV rows such as `Ada` and `Lin` to the clipboard.
3. Right-click the selection and choose **Rapid-Template → Template + Clipboard CSV: Replace Selection**.

Use the **CSV + Clipboard Template** commands when the selected text is the CSV and the clipboard contains the template. Choose **To Clipboard** or **New Document** to keep the original selection unchanged.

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

For example, to generate HTML list items, use this template:

```html
<li class="{{class}}"><a href="{{url}}">{{name}}</a></li>
```

Enable the `csvHasHeader` setting and copy this CSV to the clipboard:

```csv
class,url,name
external,https://example.com,Example
docs,https://example.com/docs,Documentation
support,https://example.com/support,Support
```

Each row produces a list item with its own CSS class, link URL, and label.

Result:

```html
<li class="external"><a href="https://example.com">Example</a></li>
<li class="docs"><a href="https://example.com/docs">Documentation</a></li>
<li class="support"><a href="https://example.com/support">Support</a></li>
```

## Commands

All commands are available from the Command Palette (`Ctrl+Shift+P`) under **Rapid Template**, and from the editor context menu under **Rapid-Template**.

**Selection = template, clipboard = CSV**

- **Replace Selection** — replace the selected template with the generated result.
- **To Clipboard** — copy the generated result to the clipboard.
- **New Document** — open the generated result in a new document.

**Selection = CSV, clipboard = template**

- **Replace Selection** — replace the selected CSV with the generated result.
- **To Clipboard** — copy the generated result to the clipboard.
- **New Document** — open the generated result in a new document.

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

## Marketplace and support

[Install Rapid Template from the Visual Studio Marketplace](https://marketplace.visualstudio.com/items?itemName=Schocktools.rapid-template). See [CHANGELOG.md](CHANGELOG.md) for release notes. Report bugs or request features through the repository's issue tracker.
