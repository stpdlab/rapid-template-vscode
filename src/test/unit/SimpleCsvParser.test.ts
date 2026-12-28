import * as assert from 'assert';
import { detectDelimiter, SimpleCsvParser } from '../../core/csv/SimpleCsvParser';

suite('SimpleCsvParser', () => {
    const parser = new SimpleCsvParser();

    test('parses rows and fields with a given delimiter', () => {
        assert.deepStrictEqual(parser.parse('a;b\nc;d', { delimiter: ';' }), [['a', 'b'], ['c', 'd']]);
    });

    test('handles \\r\\n and \\r line breaks and a trailing line break', () => {
        assert.deepStrictEqual(parser.parse('a,b\r\nc,d\r\n'), [['a', 'b'], ['c', 'd']]);
        assert.deepStrictEqual(parser.parse('a,b\rc,d'), [['a', 'b'], ['c', 'd']]);
    });

    test('skips blank lines', () => {
        assert.deepStrictEqual(parser.parse('a,b\n\n  \nc,d'), [['a', 'b'], ['c', 'd']]);
    });

    test('keeps empty fields', () => {
        assert.deepStrictEqual(parser.parse('a,,c\n,,'), [['a', '', 'c'], ['', '', '']]);
    });

    test('reads quoted fields with delimiter, escaped quote and line break', () => {
        assert.deepStrictEqual(
            parser.parse('"a,b","say ""hi""","x\ny"', { delimiter: ',' }),
            [['a,b', 'say "hi"', 'x\ny']]
        );
    });

    test('strips a BOM', () => {
        assert.deepStrictEqual(parser.parse('﻿a,b'), [['a', 'b']]);
    });

    test('returns no rows for empty text', () => {
        assert.deepStrictEqual(parser.parse(''), []);
    });

    suite('detectDelimiter', () => {
        test('detects tab, semicolon and comma', () => {
            assert.strictEqual(detectDelimiter('a\tb\tc'), '\t');
            assert.strictEqual(detectDelimiter('a;b;c'), ';');
            assert.strictEqual(detectDelimiter('a,b,c'), ',');
        });

        test('reads decimal commas as data when ; is consistent in all lines', () => {
            assert.strictEqual(detectDelimiter('1,5;2,5;3,5\n4,5;5,5;6,5'), ';');
            assert.strictEqual(detectDelimiter('1,5;2,5;3,5'), ';');
        });

        test('falls back to the most frequent candidate in the first line', () => {
            assert.strictEqual(detectDelimiter('a,b,c;d\ne,f'), ',');
        });

        test('only looks at non-empty lines', () => {
            assert.strictEqual(detectDelimiter('\n\n  \na;b'), ';');
        });

        test('ignores delimiters inside quotes and later lines', () => {
            assert.strictEqual(detectDelimiter('"a,b,c";d\ne,f,g'), ';');
        });

        test('defaults to comma', () => {
            assert.strictEqual(detectDelimiter('single'), ',');
        });

        test('is used automatically', () => {
            assert.deepStrictEqual(parser.parse('a;b\nc;d'), [['a', 'b'], ['c', 'd']]);
        });
    });
});
