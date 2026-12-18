import { Link, useNavigate } from 'react-router-dom';
import { Area, AreaChart, CartesianGrid, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Dumbbell, Flame, Plus, Scale, Timer, Utensils, Zap } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { CATEGORY_COLORS, cap, fmtDate, sumItems, useFetch, useUnits } from '../utils/helpers';
import { Empty, Rings, Spinner, chartStyle } from '../components/ui';

const greeting = () => {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
};

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const units = useUnits();
  const { data, loading } = useFetch('/dashboard');
  if (loading || !data) return <Spinner />;
  const s = data.stats;

  const woPct = s.weeklyGoal ? s.workoutsThisWeek / s.weeklyGoal : 0;
  const calPct = s.calorieGoal ? s.caloriesToday / s.calorieGoal : 0;
  const minPct = s.minutesThisWeek / 150;

  const subtitle =
    s.weeklyGoal && s.workoutsThisWeek >= s.weeklyGoal
      ? `Weekly goal reached: ${s.workoutsThisWeek} workouts done. Keep the momentum.`
      : `${s.workoutsThisWeek} of ${s.weeklyGoal} workouts done this week.`;

  return (
    <div className="stack" style={{ gap: 20 }}>
      <div className="card hero">
        <div>
          <h1>{greeting()}, {user.name.split(' ')[0]}</h1>
          <p className="muted" style={{ maxWidth: 420 }}>{subtitle}</p>
          <div className="row wrap mt">
            <button className="btn btn-primary" onClick={() => navigate('/workouts?new=1')}><Plus size={18} /> Log workout</button>
            <button className="btn" onClick={() => navigate('/nutrition?new=1')}><Utensils size={18} /> Log meal</button>
          </div>
        </div>
        <div className="rings-wrap">
          <Rings
            rings={[
              { label: 'Workouts', value: woPct, color: '#ff6b81' },
              { label: 'Calories', value: calPct, color: '#ffb84d' },
              { label: 'Minutes', value: minPct, color: '#4fe0c0' }
            ]}
          />
          <div className="ring-legend">
            <div><i style={{ background: '#ff6b81' }} /><span><b>{s.workoutsThisWeek}/{s.weeklyGoal}</b>workouts</span></div>
            <div><i style={{ background: '#ffb84d' }} /><span><b>{Math.round(s.caloriesToday)}</b>of {s.calorieGoal} kcal</span></div>
            <div><i style={{ background: '#4fe0c0' }} /><span><b>{s.minutesThisWeek}/150</b>active minutes</span></div>
          </div>
        </div>
      </div>

      <div className="grid g4">
        <div className="card stat">
          <div className="icon" style={{ background: 'rgba(255,184,77,.16)', color: 'var(--amber)' }}><Flame size={22} /></div>
          <div className="value num">{s.streak}<small>{s.streak === 1 ? 'day' : 'days'}</small></div>
          <div className="label muted">Workout streak</div>
        </div>
        <div className="card stat">
          <div className="icon" style={{ background: 'rgba(79,224,192,.16)', color: 'var(--mint)' }}><Timer size={22} /></div>
          <div className="value num">{s.minutesThisWeek}<small>min</small></div>
          <div className="label muted">Active this week</div>
        </div>
        <div className="card stat">
          <div className="icon" style={{ background: 'rgba(139,123,255,.18)', color: 'var(--violet)' }}><Zap size={22} /></div>
          <div className="value num">{Math.round(s.proteinToday)}<small>g protein</small></div>
          <div className="label muted">Eaten today</div>
        </div>
        <div className="card stat">
          <div className="icon" style={{ background: 'rgba(255,107,129,.16)', color: 'var(--coral)' }}><Scale size={22} /></div>
          <div className="value num">
            {s.latestWeight !== null ? units.w(s.latestWeight) : '--'}<small>{units.wLabel}</small>
          </div>
          <div className="label muted">
            {s.weightChange !== null ? `${s.weightChange > 0 ? '+' : ''}${units.w(s.weightChange)} ${units.wLabel} since last check-in` : 'Latest weight'}
          </div>
        </div>
      </div>

      <div className="grid g-main">
        <div className="card">
          <div className="card-head">
            <h2>Calories this week</h2>
            <Link to="/analytics" className="small muted">See analytics</Link>
          </div>
          <div className="chart chart-h">
            <ResponsiveContainer>
              <AreaChart data={data.weeklyCalories} margin={{ left: -18, right: 8, top: 10 }}>
                <defs>
                  <linearGradient id="cal" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#ff6b81" stopOpacity={0.5} />
                    <stop offset="100%" stopColor="#ff6b81" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke={chartStyle.grid} vertical={false} />
                <XAxis dataKey="label" {...chartStyle.axis} />
                <YAxis {...chartStyle.axis} />
                <Tooltip {...chartStyle.tooltip} />
                {s.calorieGoal > 0 && <ReferenceLine y={s.calorieGoal} stroke="#ffb84d" strokeDasharray="5 5" />}
                <Area type="monotone" dataKey="calories" stroke="#ff6b81" strokeWidth={3} fill="url(#cal)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <div className="card-head">
            <h2>Recent workouts</h2>
            <Link to="/workouts" className="small muted">View all</Link>
          </div>
          {data.recentWorkouts.length === 0 ? (
            <Empty icon={Dumbbell} title="No workouts yet" text="Log your first session to see it here." />
          ) : (
            <div className="list">
              {data.recentWorkouts.map((w) => (
                <div className="list-item" key={w._id}>
                  <div className="cat-dot" style={{ background: `${CATEGORY_COLORS[w.category]}26`, color: CATEGORY_COLORS[w.category] }}>
                    <Dumbbell size={19} />
                  </div>
                  <div className="grow">
                    <div className="title">{w.title}</div>
                    <div className="small muted">{cap(w.category)} - {fmtDate(w.date)} - {w.duration} min</div>
                  </div>
                  <span className="badge" style={w.completed ? { background: 'rgba(79,224,192,.16)', color: 'var(--mint)' } : {}}>
                    {w.completed ? 'Done' : 'Planned'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="grid g2">
        <div className="card">
          <div className="card-head">
            <h2>Latest meals</h2>
            <Link to="/nutrition" className="small muted">Open nutrition</Link>
          </div>
          {data.recentMeals.length === 0 ? (
            <Empty icon={Utensils} title="Nothing logged" text="Add what you ate to track calories and macros." />
          ) : (
            <div className="list">
              {data.recentMeals.map((m) => (
                <div className="list-item" key={m._id}>
                  <div className="cat-dot" style={{ background: 'rgba(255,184,77,.16)', color: 'var(--amber)' }}><Utensils size={19} /></div>
                  <div className="grow">
                    <div className="title">{cap(m.mealType)}</div>
                    <div className="small muted" style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {m.items.map((i) => i.name).join(', ')}
                    </div>
                  </div>
                  <div className="num">{Math.round(sumItems([m], 'calories'))} <span className="small muted">kcal</span></div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card">
          <div className="card-head"><h2>Today's macros</h2></div>
          {[
            ['Protein', s.proteinToday, 150, '#ff6b81'],
            ['Carbs', s.carbsToday, 300, '#ffb84d'],
            ['Fat', s.fatToday, 80, '#4fe0c0']
          ].map(([name, val, target, color]) => (
            <div key={name} style={{ marginBottom: 18 }}>
              <div className="row between small" style={{ marginBottom: 6 }}>
                <b>{name}</b>
                <span className="muted">{Math.round(val)} / {target} g</span>
              </div>
              <div className="bar"><i style={{ width: `${Math.min(100, (val / target) * 100)}%`, background: color }} /></div>
            </div>
          ))}
          <p className="small muted">Macro targets are general guides. Adjust your calorie goal anytime in your profile.</p>
        </div>
      </div>
    </div>
  );
}
