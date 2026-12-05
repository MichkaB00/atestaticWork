import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { localizeInvalidField, clearFieldError } from '../lib/formValidation';
import { getCurrentUser, login } from '../services/authService';

export default function LoginPage({ onLogin }) {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      await login(email.trim(), password);
      onLogin(await getCurrentUser());
      navigate('/tickets');
    } catch (loginError) {
      setError(loginError.code === 401
        ? 'Неправильна адреса електронної пошти або пароль.'
        : 'Не вдалося ввійти. Спробуйте ще раз.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="center-page">
      <section className="card auth-card">
        <p className="eyebrow">SupportHub</p>
        <h1>Вхід</h1>
        <p className="muted">Увійдіть, щоб переглянути свої звернення.</p>
        <form onSubmit={handleSubmit} onInvalid={localizeInvalidField} onInput={clearFieldError}>
          <label htmlFor="login-email">Електронна пошта</label>
          <input id="login-email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} required autoComplete="email" />
          <label htmlFor="login-password">Пароль</label>
          <input id="login-password" type="password" value={password} onChange={(event) => setPassword(event.target.value)} required autoComplete="current-password" />
          {error && <p className="form-error" role="alert">{error}</p>}
          <button type="submit" disabled={busy}>{busy ? 'Входимо…' : 'Увійти'}</button>
        </form>
        <p className="auth-footer">Ще немає облікового запису? <Link to="/register">Зареєструватися</Link></p>
      </section>
    </main>
  );
}
