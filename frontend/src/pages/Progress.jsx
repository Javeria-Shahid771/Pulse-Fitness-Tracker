import { useMemo, useState } from 'react';
import { CartesianGrid, Legend, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Pencil, Plus, Scale, Trash2, TrendingDown, TrendingUp, X } from 'lucide-react';
import api, { errMsg } from '../api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Empty, Modal, PageHead, Spinner, chartStyle } from '../components/ui';
import { fmtDate, todayStr, toInputDate, useFetch, useUnits } from '../utils/helpers';

const M = ['chest', 'waist', 'hips', 'arms', 'thighs'];
const MCOLORS = { chest: '#ff6b81', waist: '#ffb84d', hips: '#4fe0c0', arms: '#8b7bff', thighs: '#5ab0ff' };

export default function Progress() {
  const { user } = useAuth();
  const units = useUnits();
  const toast = useToast();
  const { data, loading, reload } = useFetch('/progress');
  const [editing, setEditing] = useState(null);
  const [metric, setMetric] = useState('');

  const entries = data || [];
  const withWeight = entries.filter((e) => e.weight);
  const first = withWeight[0];
  const last = withWeight[withWeight.length - 1];
  const change = first && last ? last.weight - first.weight : null;
  const target = user.goals?.targetWeight;

  const weightData = withWeight.map((e) => ({ label: fmtDate(e.date), weight: units.w(e.weight) }));
  const bodyData = entries.filter((e) => M.some((m) => e.measurements?.[m])).map((e) => {
    const row = { label: fmtDate(e.date) };
    M.forEach((m) => { if (e.measurements?.[m]) row[m] = units.l(e.measurements[m]); });
    return row;
  });
  const metricNames = useMemo(() => [...new Set(entries.flatMap((e) => (e.metrics || []).map((m) => m.name)))], [entries]);
  const activeMetric = metric || metricNames[0] || '';
  const metricData = entries.flatMap((e) => (e.metrics || []).filter((m) => m.name === activeMetric).map((m) => ({ label: fmtDate(e.date), value: m.value, unit: m.unit })));

  const remove = async (e) => {
    if (!window.confirm('Delete this check-in?')) return;
    try { await api.delete(`/progress/${e._id}`); toast('Check-in deleted'); reload(); } catch (x) { toast(errMsg(x), 'error'); }
  };

  if (loading) return <Spinner />;

  return (
    <>
      <PageHead title="Progress" text="Weight, measurements and personal bests over time.">
        <button className="btn btn-primary" onClick={() => setEditing({})}><Plus size={18} /> New check-in</button>
      </PageHead>

      {entries.length === 0 ? (
        <div className="card"><Empty icon={Scale} title="No check-ins yet" text="Record your weight, measurements or a personal best to start your charts."
          action={<button className="btn btn-primary" onClick={() => setEditing({})}><Plus size={16} /> New check-in</button>} /></div>
      ) : (
        <div className="stack" style={{ gap: 20 }}>
          <div className="grid g3">
            <div className="card stat"><div className="label muted">Current weight</div>
              <div className="value num">{last ? units.w(last.weight) : '--'}<small>{units.wLabel}</small></div></div>
            <div className="card stat"><div className="label muted">Change since first check-in</div>
              <div className="value num row" style={{ gap: 8, color: change === null ? undefined : change <= 0 ? 'var(--mint)' : 'var(--amber)' }}>
                {change !== null && (change <= 0 ? <TrendingDown size={26} /> : <TrendingUp size={26} />)}
                {change !== null ? `${change > 0 ? '+' : ''}${units.w(change)}` : '--'}<small>{units.wLabel}</small></div></div>
            <div className="card stat"><div className="label muted">Target weight</div>
              <div className="value num">{target ? units.w(target) : '--'}<small>{units.wLabel}</small></div>
              {target && last && <div className="small muted">{units.w(Math.abs(last.weight - target))} {units.wLabel} {last.weight > target ? 'to lose' : last.weight < target ? 'to gain' : 'away'}</div>}</div>
          </div>

          <div className="card">
            <div className="card-head"><h2>Weight</h2></div>
            {weightData.length < 2 ? <p className="muted small">Add at least two weigh-ins to see your trend.</p> : (
              <div className="chart chart-h"><ResponsiveContainer>
                <LineChart data={weightData} margin={{ left: -10, right: 10 }}>
                  <CartesianGrid stroke={chartStyle.grid} vertical={false} />
                  <XAxis dataKey="label" {...chartStyle.axis} /><YAxis domain={['dataMin - 2', 'dataMax + 2']} {...chartStyle.axis} />
                  <Tooltip {...chartStyle.tooltip} formatter={(v) => [`${v} ${units.wLabel}`, 'Weight']} />
                  {target && <ReferenceLine y={units.w(target)} stroke="#4fe0c0" strokeDasharray="5 5" label={{ value: 'Target', fill: '#4fe0c0', fontSize: 11, position: 'insideTopRight' }} />}
                  <Line type="monotone" dataKey="weight" stroke="#ff6b81" strokeWidth={3} dot={{ r: 4, fill: '#ff6b81' }} />
                </LineChart></ResponsiveContainer></div>
            )}
          </div>

          <div className="grid g2">
            <div className="card">
              <div className="card-head"><h2>Body measurements ({units.lLabel})</h2></div>
              {bodyData.length < 1 ? <p className="muted small">No measurements recorded yet.</p> : (
                <div className="chart chart-h"><ResponsiveContainer>
                  <LineChart data={bodyData} margin={{ left: -10, right: 10 }}>
                    <CartesianGrid stroke={chartStyle.grid} vertical={false} />
                    <XAxis dataKey="label" {...chartStyle.axis} /><YAxis domain={['dataMin - 3', 'dataMax + 3']} {...chartStyle.axis} />
                    <Tooltip {...chartStyle.tooltip} /><Legend />
                    {M.map((m) => <Line key={m} type="monotone" dataKey={m} stroke={MCOLORS[m]} strokeWidth={2.5} dot={{ r: 3 }} connectNulls />)}
                  </LineChart></ResponsiveContainer></div>
              )}
            </div>
            <div className="card">
              <div className="card-head"><h2>Performance</h2>
                {metricNames.length > 0 && <select className="input" style={{ width: 170 }} value={activeMetric} onChange={(e) => setMetric(e.target.value)} aria-label="Metric">{metricNames.map((n) => <option key={n}>{n}</option>)}</select>}
              </div>
              {metricNames.length === 0 ? <p className="muted small">Track metrics like "5K time" or "Bench press 1RM" in a check-in to chart them here.</p> : (
                <div className="chart chart-h"><ResponsiveContainer>
                  <LineChart data={metricData} margin={{ left: -10, right: 10 }}>
                    <CartesianGrid stroke={chartStyle.grid} vertical={false} />
                    <XAxis dataKey="label" {...chartStyle.axis} /><YAxis {...chartStyle.axis} domain={['auto', 'auto']} />
                    <Tooltip {...chartStyle.tooltip} formatter={(v, n, p) => [`${v} ${p.payload.unit || ''}`, activeMetric]} />
                    <Line type="monotone" dataKey="value" stroke="#8b7bff" strokeWidth={3} dot={{ r: 4 }} />
                  </LineChart></ResponsiveContainer></div>
              )}
            </div>
          </div>

          <div className="card">
            <div className="card-head"><h2>History</h2></div>
            <div className="table-wrap"><table>
              <thead><tr><th>Date</th><th>Weight</th><th>Body fat</th><th>Waist</th><th>Metrics</th><th /></tr></thead>
              <tbody>{[...entries].reverse().map((e) => (
                <tr key={e._id}>
                  <td>{fmtDate(e.date, { year: 'numeric', month: 'short', day: 'numeric' })}</td>
                  <td>{e.weight ? `${units.w(e.weight)} ${units.wLabel}` : '-'}</td>
                  <td>{e.bodyFat ? `${e.bodyFat}%` : '-'}</td>
                  <td>{e.measurements?.waist ? `${units.l(e.measurements.waist)} ${units.lLabel}` : '-'}</td>
                  <td className="muted">{(e.metrics || []).map((m) => `${m.name}: ${m.value}${m.unit ? ' ' + m.unit : ''}`).join(', ') || '-'}</td>
                  <td style={{ textAlign: 'right' }}>
                    <button className="icon-btn" onClick={() => setEditing(e)} aria-label="Edit"><Pencil size={15} /></button>{' '}
                    <button className="icon-btn danger" onClick={() => remove(e)} aria-label="Delete"><Trash2 size={15} /></button>
                  </td>
                </tr>))}</tbody>
            </table></div>
          </div>
        </div>
      )}

      {editing && <ProgressForm entry={editing} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); reload(); }} />}
    </>
  );
}

