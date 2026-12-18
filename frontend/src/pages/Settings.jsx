import { useState } from 'react';
import { KeyRound, Moon, Ruler, Sun } from 'lucide-react';
import api, { errMsg } from '../api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { PageHead, Switch } from '../components/ui';

const NOTIFS = [
  ['workouts', 'Workout completions', 'When you finish a workout.'],
  ['goals', 'Goal achievements', 'When you hit your weekly workout goal.'],
  ['social', 'New followers', 'When someone follows you.'],
  ['reminders', 'Reminders and alerts', 'Workout, meal and goal reminders.']
];

export default function Settings() {
  const { user, updateProfile } = useAuth();
  const toast = useToast();
  const prefs = user.preferences || {};
  const [pw, setPw] = useState({ currentPassword: '', newPassword: '' });
  const [busy, setBusy] = useState(false);

  const save = async (patch, msg = 'Preferences saved') => {
    try { await updateProfile({ preferences: patch }); toast(msg); } catch (e) { toast(errMsg(e), 'error'); }
  };

  const changePw = async (e) => {
    e.preventDefault();
    setBusy(true);
    try { await api.put('/users/me/password', pw); toast('Password updated'); setPw({ currentPassword: '', newPassword: '' }); }
    catch (x) { toast(errMsg(x), 'error'); } finally { setBusy(false); }
  };

  return (
    <>
      <PageHead title="Settings" text="Make Pulse work the way you like." />
      <div className="grid g2" style={{ alignItems: 'start' }}>
        <div className="stack" style={{ gap: 18 }}>
          <div className="card">
            <div className="card-head"><h2>Appearance</h2></div>
            <div className="row">
              {[['dark', 'Dusk', Moon], ['light', 'Daylight', Sun]].map(([k, label, Icon]) => (
                <button key={k} className={`btn ${prefs.theme === k ? 'btn-primary' : ''}`} style={{ flex: 1 }} onClick={() => save({ theme: k }, 'Theme updated')}><Icon size={17} /> {label}</button>
              ))}
            </div>
          </div>
          <div className="card">
            <div className="card-head"><h2>Units of measurement</h2><Ruler size={20} className="muted" /></div>
            <div className="row">
              {[['metric', 'Metric (kg, cm)'], ['imperial', 'Imperial (lb, in)']].map(([k, label]) => (
                <button key={k} className={`btn ${prefs.units === k ? 'btn-primary' : ''}`} style={{ flex: 1 }} onClick={() => save({ units: k }, 'Units updated')}>{label}</button>
              ))}
            </div>
          </div>
          <div className="card">
            <div className="card-head"><h2>Change password</h2><KeyRound size={20} className="muted" /></div>
            <form className="stack" onSubmit={changePw}>
              <div className="field"><label>Current password</label><input type="password" className="input" value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} required /></div>
              <div className="field"><label>New password</label><input type="password" minLength={6} className="input" value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} required /></div>
              <button className="btn btn-primary" style={{ alignSelf: 'flex-start' }} disabled={busy}>Update password</button>
            </form>
          </div>
        </div>

        <div className="card">
          <div className="card-head"><h2>Notifications</h2></div>
          <div className="list">
            {NOTIFS.map(([k, title, text]) => (
              <div className="list-item" key={k}>
                <div className="grow"><div className="title">{title}</div><div className="small muted">{text}</div></div>
                <Switch label={title} checked={prefs.notifications?.[k] !== false} onChange={(v) => save({ notifications: { [k]: v } })} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
