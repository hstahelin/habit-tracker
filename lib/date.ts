const DAY_MS = 24 * 60 * 60 * 1000;

export function getLocalISODate(date = new Date()): string {
  const offsetMs = date.getTimezoneOffset() * 60 * 1000;
  return new Date(date.getTime() - offsetMs).toISOString().slice(0, 10);
}

export function getCurrentYearLocal(date = new Date()): number {
  return date.getFullYear();
}

export function getDaysElapsedInCurrentYearLocal(date = new Date()): number {
  const yearStart = new Date(date.getFullYear(), 0, 1);
  const todayStart = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  return Math.floor((todayStart.getTime() - yearStart.getTime()) / DAY_MS) + 1;
}

export function clampPercent(value: number): number {
  return Math.min(100, Math.max(0, Math.round(value)));
}

export function isValidDayInMonth(year: number, monthIndex: number, day: number): boolean {
  const date = new Date(year, monthIndex, day);
  return date.getFullYear() === year && date.getMonth() === monthIndex && date.getDate() === day;
}

export function toISODateFromParts(year: number, monthIndex: number, day: number): string {
  const month = String(monthIndex + 1).padStart(2, "0");
  const dayPart = String(day).padStart(2, "0");
  return `${year}-${month}-${dayPart}`;
}
