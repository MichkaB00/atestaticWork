import { useState } from 'react';
import { localizeInvalidField, clearFieldError } from '../lib/formValidation';
import { validateAttachment } from '../services/storageService';

export default function TicketForm({ initialTicket, onSubmit, onCancel }) {
  const [title, setTitle] = useState(initialTicket?.title || '');
  const [description, setDescription] = useState(initialTicket?.description || '');
  const [file, setFile] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    if (!title.trim() || !description.trim()) {
      setError('Заповніть назву й опис.');
      return;
    }

    setBusy(true);
    try {
      if (file) {
        const attachmentError = validateAttachment(file);
        if (attachmentError) {
          setError(attachmentError);
          return;
        }
      }
      await onSubmit({ title: title.trim(), description: description.trim(), file });
    } catch {
      setError('Не вдалося зберегти звернення. Спробуйте ще раз.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="ticket-form" onSubmit={handleSubmit} onInvalid={localizeInvalidField} onInput={clearFieldError}>
      <label htmlFor="ticket-title">Назва</label>
      <input
        id="ticket-title"
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        maxLength={150}
        required
      />

      <label htmlFor="ticket-description">Опис</label>
      <textarea
        id="ticket-description"
        value={description}
        onChange={(event) => setDescription(event.target.value)}
        maxLength={5000}
        rows={6}
        required
      />

      {!initialTicket && (
        <>
          <input
            id="ticket-file"
            type="file"
            className="visually-hidden"
            accept=".png,.jpg,.jpeg,.pdf,image/png,image/jpeg,application/pdf"
            aria-describedby="attachment-help attachment-name"
            onChange={(event) => setFile(event.target.files?.[0] || null)}
          />
          <label htmlFor="ticket-file" className="file-picker">Вибрати файл</label>
          <span id="attachment-name" className="attachment-name">{file?.name || 'Файл не вибрано'}</span>
          <small id="attachment-help">Необов’язково. PNG, JPG або PDF, до 5 МБ.</small>
        </>
      )}

      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="form-actions">
        <button type="submit" disabled={busy}>{busy ? 'Зберігаємо…' : initialTicket ? 'Зберегти' : 'Створити'}</button>
        {onCancel && <button type="button" className="button-secondary" onClick={onCancel} disabled={busy}>Скасувати</button>}
      </div>
    </form>
  );
}
