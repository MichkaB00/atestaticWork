import { useEffect, useState } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import Header from './components/Header';
import { client, hasProjectConfig, isConfigured } from './lib/appwrite';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import TicketPage from './pages/TicketPage';
import TicketsPage from './pages/TicketsPage';
import { getCurrentUser, logout } from './services/authService';

export default function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [connectionError, setConnectionError] = useState('');
  const [pingStatus, setPingStatus] = useState('Перевіряємо з’єднання з Appwrite…');

  async function checkSession() {
    setLoading(true);
    setConnectionError('');
    try {
      setUser(await getCurrentUser());
    } catch (error) {
      if (error.code === 401) {
        setUser(null);
      } else {
        setConnectionError('Не вдалося підключитися до Appwrite. Перевірте адресу сервера й роботу Docker.');
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!hasProjectConfig) return;
    client.ping()
      .then(() => {
        setPingStatus('З’єднання з Appwrite встановлено.');
        console.info('Appwrite: з’єднання встановлено.');
      })
      .catch((error) => {
        setPingStatus('Немає з’єднання з Appwrite. Перевірте сервер і налаштування вебплатформи для localhost.');
        console.error('Appwrite: помилка з’єднання.', error);
      });
    if (isConfigured) checkSession();
  }, []);

  if (!isConfigured) {
    return (
      <main className="center-page">
        <div className="card notice">
          <h1>SupportHub</h1>
          {hasProjectConfig && <p role="status">{pingStatus}</p>}
          <p>Укажіть у .env адресу API та ідентифікатори проєкту, бази даних, таблиці й сховища.</p>
        </div>
      </main>
    );
  }

  if (loading) {
    return <main className="center-page"><p>Перевіряємо сеанс…</p></main>;
  }

  if (connectionError) {
    return (
      <main className="center-page">
        <div className="card notice">
          <h1>SupportHub</h1>
          <p role="alert">{connectionError}</p>
          <button onClick={checkSession}>Спробувати ще раз</button>
        </div>
      </main>
    );
  }

  async function handleLogout() {
    await logout();
    setUser(null);
  }

  return (
    <>
      {user && <Header user={user} onLogout={handleLogout} />}
      <Routes>
        <Route path="/login" element={user ? <Navigate to="/tickets" replace /> : <LoginPage onLogin={setUser} />} />
        <Route path="/register" element={user ? <Navigate to="/tickets" replace /> : <RegisterPage onLogin={setUser} />} />
        <Route path="/tickets" element={user ? <TicketsPage user={user} /> : <Navigate to="/login" replace />} />
        <Route path="/tickets/:id" element={user ? <TicketPage /> : <Navigate to="/login" replace />} />
        <Route path="*" element={<Navigate to={user ? '/tickets' : '/login'} replace />} />
      </Routes>
    </>
  );
}
