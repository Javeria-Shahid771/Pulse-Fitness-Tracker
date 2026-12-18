import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Check, Dumbbell, Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import api, { errMsg } from '../api';
import { useToast } from '../context/ToastContext';
import { Empty, Modal, PageHead, Spinner } from '../components/ui';
import { CATEGORY_COLORS, cap, fmtDate, todayStr, toInputDate, useDebounce, useFetch, useUnits } from '../utils/helpers';

const CATS = ['strength', 'cardio', 'hiit', 'flexibility', 'sports', 'other'];
const blankEx = () => ({ name: '', sets: '', reps: '', weight: '', notes: '' });

export default function Workouts() {
  const toast = useToast();
  const units = useUnits();
  const [params, setParams] = useSearchParams();
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('all');
  const [status, setStatus] = useState('all');
  const [tag, setTag] = useState('');
  const dq = useDebounce(q);
  const { data, loading, reload } = useFetch('/workouts', { q: dq, category: cat, completed: status === 'all' ? undefined : status });
  const [editing, setEditing] = useState(null); // null | 'new' | workout

  useEffect(() => {
    if (params.get('new')) {
      setEditing('new');
      setParams({}, { replace: true });
    }
  }, [params, setParams]);

  const allTags = useMemo(() => [...new Set((data || []).flatMap((w) => w.tags))].slice(0, 14), [data]);
  const list = (data || []).filter((w) => !tag || w.tags.includes(tag));

  const toggleDone = async (w) => {
    try {
      await api.put(`/workouts/${w._id}`, { completed: !w.completed });
      if (!w.completed) window.dispatchEvent(new Event('notifs:changed'));
      toast(w.completed ? 'Marked as planned' : 'Workout completed');
      reload();
    } catch (e) { toast(errMsg(e), 'error'); }
  };
  const remove = async (w) => {
    if (!window.confirm(`Delete "${w.title}"?`)) return;
    try { await api.delete(`/workouts/${w._id}`); toast('Workout deleted'); reload(); } catch (e) { toast(errMsg(e), 'error'); }
  };

  return (
    <>
      <PageHead title="Workouts" text="Build routines, log your sets and tick them off.">
        <button className="btn btn-primary" onClick={() => setEditing('new')}><Plus size={18} /> New workout</button>
      </PageHead>

      <div className="stack" style={{ marginBottom: 22 }}>
        <div className="row wrap">
          <div className="search-box" style={{ maxWidth: 360 }}>
            <Search size={17} />
            <input className="input" placeholder="Search title, exercise or tag" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          <select className="input" style={{ width: 150 }} value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Status filter">
            <option value="all">All status</option>
            <option value="true">Completed</option>
            <option value="false">Planned</option>
          </select>
        </div>
        <div className="chips">
          {['all', ...CATS].map((c) => (
            <button key={c} className={`chip ${cat === c ? 'on' : ''}`} onClick={() => setCat(c)}>{cap(c)}</button>
          ))}
        </div>
        {allTags.length > 0 && (
          <div className="chips">
            {allTags.map((t) => (
              <button key={t} className={`chip ${tag === t ? 'on' : ''}`} onClick={() => setTag(tag === t ? '' : t)}>#{t}</button>
            ))}
          </div>
        )}
      </div>

      {loading ? <Spinner /> : list.length === 0 ? (
        <div className="card">
          <Empty icon={Dumbbell} title="No workouts found" text="Create a routine or change your filters."
            action={<button className="btn btn-primary" onClick={() => setEditing('new')}><Plus size={16} /> New workout</button>} />
        </div>
      ) : (
        <div className="grid cards-auto">
          {list.map((w) => (
            <div key={w._id} className={`card workout-card ${w.completed ? 'done' : ''}`} style={{ '--accent': CATEGORY_COLORS[w.category] }}>
              <div className="row between" style={{ alignItems: 'flex-start' }}>
                <div>
                  <div className="title" style={{ fontSize: '1.05rem' }}>{w.title}</div>
                  <div className="small muted">{fmtDate(w.date, { weekday: 'short', month: 'short', day: 'numeric' })} - {w.duration} min</div>
                </div>
                <button className={`check-btn ${w.completed ? 'on' : ''}`} onClick={() => toggleDone(w)} aria-label={w.completed ? 'Mark planned' : 'Mark complete'} title={w.completed ? 'Completed' : 'Mark complete'}>
                  <Check size={16} />
                </button>
              </div>
              <div className="row wrap" style={{ gap: 8 }}>
                <span className="badge" style={{ background: `${CATEGORY_COLORS[w.category]}26`, color: CATEGORY_COLORS[w.category] }}>{cap(w.category)}</span>
                {w.tags.map((t) => <span key={t} className="tag">{t}</span>)}
              </div>
              <div>
                {w.exercises.slice(0, 4).map((e, i) => (
                  <div className="ex-line" key={i}>
                    <span>{e.name}</span>
                    <span className="muted">{e.sets}x{e.reps}{e.weight ? ` @ ${units.w(e.weight)}${units.wLabel}` : ''}</span>
                  </div>
                ))}
                {w.exercises.length > 4 && <div className="small muted" style={{ paddingTop: 6 }}>+{w.exercises.length - 4} more exercises</div>}
                {w.exercises.length === 0 && <div className="small muted">No exercises added.</div>}
              </div>
              {w.notes && <p className="small muted">{w.notes}</p>}
              <div className="row" style={{ justifyContent: 'flex-end', marginTop: 'auto' }}>
                <button className="icon-btn" onClick={() => setEditing(w)} aria-label="Edit"><Pencil size={16} /></button>
                <button className="icon-btn danger" onClick={() => remove(w)} aria-label="Delete"><Trash2 size={16} /></button>
              </div>
            </div>
          ))}
        </div>
      )}

      {editing && <WorkoutForm workout={editing === 'new' ? null : editing} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); reload(); }} />}
    </>
  );
}

