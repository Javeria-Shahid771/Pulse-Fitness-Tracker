import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Pencil, Plus, Search, Trash2, Utensils, X } from 'lucide-react';
import api, { errMsg } from '../api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Empty, Modal, PageHead, Spinner } from '../components/ui';
import { cap, fmtDate, sumItems, todayStr, toInputDate, useDebounce, useFetch } from '../utils/helpers';
import { calculateNutrition, findFoodNutrition } from '../utils/nutrition';

const TYPES = ['breakfast', 'lunch', 'dinner', 'snack'];
const blankItem = () => ({ name: '', quantity: '1 serving', calories: '', protein: '', carbs: '', fat: '' });
const shift = (d, n) => {
  const x = new Date(d + 'T00:00:00');
  x.setDate(x.getDate() + n);
  return toInputDate(x);
};

export default function Nutrition() {
  const { user } = useAuth();
  const toast = useToast();
  const [params, setParams] = useSearchParams();
  const [date, setDate] = useState(todayStr());
  const [type, setType] = useState('all');
  const [q, setQ] = useState('');
  const dq = useDebounce(q);
  const searching = dq.trim().length > 0;
  const { data, loading, reload } = useFetch('/meals', searching ? { q: dq, mealType: type } : { from: date, to: date, mealType: type });
  const [editing, setEditing] = useState(null);

  useEffect(() => {
    if (params.get('new')) { setEditing({ mealType: 'breakfast' }); setParams({}, { replace: true }); }
  }, [params, setParams]);

  const meals = data || [];
  const goal = user.goals?.dailyCalories || 2000;
  const cal = sumItems(meals, 'calories');
  const macros = [['Protein', sumItems(meals, 'protein'), '#ff6b81'], ['Carbs', sumItems(meals, 'carbs'), '#ffb84d'], ['Fat', sumItems(meals, 'fat'), '#4fe0c0']];

  const remove = async (m) => {
    if (!window.confirm('Delete this entry?')) return;
    try { await api.delete(`/meals/${m._id}`); toast('Entry deleted'); reload(); } catch (e) { toast(errMsg(e), 'error'); }
  };

  const section = (t) => {
    const list = meals.filter((m) => m.mealType === t);
    if (type !== 'all' && type !== t) return null;
    return (
      <div className="card" key={t}>
        <div className="card-head">
          <div><h3>{cap(t)}</h3><div className="small muted">{Math.round(sumItems(list, 'calories'))} kcal</div></div>
          <button className="btn btn-sm" onClick={() => setEditing({ mealType: t, date })}><Plus size={14} /> Add</button>
        </div>
        {list.length === 0 ? <p className="small muted">Nothing logged yet.</p> : list.map((m) => (
          <div key={m._id} style={{ marginBottom: 14 }}>
            {m.items.map((it, i) => (
              <div className="ex-line" key={i}>
                <span><b>{it.name}</b> <span className="muted small">- {it.quantity}</span></span>
                <span className="muted small">{it.calories} kcal - P{it.protein} C{it.carbs} F{it.fat}</span>
              </div>
            ))}
            <div className="row" style={{ justifyContent: 'flex-end', marginTop: 8 }}>
              <button className="icon-btn" onClick={() => setEditing(m)} aria-label="Edit"><Pencil size={15} /></button>
              <button className="icon-btn danger" onClick={() => remove(m)} aria-label="Delete"><Trash2 size={15} /></button>
            </div>
          </div>
        ))}
      </div>
    );
  };

  return (
    <>
      <PageHead title="Nutrition" text="Log what you eat and keep an eye on calories and macros.">
        <button className="btn btn-primary" onClick={() => setEditing({ mealType: 'breakfast', date })}><Plus size={18} /> Log food</button>
      </PageHead>

      <div className="row wrap" style={{ marginBottom: 20 }}>
        <div className="row" style={{ gap: 6 }}>
          <button className="icon-btn" onClick={() => setDate(shift(date, -1))} aria-label="Previous day"><ChevronLeft size={18} /></button>
          <input type="date" className="input" style={{ width: 170 }} value={date} onChange={(e) => e.target.value && setDate(e.target.value)} disabled={searching} />
          <button className="icon-btn" onClick={() => setDate(shift(date, 1))} aria-label="Next day"><ChevronRight size={18} /></button>
          <button className="btn btn-sm" onClick={() => setDate(todayStr())}>Today</button>
        </div>
        <div className="search-box" style={{ maxWidth: 300 }}>
          <Search size={17} />
          <input className="input" placeholder="Search all food entries" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
      </div>
      <div className="chips" style={{ marginBottom: 22 }}>
        {['all', ...TYPES].map((t) => <button key={t} className={`chip ${type === t ? 'on' : ''}`} onClick={() => setType(t)}>{cap(t)}</button>)}
      </div>

      {loading ? <Spinner /> : searching ? (
        <div className="card">
          <div className="card-head"><h2>Results for "{dq}"</h2><span className="muted small">{meals.length} entries</span></div>
          {meals.length === 0 ? <Empty icon={Search} title="No matches" text="Try another food name." /> : (
            <div className="list">
              {meals.map((m) => (
                <div className="list-item" key={m._id}>
                  <div className="grow">
                    <div className="title">{m.items.map((i) => i.name).join(', ')}</div>
                    <div className="small muted">{cap(m.mealType)} - {fmtDate(m.date, { weekday: 'short', month: 'short', day: 'numeric' })}</div>
                  </div>
                  <div className="num">{Math.round(sumItems([m], 'calories'))} kcal</div>
                  <button className="icon-btn" onClick={() => setEditing(m)} aria-label="Edit"><Pencil size={15} /></button>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <>
          <div className="card" style={{ marginBottom: 18 }}>
            <div className="row between" style={{ marginBottom: 10 }}>
              <div><span className="num" style={{ fontSize: '2rem' }}>{Math.round(cal)}</span> <span className="muted">/ {goal} kcal</span></div>
              <span className="badge">{cal > goal ? `${Math.round(cal - goal)} over` : `${Math.round(goal - cal)} left`}</span>
            </div>
            <div className="bar" style={{ height: 12 }}><i style={{ width: `${Math.min(100, (cal / goal) * 100)}%`, background: cal > goal ? 'var(--coral)' : 'linear-gradient(90deg,#ffb84d,#ff6b81)' }} /></div>
            <div className="grid g3" style={{ marginTop: 18 }}>
              {macros.map(([n, v, c]) => (
                <div className="pill-stat" key={n}><span className="small muted">{n}</span><b style={{ color: c }}>{Math.round(v)} g</b></div>
              ))}
            </div>
          </div>
          {meals.length === 0 && type === 'all' && (
            <div className="card" style={{ marginBottom: 18 }}>
              <Empty icon={Utensils} title="Nothing logged for this day" text={`Add a meal for ${fmtDate(date + 'T00:00:00')}.`} />
            </div>
          )}
          <div className="grid g2">{TYPES.map(section)}</div>
        </>
      )}

      {editing && <MealForm meal={editing} defaultDate={date} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); reload(); }} />}
    </>
  );
}

function MealForm({ meal, defaultDate, onClose, onSaved }) {
  const toast = useToast();
  const isEdit = !!meal._id;
  const [f, setF] = useState({
    mealType: meal.mealType || 'breakfast',
    date: meal.date ? toInputDate(meal.date) : defaultDate,
    notes: meal.notes || '',
    items: meal.items?.length ? meal.items : [blankItem()]
  });
  const [busy, setBusy] = useState(false);
  const setItem = (i, k, v) => setF({ ...f, items: f.items.map((x, j) => (j === i ? { ...x, [k]: v } : x)) });
  const setFoodItem = (i, k, v) => setF((current) => ({
    ...current,
    items: current.items.map((item, j) => {
      if (j !== i) return item;
      const updated = { ...item, [k]: v };
      if (k === 'name' || k === 'quantity') {
        const nutrition = calculateNutrition(updated.name, updated.quantity);
        if (nutrition) return { ...updated, ...nutrition };
        if (k === 'name') return { ...updated, calories: '', protein: '', carbs: '', fat: '' };
      }
      return updated;
    })
  }));

  const save = async () => {
    const items = f.items.filter((i) => i.name.trim()).map((i) => ({
      name: i.name, quantity: i.quantity, calories: Number(i.calories) || 0, protein: Number(i.protein) || 0, carbs: Number(i.carbs) || 0, fat: Number(i.fat) || 0
    }));
    if (!items.length) return toast('Add at least one food item', 'error');
    setBusy(true);
    try {
      const body = { mealType: f.mealType, date: new Date(f.date + 'T12:00:00').toISOString(), notes: f.notes, items };
      if (isEdit) await api.put(`/meals/${meal._id}`, body); else await api.post('/meals', body);
      toast(isEdit ? 'Entry updated' : 'Meal logged');
      onSaved();
    } catch (e) { toast(errMsg(e), 'error'); setBusy(false); }
  };

  return (
    <Modal title={isEdit ? 'Edit meal' : 'Log food'} onClose={onClose} wide
      footer={<><button className="btn" onClick={onClose}>Cancel</button><button className="btn btn-primary" onClick={save} disabled={busy}>{busy ? 'Saving...' : 'Save meal'}</button></>}>
      <div className="form-grid">
        <div className="field"><label>Meal</label><select className="input" value={f.mealType} onChange={(e) => setF({ ...f, mealType: e.target.value })}>{TYPES.map((t) => <option key={t} value={t}>{cap(t)}</option>)}</select></div>
        <div className="field"><label>Date</label><input type="date" className="input" value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} /></div>
      </div>
      <div className="row between" style={{ margin: '20px 0 10px' }}>
        <h3>Food items</h3>
        <button className="btn btn-sm" onClick={() => setF({ ...f, items: [...f.items, blankItem()] })}><Plus size={14} /> Add item</button>
      </div>
      <div className="stack" style={{ gap: 10 }}>
        {f.items.map((it, i) => (
          <div key={i}>
            <div className="sub-row" style={{ gridTemplateColumns: 'repeat(4, minmax(0,1fr)) auto' }}>
              <input className="input" style={{ gridColumn: 'span 2' }} placeholder="Food (e.g. banana, chicken biryani)" value={it.name} onChange={(e) => setFoodItem(i, 'name', e.target.value)} />
              <input className="input" style={{ gridColumn: 'span 2' }} placeholder="Quantity (e.g. 2 eggs, 100 g, 1 bowl)" value={it.quantity} onChange={(e) => setFoodItem(i, 'quantity', e.target.value)} />
              <button className="icon-btn danger" style={{ gridColumn: 5, gridRow: '1 / span 2' }} onClick={() => setF({ ...f, items: f.items.length > 1 ? f.items.filter((_, j) => j !== i) : [blankItem()] })} aria-label="Remove item"><X size={16} /></button>
              <input type="number" min="0" className="input" placeholder="Calories" value={it.calories} onChange={(e) => setItem(i, 'calories', e.target.value)} />
              <input type="number" min="0" className="input" placeholder="Protein g" value={it.protein} onChange={(e) => setItem(i, 'protein', e.target.value)} />
              <input type="number" min="0" className="input" placeholder="Carbs g" value={it.carbs} onChange={(e) => setItem(i, 'carbs', e.target.value)} />
              <input type="number" min="0" className="input" placeholder="Fat g" value={it.fat} onChange={(e) => setItem(i, 'fat', e.target.value)} />
            </div>
            <div className="small muted" style={{ padding: '4px 10px 0' }}>
              {findFoodNutrition(it.name)
                ? 'Estimated nutrition auto-filled for this food and quantity. You can adjust the values.'
                : 'Nutrition auto-fills for common foods; enter the values manually if this food is not recognized.'}
            </div>
          </div>
        ))}
      </div>
      <div className="field" style={{ marginTop: 14 }}><label>Notes</label><textarea className="input" value={f.notes} onChange={(e) => setF({ ...f, notes: e.target.value })} /></div>
    </Modal>
  );
}
