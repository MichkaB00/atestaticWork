import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { localizeInvalidField, clearFieldError } from '../lib/formValidation';
import { getCurrentUser, login, register } from '../services/authService';

export default function RegisterPage({ onLogin }) {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(event) {
    event.preventDefault();
    if (!name.trim()) {
      setError('Введіть ім’я.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      await register(name.trim(), email.trim(), password);
      await login(email.trim(), password);
      onLogin(await getCurrentUser());
      navigate('/tickets');
    } catch (registerError) {
      setError(registerError.type === 'user_already_exists'
        ? 'Обліковий запис із цією адресою вже існує.'
        : 'Не вдалося зареєструватися. Перевірте дані й спробуйте ще раз.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="center-page">
      <section className="card auth-card">
        <p className="eyebrow">SupportHub</p>
        <h1>Реєстрація</h1>
        <p className="muted">Створіть обліковий запис, щоб подавати звернення.</p>
        <form onSubmit={handleSubmit} onInvalid={localizeInvalidField} onInput={clearFieldError}>
          <label htmlFor="register-name">Ім’я</label>
          <input id="register-name" value={name} onChange={(event) => setName(event.target.value)} required maxLength={100} autoComplete="name" />
          <label htmlFor="register-email">Електронна пошта</label>
          <input id="register-email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} required autoComplete="email" />
          <label htmlFor="register-password">Пароль</label>
          <input id="register-password" type="password" value={password} onChange={(event) => setPassword(event.target.value)} required minLength={8} autoComplete="new-password" />
          {error && <p className="form-error" role="alert">{error}</p>}
          <button type="submit" disabled={busy}>{busy ? 'Створюємо обліковий запис…' : 'Зареєструватися'}</button>
        </form>
        <p className="auth-footer">Уже маєте обліковий запис? <Link to="/login">Увійти</Link></p>
      </section>
    </main>
  );
}
