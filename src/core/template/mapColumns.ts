import { RapidTemplateError } from '../errors';

/**
 * Decides which CSV column (0-based) feeds which variable.
 *
 * 1. If ALL variables are numbers, the number is the column (1-based): `{{2}}` = 2nd column.
 * 2. Otherwise a variable whose name equals a header title uses that column
 *    (only when a header is given).
 * 3. Every other variable uses the column that matches its position among the
 *    distinct variables, in order of first occurrence.
 *
 * @param variables distinct variable names in order of first occurrence
 * @param header    titles of the first CSV row, or undefined when no header is used
 */
export function mapColumns(variables: string[], header?: string[]): Map<string, number> {
    const mapping = new Map<string, number>();

    if (variables.length > 0 && variables.every(v => /^\d+$/.test(v))) {
        for (const variable of variables) {
            const column = parseInt(variable, 10);
            if (column < 1) {
                throw new RapidTemplateError(`Variable "${variable}" is not a valid column number: columns are counted from 1.`);
            }
            mapping.set(variable, column - 1);
        }
        return mapping;
    }

    const titles = header ? header.map(h => h.trim()) : [];
    variables.forEach((variable, position) => {
        const byTitle = titles.indexOf(variable);
        mapping.set(variable, byTitle !== -1 ? byTitle : position);
    });
    return mapping;
}
