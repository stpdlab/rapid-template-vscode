import { RapidTemplateError } from '../errors';

export type TemplateSegment =
    | { kind: 'text'; text: string }
    | { kind: 'variable'; name: string };

export interface ParsedTemplate {
    segments: TemplateSegment[];
    /** Distinct variable names in order of their first occurrence. */
    variables: string[];
}

/**
 * Splits a template into text and variable segments.
 *
 * A variable is `prefix + name + suffix`. The name is trimmed and must not be
 * empty or span several lines; anything else stays literal text.
 */
export function parseTemplate(template: string, prefix: string, suffix: string): ParsedTemplate {
    if (!prefix || !suffix) {
        throw new RapidTemplateError('The variable prefix and suffix must not be empty (see settings "rapid-template.variablePrefix" / "variableSuffix").');
    }

    const segments: TemplateSegment[] = [];
    const variables: string[] = [];
    let text = '';

    let i = 0;
    while (i < template.length) {
        if (template.startsWith(prefix, i)) {
            const nameStart = i + prefix.length;
            const nameEnd = template.indexOf(suffix, nameStart);
            if (nameEnd !== -1) {
                const raw = template.substring(nameStart, nameEnd);
                const name = raw.trim();
                if (name !== '' && !/[\r\n]/.test(raw)) {
                    if (text !== '') {
                        segments.push({ kind: 'text', text });
                        text = '';
                    }
                    segments.push({ kind: 'variable', name });
                    if (variables.indexOf(name) === -1) {
                        variables.push(name);
                    }
                    i = nameEnd + suffix.length;
                    continue;
                }
            }
        }
        text += template.charAt(i);
        i++;
    }
    if (text !== '') {
        segments.push({ kind: 'text', text });
    }

    return { segments, variables };
}
