import { useState } from 'react';
import { Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, Pie, PieChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { BarChart3 } from 'lucide-react';
import { Empty, PageHead, Spinner, chartStyle } from '../components/ui';
import { CATEGORY_COLORS, cap, useFetch, useUnits } from '../utils/helpers';

export default function Analytics() {
  const [tab, setTab] = useState('workouts');
  return (
    <>
      <PageHead title="Analytics" text="Trends from your workouts and nutrition logs.">
        <div className="tabs" role="tablist">
          <button className={tab === 'workouts' ? 'on' : ''} onClick={() => setTab('workouts')}>Workouts</button>
          <button className={tab === 'nutrition' ? 'on' : ''} onClick={() => setTab('nutrition')}>Nutrition</button>
        </div>
      </PageHead>
      {tab === 'workouts' ? <WorkoutAnalytics /> : <NutritionAnalytics />}
    </>
  );
}

function WorkoutAnalytics() {
  const units = useUnits();
  const { data, loading } = useFetch('/analytics/workouts');
  const [ex, setEx] = useState('');
  if (loading || !data) return <Spinner />;
  if (data.totals.sessions === 0)
    return <div className="card"><Empty icon={BarChart3} title="No completed workouts yet" text="Mark a workout as complete and your charts will appear here." /></div>;

  const name = ex || data.exerciseNames[0];
  const history = (data.exercises[name] || []).map((e) => ({ ...e, weight: units.w(e.weight), volume: Math.round(units.w(e.volume)) }));

  return (
    <div className="stack" style={{ gap: 20 }}>
      <div className="grid g3">
        <div className="card stat"><div className="label muted">Sessions completed</div><div className="value num">{data.totals.sessions}</div></div>
        <div className="card stat"><div className="label muted">Time trained</div><div className="value num">{(data.totals.minutes / 60).toFixed(1)}<small>hours</small></div></div>
        <div className="card stat"><div className="label muted">Total volume lifted</div><div className="value num">{Math.round(units.w(data.totals.volume)).toLocaleString()}<small>{units.wLabel}</small></div></div>
      </div>

      <div className="grid g-main">
        <div className="card">
          <div className="card-head"><h2>Workout frequency</h2><span className="small muted">Last 8 weeks</span></div>
          <div className="chart chart-h"><ResponsiveContainer>
            <BarChart data={data.frequency} margin={{ left: -20 }}>
              <CartesianGrid stroke={chartStyle.grid} vertical={false} />
              <XAxis dataKey="label" {...chartStyle.axis} /><YAxis allowDecimals={false} {...chartStyle.axis} />
              <Tooltip {...chartStyle.tooltip} cursor={{ fill: 'rgba(140,135,180,.12)' }} />
              <Bar dataKey="workouts" fill="#ff6b81" radius={[8, 8, 0, 0]} />
            </BarChart></ResponsiveContainer></div>
        </div>
        <div className="card">
          <div className="card-head"><h2>By category</h2></div>
          <div className="chart chart-h"><ResponsiveContainer>
            <PieChart>
              <Pie data={data.categories.map((c) => ({ ...c, name: cap(c.name), key: c.name }))} dataKey="value" nameKey="name" innerRadius={55} outerRadius={90} paddingAngle={3} stroke="none">
                {data.categories.map((c) => <Cell key={c.name} fill={CATEGORY_COLORS[c.name]} />)}
              </Pie>
              <Tooltip {...chartStyle.tooltip} /><Legend />
            </PieChart></ResponsiveContainer></div>
        </div>
      </div>

      <div className="card">
        <div className="card-head">
          <h2>Exercise history</h2>
          {data.exerciseNames.length > 0 && <select className="input" style={{ width: 220 }} value={name} onChange={(e) => setEx(e.target.value)} aria-label="Exercise">{data.exerciseNames.map((n) => <option key={n}>{n}</option>)}</select>}
        </div>
        {data.exerciseNames.length === 0 ? <p className="muted small">Add exercises with weights to your workouts to track lifting progress.</p> : (
          <div className="chart chart-h"><ResponsiveContainer>
            <LineChart data={history} margin={{ left: -10, right: 10 }}>
              <CartesianGrid stroke={chartStyle.grid} vertical={false} />
              <XAxis dataKey="label" {...chartStyle.axis} />
              <YAxis yAxisId="l" {...chartStyle.axis} /><YAxis yAxisId="r" orientation="right" {...chartStyle.axis} />
              <Tooltip {...chartStyle.tooltip} /><Legend />
              <Line yAxisId="l" type="monotone" name={`Weight (${units.wLabel})`} dataKey="weight" stroke="#ff6b81" strokeWidth={3} dot={{ r: 4 }} />
              <Line yAxisId="r" type="monotone" name="Volume" dataKey="volume" stroke="#4fe0c0" strokeWidth={2.5} dot={{ r: 3 }} />
            </LineChart></ResponsiveContainer></div>
        )}
      </div>
    </div>
  );
}

function NutritionAnalytics() {
  const [days, setDays] = useState(14);
  const { data, loading } = useFetch('/analytics/nutrition', { days });
  const COLORS = ['#ff6b81', '#ffb84d', '#4fe0c0'];
  if (loading || !data) return <Spinner />;

  return (
    <div className="stack" style={{ gap: 20 }}>
      <div className="row between wrap">
        <div className="chips">{[7, 14, 30].map((d) => <button key={d} className={`chip ${days === d ? 'on' : ''}`} onClick={() => setDays(d)}>Last {d} days</button>)}</div>
      </div>
      {data.daysLogged === 0 ? (
        <div className="card"><Empty icon={BarChart3} title="No nutrition data in this range" text="Log some meals and your insights will show up here." /></div>
      ) : (
        <>
          <div className="grid g3">
            <div className="card stat"><div className="label muted">Average intake</div><div className="value num">{data.avgCalories}<small>kcal / day</small></div></div>
            <div className="card stat"><div className="label muted">Daily goal</div><div className="value num">{data.goal}<small>kcal</small></div></div>
            <div className="card stat"><div className="label muted">Days logged</div><div className="value num">{data.daysLogged}<small>of {days}</small></div></div>
          </div>
          <div className="card">
            <div className="card-head"><h2>Calorie trend</h2></div>
            <div className="chart chart-h"><ResponsiveContainer>
              <LineChart data={data.daily} margin={{ left: -15, right: 10 }}>
                <CartesianGrid stroke={chartStyle.grid} vertical={false} />
                <XAxis dataKey="label" {...chartStyle.axis} interval="preserveStartEnd" /><YAxis {...chartStyle.axis} />
                <Tooltip {...chartStyle.tooltip} />
                {data.goal > 0 && <ReferenceLine y={data.goal} stroke="#ffb84d" strokeDasharray="5 5" />}
                <Line type="monotone" dataKey="calories" stroke="#ff6b81" strokeWidth={3} dot={false} />
              </LineChart></ResponsiveContainer></div>
          </div>
          <div className="grid g2">
            <div className="card">
              <div className="card-head"><h2>Macronutrient split</h2></div>
              <div className="chart chart-h"><ResponsiveContainer>
                <PieChart>
                  <Pie data={data.macros} dataKey="value" nameKey="name" innerRadius={55} outerRadius={90} paddingAngle={3} stroke="none">
                    {data.macros.map((m, i) => <Cell key={m.name} fill={COLORS[i]} />)}
                  </Pie>
                  <Tooltip {...chartStyle.tooltip} formatter={(v) => `${v} g`} /><Legend />
                </PieChart></ResponsiveContainer></div>
            </div>
            <div className="card">
              <div className="card-head"><h2>Calories by meal</h2></div>
              <div className="chart chart-h"><ResponsiveContainer>
                <BarChart data={data.byMealType.map((m) => ({ ...m, name: cap(m.name) }))} margin={{ left: -15 }}>
                  <CartesianGrid stroke={chartStyle.grid} vertical={false} />
                  <XAxis dataKey="name" {...chartStyle.axis} /><YAxis {...chartStyle.axis} />
                  <Tooltip {...chartStyle.tooltip} cursor={{ fill: 'rgba(140,135,180,.12)' }} />
                  <Bar dataKey="value" name="kcal" fill="#8b7bff" radius={[8, 8, 0, 0]} />
                </BarChart></ResponsiveContainer></div>
            </div>
          </div>
          <div className="card">
            <div className="card-head"><h2>Daily macros (grams)</h2></div>
            <div className="chart chart-h"><ResponsiveContainer>
              <BarChart data={data.daily} margin={{ left: -15 }}>
                <CartesianGrid stroke={chartStyle.grid} vertical={false} />
                <XAxis dataKey="label" {...chartStyle.axis} interval="preserveStartEnd" /><YAxis {...chartStyle.axis} />
                <Tooltip {...chartStyle.tooltip} cursor={{ fill: 'rgba(140,135,180,.12)' }} /><Legend />
                <Bar dataKey="protein" stackId="m" fill="#ff6b81" name="Protein" />
                <Bar dataKey="carbs" stackId="m" fill="#ffb84d" name="Carbs" />
                <Bar dataKey="fat" stackId="m" fill="#4fe0c0" name="Fat" radius={[6, 6, 0, 0]} />
              </BarChart></ResponsiveContainer></div>
          </div>
        </>
      )}
    </div>
  );
}
