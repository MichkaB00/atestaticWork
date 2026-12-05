import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

export default function Header({ user, onLogout }) {
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function handleLogout() {
    setBusy(true);
    setError('');
    try {
      await onLogout();
      navigate('/login');
    } catch {
      setError('Не вдалося вийти з облікового запису. Спробуйте ще раз.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <header className="site-header">
      <div className="header-inner">
        <Link className="brand" to="/tickets">SupportHub</Link>
        <div className="header-actions">
          <span className="user-name">Вітаємо, {user.name || user.email}</span>
          <button className="button-secondary" onClick={handleLogout} disabled={busy}>
            {busy ? 'Виходимо…' : 'Вийти'}
          </button>
        </div>
      </div>
      {error && <p className="header-error" role="alert">{error}</p>}
    </header>
  );
}
