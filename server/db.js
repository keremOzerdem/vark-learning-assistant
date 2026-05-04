import { JSONFilePreset } from 'lowdb/node';
import { fileURLToPath } from 'url';

const defaultData = {
  users: [],
  varkResults: [],
};

const dbFilePath = fileURLToPath(new URL('./data/db.json', import.meta.url));

export async function getDb() {
  return JSONFilePreset(dbFilePath, defaultData);
}
