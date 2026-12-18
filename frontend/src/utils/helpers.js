import { useAuth } from '../context/AuthContext';
import { useCallback, useEffect, useState } from 'react';
import api from '../api';

export const todayStr = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
export const toInputDate = (d) => {
  const x = new Date(d);
  return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`;
};
export const fmtDate = (d, opts = { month: 'short', day: 'numeric' }) => new Date(d).toLocaleDateString('en-US', opts);
export const cap = (s = '') => s.charAt(0).toUpperCase() + s.slice(1);
export const initials = (name = '') =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0].toUpperCase())
    .join('');
export const sumItems = (meals, field) =>
  meals.reduce((a, m) => a + m.items.reduce((b, i) => b + (Number(i[field]) || 0), 0), 0);
export const timeAgo = (d) => {
  const s = (Date.now() - new Date(d)) / 1000;
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  if (s < 604800) return `${Math.floor(s / 86400)}d ago`;
  return fmtDate(d);
};

export const CATEGORY_COLORS = {
  strength: '#ff6b81',
  cardio: '#4fe0c0',
  hiit: '#ffb84d',
  flexibility: '#8b7bff',
  sports: '#5ab0ff',
  other: '#9b96bd'
};

// Unit conversion honouring the user's preference
export function useUnits() {
  const { user } = useAuth();
  const imperial = user?.preferences?.units === 'imperial';
  const round = (n, p = 1) => (n === null || n === undefined || n === '' ? '' : +Number(n).toFixed(p));
  return {
    imperial,
    wLabel: imperial ? 'lb' : 'kg',
    lLabel: imperial ? 'in' : 'cm',
    w: (kg) => round(imperial ? kg * 2.20462 : kg),
    toKg: (v) => (v === '' || v === null ? undefined : imperial ? +(v / 2.20462).toFixed(2) : +v),
    l: (cm) => round(imperial ? cm * 0.393701 : cm),
    toCm: (v) => (v === '' || v === null ? undefined : imperial ? +(v / 0.393701).toFixed(1) : +v)
  };
}

export function useFetch(url, params = {}, deps = []) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const key = JSON.stringify(params);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get(url, { params: JSON.parse(key) });
      setData(res.data);
      setError('');
    } catch (e) {
      setError(e?.response?.data?.message || 'Could not load data.');
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [url, key, ...deps]);

  useEffect(() => {
    load();
  }, [load]);

  return { data, loading, error, reload: load, setData };
}

export function useDebounce(value, delay = 350) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return v;
}

export const fileToDataUrl = (file, max = 256) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, max / Math.max(img.width, img.height));
        const c = document.createElement('canvas');
        c.width = img.width * scale;
        c.height = img.height * scale;
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        resolve(c.toDataURL('image/jpeg', 0.85));
      };
      img.onerror = reject;
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
