export const majorOf = (version: string): string | undefined => {
    return version.match(/\d+/)?.[0];
};
