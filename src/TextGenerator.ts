import * as vscode from "vscode";
export class TextGenerator {

    private _templateText: string;
    private _inputvalue: string;

    constructor(templatetext: string, inputvalue: string) {
        this._templateText = templatetext;
        this._inputvalue = inputvalue;
    }

    /**
     * generates the previewtext
     */
    generate(): string {
        return this.simplConcat();


    }

    private simplConcat(): string {
        return 'Template=' + this._templateText +
            vscode.EndOfLine.CRLF +
            'Input=' + this._inputvalue;
    }
}
