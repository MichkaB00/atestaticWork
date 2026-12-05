import { ID, Permission, Query, Role } from 'appwrite';
import { databaseId, tableId, tablesDB } from '../lib/appwrite';
import { deleteAttachment, uploadAttachment } from './storageService';

export async function listTickets(userId) {
  const tickets = [];
  let lastId = null;

  while (true) {
    const queries = [
      Query.equal('userId', userId),
      Query.orderDesc('createdAt'),
      Query.limit(100),
    ];
    if (lastId) queries.push(Query.cursorAfter(lastId));

    const result = await tablesDB.listRows({ databaseId, tableId, queries });
    tickets.push(...result.rows);
    if (result.rows.length < 100) return tickets;
    lastId = result.rows[result.rows.length - 1].$id;
  }
}

export function getTicket(rowId) {
  return tablesDB.getRow({ databaseId, tableId, rowId });
}

export async function createTicket({ title, description, file }, userId) {
  let attachmentId = null;
  if (file) {
    const attachment = await uploadAttachment(file, userId);
    attachmentId = attachment.$id;
  }

  try {
    const owner = Role.user(userId);
    return await tablesDB.createRow({
      databaseId,
      tableId,
      rowId: ID.unique(),
      data: {
        title,
        description,
        status: 'OPEN',
        userId,
        attachmentId,
        createdAt: new Date().toISOString(),
      },
      permissions: [
        Permission.read(owner),
        Permission.update(owner),
        Permission.delete(owner),
      ],
    });
  } catch (error) {
    if (attachmentId) {
      try {
        await deleteAttachment(attachmentId);
      } catch {
        // Показуємо користувачу помилку створення звернення.
      }
    }
    throw error;
  }
}

export function updateTicket(rowId, data) {
  return tablesDB.updateRow({ databaseId, tableId, rowId, data });
}

export async function deleteTicket(ticket) {
  await tablesDB.deleteRow({ databaseId, tableId, rowId: ticket.$id });
  if (ticket.attachmentId) {
    try {
      await deleteAttachment(ticket.attachmentId);
    } catch {
      // Рядок уже видалено. Помилка видалення файлу не скасовує цю дію.
    }
  }
}
