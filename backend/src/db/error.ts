export abstract class DatabaseError extends Error {
    constructor(message: string) {
        super(message);
        this.name = this.constructor.name;
    }
}

export class InvalidSelectionError extends DatabaseError {
    constructor(message = 'At least one field must be selected') {
        super(message);
    }
}
