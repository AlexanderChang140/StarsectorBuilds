export function formatQuery(
    query: string,
    params?: readonly unknown[],
): string {
    const cleanedSql = query
        .split('\n')
        .map((line) => line.trim())
        .filter((line) => line.length > 0)
        .join('\n')
        .replace(/;\s*$/, ';');

    if (!params || params.length === 0) {
        return cleanedSql;
    }

    return `${cleanedSql}\n-- params: ${JSON.stringify(params)}`;
}
