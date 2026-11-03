import { CsvParser } from './csv/CsvParser';
import { SimpleCsvParser } from './csv/SimpleCsvParser';
import { RapidTemplateError } from './errors';
import { mapColumns } from './template/mapColumns';
import { parseTemplate } from './template/parseTemplate';

export interface GeneratorOptions {
    /** Start of a variable, e.g. `{{`. */
    variablePrefix: string;
    /** End of a variable, e.g. `}}`. */
    variableSuffix: string;
    /** `undefined` = detect from the data. */
    csvDelimiter?: string;
    /** First CSV row contains column titles and is not rendered. */
    hasHeader: boolean;
    /**
     * Text put between the repeated templates.
     * `undefined` = line break, unless the template itself ends with one.
     */
    copySeparator?: string;
}

export interface GeneratorResult {
    text: string;
    /** Number of data rows, i.e. how often the template was repeated. */
    rowCount: number;
    warnings: string[];
}

/**
 * Renders a template once per CSV data row. Knows nothing about VS Code.
 */
export class TextGenerator {

    constructor(private readonly csvParser: CsvParser = new SimpleCsvParser()) { }

    generate(templateText: string, csvText: string, options: GeneratorOptions): GeneratorResult {
        const template = parseTemplate(templateText, options.variablePrefix, options.variableSuffix);
        if (template.variables.length === 0) {
            throw new RapidTemplateError(`The template contains no variables (expected e.g. ${options.variablePrefix}name${options.variableSuffix}).`);
        }

        const rows = this.csvParser.parse(csvText, { delimiter: options.csvDelimiter });
        const header = options.hasHeader ? rows.shift() : undefined;
        if (rows.length === 0) {
            throw new RapidTemplateError(options.hasHeader
                ? 'The CSV data contains only a header row, no data rows.'
                : 'The CSV data is empty.');
        }

        const columnOf = mapColumns(template.variables, header);
        let neededColumns = 0;
        columnOf.forEach(column => neededColumns = Math.max(neededColumns, column + 1));

        let incompleteRows = 0;
        const rendered = rows.map(row => {
            if (row.length < neededColumns) {
                incompleteRows++;
            }
            return template.segments.map(segment => {
                if (segment.kind === 'text') {
                    return segment.text;
                }
                const value = row[columnOf.get(segment.name) as number];
                return value === undefined ? '' : value;
            }).join('');
        });

        const warnings: string[] = [];
        if (incompleteRows > 0) {
            warnings.push(`${incompleteRows} CSV row(s) have fewer than ${neededColumns} columns; the missing values were left empty.`);
        }

        return {
            text: rendered.join(resolveSeparator(templateText, options.copySeparator)),
            rowCount: rows.length,
            warnings
        };
    }
}

function resolveSeparator(templateText: string, separator: string | undefined): string {
    if (separator !== undefined) {
        return separator;
    }
    return /[\r\n]$/.test(templateText) ? '' : '\n';
}
