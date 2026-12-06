import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import Card from '../ui/Card.jsx';
import { useTheme } from '../../context/ThemeContext.jsx';
import { formatKm } from '../../lib/format.js';

// Loaded lazily (React.lazy) so Recharts only downloads on the dashboard.

// Chart marks need more colour saturation than UI surfaces to read as a colour, not grey.
// Both values were checked for lightness, chroma and 3:1 contrast against their card colour.
const MARK = { light: '#1f8a4c', dark: '#3fb46e' };
const GRID = { light: '#ebdfc9', dark: '#24553a' };
const TICK = { light: '#2c6a46', dark: '#ddc8a5' };

const monthName = (key, style = 'short') =>
  new Intl.DateTimeFormat('en-IN', {
    month: style,
    year: style === 'long' ? 'numeric' : undefined,
    timeZone: 'UTC',
  }).format(new Date(`${key}-01T00:00:00Z`));

function MonthTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const { month, count, distanceKm } = payload[0].payload;
  return (
    <div className="rounded-lg border border-sand-200 bg-white px-3 py-2 text-sm shadow-card dark:border-forest-700 dark:bg-forest-900">
      <p className="font-semibold">{monthName(month, 'long')}</p>
      <p>
        {count} {count === 1 ? 'hike' : 'hikes'} · {formatKm(distanceKm)}
      </p>
    </div>
  );
}

// Data as a table too, for screen readers and anyone who prefers numbers.
function TableView({ caption, headers, rows }) {
  return (
    <details className="mt-3 text-sm">
      <summary className="cursor-pointer text-forest-600 dark:text-sand-400">Show as table</summary>
      <table className="mt-2 w-full text-left">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr>
            {headers.map((h) => (
              <th key={h} className="py-1 font-semibold">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row[0]} className="border-t border-sand-100 dark:border-forest-800">
              {row.map((cell, i) => (
                <td key={i} className="py-1">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </details>
  );
}

function MonthlyChart({ perMonth }) {
  const { dark } = useTheme();
  const mode = dark ? 'dark' : 'light';
  return (
    <Card className="p-5 lg:col-span-2">
      <h3 className="text-lg font-semibold">Hikes per month</h3>
      <p className="text-sm text-forest-600 dark:text-sand-400">Last 12 months</p>
      <div
        className="mt-4 h-56"
        role="img"
        aria-label="Bar chart of hikes per month for the last 12 months"
      >
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={perMonth} margin={{ top: 4, right: 4, bottom: 0, left: -20 }}>
            <CartesianGrid vertical={false} stroke={GRID[mode]} />
            <XAxis
              dataKey="month"
              tickFormatter={(m) => monthName(m)}
              tick={{ fill: TICK[mode], fontSize: 12 }}
              axisLine={false}
              tickLine={false}
              interval={0}
            />
            <YAxis
              allowDecimals={false}
              tick={{ fill: TICK[mode], fontSize: 12 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip content={<MonthTooltip />} cursor={{ fill: GRID[mode], opacity: 0.5 }} />
            <Bar dataKey="count" fill={MARK[mode]} radius={[4, 4, 0, 0]} maxBarSize={28} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <TableView
        caption="Hikes per month"
        headers={['Month', 'Hikes', 'Distance']}
        rows={perMonth.map((m) => [monthName(m.month, 'long'), m.count, formatKm(m.distanceKm)])}
      />
    </Card>
  );
}

// Three categories with labels and counts: plain horizontal bars read better than a pie.
function DifficultySplit({ split }) {
  const { dark } = useTheme();
  const total = Object.values(split).reduce((a, b) => a + b, 0);
  const largest = Math.max(...Object.values(split), 1);
  return (
    <Card className="p-5">
      <h3 className="text-lg font-semibold">Difficulty split</h3>
      <p className="text-sm text-forest-600 dark:text-sand-400">All completed hikes</p>
      <ul className="mt-5 space-y-4">
        {Object.entries(split).map(([level, count]) => (
          <li key={level}>
            <div className="flex justify-between text-sm">
              <span className="font-medium">{level}</span>
              <span>
                {count}{' '}
                <span className="text-forest-600 dark:text-sand-400">
                  ({total ? Math.round((count / total) * 100) : 0}%)
                </span>
              </span>
            </div>
            <div
              className="mt-1.5 h-2.5 rounded-full bg-sand-100 dark:bg-forest-800"
              aria-hidden="true"
            >
              <div
                className="h-full rounded-full"
                style={{
                  width: `${(count / largest) * 100}%`,
                  backgroundColor: MARK[dark ? 'dark' : 'light'],
                }}
              />
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
}

export default function ProgressCharts({ stats }) {
  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <MonthlyChart perMonth={stats.perMonth} />
      <DifficultySplit split={stats.difficultySplit} />
    </div>
  );
}
