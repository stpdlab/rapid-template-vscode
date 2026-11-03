import * as assert from 'assert';
import { mapColumns } from '../../core/template/mapColumns';
import { parseTemplate } from '../../core/template/parseTemplate';
import { RapidTemplateError } from '../../core/errors';

suite('parseTemplate', () => {
    test('splits text and variables', () => {
        const parsed = parseTemplate('Hi {{name}}, {{ age }}!', '{{', '}}');
        assert.deepStrictEqual(parsed.segments, [
            { kind: 'text', text: 'Hi ' },
            { kind: 'variable', name: 'name' },
            { kind: 'text', text: ', ' },
            { kind: 'variable', name: 'age' },
            { kind: 'text', text: '!' }
        ]);
    });

    test('lists distinct variables in order of first occurrence', () => {
        const parsed = parseTemplate('{{b}} {{a}} {{b}} {{c}}', '{{', '}}');
        assert.deepStrictEqual(parsed.variables, ['b', 'a', 'c']);
    });

    test('supports custom delimiters, also identical prefix and suffix', () => {
        assert.deepStrictEqual(parseTemplate('<%a%> $b$', '<%', '%>').variables, ['a']);
        assert.deepStrictEqual(parseTemplate('$a$ and $b$', '$', '$').variables, ['a', 'b']);
    });

    test('keeps unclosed, empty and multi-line variables as text', () => {
        assert.deepStrictEqual(parseTemplate('{{a', '{{', '}}').variables, []);
        assert.deepStrictEqual(parseTemplate('{{}} {{  }}', '{{', '}}').variables, []);
        assert.deepStrictEqual(parseTemplate('{{a\nb}}', '{{', '}}').variables, []);
    });

    test('rejects an empty prefix or suffix', () => {
        assert.throws(() => parseTemplate('x', '', '}}'), RapidTemplateError);
        assert.throws(() => parseTemplate('x', '{{', ''), RapidTemplateError);
    });
});

suite('mapColumns', () => {
    test('uses the order of first occurrence', () => {
        const mapping = mapColumns(['x', 'y', 'z']);
        assert.deepStrictEqual([mapping.get('x'), mapping.get('y'), mapping.get('z')], [0, 1, 2]);
    });

    test('uses the number as 1-based column when all variables are numbers', () => {
        const mapping = mapColumns(['3', '1']);
        assert.deepStrictEqual([mapping.get('3'), mapping.get('1')], [2, 0]);
    });

    test('does not use numbers as columns when mixed with names', () => {
        const mapping = mapColumns(['3', 'name']);
        assert.deepStrictEqual([mapping.get('3'), mapping.get('name')], [0, 1]);
    });

    test('rejects column 0', () => {
        assert.throws(() => mapColumns(['0', '1']), RapidTemplateError);
    });

    test('matches variables to header titles, others keep their position', () => {
        const mapping = mapColumns(['name', 'id', 'other'], ['id', ' name ', 'x']);
        assert.deepStrictEqual([mapping.get('name'), mapping.get('id'), mapping.get('other')], [1, 0, 2]);
    });

    test('numbers win over header titles', () => {
        const mapping = mapColumns(['2'], ['2', 'a']);
        assert.strictEqual(mapping.get('2'), 1);
    });
});
