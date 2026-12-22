/** Validates client input; failures become a 400 with the schema issues attached. */
export function parseRequest(schema, input) {
    try {
        return schema.parse(input);
    } catch (error) {
        throw Object.assign(new Error('Validation failed'), { status: 400, details: error.issues });
    }
}
