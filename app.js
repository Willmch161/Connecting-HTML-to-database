// app.js
const express = require('express');
const bodyParser = require('body-parser');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// middleware
app.use(bodyParser.urlencoded({ extended: false }));
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));

// open (or create) sqlite db
const db = new sqlite3.Database(path.join(__dirname, 'db.sqlite'), (err) => {
    if (err) return console.error('DB open error:', err);
    console.log('Connected to SQLite database.');
});

// create table if not exists
db.serialize(() => {
    db.run(`
        CREATE TABLE IF NOT EXISTS contacts (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT NOT NULL,
            message TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `, (err) => {
        if (err) console.error('Table create error:', err);
    });
});

// routes
app.get('/api/contacts', (req, res) => {
    db.all('SELECT * FROM contacts ORDER BY created_at DESC', (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

app.post('/submit', (req, res) => {
    const { name, email, message } = req.body;
    if (!name || !email) {
        return res.status(400).send('name and email required');
    }
    const sql = 'INSERT INTO contacts (name, email, message) VALUES (?, ?, ?)';
    db.run(sql, [name, email, message || null], function(err) {
        if (err) {
            console.error(err);
            return res.status(500).send('Database error');
        }
        res.redirect('/?success=1');
    });
});

// simple API health
app.get('/ping', (req, res) => res.send('pong'));

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});