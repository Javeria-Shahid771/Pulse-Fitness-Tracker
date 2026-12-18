import { useState } from 'react';
import { LifeBuoy, Send, Star, Trash2 } from 'lucide-react';
import api, { errMsg } from '../api';
import { useToast } from '../context/ToastContext';
import { Empty, PageHead, Spinner } from '../components/ui';
import { cap, fmtDate, useFetch } from '../utils/helpers';

const STATUS = { open: '#ffb84d', 'in-progress': '#5ab0ff', resolved: '#4fe0c0' };
const CATS = { help: 'Need help', bug: 'Report an issue', feedback: 'Share feedback' };

export default function Support() {
  const toast = useToast();
  const { data, loading, reload } = useFetch('/support');
  const [f, setF] = useState({ category: 'help', subject: '', message: '', rating: 0 });
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await api.post('/support', { ...f, rating: f.category === 'feedback' && f.rating ? f.rating : undefined });
      toast('Message sent. We will get back to you soon.');
      setF({ category: 'help', subject: '', message: '', rating: 0 });
      window.dispatchEvent(new Event('notifs:changed'));
      reload();
    } catch (x) { toast(errMsg(x), 'error'); } finally { setBusy(false); }
  };
  const remove = async (t) => { if (window.confirm('Delete this request?')) { await api.delete(`/support/${t._id}`); reload(); } };

  return (
    <>
      <PageHead title="Support" text="Ask for help, report a problem or tell us what to improve." />
      <div className="grid g2" style={{ alignItems: 'start' }}>
        <form className="card stack" onSubmit={submit}>
          <h2>Contact us</h2>
          <div className="chips">{Object.entries(CATS).map(([k, l]) => <button type="button" key={k} className={`chip ${f.category === k ? 'on' : ''}`} onClick={() => setF({ ...f, category: k })}>{l}</button>)}</div>
          <div className="field"><label>Subject</label><input className="input" required value={f.subject} onChange={(e) => setF({ ...f, subject: e.target.value })} /></div>
          <div className="field"><label>Message</label><textarea className="input" required style={{ minHeight: 130 }} value={f.message} onChange={(e) => setF({ ...f, message: e.target.value })} placeholder="Tell us what happened or what you'd like to see." /></div>
          {f.category === 'feedback' && (
            <div className="field"><label>How is Pulse working for you?</label>
              <div className="row" style={{ gap: 4 }}>{[1, 2, 3, 4, 5].map((n) => (
                <button type="button" key={n} onClick={() => setF({ ...f, rating: n })} aria-label={`${n} stars`}><Star size={26} fill={n <= f.rating ? '#ffb84d' : 'none'} color={n <= f.rating ? '#ffb84d' : 'var(--muted)'} /></button>
              ))}</div></div>
          )}
          <button className="btn btn-primary" style={{ alignSelf: 'flex-start' }} disabled={busy}><Send size={17} /> {busy ? 'Sending...' : 'Send message'}</button>
        </form>

        <div className="card">
          <div className="card-head"><h2>Your requests</h2></div>
          {loading ? <Spinner /> : (data || []).length === 0 ? <Empty icon={LifeBuoy} title="No requests yet" text="Messages you send will be tracked here." /> : (
            <div className="list">
              {data.map((t) => (
                <div className="list-item" key={t._id} style={{ alignItems: 'flex-start' }}>
                  <div className="grow">
                    <div className="title">{t.subject}</div>
                    <div className="small muted">{CATS[t.category]} - {fmtDate(t.createdAt)}</div>
                    <p className="small" style={{ marginTop: 6 }}>{t.message}</p>
                    {t.reply && <p className="small" style={{ marginTop: 8, padding: 10, borderRadius: 10, background: 'var(--bg-2)' }}><b>Reply:</b> {t.reply}</p>}
                  </div>
                  <span className="badge" style={{ background: `${STATUS[t.status]}26`, color: STATUS[t.status] }}>{cap(t.status)}</span>
                  <button className="icon-btn danger" onClick={() => remove(t)} aria-label="Delete"><Trash2 size={15} /></button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
