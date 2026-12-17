require('dotenv').config({ quiet: true });

const express = require('express');
const mysql = require('mysql2/promise');
const app = express();

app.use(express.json());

const db = mysql.createPool({
    socketPath: '/var/run/mysqld/mysqld.sock',
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    connectionLimit: 5
});

// Health Check
app.get('/api/health', (req, res) => {
    res.json({
        status: 'success',
        message: 'Student Management Backend is running'
    });
});

// READ Students
app.get('/api/students', async (req, res) => {
    const [rows] = await db.query(
        'SELECT * FROM students ORDER BY id'
    );
    res.json(rows);
});

// CREATE Student
app.post('/api/students', async (req, res) => {
    const { name, email, course } = req.body;

    if (!name || !email || !course) {
        return res.status(400).json({
            message: 'All fields are required'
        });
    }

    const [result] = await db.execute(
        'INSERT INTO students (name,email,course) VALUES (?,?,?)',
        [name, email, course]
    );

    res.status(201).json({
        message: 'Student added successfully',
        id: result.insertId
    });
});

// UPDATE Student
app.put('/api/students/:id', async (req, res) => {
    const { name, email, course } = req.body;

    if (!name || !email || !course) {
        return res.status(400).json({
            message: 'All fields are required'
        });
    }

    const [result] = await db.execute(
        'UPDATE students SET name=?, email=?, course=? WHERE id=?',
        [name, email, course, req.params.id]
    );

    if (!result.affectedRows) {
        return res.status(404).json({
            message: 'Student not found'
        });
    }

    res.json({ message: 'Student updated successfully' });
});

// DELETE Student
app.delete('/api/students/:id', async (req, res) => {
    const [result] = await db.execute(
        'DELETE FROM students WHERE id=?',
        [req.params.id]
    );

    if (!result.affectedRows) {
        return res.status(404).json({
            message: 'Student not found'
        });
    }

    res.json({ message: 'Student deleted successfully' });
});

// Error Handling
app.use((err, req, res, next) => {
    console.error(err.code || 'Server error');
    res.status(500).json({
        message: 'Database or server error'
    });
});

app.listen(process.env.PORT || 3000, '127.0.0.1', () => {
    console.log('Student Backend running on port 3000');
});
