import { Account, Client, Realtime, Storage, TablesDB } from 'appwrite';

const endpoint = import.meta.env.VITE_APPWRITE_ENDPOINT;
const projectId = import.meta.env.VITE_APPWRITE_PROJECT_ID;
export const databaseId = import.meta.env.VITE_APPWRITE_DATABASE_ID;
export const tableId = import.meta.env.VITE_APPWRITE_TICKETS_TABLE_ID;
export const bucketId = import.meta.env.VITE_APPWRITE_BUCKET_ID;

export const hasProjectConfig = Boolean(endpoint && projectId);
export const isConfigured = Boolean(hasProjectConfig && databaseId && tableId && bucketId);

export const client = new Client()
  .setEndpoint(endpoint || 'http://localhost/v1')
  .setProject(projectId || '');

export const account = new Account(client);
export const tablesDB = new TablesDB(client);
export const storage = new Storage(client);
export const realtime = new Realtime(client);
