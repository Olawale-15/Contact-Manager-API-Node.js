import { DatabaseSync } from "node:sqlite";
const _db = new DatabaseSync(":memory:");

//Execute SQL Statement from string
_db.exec(`
  CREATE TABLE users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT,
  email TEXT UNIQUE,
  password TEXT
  )
  `);

_db.exec(`
    CREATE TABLE contacts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    firstname TEXT,
    lastname TEXT,
    email TEXT UNIQUE,
    phonenumber TEXT UNIQUE,
    user_id INTEGER,
    FOREIGN KEY (user_id) REFERENCES users(id)
    )
    `);

export default _db;
