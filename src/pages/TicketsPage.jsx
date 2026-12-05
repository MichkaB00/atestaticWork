import { useCallback, useEffect, useState } from 'react';
import { Channel } from 'appwrite';
import TicketForm from '../components/TicketForm';
import TicketItem from '../components/TicketItem';
import { databaseId, realtime, tableId } from '../lib/appwrite';
import { createTicket, listTickets } from '../services/ticketService';

export default function TicketsPage({ user }) {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);

  const refreshTickets = useCallback(async () => {
    try {
      const rows = await listTickets(user.$id);
      setTickets(rows);
      setError('');
    } catch {
      setError('Не вдалося завантажити звернення. Спробуйте оновити список.');
    } finally {
      setLoading(false);
    }
  }, [user.$id]);

  useEffect(() => {
    refreshTickets();
    let active = true;
    let subscription;
    realtime.subscribe(
      Channel.tablesdb(databaseId).table(tableId).row(),
      () => refreshTickets()
    ).then((result) => {
      if (active) subscription = result;
      else result.unsubscribe().catch(() => {});
    }).catch(() => {
      // Список можна оновити звичайним запитом, якщо Realtime недоступний.
    });

    return () => {
      active = false;
      subscription?.unsubscribe().catch(() => {});
    };
  }, [refreshTickets]);

  async function handleCreate(data) {
    await createTicket(data, user.$id);
    setShowForm(false);
    await refreshTickets();
  }

  return (
    <main className="page-shell">
      <div className="page-heading">
        <div>
          <p className="eyebrow">Особистий кабінет</p>
          <h1>Мої звернення</h1>
          <p className="muted">Створюйте звернення й стежте за їхнім статусом.</p>
        </div>
        <button onClick={() => setShowForm((value) => !value)}>{showForm ? 'Закрити форму' : 'Створити звернення'}</button>
      </div>

      {showForm && (
        <section className="card form-card">
          <h2>Нове звернення</h2>
          <TicketForm onSubmit={handleCreate} onCancel={() => setShowForm(false)} />
        </section>
      )}

      <section className="card list-card">
        <div className="section-heading">
          <h2>Список звернень</h2>
          <button className="button-text" onClick={refreshTickets}>Оновити</button>
        </div>
        {error && <p className="form-error" role="alert">{error}</p>}
        {loading ? (
          <p className="muted">Завантажуємо…</p>
        ) : tickets.length === 0 ? (
          <p className="empty-state">Звернень ще немає. Створіть перше звернення.</p>
        ) : (
          <div className="ticket-list">
            {tickets.map((ticket) => <TicketItem key={ticket.$id} ticket={ticket} />)}
          </div>
        )}
      </section>
    </main>
  );
}
