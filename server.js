const express = require('express');
const cors = require('cors');
const db = require('./database');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
// Serve the static frontend
app.use(express.static(path.join(__dirname, 'public')));

app.get('/api/fruits', (req, res) => {
    db.all('SELECT * FROM fruits', [], (err, rows) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.json({ fruits: rows });
    });
});

app.get('/api/fruits/:id', (req, res) => {
    const id = req.params.id;
    db.get('SELECT * FROM fruits WHERE id = ?', [id], (err, row) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        if (!row) {
            return res.status(404).json({ error: "Fruit not found" });
        }
        res.json({ fruit: row });
    });
});

app.post('/api/fruits', (req, res) => {
    const { name, color, taste, calories, price_per_kg } = req.body;
    if (!name || !color) {
        return res.status(400).json({ error: "Name and color are required" });
    }
    
    db.run(
        'INSERT INTO fruits (name, color, taste, calories, price_per_kg) VALUES (?, ?, ?, ?, ?)',
        [name, color, taste, calories, price_per_kg],
        function (err) {
            if (err) {
                return res.status(500).json({ error: err.message });
            }
            res.status(201).json({ id: this.lastID });
        }
    );
});

app.put('/api/fruits/:id', (req, res) => {
    const id = req.params.id;
    const { name, color, taste, calories, price_per_kg } = req.body;
    
    db.run(
        'UPDATE fruits SET name = COALESCE(?, name), color = COALESCE(?, color), taste = COALESCE(?, taste), calories = COALESCE(?, calories), price_per_kg = COALESCE(?, price_per_kg) WHERE id = ?',
        [name, color, taste, calories, price_per_kg, id],
        function (err) {
            if (err) {
                return res.status(500).json({ error: err.message });
            }
            if (this.changes === 0) {
                return res.status(404).json({ error: "Fruit not found" });
            }
            res.json({ message: "Fruit updated successfully", changes: this.changes });
        }
    );
});

app.delete('/api/fruits/:id', (req, res) => {
    const id = req.params.id;
    db.run('DELETE FROM fruits WHERE id = ?', [id], function (err) {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        if (this.changes === 0) {
            return res.status(404).json({ error: "Fruit not found" });
        }
        res.json({ message: "Fruit deleted successfully" });
    });
});

app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
