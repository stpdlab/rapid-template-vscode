import * as vscode from 'vscode';
import { RapidTemplateError } from '../core/errors';

export type OutputTarget = 'replace' | 'clipboard' | 'newDocument';

export interface Input {
    editor: vscode.TextEditor;
    selection: vscode.Selection;
    selectedText: string;
    clipboardText: string;
}

/** Reads the active selection (primary cursor only) and the clipboard. */
export async function readInput(): Promise<Input> {
    const editor = vscode.window.activeTextEditor;
    if (!editor) {
        throw new RapidTemplateError('There is no active text editor.');
    }
    const selection = editor.selection;
    const selectedText = editor.document.getText(selection);
    if (selectedText.trim() === '') {
        throw new RapidTemplateError('Select some text first.');
    }
    const clipboardText = await vscode.env.clipboard.readText();
    if (clipboardText.trim() === '') {
        throw new RapidTemplateError('The clipboard is empty.');
    }
    return { editor, selection, selectedText, clipboardText };
}

/**
 * Hands the result to the requested target.
 * @param languageId language of a new document
 */
export async function writeOutput(target: OutputTarget, text: string, input: Input, languageId: string): Promise<void> {
    switch (target) {
        case 'replace': {
            const done = await input.editor.edit(builder => builder.replace(input.selection, text));
            if (!done) {
                throw new RapidTemplateError('The selection could not be replaced (is the document read-only?).');
            }
            return;
        }
        case 'clipboard':
            await vscode.env.clipboard.writeText(text);
            return;
        case 'newDocument': {
            const doc = await vscode.workspace.openTextDocument({ language: languageId, content: text });
            await vscode.window.showTextDocument(doc, { viewColumn: vscode.ViewColumn.Beside, preserveFocus: false });
            return;
        }
    }
}
