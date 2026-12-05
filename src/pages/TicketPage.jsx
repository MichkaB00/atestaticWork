import { useEffect, useRef, useState } from 'react';
import { Channel } from 'appwrite';
import { Link, useNavigate, useParams } from 'react-router-dom';
import TicketForm from '../components/TicketForm';
import { StatusBadge, statusNames } from '../components/TicketItem';
import { databaseId, realtime, tableId } from '../lib/appwrite';
import { getAttachment, getAttachmentUrl } from '../services/storageService';
import { deleteTicket, getTicket, updateTicket } from '../services/ticketService';

export default function TicketPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const deleteDialog = useRef(null);
  const [ticket, setTicket] = useState(null);
  const [attachment, setAttachment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    let subscription;
    setTicket(null);
    setLoading(true);
    setError('');

    async function refreshTicket() {
      try {
        const row = await getTicket(id);
        if (active) {
          setTicket(row);
          setError('');
        }
      } catch (loadError) {
        if (active) {
          setTicket(null);
          setError([401, 403, 404].includes(loadError.code)
            ? 'Звернення не знайдено або доступ до нього обмежено.'
            : 'Не вдалося завантажити звернення. Спробуйте оновити сторінку.');
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    refreshTicket();
    realtime.subscribe(
      Channel.tablesdb(databaseId).table(tableId).row(id),
      () => refreshTicket()
    ).then((result) => {
      if (active) subscription = result;
      else result.unsubscribe().catch(() => {});
    }).catch(() => {
      // Дані можна завантажити звичайним запитом, якщо Realtime недоступний.
    });

    return () => {
      active = false;
      subscription?.unsubscribe().catch(() => {});
    };
  }, [id]);

  useEffect(() => {
    setAttachment(null);
    if (!ticket?.attachmentId) return;
    let active = true;
    getAttachment(ticket.attachmentId)
      .then((file) => { if (active) setAttachment(file); })
      .catch(() => { if (active) setAttachment(null); });
    return () => { active = false; };
  }, [ticket?.attachmentId]);

  async function handleEdit(data) {
    const updated = await updateTicket(id, { title: data.title, description: data.description });
    setTicket(updated);
    setEditing(false);
  }

  async function handleStatusChange(event) {
    setBusy(true);
    setError('');
    try {
      const updated = await updateTicket(id, { status: event.target.value });
      setTicket(updated);
    } catch {
      setError('Не вдалося змінити статус. Спробуйте ще раз.');
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete() {
    deleteDialog.current.close();
    setBusy(true);
    setError('');
    try {
      await deleteTicket(ticket);
      navigate('/tickets');
    } catch {
      setError('Не вдалося видалити звернення. Спробуйте ще раз.');
      setBusy(false);
    }
  }

  return (
    <main className="page-shell detail-shell">
      <Link className="back-link" to="/tickets">← До списку звернень</Link>
      {loading ? <p>Завантажуємо…</p> : error && !ticket ? <p role="alert">{error}</p> : ticket && (
        <section className="card detail-card">
          <div className="detail-heading">
            <div>
              <p className="eyebrow">Звернення</p>
              <h1>{ticket.title}</h1>
            </div>
            <StatusBadge status={ticket.status} />
          </div>

          <div className="detail-section">
            <h2>Опис</h2>
            <p className="description">{ticket.description}</p>
          </div>

          <div className="detail-section">
            <h2>Файл</h2>
            {ticket.attachmentId ? (
              <a href={getAttachmentUrl(ticket.attachmentId).toString()} download={attachment?.name}>
                {attachment?.name || 'Завантажити вкладення'}
              </a>
            ) : <p className="muted">Файл не прикріплено.</p>}
          </div>

          <div className="detail-section">
            <label htmlFor="ticket-status">Статус</label>
            <select id="ticket-status" value={ticket.status} onChange={handleStatusChange} disabled={busy}>
              {Object.entries(statusNames).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </div>

          {error && <p className="form-error" role="alert">{error}</p>}
          <div className="form-actions detail-actions">
            <button className="button-secondary" onClick={() => setEditing((value) => !value)} disabled={busy}>
              {editing ? 'Закрити редагування' : 'Редагувати'}
            </button>
            <button className="button-danger" onClick={() => deleteDialog.current.showModal()} disabled={busy}>
              {busy ? 'Зачекайте…' : 'Видалити'}
            </button>
          </div>

          {editing && (
            <div className="edit-panel">
              <h2>Редагувати звернення</h2>
              <TicketForm initialTicket={ticket} onSubmit={handleEdit} onCancel={() => setEditing(false)} />
            </div>
          )}
          <dialog className="card delete-dialog" ref={deleteDialog} aria-labelledby="delete-title">
            <h2 id="delete-title">Видалити це звернення?</h2>
            <div className="form-actions">
              <button type="button" className="button-secondary" autoFocus onClick={() => deleteDialog.current.close()}>Скасувати</button>
              <button type="button" className="button-danger" onClick={handleDelete}>Видалити</button>
            </div>
          </dialog>
        </section>
      )}
    </main>
  );
}
