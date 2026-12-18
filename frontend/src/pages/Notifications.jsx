import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlarmClock, Bell, CheckCheck, Dumbbell, LifeBuoy, Sparkles, Target, Trash2, Users } from 'lucide-react';
import api, { errMsg } from '../api';
import { useToast } from '../context/ToastContext';
import { Empty, PageHead, Spinner } from '../components/ui';
import { cap, timeAgo, useFetch } from '../utils/helpers';

const ICONS = {
  workout: [Dumbbell, '#ff6b81'], goal: [Target, '#4fe0c0'], social: [Users, '#8b7bff'],
  reminder: [AlarmClock, '#ffb84d'], support: [LifeBuoy, '#5ab0ff'], system: [Sparkles, '#9b96bd']
};

export default function Notifications() {
  const toast = useToast();
  const navigate = useNavigate();
  const [type, setType] = useState('all');
  const { data, loading, reload } = useFetch('/notifications', { type });
  const sync = () => { window.dispatchEvent(new Event('notifs:changed')); reload(); };

  const open = async (n) => {
    if (!n.read) await api.put(`/notifications/${n._id}/read`).catch(() => {});
    sync();
    if (n.link) navigate(n.link);
  };
  const markAll = async () => { await api.put('/notifications/read-all'); toast('All caught up'); sync(); };
  const clear = async () => {
    if (!window.confirm('Delete all notifications?')) return;
    try { await api.delete('/notifications'); toast('Notifications cleared'); sync(); } catch (e) { toast(errMsg(e), 'error'); }
  };
  const del = async (e, n) => { e.stopPropagation(); await api.delete(`/notifications/${n._id}`); sync(); };

  const list = data || [];
  return (
    <>
      <PageHead title="Notifications" text="Workout completions, goals, followers and reminders.">
        <button className="btn" onClick={markAll}><CheckCheck size={17} /> Mark all read</button>
        <button className="btn btn-danger" onClick={clear}><Trash2 size={17} /> Clear all</button>
      </PageHead>
      <div className="chips" style={{ marginBottom: 20 }}>
        {['all', 'workout', 'goal', 'social', 'reminder', 'support', 'system'].map((t) => <button key={t} className={`chip ${type === t ? 'on' : ''}`} onClick={() => setType(t)}>{cap(t)}</button>)}
      </div>
      {loading ? <Spinner /> : list.length === 0 ? (
        <div className="card"><Empty icon={Bell} title="You're all caught up" text="New activity will show up here." /></div>
      ) : (
        <div className="stack" style={{ gap: 10 }}>
          {list.map((n) => {
            const [Icon, color] = ICONS[n.type] || ICONS.system;
            return (
              <div key={n._id} className={`notif ${n.read ? '' : 'unread'}`} style={{ cursor: 'pointer' }} onClick={() => open(n)}>
                <div className="cat-dot" style={{ background: `${color}26`, color }}><Icon size={19} /></div>
                <div className="grow"><div style={{ fontWeight: n.read ? 500 : 700 }}>{n.message}</div><div className="small muted">{timeAgo(n.createdAt)}</div></div>
                <button className="icon-btn danger" onClick={(e) => del(e, n)} aria-label="Delete"><Trash2 size={15} /></button>
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}
