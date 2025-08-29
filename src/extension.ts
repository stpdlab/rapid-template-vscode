import * as vscode from 'vscode';
import {selectedTextAsTemplate} from './selectedTextAsTemplate';

export function activate(context: vscode.ExtensionContext) {
	console.log('Extension "rapid-template" is now active!');

	let disposable = vscode.commands.registerCommand('rapid-template.selectedTextAsTamplate', () => {
		selectedTextAsTemplate();
	});

	context.subscriptions.push(disposable);
}

