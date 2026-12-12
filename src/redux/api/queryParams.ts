/**
 * Drops undefined / null / empty-string params so we never send
 * `?search=&status=` to the API (an empty filter would match nothing).
 */
export function cleanParams<T extends Record<string, unknown>>(params: T): Record<string, string | number | boolean> {
  return Object.entries(params).reduce<Record<string, string | number | boolean>>((acc, [key, value]) => {
    if (value === undefined || value === null || value === "") return acc;
    acc[key] = value as string | number | boolean;
    return acc;
  }, {});
}
