import * as vscode from 'vscode';
import { GeneratorOptions } from '../core/TextGenerator';
import { unescapeSetting } from '../core/unescape';

export const CONFIG_SECTION = 'rapid-template';

/** Reads the extension settings and translates them into generator options. */
export function readGeneratorOptions(): GeneratorOptions {
    const config = vscode.workspace.getConfiguration(CONFIG_SECTION);

    const delimiter = config.get<string>('csvDelimiter', 'auto');
    const separator = config.get<string>('copySeparator', 'auto');

    return {
        variablePrefix: config.get<string>('variablePrefix', '{{'),
        variableSuffix: config.get<string>('variableSuffix', '}}'),
        csvDelimiter: delimiter === 'auto' || delimiter === '' ? undefined : unescapeSetting(delimiter),
        hasHeader: config.get<boolean>('csvHasHeader', false),
        copySeparator: separator === 'auto' ? undefined : unescapeSetting(separator)
    };
}
