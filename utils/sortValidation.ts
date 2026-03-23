/** Compares strings to match OrangeHRM sort (case-insensitive). */
function compareForSort(a: string, b: string): number {
  const normalize = (value: string): string =>
    value
      .toLowerCase()
      // OrangeHRM sorting for usernames effectively ignores punctuation separators.
      .replace(/[^a-z0-9]/g, '');

  const normalizedA = normalize(a);
  const normalizedB = normalize(b);
  const normalizedCompare = normalizedA.localeCompare(normalizedB, undefined, {
    sensitivity: 'base',
    numeric: true,
  });
  if (normalizedCompare !== 0) return normalizedCompare;

  // Tie-breaker with raw value keeps ordering deterministic.
  return a.localeCompare(b, undefined, { sensitivity: 'base', numeric: true });
}

function compareEmployeeNameForSort(a: string, b: string): number {
  const firstToken = (value: string): string => value.trim().split(/\s+/)[0]?.toLowerCase() ?? '';
  return firstToken(a).localeCompare(firstToken(b), undefined, { sensitivity: 'base', numeric: true });
}

export function isArraySortedAscending(values: string[], columnName?: string): boolean {
  if (values.length <= 1) return true;
  const cmp = columnName === 'Employee Name' ? compareEmployeeNameForSort : compareForSort;
  for (let i = 1; i < values.length; i++) {
    if (cmp(values[i]!, values[i - 1]!) < 0) return false;
  }
  return true;
}

export function isArraySortedDescending(values: string[], columnName?: string): boolean {
  if (values.length <= 1) return true;
  const cmp = columnName === 'Employee Name' ? compareEmployeeNameForSort : compareForSort;
  for (let i = 1; i < values.length; i++) {
    if (cmp(values[i]!, values[i - 1]!) > 0) return false;
  }
  return true;
}

/** Returns index of first pair that breaks descending order, or -1 if sorted. */
export function getFirstDescendingViolation(values: string[]): number {
  for (let i = 1; i < values.length; i++) {
    if (compareForSort(values[i]!, values[i - 1]!) > 0) return i;
  }
  return -1;
}
