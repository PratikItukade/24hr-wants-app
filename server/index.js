const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');
const path = require('path');

const app = express();
const port = 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Database Setup
const dbPath = path.resolve(__dirname, 'wants.db');
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Error opening database ' + dbPath + ': ' + err.message);
    } else {
        console.log('Connected to the SQLite database.');
        db.run(`CREATE TABLE IF NOT EXISTS wants (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            text TEXT NOT NULL,
            completed INTEGER NOT NULL DEFAULT 0,
            created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
        )`, (err) => {
            if (err) {
                console.error('Error creating table: ' + err.message);
            }
        });
    }
});

// Routes

// GET /wants - Get all wants
app.get('/wants', (req, res) => {
    const sql = 'SELECT * FROM wants ORDER BY created_at ASC';
    db.all(sql, [], (err, rows) => {
        if (err) {
            res.status(400).json({ "error": err.message });
            return;
        }
        res.json({
            "message": "success",
            "data": rows
        });
    });
});

// POST /wants - Create a new want
app.post('/wants', (req, res) => {
    const { text } = req.body;
    if (!text) {
        res.status(400).json({ "error": "Text is required" });
        return;
    }
    const sql = 'INSERT INTO wants (text) VALUES (?)';
    const params = [text];
    db.run(sql, params, function (err) {
        if (err) {
            res.status(400).json({ "error": err.message });
            return;
        }
        res.json({
            "message": "success",
            "data": {
                id: this.lastID,
                text: text,
                completed: 0
            }
        });
    });
});

// PATCH /wants/:id - Update completed status
app.patch('/wants/:id', (req, res) => {
    const { completed } = req.body;
    const sql = 'UPDATE wants SET completed = ? WHERE id = ?';
    const params = [completed ? 1 : 0, req.params.id];
    db.run(sql, params, function (err) {
        if (err) {
            res.status(400).json({ "error": err.message });
            return;
        }
        res.json({
            "message": "success",
            "changes": this.changes
        });
    });
});

// DELETE /wants/:id - Delete a want
app.delete('/wants/:id', (req, res) => {
    const sql = 'DELETE FROM wants WHERE id = ?';
    const params = [req.params.id];
    db.run(sql, params, function (err) {
        if (err) {
            res.status(400).json({ "error": err.message });
            return;
        }
        res.json({
            "message": "deleted",
            "changes": this.changes
        });
    });
});

// Start server
app.listen(port, () => {
    console.log(`Server running on http://localhost:${port}`);
});
