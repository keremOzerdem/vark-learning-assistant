import { JSONFilePreset } from 'lowdb/node';

const defaultData = {
  users: [],
  varkResults: [],
};

export async function getDb() {
  return JSONFilePreset('server/data/db.json', defaultData);
}
