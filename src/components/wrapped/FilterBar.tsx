import { useState } from 'react';
import type { FormEvent } from 'react';
import type { SortMetric, TimeFilter } from '../../types/index.js';
import { formatUtcDateInput, parseUtcDateRange } from './formatters.js';

interface FilterBarProps {
  availableYears: readonly number[];
  timeFilter: TimeFilter;
  sortMetric: SortMetric;
  onTimeFilterChange: (filter: TimeFilter) => void;
  onSortMetricChange: (metric: SortMetric) => void;
}

export default function FilterBar({
  availableYears,
  timeFilter,
  sortMetric,
  onTimeFilterChange,
  onSortMetricChange,
}: FilterBarProps) {
  const [startDate, setStartDate] = useState(() =>
    timeFilter.type === 'custom' ? formatUtcDateInput(timeFilter.startTimestamp) : ''
  );
  const [endDate, setEndDate] = useState(() =>
    timeFilter.type === 'custom' ? formatUtcDateInput(timeFilter.endTimestamp) : ''
  );
  const [dateError, setDateError] = useState<string | null>(null);
  const [customRangeSelection, setCustomRangeSelection] = useState<{
    filter: TimeFilter;
    selected: boolean;
  } | null>(null);
  const isCustomRangeSelected =
    timeFilter.type === 'custom' ||
    (customRangeSelection?.filter === timeFilter && customRangeSelection.selected);

  const selectedPeriod = isCustomRangeSelected
    ? 'custom'
    : timeFilter.type === 'year'
      ? String(timeFilter.year)
      : 'all';

  const handlePeriodChange = (value: string) => {
    if (value === 'custom') {
      setCustomRangeSelection({ filter: timeFilter, selected: true });
      setDateError(null);
      return;
    }

    setCustomRangeSelection({ filter: timeFilter, selected: false });
    if (value === 'all') {
      onTimeFilterChange({ type: 'all' });
      return;
    }

    const year = Number(value);
    if (Number.isInteger(year)) {
      onTimeFilterChange({ type: 'year', year });
    }
  };

  const handleCustomRangeSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const bounds = parseUtcDateRange(startDate, endDate);

    if (bounds === null) {
      setDateError('Choose valid dates and make sure the start date is not after the end date.');
      return;
    }

    setDateError(null);
    onTimeFilterChange({ type: 'custom', ...bounds });
  };

  return (
    <section className="rounded-none border border-zinc-800 bg-zinc-950 p-4 sm:p-5">
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_auto]">
        <div className="space-y-4">
          <label className="flex flex-col gap-2 sm:max-w-xs">
            <span className="font-mono text-[11px] uppercase tracking-wider text-zinc-500">
              TIME PERIOD / UTC
            </span>
            <select
              className="rounded-none border border-zinc-800 bg-zinc-950 px-3 py-2 font-mono text-sm text-zinc-100 focus-visible:outline-2 focus-visible:outline-orange-500"
              onChange={(event) => handlePeriodChange(event.currentTarget.value)}
              value={selectedPeriod}
            >
              <option value="all">ALL TIME</option>
              {availableYears.map((year) => (
                <option key={year} value={String(year)}>
                  {year}
                </option>
              ))}
              <option value="custom">CUSTOM RANGE</option>
            </select>
          </label>

          {isCustomRangeSelected && (
            <form
              className="flex flex-col gap-3 sm:flex-row sm:items-end"
              onSubmit={handleCustomRangeSubmit}
            >
              <label className="flex flex-col gap-2">
                <span className="font-mono text-[11px] uppercase tracking-wider text-zinc-500">
                  START DATE / UTC
                </span>
                <input
                  className="[color-scheme:dark] rounded-none border border-zinc-800 bg-zinc-950 px-3 py-2 font-mono text-sm text-zinc-100 focus-visible:outline-2 focus-visible:outline-orange-500"
                  onChange={(event) => {
                    setStartDate(event.currentTarget.value);
                    setDateError(null);
                  }}
                  type="date"
                  value={startDate}
                />
              </label>
              <label className="flex flex-col gap-2">
                <span className="font-mono text-[11px] uppercase tracking-wider text-zinc-500">
                  END DATE / UTC
                </span>
                <input
                  className="[color-scheme:dark] rounded-none border border-zinc-800 bg-zinc-950 px-3 py-2 font-mono text-sm text-zinc-100 focus-visible:outline-2 focus-visible:outline-orange-500"
                  onChange={(event) => {
                    setEndDate(event.currentTarget.value);
                    setDateError(null);
                  }}
                  type="date"
                  value={endDate}
                />
              </label>
              <button
                className="rounded-none border border-orange-500 px-4 py-2 font-mono text-xs text-orange-400 transition-colors hover:bg-orange-500 hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-400"
                type="submit"
              >
                APPLY RANGE
              </button>
            </form>
          )}
          {isCustomRangeSelected && dateError !== null && (
            <p className="font-mono text-xs text-orange-400" role="alert">
              {dateError}
            </p>
          )}
        </div>

        <fieldset className="min-w-0">
          <legend className="mb-2 font-mono text-[11px] uppercase tracking-wider text-zinc-500">
            RANK BY
          </legend>
          <div className="flex border border-zinc-800">
            <button
              aria-pressed={sortMetric === 'playTime'}
              className={`rounded-none px-3 py-2 font-mono text-xs transition-colors focus-visible:outline-2 focus-visible:outline-orange-500 ${
                sortMetric === 'playTime'
                  ? 'bg-orange-500 text-zinc-950'
                  : 'bg-zinc-950 text-zinc-400 hover:text-zinc-100'
              }`}
              onClick={() => onSortMetricChange('playTime')}
              type="button"
            >
              PLAY TIME
            </button>
            <button
              aria-pressed={sortMetric === 'playCount'}
              className={`rounded-none border-l border-zinc-800 px-3 py-2 font-mono text-xs transition-colors focus-visible:outline-2 focus-visible:outline-orange-500 ${
                sortMetric === 'playCount'
                  ? 'bg-orange-500 text-zinc-950'
                  : 'bg-zinc-950 text-zinc-400 hover:text-zinc-100'
              }`}
              onClick={() => onSortMetricChange('playCount')}
              type="button"
            >
              PLAY COUNT
            </button>
          </div>
        </fieldset>
      </div>
    </section>
  );
}
