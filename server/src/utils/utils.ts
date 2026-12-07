export function validateCategoriesValues(values: unknown[]): boolean {
    return values.every(
        (value) => typeof value === "number" && Number.isFinite(value)
    );
}

export function validateAscendingCategoriesValues(values: number[]): boolean {
    for(const i in values) {
        if(values[parseInt(i)] >= values[parseInt(i) + 1]) {
            return false;
        }
    }
    return true;
}