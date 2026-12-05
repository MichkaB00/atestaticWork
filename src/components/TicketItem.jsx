import { Link } from 'react-router-dom';

export const statusNames = {
  OPEN: 'Відкрито',
  IN_PROGRESS: 'У роботі',
  CLOSED: 'Закрито',
};

export function StatusBadge({ status }) {
  return <span className={`status status-${status.toLowerCase()}`}>{statusNames[status] || 'Невідомий статус'}</span>;
}

export default function TicketItem({ ticket }) {
  return (
    <Link className="ticket-item" to={`/tickets/${ticket.$id}`}>
      <div>
        <h3>{ticket.title}</h3>
        <p>{new Date(ticket.createdAt).toLocaleDateString('uk-UA')}</p>
      </div>
      <StatusBadge status={ticket.status} />
    </Link>
  );
}
