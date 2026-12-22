function positionDate(value) {
    const timestamp = value ? Date.parse(value) : NaN;
    return Number.isFinite(timestamp) ? timestamp : Number.NEGATIVE_INFINITY;
}

export function newestPositions(positions = []) {
    return [...positions].sort((a, b) => positionDate(b.startAt) - positionDate(a.startAt));
}
