const keys = new WeakMap<object, number>();
let nextKey = 1;

/** A stable React key for an object: the same reference always gives the same key. */
export const getObjectKey = (value: object): number => {
    let key = keys.get(value);
    if (key === undefined) {
        key = nextKey++;
        keys.set(value, key);
    }
    return key;
};
