import { useState } from 'react';
import { Download, Dumbbell, FileSpreadsheet, FileText, Scale, Utensils } from 'lucide-react';
import { download, errMsg } from '../api';
import { useToast } from '../context/ToastContext';
import { PageHead } from '../components/ui';

const SETS = [
  { key: 'workouts', title: 'Workouts', text: 'Sessions, exercises, sets, reps and weights.', icon: Dumbbell, color: '#ff6b81' },
  { key: 'nutrition', title: 'Nutrition', text: 'Every food item with calories and macros.', icon: Utensils, color: '#ffb84d' },
  { key: 'progress', title: 'Progress', text: 'Weight, body fat, measurements and metrics.', icon: Scale, color: '#4fe0c0' }
];

export default function Reports() {
  const toast = useToast();
  const [range, setRange] = useState({ from: '', to: '' });
  const [busy, setBusy] = useState('');

  const go = async (key, fmt) => {
    setBusy(key + fmt);
    try {
      await download(`/export/${key}/${fmt}`, `pulse-${key}.${fmt}`, { from: range.from || undefined, to: range.to || undefined });
      toast(`${fmt.toUpperCase()} downloaded`);
    } catch (e) {
      toast('Export failed. Please try again.', 'error');
    } finally { setBusy(''); }
  };

  return (
    <>
      <PageHead title="Reports" text="Download your data as a CSV spreadsheet or a printable PDF." />
      <div className="card" style={{ marginBottom: 20 }}>
        <div className="form-grid" style={{ maxWidth: 520 }}>
          <div className="field"><label>From</label><input type="date" className="input" value={range.from} onChange={(e) => setRange({ ...range, from: e.target.value })} /></div>
          <div className="field"><label>To</label><input type="date" className="input" value={range.to} onChange={(e) => setRange({ ...range, to: e.target.value })} /></div>
        </div>
        <p className="small muted" style={{ marginTop: 10 }}>Leave both empty to export everything.</p>
      </div>
      <div className="grid g3">
        {SETS.map((s) => (
          <div className="card stack" key={s.key}>
            <div className="cat-dot" style={{ background: `${s.color}26`, color: s.color }}><s.icon size={20} /></div>
            <div><h3>{s.title}</h3><p className="small muted">{s.text}</p></div>
            <div className="row">
              <button className="btn btn-sm" onClick={() => go(s.key, 'csv')} disabled={!!busy}><FileSpreadsheet size={15} /> {busy === s.key + 'csv' ? '...' : 'CSV'}</button>
              <button className="btn btn-sm" onClick={() => go(s.key, 'pdf')} disabled={!!busy}><FileText size={15} /> {busy === s.key + 'pdf' ? '...' : 'PDF'}</button>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
