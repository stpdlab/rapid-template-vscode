import * as vscode from 'vscode';
import { RapidTemplateError } from '../core/errors';
import { TextGenerator } from '../core/TextGenerator';
import { OutputTarget, readInput, writeOutput } from './io';
import { readGeneratorOptions } from './settings';

/** Which of the two inputs (selection / clipboard) is the template and which the CSV data. */
export type Mode = 'selectionAsTemplate' | 'selectionAsCsv';

const MODES: Mode[] = ['selectionAsTemplate', 'selectionAsCsv'];
const TARGETS: OutputTarget[] = ['replace', 'clipboard', 'newDocument'];

/** Command id, e.g. `rapid-template.selectionAsTemplate.replace`. Keep in sync with package.json. */
export function commandId(mode: Mode, target: OutputTarget): string {
    return `rapid-template.${mode}.${target}`;
}

export function registerCommands(context: vscode.ExtensionContext, generator: TextGenerator = new TextGenerator()): void {
    for (const mode of MODES) {
        for (const target of TARGETS) {
            context.subscriptions.push(
                vscode.commands.registerCommand(commandId(mode, target), () => run(generator, mode, target))
            );
        }
    }
}

async function run(generator: TextGenerator, mode: Mode, target: OutputTarget): Promise<void> {
    try {
        const input = await readInput();
        const [template, csv] = mode === 'selectionAsTemplate'
            ? [input.selectedText, input.clipboardText]
            : [input.clipboardText, input.selectedText];

        const result = generator.generate(template, csv, readGeneratorOptions());

        // a new document follows the language of the template if we know it
        const languageId = mode === 'selectionAsTemplate' ? input.editor.document.languageId : 'plaintext';
        await writeOutput(target, result.text, input, languageId);

        vscode.window.setStatusBarMessage(`Rapid Template: ${result.rowCount} row(s) generated.`, 4000);
        for (const warning of result.warnings) {
            vscode.window.showWarningMessage(`Rapid Template: ${warning}`);
        }
    } catch (error) {
        const message = error instanceof RapidTemplateError ? error.message : `Unexpected error: ${error}`;
        vscode.window.showErrorMessage(`Rapid Template: ${message}`);
    }
}