function WorkoutForm({ workout, onClose, onSaved }) {
  const toast = useToast();
  const units = useUnits();
  const [f, setF] = useState(() => ({
    title: workout?.title || '',
    category: workout?.category || 'strength',
    date: workout ? toInputDate(workout.date) : todayStr(),
    duration: workout?.duration ?? 45,
    tags: workout?.tags?.join(', ') || '',
    notes: workout?.notes || '',
    completed: workout?.completed || false,
    exercises: workout?.exercises?.length
      ? workout.exercises.map((e) => ({ ...e, weight: e.weight ? units.w(e.weight) : '' }))
      : [blankEx()]
  }));
  const [busy, setBusy] = useState(false);
  const setEx = (i, k, v) => setF({ ...f, exercises: f.exercises.map((e, j) => (j === i ? { ...e, [k]: v } : e)) });

  const save = async () => {
    if (!f.title.trim()) return toast('Give your workout a title', 'error');
    setBusy(true);
    const body = {
      title: f.title, category: f.category, date: new Date(f.date + 'T12:00:00').toISOString(), duration: Number(f.duration) || 0,
      notes: f.notes, completed: f.completed,
      tags: f.tags.split(',').map((t) => t.trim().replace(/^#/, '')).filter(Boolean),
      exercises: f.exercises.filter((e) => e.name.trim()).map((e) => ({
        name: e.name, sets: Number(e.sets) || 0, reps: Number(e.reps) || 0, weight: units.toKg(Number(e.weight) || 0) || 0, notes: e.notes
      }))
    };
    try {
      if (workout) await api.put(`/workouts/${workout._id}`, body); else await api.post('/workouts', body);
      if (body.completed) window.dispatchEvent(new Event('notifs:changed'));
      toast(workout ? 'Workout updated' : 'Workout created');
      onSaved();
    } catch (e) { toast(errMsg(e), 'error'); setBusy(false); }
  };

  return (
    <Modal title={workout ? 'Edit workout' : 'New workout'} onClose={onClose} wide
      footer={<><button className="btn" onClick={onClose}>Cancel</button><button className="btn btn-primary" onClick={save} disabled={busy}>{busy ? 'Saving...' : 'Save workout'}</button></>}>
      <div className="form-grid">
        <div className="field full"><label>Title</label><input className="input" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} placeholder="Push day, 5K run, Morning yoga" autoFocus /></div>
        <div className="field"><label>Category</label>
          <select className="input" value={f.category} onChange={(e) => setF({ ...f, category: e.target.value })}>{CATS.map((c) => <option key={c} value={c}>{cap(c)}</option>)}</select></div>
        <div className="field"><label>Date</label><input type="date" className="input" value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} /></div>
        <div className="field"><label>Duration (minutes)</label><input type="number" min="0" className="input" value={f.duration} onChange={(e) => setF({ ...f, duration: e.target.value })} /></div>
        <div className="field"><label>Tags (comma separated)</label><input className="input" value={f.tags} onChange={(e) => setF({ ...f, tags: e.target.value })} placeholder="chest, gym, heavy" /></div>
      </div>

      <div className="row between" style={{ margin: '22px 0 10px' }}>
        <h3>Exercises</h3>
        <button className="btn btn-sm" onClick={() => setF({ ...f, exercises: [...f.exercises, blankEx()] })}><Plus size={14} /> Add exercise</button>
      </div>
      <div className="stack" style={{ gap: 10 }}>
        {f.exercises.map((e, i) => (
          <div key={i} className="sub-row" style={{ gridTemplateColumns: 'minmax(0,2fr) repeat(3, minmax(0,.8fr)) auto' }}>
            <input className="input" placeholder="Exercise name" value={e.name} onChange={(x) => setEx(i, 'name', x.target.value)} />
            <input type="number" min="0" className="input" placeholder="Sets" value={e.sets} onChange={(x) => setEx(i, 'sets', x.target.value)} />
            <input type="number" min="0" className="input" placeholder="Reps" value={e.reps} onChange={(x) => setEx(i, 'reps', x.target.value)} />
            <input type="number" min="0" step="0.5" className="input" placeholder={units.wLabel} value={e.weight} onChange={(x) => setEx(i, 'weight', x.target.value)} />
            <button className="icon-btn danger" onClick={() => setF({ ...f, exercises: f.exercises.filter((_, j) => j !== i) })} aria-label="Remove exercise"><X size={16} /></button>
          </div>
        ))}
      </div>

      <div className="field" style={{ marginTop: 18 }}><label>Notes</label><textarea className="input" value={f.notes} onChange={(e) => setF({ ...f, notes: e.target.value })} placeholder="How did it feel? Anything to remember next time?" /></div>
      <label className="row" style={{ marginTop: 14, cursor: 'pointer' }}>
        <input type="checkbox" checked={f.completed} onChange={(e) => setF({ ...f, completed: e.target.checked })} /> <span className="small">Mark as completed</span>
      </label>
    </Modal>
  );
}
