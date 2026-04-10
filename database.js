const sqlite3 = require('sqlite3').verbose();
const dbName = 'fruits.sqlite';

const db = new sqlite3.Database(dbName, (err) => {
    if (err) {
        console.error(err.message);
    } else {
        console.log('Connected to the SQLite database.');
        
        db.run(`CREATE TABLE IF NOT EXISTS fruits (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            color TEXT NOT NULL,
            taste TEXT,
            calories INTEGER,
            price_per_kg REAL
        )`, (err) => {
            if (err) {
                console.log(err);
            } else {
                // Seed data if empty
                db.get("SELECT count(*) as count FROM fruits", (err, row) => {
                    if (row.count === 0) {
                        const fruits = [
                            ['Apple', 'Red', 'Sweet', 52, 2.50],
                            ['Banana', 'Yellow', 'Sweet', 89, 1.20],
                            ['Orange', 'Orange', 'Citrus', 47, 1.80],
                            ['Strawberry', 'Red', 'Sweet/Tart', 32, 4.50],
                            ['Grape', 'Purple', 'Sweet', 69, 3.00],
                            ['Watermelon', 'Green/Red', 'Sweet', 30, 0.80],
                            ['Mango', 'Yellow/Orange', 'Sweet', 60, 5.00]
                        ];
                        
                        const stmt = db.prepare('INSERT INTO fruits (name, color, taste, calories, price_per_kg) VALUES (?, ?, ?, ?, ?)');
                        fruits.forEach(fruit => {
                            stmt.run(fruit);
                        });
                        stmt.finalize();
                        console.log("Seeded database with default fruits.");
                    }
                });
            }
        });
    }
});

module.exports = db;
