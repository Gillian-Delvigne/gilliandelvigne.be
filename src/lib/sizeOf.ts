const units = [
    "byte",
    "kilobyte",
    "megabyte",
    "gigabyte",
    "terabyte",
    "petabyte",
] as const;

type Unit = (typeof units)[number];

export const sizeOf = (bytes: number): { size: number; unit: Unit } => {
    if (!bytes || bytes <= 0) return { size: 0, unit: units[0] };
    const k = 1000;
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    const index = Math.min(i, units.length - 1);
    const value = bytes / k ** index;
    return { size: value, unit: units[index] };
};
