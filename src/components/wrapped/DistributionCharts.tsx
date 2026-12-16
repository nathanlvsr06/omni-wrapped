import type { WrappedStats } from '../../types/index.js';
import { formatCount } from './formatters.js';

interface DistributionChartsProps {
  stats: WrappedStats;
}

interface DistributionChartProps {
  title: string;
  labels: readonly string[];
  values: readonly number[];
  scrollOnSmall?: boolean;
}

const weekdays = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];
const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
const hours = Array.from({ length: 24 }, (_, hour) => String(hour).padStart(2, '0'));

function DistributionChart({
  title,
  labels,
  values,
  scrollOnSmall = false,
}: DistributionChartProps) {
  const maximum = values.reduce((highest, value) => Math.max(highest, value), 0);
  const columns = `repeat(${labels.length}, minmax(0, 1fr))`;

  return (
    <figure className="min-w-0 border border-border bg-canvas p-4" aria-label={title}>
      <figcaption className="mb-4 font-mono text-xs font-semibold tracking-[0.18em] text-accent-text">
        {title}
      </figcaption>
      <div className="overflow-x-auto">
        <ol
          className={`grid gap-1 ${scrollOnSmall ? 'min-w-[44rem]' : 'min-w-0'}`}
          style={{ gridTemplateColumns: columns }}
        >
          {labels.map((label, index) => {
            const value = values[index] ?? 0;
            const barHeight = maximum > 0 && value > 0 ? Math.max((value / maximum) * 100, 1) : 0;

            return (
              <li className="min-w-0 text-center" key={label}>
                <span
                  className="mb-1 block font-mono text-[9px] text-text-secondary"
                  title={`${label}: ${value} streams`}
                >
                  {formatCount(value)}
                </span>
                <div
                  className="relative h-36 border-b border-border"
                  title={`${label}: ${value} streams`}
                >
                  {value === 0 ? (
                    <div className="absolute inset-x-0 bottom-0 h-px bg-border-strong" />
                  ) : (
                    <div
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 bg-accent"
                      style={{ height: `${barHeight}%` }}
                    />
                  )}
                </div>
                <span className="mt-2 block font-mono text-[9px] text-text-muted">{label}</span>
              </li>
            );
          })}
        </ol>
      </div>
    </figure>
  );
}

export default function DistributionCharts({ stats }: DistributionChartsProps) {
  return (
    <section aria-labelledby="distribution-charts-heading">
      <h2
        className="mb-3 font-mono text-xs uppercase tracking-[0.2em] text-accent-text"
        id="distribution-charts-heading"
      >
        LISTENING ACTIVITY / UTC
      </h2>
      <div className="grid gap-4 xl:grid-cols-2">
        <div className="xl:col-span-2">
          <DistributionChart
            labels={hours}
            scrollOnSmall
            title="HOURLY / 00–23 UTC"
            values={stats.hourlyDistribution}
          />
        </div>
        <DistributionChart
          labels={weekdays}
          title="WEEKDAY / MON–SUN UTC"
          values={stats.weekdayDistribution}
        />
        <DistributionChart
          labels={months}
          title="MONTHLY / JAN–DEC UTC"
          values={stats.monthlyDistribution}
        />
      </div>
    </section>
  );
}
