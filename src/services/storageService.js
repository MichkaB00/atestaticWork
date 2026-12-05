import { ID, Permission, Role } from 'appwrite';
import { bucketId, storage } from '../lib/appwrite';

const allowedTypes = ['image/png', 'image/jpeg', 'application/pdf'];
const maxSize = 5 * 1024 * 1024;

export function validateAttachment(file) {
  if (!allowedTypes.includes(file.type)) {
    return 'Можна прикріпити лише PNG, JPG або PDF.';
  }
  if (file.size > maxSize) {
    return 'Розмір файлу не може перевищувати 5 МБ.';
  }
  return '';
}

export function uploadAttachment(file, userId) {
  const validationError = validateAttachment(file);
  if (validationError) throw new Error(validationError);
  const owner = Role.user(userId);
  return storage.createFile({
    bucketId,
    fileId: ID.unique(),
    file,
    permissions: [
      Permission.read(owner),
      Permission.update(owner),
      Permission.delete(owner),
    ],
  });
}

export function getAttachment(fileId) {
  return storage.getFile({ bucketId, fileId });
}

export function getAttachmentUrl(fileId) {
  return storage.getFileDownload({ bucketId, fileId });
}

export function deleteAttachment(fileId) {
  return storage.deleteFile({ bucketId, fileId });
}
