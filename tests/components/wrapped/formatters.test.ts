import { describe, expect, it } from 'vitest';
import {
  formatAverageStreamLength,
  formatCount,
  formatDuration,
  formatPercent,
  formatUtcDateInput,
  parseUtcDateRange,
} from '../../../src/components/wrapped/formatters.js';

describe('dashboard formatters', () => {
  it('formats listening durations as hours and minutes', () => {
    expect(formatDuration(0)).toBe('0m');
    expect(formatDuration(30_000)).toBe('< 1m');
    expect(formatDuration(60_000)).toBe('1m');
    expect(formatDuration((142 * 60 + 35) * 60_000)).toBe('142h 35m');
  });

  it('formats average stream lengths as minutes and zero-padded seconds', () => {
    expect(formatAverageStreamLength(235_000)).toBe('3m 55s');
    expect(formatAverageStreamLength(0)).toBe('0m 00s');
    expect(formatAverageStreamLength(Number.NaN)).toBe('0m 00s');
  });

  it('formats counts with separators and fractional rates as percentages', () => {
    expect(formatCount(1234567)).toBe('1,234,567');
    expect(formatPercent(0.142)).toBe('14.2%');
    expect(formatPercent(0)).toBe('0%');
    expect(formatPercent(Number.NaN)).toBe('0%');
  });

  it('formats UTC dates and parses strict inclusive UTC date bounds', () => {
    const bounds = parseUtcDateRange('2024-02-29', '2024-03-01');

    expect(formatUtcDateInput(Date.UTC(2024, 1, 29, 23, 30))).toBe('2024-02-29');
    expect(bounds).toEqual({
      startTimestamp: Date.UTC(2024, 1, 29),
      endTimestamp: Date.UTC(2024, 2, 2) - 1,
    });
    expect(parseUtcDateRange('2024-02-30', '2024-03-01')).toBeNull();
    expect(parseUtcDateRange('2024-02-29', '')).toBeNull();
    expect(parseUtcDateRange('2024-03-02', '2024-03-01')).toBeNull();
  });
});
