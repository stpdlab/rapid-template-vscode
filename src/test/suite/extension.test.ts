import * as assert from 'assert';
import * as vscode from 'vscode';
import { commandId } from '../../editor/commands';

suite('Extension Test Suite', () => {

	test('registers all six commands', async () => {
		const extension = vscode.extensions.all.find(item => item.packageJSON.name === 'rapid-template');
		assert.ok(extension, 'Rapid Template extension was not found');
		await extension.activate();

		const registered = await vscode.commands.getCommands(true);
		for (const mode of ['selectionAsTemplate', 'selectionAsCsv'] as const) {
			for (const target of ['replace', 'clipboard', 'newDocument'] as const) {
				assert.ok(registered.indexOf(commandId(mode, target)) !== -1, `${commandId(mode, target)} is missing`);
			}
		}
	});
});