function ProgressForm({ entry, onClose, onSaved }) {
  const toast = useToast();
  const units = useUnits();
  const isEdit = !!entry._id;
  const [f, setF] = useState({
    date: entry.date ? toInputDate(entry.date) : todayStr(),
    weight: entry.weight ? units.w(entry.weight) : '',
    bodyFat: entry.bodyFat ?? '',
    measurements: Object.fromEntries(M.map((m) => [m, entry.measurements?.[m] ? units.l(entry.measurements[m]) : ''])),
    metrics: entry.metrics?.length ? entry.metrics : [],
    notes: entry.notes || ''
  });
  const [busy, setBusy] = useState(false);

  const save = async () => {
    const measurements = {};
    M.forEach((m) => { if (f.measurements[m] !== '') measurements[m] = units.toCm(Number(f.measurements[m])); });
    const metrics = f.metrics.filter((m) => m.name?.trim() && m.value !== '').map((m) => ({ name: m.name.trim(), value: Number(m.value), unit: m.unit || '' }));
    const body = { date: new Date(f.date + 'T12:00:00').toISOString(), notes: f.notes, measurements, metrics, weight: f.weight !== '' ? units.toKg(Number(f.weight)) : undefined, bodyFat: f.bodyFat !== '' ? Number(f.bodyFat) : undefined };
    if (!body.weight && !body.bodyFat && !Object.keys(measurements).length && !metrics.length) return toast('Enter at least one value', 'error');
    setBusy(true);
    try {
      if (isEdit) await api.put(`/progress/${entry._id}`, body); else await api.post('/progress', body);
      toast('Check-in saved'); onSaved();
    } catch (e) { toast(errMsg(e), 'error'); setBusy(false); }
  };
  const setMetric = (i, k, v) => setF({ ...f, metrics: f.metrics.map((m, j) => (j === i ? { ...m, [k]: v } : m)) });

  return (
    <Modal title={isEdit ? 'Edit check-in' : 'New check-in'} onClose={onClose} wide
      footer={<><button className="btn" onClick={onClose}>Cancel</button><button className="btn btn-primary" onClick={save} disabled={busy}>{busy ? 'Saving...' : 'Save check-in'}</button></>}>
      <div className="form-grid three">
        <div className="field"><label>Date</label><input type="date" className="input" value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} /></div>
        <div className="field"><label>Weight ({units.wLabel})</label><input type="number" step="0.1" className="input" value={f.weight} onChange={(e) => setF({ ...f, weight: e.target.value })} /></div>
        <div className="field"><label>Body fat (%)</label><input type="number" step="0.1" className="input" value={f.bodyFat} onChange={(e) => setF({ ...f, bodyFat: e.target.value })} /></div>
      </div>
      <h3 style={{ margin: '22px 0 10px' }}>Measurements ({units.lLabel})</h3>
      <div className="form-grid three">
        {M.map((m) => (
          <div className="field" key={m}><label style={{ textTransform: 'capitalize' }}>{m}</label>
            <input type="number" step="0.1" className="input" value={f.measurements[m]} onChange={(e) => setF({ ...f, measurements: { ...f.measurements, [m]: e.target.value } })} /></div>
        ))}
      </div>
      <div className="row between" style={{ margin: '22px 0 10px' }}>
        <h3>Performance metrics</h3>
        <button className="btn btn-sm" onClick={() => setF({ ...f, metrics: [...f.metrics, { name: '', value: '', unit: '' }] })}><Plus size={14} /> Add metric</button>
      </div>
      <div className="stack" style={{ gap: 10 }}>
        {f.metrics.map((m, i) => (
          <div key={i} className="sub-row" style={{ gridTemplateColumns: 'minmax(0,2fr) minmax(0,1fr) minmax(0,1fr) auto' }}>
            <input className="input" placeholder="e.g. 5K run time" value={m.name} onChange={(e) => setMetric(i, 'name', e.target.value)} />
            <input type="number" step="any" className="input" placeholder="Value" value={m.value} onChange={(e) => setMetric(i, 'value', e.target.value)} />
            <input className="input" placeholder="Unit" value={m.unit} onChange={(e) => setMetric(i, 'unit', e.target.value)} />
            <button className="icon-btn danger" onClick={() => setF({ ...f, metrics: f.metrics.filter((_, j) => j !== i) })} aria-label="Remove metric"><X size={16} /></button>
          </div>
        ))}
        {f.metrics.length === 0 && <p className="small muted">Optional. Track run times, lift maxes or anything else you want to improve.</p>}
      </div>
      <div className="field" style={{ marginTop: 16 }}><label>Notes</label><textarea className="input" value={f.notes} onChange={(e) => setF({ ...f, notes: e.target.value })} /></div>
    </Modal>
  );
}
