import { useState } from 'react';
import { AlarmClock, Dumbbell, Pencil, Plus, Target, Trash2, Utensils } from 'lucide-react';
import api, { errMsg } from '../api';
import { useToast } from '../context/ToastContext';
import { Empty, Modal, PageHead, Spinner, Switch } from '../components/ui';
import { cap, useFetch } from '../utils/helpers';

const DAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
const TYPE = { workout: [Dumbbell, '#ff6b81'], meal: [Utensils, '#ffb84d'], goal: [Target, '#4fe0c0'] };
const to12 = (t) => { const [h, m] = t.split(':').map(Number); return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h >= 12 ? 'PM' : 'AM'}`; };

export default function Reminders() {
  const toast = useToast();
  const { data, loading, reload } = useFetch('/reminders');
  const [editing, setEditing] = useState(null);
  const changed = () => { window.dispatchEvent(new Event('reminders:changed')); reload(); };

  const toggle = async (r, active) => { await api.put(`/reminders/${r._id}`, { active }).catch((e) => toast(errMsg(e), 'error')); changed(); };
  const remove = async (r) => {
    if (!window.confirm(`Delete "${r.title}"?`)) return;
    await api.delete(`/reminders/${r._id}`); toast('Reminder deleted'); changed();
  };

  if (loading) return <Spinner />;
  const list = data || [];
  return (
    <>
      <PageHead title="Reminders" text="Get a nudge for workouts, meals and goals while Pulse is open.">
        <button className="btn btn-primary" onClick={() => setEditing({})}><Plus size={18} /> New reminder</button>
      </PageHead>
      {list.length === 0 ? (
        <div className="card"><Empty icon={AlarmClock} title="No reminders yet" text="Set a time and we'll alert you when it's due."
          action={<button className="btn btn-primary" onClick={() => setEditing({})}><Plus size={16} /> New reminder</button>} /></div>
      ) : (
        <div className="grid cards-auto">
          {list.map((r) => {
            const [Icon, color] = TYPE[r.type];
            return (
              <div className="card stack" key={r._id} style={{ opacity: r.active ? 1 : 0.6 }}>
                <div className="row between">
                  <div className="cat-dot" style={{ background: `${color}26`, color }}><Icon size={19} /></div>
                  <Switch checked={r.active} onChange={(v) => toggle(r, v)} label="Enable reminder" />
                </div>
                <div><div className="num" style={{ fontSize: '1.7rem' }}>{to12(r.time)}</div><div className="title">{r.title}</div><div className="small muted">{cap(r.type)}</div></div>
                <div className="row" style={{ gap: 6 }}>
                  {DAYS.map((d, i) => {
                    const on = !r.days?.length || r.days.includes(i);
                    return <span key={i} className="badge" style={{ width: 28, height: 28, justifyContent: 'center', padding: 0, background: on ? color : undefined, color: on ? '#14102a' : 'var(--muted)' }}>{d}</span>;
                  })}
                </div>
                <div className="row" style={{ justifyContent: 'flex-end' }}>
                  <button className="icon-btn" onClick={() => setEditing(r)} aria-label="Edit"><Pencil size={15} /></button>
                  <button className="icon-btn danger" onClick={() => remove(r)} aria-label="Delete"><Trash2 size={15} /></button>
                </div>
              </div>
            );
          })}
        </div>
      )}
      {editing && <ReminderForm reminder={editing} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); changed(); }} />}
    </>
  );
}

function ReminderForm({ reminder, onClose, onSaved }) {
  const toast = useToast();
  const [f, setF] = useState({ title: reminder.title || '', type: reminder.type || 'workout', time: reminder.time || '18:00', days: reminder.days || [] });
  const toggleDay = (i) => setF({ ...f, days: f.days.includes(i) ? f.days.filter((d) => d !== i) : [...f.days, i] });
  const save = async () => {
    if (!f.title.trim()) return toast('Add a title', 'error');
    try {
      if (reminder._id) await api.put(`/reminders/${reminder._id}`, f); else await api.post('/reminders', f);
      toast('Reminder saved'); onSaved();
    } catch (e) { toast(errMsg(e), 'error'); }
  };
  return (
    <Modal title={reminder._id ? 'Edit reminder' : 'New reminder'} onClose={onClose}
      footer={<><button className="btn" onClick={onClose}>Cancel</button><button className="btn btn-primary" onClick={save}>Save reminder</button></>}>
      <div className="form-grid">
        <div className="field full"><label>Title</label><input className="input" autoFocus value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} placeholder="Leg day at the gym" /></div>
        <div className="field"><label>Type</label><select className="input" value={f.type} onChange={(e) => setF({ ...f, type: e.target.value })}><option value="workout">Workout</option><option value="meal">Meal time</option><option value="goal">Goal check-in</option></select></div>
        <div className="field"><label>Time</label><input type="time" className="input" value={f.time} onChange={(e) => setF({ ...f, time: e.target.value })} /></div>
        <div className="field full"><label>Repeat on (leave empty for every day)</label>
          <div className="row" style={{ gap: 8 }}>{DAYS.map((d, i) => <button key={i} type="button" className={`chip ${f.days.includes(i) ? 'on' : ''}`} style={{ width: 40, padding: '7px 0' }} onClick={() => toggleDay(i)}>{d}</button>)}</div></div>
      </div>
    </Modal>
  );
}
