export interface Center {
    x: number;
    y: number;
}

export const hitRadiiOf = (
    centers: Center[],
    min: number,
    max: number,
): number[] =>
    centers.map((center) => {
        const halfGaps = centers
            .filter((other) => other !== center)
            .map(
                (other) =>
                    Math.hypot(other.x - center.x, other.y - center.y) / 2,
            );
        return Math.max(min, Math.min(max, ...halfGaps));
    });
