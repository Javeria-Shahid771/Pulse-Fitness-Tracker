import { useState } from 'react';
import { Camera, Save } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { errMsg } from '../api';
import { Avatar, PageHead } from '../components/ui';
import { fileToDataUrl, fmtDate, useUnits } from '../utils/helpers';

export default function Profile() {
  const { user, updateProfile } = useAuth();
  const toast = useToast();
  const units = useUnits();
  const [f, setF] = useState({
    name: user.name, email: user.email, bio: user.bio || '', age: user.age ?? '', gender: user.gender || '',
    height: user.height ? units.l(user.height) : '',
    weeklyWorkouts: user.goals?.weeklyWorkouts ?? 4, dailyCalories: user.goals?.dailyCalories ?? 2200,
    targetWeight: user.goals?.targetWeight ? units.w(user.goals.targetWeight) : ''
  });
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const changePhoto = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try { await updateProfile({ avatar: await fileToDataUrl(file) }); toast('Profile photo updated'); } catch (x) { toast(errMsg(x), 'error'); }
  };

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await updateProfile({
        name: f.name, email: f.email, bio: f.bio, gender: f.gender,
        age: f.age === '' ? undefined : Number(f.age),
        height: f.height === '' ? undefined : units.toCm(Number(f.height)),
        goals: {
          weeklyWorkouts: Number(f.weeklyWorkouts) || 0, dailyCalories: Number(f.dailyCalories) || 0,
          targetWeight: f.targetWeight === '' ? undefined : units.toKg(Number(f.targetWeight))
        }
      });
      toast('Profile saved');
    } catch (x) { toast(errMsg(x), 'error'); } finally { setBusy(false); }
  };

  return (
    <>
      <PageHead title="Profile" text="Your public details and personal goals." />
      <div className="grid g-main">
        <div className="card">
          <div className="profile-head" style={{ marginBottom: 24 }}>
            <Avatar user={user} size="lg" />
            <div className="grow">
              <h2 style={{ fontSize: '1.5rem' }}>{user.name}</h2>
              <div className="muted">@{user.username} - joined {fmtDate(user.createdAt, { month: 'long', year: 'numeric' })}</div>
              <div className="row" style={{ gap: 18, marginTop: 8 }}>
                <span><b className="num">{user.followers?.length || 0}</b> <span className="muted small">followers</span></span>
                <span><b className="num">{user.following?.length || 0}</b> <span className="muted small">following</span></span>
              </div>
            </div>
            <label className="btn btn-sm" style={{ cursor: 'pointer' }}><Camera size={15} /> Change photo<input type="file" accept="image/*" hidden onChange={changePhoto} /></label>
          </div>

          <form onSubmit={save} className="stack" style={{ gap: 18 }}>
            <div className="form-grid">
              <div className="field"><label>Full name</label><input className="input" value={f.name} onChange={set('name')} required /></div>
              <div className="field"><label>Email</label><input type="email" className="input" value={f.email} onChange={set('email')} required /></div>
              <div className="field full"><label>Bio</label><textarea className="input" maxLength={240} value={f.bio} onChange={set('bio')} placeholder="Tell people what you're training for" style={{ minHeight: 70 }} /></div>
              <div className="field"><label>Age</label><input type="number" min="10" max="100" className="input" value={f.age} onChange={set('age')} /></div>
              <div className="field"><label>Gender</label><select className="input" value={f.gender} onChange={set('gender')}><option value="">Prefer not to say</option><option value="male">Male</option><option value="female">Female</option><option value="other">Other</option></select></div>
              <div className="field"><label>Height ({units.lLabel})</label><input type="number" step="0.1" className="input" value={f.height} onChange={set('height')} /></div>
            </div>
            <button className="btn btn-primary" style={{ alignSelf: 'flex-start' }} disabled={busy}><Save size={17} /> {busy ? 'Saving...' : 'Save profile'}</button>
          </form>
        </div>

        <div className="card">
          <div className="card-head"><h2>Goals</h2></div>
          <form onSubmit={save} className="stack">
            <div className="field"><label>Workouts per week</label><input type="number" min="1" max="14" className="input" value={f.weeklyWorkouts} onChange={set('weeklyWorkouts')} /></div>
            <div className="field"><label>Daily calories (kcal)</label><input type="number" min="500" step="50" className="input" value={f.dailyCalories} onChange={set('dailyCalories')} /></div>
            <div className="field"><label>Target weight ({units.wLabel})</label><input type="number" step="0.1" className="input" value={f.targetWeight} onChange={set('targetWeight')} /></div>
            <p className="small muted">These power your activity rings, dashboard and goal notifications.</p>
            <button className="btn btn-primary" disabled={busy}><Save size={17} /> Save goals</button>
          </form>
        </div>
      </div>
    </>
  );
}
