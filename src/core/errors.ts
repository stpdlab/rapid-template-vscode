/**
 * Error with a message that is meant to be shown to the user as is
 * (wrong input, invalid settings, ...). Everything else is a programming error.
 */
export class RapidTemplateError extends Error {
    constructor(message: string) {
        super(message);
        this.name = 'RapidTemplateError';
        Object.setPrototypeOf(this, RapidTemplateError.prototype);
    }
}
