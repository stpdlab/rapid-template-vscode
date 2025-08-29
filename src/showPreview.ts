 import * as vscode from "vscode";

/**
 * Print the text in a new Window 
 * @param text previewtext
 */
export function showPreview(text:string ) {
    
   // let view = vscode.window.createWebviewPanel('generated-text', 'title', vscode.ViewColumn.Beside);
   // TODO: use TextDocument 
   // let textdoc = vscode.window.showTextDocument('fd'  ,vscode.ViewColumn.Beside,true);
   vscode.workspace.openTextDocument({language : 'Text', content : text}).then(doc => vscode.window.showTextDocument(doc));
   //view.webview.html = '<html> <body>' + text + '</body> </html>';
}