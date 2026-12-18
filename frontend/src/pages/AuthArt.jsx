import { Logo, Rings } from '../components/ui';

export default function AuthArt() {
  return (
    <div className="auth-art">
      <div className="row" style={{ fontFamily: 'var(--font-display)', fontSize: '1.4rem', fontWeight: 700 }}>
        <Logo size={38} /> Pulse
      </div>
      <div>
        <h1>Every rep, meal and measurement in one place.</h1>
        <p>Plan your workouts, log what you eat and watch your progress take shape week after week.</p>
      </div>
      <div className="big-rings">
        <Rings
          size={380}
          rings={[
            { label: 'a', value: 0.82, color: '#ff6b81' },
            { label: 'b', value: 0.64, color: '#ffb84d' },
            { label: 'c', value: 0.9, color: '#4fe0c0' },
            { label: 'd', value: 0.45, color: '#8b7bff' }
          ]}
        />
      </div>
      <div className="small" style={{ color: '#9b96bd' }}>Built with MongoDB, Express, React and Node.</div>
    </div>
  );
}
