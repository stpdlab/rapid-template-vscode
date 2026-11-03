import { CsvParseOptions, CsvParser } from './CsvParser';

const CANDIDATE_DELIMITERS = ['\t', ';', ','];
const QUOTE = '"';

/**
 * Small RFC 4180 style CSV reader without dependencies.
 *
 * - quoted fields (`"a;b"`, `""` is an escaped quote, line breaks allowed inside quotes)
 * - `\n`, `\r\n` and `\r` as line break
 * - delimiter detection: tab, `;` or `,` (see {@link detectDelimiter})
 */
export class SimpleCsvParser implements CsvParser {

    parse(text: string, options: CsvParseOptions = {}): string[][] {
        if (text.charAt(0) === '﻿') {
            text = text.substring(1);
        }
        const delimiter = options.delimiter ? options.delimiter : detectDelimiter(text);

        const rows: string[][] = [];
        let row: string[] = [];
        let field = '';
        let inQuotes = false;

        const endRow = () => {
            row.push(field);
            field = '';
            const isBlankLine = row.length === 1 && row[0].trim() === '';
            if (!isBlankLine) {
                rows.push(row);
            }
            row = [];
        };

        let i = 0;
        while (i < text.length) {
            const ch = text.charAt(i);

            if (inQuotes) {
                if (ch === QUOTE) {
                    if (text.charAt(i + 1) === QUOTE) {
                        field += QUOTE;
                        i += 2;
                    } else {
                        inQuotes = false;
                        i++;
                    }
                } else {
                    field += ch;
                    i++;
                }
            } else if (ch === QUOTE && field === '') {
                inQuotes = true;
                i++;
            } else if (text.startsWith(delimiter, i)) {
                row.push(field);
                field = '';
                i += delimiter.length;
            } else if (ch === '\r' || ch === '\n') {
                endRow();
                i += ch === '\r' && text.charAt(i + 1) === '\n' ? 2 : 1;
            } else {
                field += ch;
                i++;
            }
        }

        if (field !== '' || row.length > 0) {
            endRow();
        }
        return rows;
    }
}

const SAMPLE_LINES = 10;

type Counts = { [delimiter: string]: number };

/**
 * Guesses the delimiter from the first lines of the data.
 *
 * A candidate qualifies when it occurs outside of quotes and equally often in
 * every sampled line (= same column count everywhere). Among the qualifying
 * candidates tab wins over `;` wins over `,`, so `1,5;2,5` (decimal commas) is
 * read as `;`. If none qualifies, the most frequent candidate in the first
 * line wins. Defaults to `,`.
 */
export function detectDelimiter(text: string): string {
    const lines = countCandidatesPerLine(text);
    if (lines.length === 0) {
        return ',';
    }

    for (const candidate of CANDIDATE_DELIMITERS) {
        const first = lines[0][candidate];
        if (first > 0 && lines.every(line => line[candidate] === first)) {
            return candidate;
        }
    }

    let best = ',';
    let bestCount = 0;
    for (const candidate of CANDIDATE_DELIMITERS) {
        if (lines[0][candidate] > bestCount) {
            best = candidate;
            bestCount = lines[0][candidate];
        }
    }
    return best;
}

/** For the first non-empty lines: how often each candidate occurs outside of quotes. */
function countCandidatesPerLine(text: string): Counts[] {
    const lines: Counts[] = [];
    let counts = emptyCounts();
    let inQuotes = false;
    let hasContent = false;

    const endLine = () => {
        if (hasContent) {
            lines.push(counts);
        }
        counts = emptyCounts();
        hasContent = false;
    };

    for (let i = 0; i < text.length && lines.length < SAMPLE_LINES; i++) {
        const ch = text.charAt(i);
        if (ch === QUOTE) {
            inQuotes = !inQuotes;
            hasContent = true;
        } else if (!inQuotes && (ch === '\n' || ch === '\r')) {
            endLine();
        } else {
            if (!inQuotes && counts[ch] !== undefined) {
                counts[ch]++;
            }
            if (ch.trim() !== '') {
                hasContent = true;
            }
        }
    }
    if (lines.length < SAMPLE_LINES) {
        endLine();
    }
    return lines;
}

function emptyCounts(): Counts {
    const counts: Counts = {};
    CANDIDATE_DELIMITERS.forEach(d => counts[d] = 0);
    return counts;
}
