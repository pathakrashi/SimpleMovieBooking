const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');
const path = require('path');

const app = express();

// Middleware
app.use(express.json());
app.use(cors());
app.use(express.urlencoded({ extended: true }));
// Serve frontend files
app.use(express.static(path.join(__dirname)));

// Connect database
const db = new sqlite3.Database('movie.db', (err) => {
    if (err) {
        console.log("DB Error:", err);
    } else {
        console.log("Connected to SQLite DB");
    }
});

// Create table (with screen column)
db.serialize(() => {
    db.run(`
        CREATE TABLE IF NOT EXISTS bookings (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            movie_name TEXT,
            customer_name TEXT,
            screen TEXT,
            seats TEXT
        )
    `);
});


// 🔴 BOOK TICKET
app.post('/book', (req, res) => {
    console.log("DATA RECEIVED:", req.body);

    const { movie_name, customer_name, screen, seats } = req.body;

    if (!movie_name || !customer_name || !screen || !seats) {
        return res.status(400).json({ error: "Missing fields" });
    }

    db.run(
        'INSERT INTO bookings (movie_name, customer_name, screen, seats) VALUES (?, ?, ?, ?)',
        [movie_name, customer_name, screen, seats],
        function (err) {
            if (err) {
                console.log("DB ERROR:", err);
                return res.status(500).json({ error: err.message });
            }

            console.log("INSERTED SUCCESSFULLY ID:", this.lastID);
            res.json({ message: "Booked successfully", id: this.lastID });
        }
    );
});


// 🔴 GET ALL BOOKINGS
app.get('/bookings', (req, res) => {
    db.all('SELECT * FROM bookings', [], (err, rows) => {
        if (err) {
            console.log("FETCH ERROR:", err);
            return res.status(500).json({ error: err.message });
        }

        res.json(rows);
    });
});


// 🔴 DELETE BOOKING
app.delete('/delete/:id', (req, res) => {
    db.run('DELETE FROM bookings WHERE id = ?', [req.params.id], function (err) {
        if (err) {
            console.log("DELETE ERROR:", err);
            return res.status(500).json({ error: err.message });
        }

        res.json({ message: "Booking cancelled" });
    });
});


// Start server
app.listen(3000, () => {
    console.log('Server running on http://localhost:3000');
});