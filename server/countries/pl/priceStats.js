const sortNumbers = (values) => [...values].sort((a, b) => a - b);

function withoutOutliers(values) {
    if (values.length < 4) return values;
    const sorted = sortNumbers(values);
    const q1 = sorted[Math.floor(sorted.length / 4)];
    const q3 = sorted[Math.floor(sorted.length * (3 / 4))];
    const margin = (q3 - q1) * 1.5;
    return sorted.filter(value => value >= q1 - margin && value <= q3 + margin);
}

/** Rounded median without outliers; null (not zero) when there is nothing to measure. */
export function typicalPrice(values) {
    const sorted = sortNumbers(withoutOutliers(values));
    if (sorted.length === 0) return null;
    const mid = Math.floor(sorted.length / 2);
    return Math.round(sorted.length % 2 !== 0 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2);
}
