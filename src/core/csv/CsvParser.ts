export interface CsvParseOptions {
    /** Field delimiter. `undefined` means: detect it from the data. */
    delimiter?: string;
}

/**
 * Turns CSV text into rows of fields.
 *
 * This is the only place that knows how CSV is read. To use a library
 * (e.g. papaparse) instead of {@link SimpleCsvParser}, implement this
 * interface with it and hand it to `TextGenerator`.
 *
 * Contract:
 * - empty lines are not returned as rows
 * - the header line is NOT treated specially (it is just the first row)
 */
export interface CsvParser {
    parse(text: string, options?: CsvParseOptions): string[][];
}
