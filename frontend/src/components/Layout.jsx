import { useEffect, useRef, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Dumbbell, Utensils, TrendingUp, BarChart3, Bell, AlarmClock, FileDown,
  Search, Settings, User, LifeBuoy, LogOut, Menu, Moon, Sun
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import api from '../api';
import { Avatar, Logo } from './ui';

const links = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/workouts', label: 'Workouts', icon: Dumbbell },
  { to: '/nutrition', label: 'Nutrition', icon: Utensils },
  { to: '/progress', label: 'Progress', icon: TrendingUp },
  { to: '/analytics', label: 'Analytics', icon: BarChart3 },
  { sep: true },
  { to: '/reminders', label: 'Reminders', icon: AlarmClock },
  { to: '/notifications', label: 'Notifications', icon: Bell },
  { to: '/reports', label: 'Reports', icon: FileDown },
  { to: '/search', label: 'Find people', icon: Search },
  { sep: true },
  { to: '/profile', label: 'Profile', icon: User },
  { to: '/settings', label: 'Settings', icon: Settings },
  { to: '/support', label: 'Support', icon: LifeBuoy }
];

export default function Layout() {
  const { user, logout, updateProfile } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const [unread, setUnread] = useState(0);
  const [q, setQ] = useState('');
  const fired = useRef(new Set());

  useEffect(() => setOpen(false), [location.pathname]);

  // Poll unread notification count
  useEffect(() => {
    const load = () => api.get('/notifications/unread-count').then((r) => setUnread(r.data.count)).catch(() => {});
    load();
    const t = setInterval(load, 30000);
    window.addEventListener('notifs:changed', load);
    return () => {
      clearInterval(t);
      window.removeEventListener('notifs:changed', load);
    };
  }, []);

  // Reminder engine: checks every 20s whether a reminder is due
  useEffect(() => {
    let reminders = [];
    const load = () => api.get('/reminders').then((r) => (reminders = r.data)).catch(() => {});
    load();
    window.addEventListener('reminders:changed', load);
    if ('Notification' in window && Notification.permission === 'default') Notification.requestPermission();

    const tick = () => {
      if (user?.preferences?.notifications?.reminders === false) return;
      const now = new Date();
      const hhmm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      reminders.forEach((r) => {
        if (!r.active || r.time !== hhmm) return;
        if (r.days?.length && !r.days.includes(now.getDay())) return;
        const k = `${r._id}-${now.toDateString()}-${hhmm}`;
        if (fired.current.has(k)) return;
        fired.current.add(k);
        toast(`Reminder: ${r.title}`, 'reminder');
        if ('Notification' in window && Notification.permission === 'granted') new Notification('Pulse reminder', { body: r.title });
        api.post('/notifications', { type: 'reminder', message: `Reminder: ${r.title}`, link: '/reminders' })
          .then(() => window.dispatchEvent(new Event('notifs:changed')))
          .catch(() => {});
      });
    };
    const t = setInterval(tick, 20000);
    return () => {
      clearInterval(t);
      window.removeEventListener('reminders:changed', load);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.preferences?.notifications?.reminders]);

  const submitSearch = (e) => {
    e.preventDefault();
    if (q.trim()) navigate(`/search?q=${encodeURIComponent(q.trim())}`);
  };

  const dark = (user?.preferences?.theme || 'dark') === 'dark';
  const toggleTheme = () => updateProfile({ preferences: { theme: dark ? 'light' : 'dark' } });

  return (
    <div className="app">
      <aside className={`sidebar ${open ? 'open' : ''}`}>
        <div className="brand">
          <Logo /> Pulse
        </div>
        <nav className="nav">
          {links.map((l, i) =>
            l.sep ? (
              <div key={i} className="nav-sep" />
            ) : (
              <NavLink key={l.to} to={l.to}>
                <l.icon size={19} /> {l.label}
              </NavLink>
            )
          )}
        </nav>
        <div className="side-user">
          <Avatar user={user} size="sm" />
          <div className="grow">
            <div className="name">{user?.name}</div>
            <div className="small muted">@{user?.username}</div>
          </div>
          <button className="icon-btn danger" onClick={logout} aria-label="Log out" title="Log out">
            <LogOut size={17} />
          </button>
        </div>
      </aside>
      <div className={`scrim ${open ? 'show' : ''}`} onClick={() => setOpen(false)} />

      <div className="main">
        <header className="topbar">
          <button className="icon-btn menu-btn" onClick={() => setOpen(true)} aria-label="Open menu">
            <Menu size={19} />
          </button>
          <form className="search-box" onSubmit={submitSearch}>
            <Search size={17} />
            <input className="input" placeholder="Search workouts, meals, people" value={q} onChange={(e) => setQ(e.target.value)} />
          </form>
          <div className="grow" />
          <button className="icon-btn" onClick={toggleTheme} aria-label="Toggle theme" title="Toggle theme">
            {dark ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <button className="icon-btn" onClick={() => navigate('/notifications')} aria-label="Notifications">
            <Bell size={18} />
            {unread > 0 && <span className="dot">{unread > 9 ? '9+' : unread}</span>}
          </button>
          <button onClick={() => navigate('/profile')} aria-label="Profile">
            <Avatar user={user} size="sm" />
          </button>
        </header>
        <main className="content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
