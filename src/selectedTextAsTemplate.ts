
import * as vscode from 'vscode';
import { showPreview } from "./showPreview";
import { TextGenerator } from './TextGenerator';


export function selectedTextAsTemplate() {
    let seletiontext:string = getSelectionText();
    let clipboardText:string = getClipboardText();
    let previewtext = new TextGenerator(seletiontext, clipboardText );
    showPreview(previewtext.generate());
}

function getSelectionText(): string {
    return 'Das ist mit {{var}} platzhaltertext';
}

function getClipboardText(): string {
    return '0123456890';
}

