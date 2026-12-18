import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Dumbbell, Search as SearchIcon, UserCheck, UserPlus, Utensils } from 'lucide-react';
import api, { errMsg } from '../api';
import { useToast } from '../context/ToastContext';
import { Avatar, Empty, PageHead, Spinner } from '../components/ui';
import { CATEGORY_COLORS, cap, fmtDate, sumItems, useDebounce } from '../utils/helpers';

export default function Search() {
  const toast = useToast();
  const [params, setParams] = useSearchParams();
  const initial = params.get('q') || '';
  const [q, setQ] = useState(initial);
  const [tab, setTab] = useState('people');
  const [res, setRes] = useState({ workouts: [], meals: [], users: [] });
  const [loading, setLoading] = useState(false);
  const dq = useDebounce(q);

  useEffect(() => setQ(initial), [initial]);

  useEffect(() => {
    setParams(dq ? { q: dq } : {}, { replace: true });
    setLoading(true);
    // With no query, "people" lists everyone so users can discover accounts to follow
    const req = dq ? api.get('/search', { params: { q: dq } }).then((r) => r.data) : api.get('/users/search').then((r) => ({ workouts: [], meals: [], users: r.data }));
    req.then(setRes).catch(() => {}).finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dq]);

  const follow = async (u) => {
    try {
      const { data } = await api.post(`/users/${u._id}/follow`);
      setRes((r) => ({ ...r, users: r.users.map((x) => (x._id === u._id ? { ...x, isFollowing: data.isFollowing, followers: data.followers } : x)) }));
      toast(data.isFollowing ? `Following ${u.name}` : `Unfollowed ${u.name}`);
    } catch (e) { toast(errMsg(e), 'error'); }
  };

  const counts = { people: res.users.length, workouts: res.workouts.length, meals: res.meals.length };

  return (
    <>
      <PageHead title="Search" text="Find workouts, meals and other people on Pulse." />
      <div className="row wrap" style={{ marginBottom: 20 }}>
        <div className="search-box" style={{ maxWidth: 420, flex: 1 }}>
          <SearchIcon size={17} />
          <input className="input" autoFocus placeholder="Search by name, exercise, food or tag" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <div className="tabs">
          {['people', 'workouts', 'meals'].map((t) => <button key={t} className={tab === t ? 'on' : ''} onClick={() => setTab(t)}>{cap(t)} {q && `(${counts[t]})`}</button>)}
        </div>
      </div>

      {loading ? <Spinner /> : (
        <div className="card">
          {tab === 'people' && (res.users.length === 0 ? <Empty icon={SearchIcon} title="No people found" text="Try a different name or username." /> :
            res.users.map((u) => (
              <div className="person" key={u._id}>
                <Avatar user={u} />
                <div className="grow"><div className="title">{u.name}</div><div className="small muted">@{u.username} - {u.followers} {u.followers === 1 ? 'follower' : 'followers'}</div>{u.bio && <div className="small">{u.bio}</div>}</div>
                <button className={`btn btn-sm ${u.isFollowing ? '' : 'btn-primary'}`} onClick={() => follow(u)}>
                  {u.isFollowing ? <><UserCheck size={15} /> Following</> : <><UserPlus size={15} /> Follow</>}
                </button>
              </div>
            )))}
          {tab === 'workouts' && (res.workouts.length === 0 ? <Empty icon={Dumbbell} title="No workouts found" text={q ? 'Nothing matches that search.' : 'Type something to search your workouts.'} /> :
            res.workouts.map((w) => (
              <div className="person" key={w._id}>
                <div className="cat-dot" style={{ background: `${CATEGORY_COLORS[w.category]}26`, color: CATEGORY_COLORS[w.category] }}><Dumbbell size={19} /></div>
                <div className="grow"><div className="title">{w.title}</div><div className="small muted">{cap(w.category)} - {fmtDate(w.date)} - {w.exercises.map((e) => e.name).slice(0, 3).join(', ')}</div></div>
              </div>
            )))}
          {tab === 'meals' && (res.meals.length === 0 ? <Empty icon={Utensils} title="No meals found" text={q ? 'Nothing matches that search.' : 'Type something to search your food log.'} /> :
            res.meals.map((m) => (
              <div className="person" key={m._id}>
                <div className="cat-dot" style={{ background: 'rgba(255,184,77,.16)', color: 'var(--amber)' }}><Utensils size={19} /></div>
                <div className="grow"><div className="title">{m.items.map((i) => i.name).join(', ')}</div><div className="small muted">{cap(m.mealType)} - {fmtDate(m.date)}</div></div>
                <div className="num">{Math.round(sumItems([m], 'calories'))} kcal</div>
              </div>
            )))}
        </div>
      )}
    </>
  );
}
