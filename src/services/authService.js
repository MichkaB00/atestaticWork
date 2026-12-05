import { ID } from 'appwrite';
import { account, realtime } from '../lib/appwrite';

export function register(name, email, password) {
  return account.create({ userId: ID.unique(), name, email, password });
}

export function login(email, password) {
  return account.createEmailPasswordSession({ email, password });
}

export function getCurrentUser() {
  return account.get();
}

export async function logout() {
  await account.deleteSession({ sessionId: 'current' });
  await realtime.disconnect().catch(() => {});
}
