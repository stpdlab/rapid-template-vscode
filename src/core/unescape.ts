/**
 * Settings are typed into a text box, so `\t` and `\n` arrive as two
 * characters. This turns `\t`, `\n`, `\r` and `\\` into the real characters.
 */
export function unescapeSetting(value: string): string {
    return value.replace(/\\([tnr\\])/g, (_match, code: string) => {
        switch (code) {
            case 't': return '\t';
            case 'n': return '\n';
            case 'r': return '\r';
            default: return '\\';
        }
    });
}
