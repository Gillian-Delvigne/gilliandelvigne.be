export const isString = (
    data: FormDataEntryValue | null | undefined,
): data is string => {
    return data !== null && typeof data === "string";
};
