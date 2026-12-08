const millisecondsPerMinute = 60_000;
const millisecondsPerDay = 86_400_000;
const datePattern = /^\d{4}-\d{2}-\d{2}$/;

export interface UtcDateBounds {
  startTimestamp: number;
  endTimestamp: number;
}

export function formatDuration(milliseconds: number): string {
  if (!Number.isFinite(milliseconds) || milliseconds <= 0) {
    return '0m';
  }

  const totalMinutes = Math.floor(milliseconds / millisecondsPerMinute);
  if (totalMinutes === 0) {
    return '< 1m';
  }

  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`;
}

export function formatAverageStreamLength(milliseconds: number): string {
  const totalSeconds = Number.isFinite(milliseconds)
    ? Math.floor(Math.max(0, milliseconds) / 1_000)
    : 0;
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  return `${minutes}m ${String(seconds).padStart(2, '0')}s`;
}

export function formatCount(value: number): string {
  return new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(
    Number.isFinite(value) ? value : 0
  );
}

export function formatPercent(value: number): string {
  const safeValue = Number.isFinite(value) ? Math.min(1, Math.max(0, value)) : 0;
  return new Intl.NumberFormat('en-US', {
    maximumFractionDigits: 1,
    style: 'percent',
  }).format(safeValue);
}

export function formatUtcDateInput(timestamp: number): string {
  if (!Number.isFinite(timestamp)) {
    return '';
  }

  const date = new Date(timestamp);
  return Number.isFinite(date.getTime()) ? date.toISOString().slice(0, 10) : '';
}

function parseUtcDateStart(dateText: string): number | null {
  if (!datePattern.test(dateText)) {
    return null;
  }

  const timestamp = Date.parse(`${dateText}T00:00:00.000Z`);
  if (!Number.isFinite(timestamp)) {
    return null;
  }

  const date = new Date(timestamp);
  return date.toISOString().slice(0, 10) === dateText ? timestamp : null;
}

export function parseUtcDateRange(startDate: string, endDate: string): UtcDateBounds | null {
  const startTimestamp = parseUtcDateStart(startDate);
  const endDateStart = parseUtcDateStart(endDate);

  if (startTimestamp === null || endDateStart === null || startTimestamp > endDateStart) {
    return null;
  }

  return {
    startTimestamp,
    endTimestamp: endDateStart + millisecondsPerDay - 1,
  };
}
