import * as assert from 'assert';
import { CsvParser } from '../../core/csv/CsvParser';
import { RapidTemplateError } from '../../core/errors';
import { GeneratorOptions, TextGenerator } from '../../core/TextGenerator';
import { unescapeSetting } from '../../core/unescape';

const defaults: GeneratorOptions = {
    variablePrefix: '{{',
    variableSuffix: '}}',
    hasHeader: false
};

suite('TextGenerator', () => {
    const generator = new TextGenerator();

    test('repeats the template for every CSV row', () => {
        const result = generator.generate('{{a}}-{{b}}', '1;x\n2;y', defaults);
        assert.strictEqual(result.text, '1-x\n2-y');
        assert.strictEqual(result.rowCount, 2);
        assert.deepStrictEqual(result.warnings, []);
    });

    test('uses the same column for a repeated variable', () => {
        const result = generator.generate("({{id}}, '{{name}}') -- {{id}}", '1;Anna\n2;Bob', defaults);
        assert.strictEqual(result.text, "(1, 'Anna') -- 1\n(2, 'Bob') -- 2");
    });

    test('uses column numbers when all variables are numbers', () => {
        const result = generator.generate('{{2}}/{{1}}/{{2}}', 'a,b,c', defaults);
        assert.strictEqual(result.text, 'b/a/b');
    });

    test('skips the header and maps by title', () => {
        const csv = 'id;name\n1;Anna\n2;Bob';
        const result = generator.generate('{{name}}={{id}}', csv, { ...defaults, hasHeader: true });
        assert.strictEqual(result.text, 'Anna=1\nBob=2');
    });

    test('honours a custom separator and variable syntax', () => {
        const result = generator.generate('<%a%>', '1\n2\n3', {
            ...defaults, variablePrefix: '<%', variableSuffix: '%>', copySeparator: ', '
        });
        assert.strictEqual(result.text, '1, 2, 3');
    });

    test('auto separator adds no extra line break after a template ending with one', () => {
        const result = generator.generate('{{a}}\n', '1\n2', defaults);
        assert.strictEqual(result.text, '1\n2\n');
    });

    test('an empty separator joins directly', () => {
        const result = generator.generate('{{a}}', '1\n2', { ...defaults, copySeparator: '' });
        assert.strictEqual(result.text, '12');
    });

    test('ignores surplus columns', () => {
        const result = generator.generate('{{a}}', '1;2;3', defaults);
        assert.strictEqual(result.text, '1');
    });

    test('leaves missing values empty and warns', () => {
        const result = generator.generate('{{a}}|{{b}}', '1;2\n3', defaults);
        assert.strictEqual(result.text, '1|2\n3|');
        assert.strictEqual(result.warnings.length, 1);
    });

    test('leaves the CSV values untouched (no re-expansion)', () => {
        const result = generator.generate('{{a}}', '{{a}}', defaults);
        assert.strictEqual(result.text, '{{a}}');
    });

    test('fails without variables, without data and with header only', () => {
        assert.throws(() => generator.generate('no vars', '1', defaults), RapidTemplateError);
        assert.throws(() => generator.generate('{{a}}', '', defaults), RapidTemplateError);
        assert.throws(() => generator.generate('{{a}}', 'title', { ...defaults, hasHeader: true }), RapidTemplateError);
    });

    test('accepts a replacement CSV parser', () => {
        const fake: CsvParser = { parse: () => [['X'], ['Y']] };
        const result = new TextGenerator(fake).generate('{{v}}', 'ignored', defaults);
        assert.strictEqual(result.text, 'X\nY');
    });
});

suite('unescapeSetting', () => {
    test('translates escape sequences', () => {
        assert.strictEqual(unescapeSetting('a\\tb\\nc\\r\\\\'), 'a\tb\nc\r\\');
    });

    test('keeps everything else', () => {
        assert.strictEqual(unescapeSetting(', '), ', ');
        assert.strictEqual(unescapeSetting('\\x'), '\\x');
    });
});
