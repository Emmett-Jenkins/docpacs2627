const Database = require('better-sqlite3');

const db = new Database('data/forum.db');

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    uID INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    created_at date DEFAULT CURRENT_TIMESTAMP
  );
`);

class accessDb {
    constructor() {
        this.u1 = db.prepare('INSERT INTO users (username, password_hash) VALUES (?, ?)');
        this.u2 = db.prepare('SELECT * FROM users WHERE username = ?');
        this.u3 = db.prepare('SELECT * FROM users WHERE uID = ?');
    }
    
    uAdd(name, password){
        if (name){} else {name = null;}
        if (password){} else {password = null;}
        return this.u1.run(name, password);
    }
    uGetUname(name){
      return this.u2.get(name)
    }
    uGetId(id){
      return this.u3.get(id)
    }
}

console.log('database connected');

module.exports = new accessDb();