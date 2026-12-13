
const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcrypt');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

app.get('/api/test', (req, res) => {
    res.json({
        success: true,
        message: 'DeadlineRadar API connected successfully!'
    });
});

const db = new sqlite3.Database(
    path.join(__dirname, 'deadline.db'),
    (err) => {
        if (err) {
            console.error('Error connecting to deadline.db:', err.message);
            process.exitCode = 1;
        } else {
            console.log('Connected to deadline.db.');
            initializeDatabase();
        }
    }
);

function initializeDatabase() {
    db.run(
        `CREATE TABLE IF NOT EXISTS users (
            ID INTEGER PRIMARY KEY AUTOINCREMENT,
            Name TEXT NOT NULL,
            Email TEXT NOT NULL,
            Password TEXT NOT NULL,
            sign_in_date DATETIME
        )`,
        (err) => {
            if (err) {
                console.error('Error creating users table:', err.message);
                process.exitCode = 1;
                return;
            }

            db.all('PRAGMA table_info(users)', (pragmaError, columns) => {
                if (pragmaError) {
                    console.error('Error checking users table:', pragmaError.message);
                    process.exitCode = 1;
                    return;
                }

                const hasSignInDate = columns.some(
                    (column) => column.name.toLowerCase() === 'sign_in_date'
                );

                const createMessagesTable = () => {
                    db.run(
                        `CREATE TABLE IF NOT EXISTS messages (
                            id INTEGER PRIMARY KEY AUTOINCREMENT,
                            recipient_id INTEGER NOT NULL,
                            text TEXT NOT NULL,
                            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                            FOREIGN KEY (recipient_id) REFERENCES users(ID)
                        )`,
                        (messagesError) => {
                            if (messagesError) {
                                console.error('Error creating messages table:', messagesError.message);
                                process.exitCode = 1;
                                return;
                            }

                            app.listen(PORT, () => {
                                console.log(`Server running on http://localhost:${PORT}`);
                            });
                        }
                    );
                };

                if (hasSignInDate) {
                    createMessagesTable();
                    return;
                }

                db.run(
                    'ALTER TABLE users ADD COLUMN sign_in_date DATETIME',
                    (alterError) => {
                        if (alterError) {
                            console.error('Error adding sign_in_date column:', alterError.message);
                            process.exitCode = 1;
                            return;
                        }

                        createMessagesTable();
                    }
                );
            });
        }
    );
}

app.post('/api/register', async (req, res) => {
    const { username, email, password } = req.body;

    if (!username?.trim() || !email?.trim() || !password) {
        return res.status(400).json({
            error: 'Username, email, and password are required'
        });
    }

    const cleanName = username.trim().toLowerCase();
    const cleanEmail = email.trim().toLowerCase();

    try {
        const hash = await bcrypt.hash(password, 10);

        db.run(
            'INSERT INTO users (Name, Email, Password) VALUES (?, ?, ?)',
            [cleanName, cleanEmail, hash],
            function (err) {
                if (err) {
                    if (err.message.includes('UNIQUE')) {
                        return res.status(409).json({
                            error: 'Email already registered'
                        });
                    }

                    console.error('Error registering user:', err.message);

                    return res.status(500).json({
                        error: 'Database error'
                    });
                }

                const userId = this.lastID;

                db.get(
                    `SELECT
                        ID AS userId,
                        Name AS username,
                        Email AS email,
                        sign_in_date AS signInDate
                     FROM users
                     WHERE ID = ?`,
                    [userId],
                    (fetchError, user) => {
                        if (fetchError) {
                            console.error('Error fetching newly registered user:', fetchError.message);

                            return res.status(500).json({
                                error: 'Account created, but could not load the user profile'
                            });
                        }

                        if (!user) {
                            return res.status(500).json({
                                error: 'Account created, but user profile was not found'
                            });
                        }

                        res.status(201).json(user);
                    }
                );
            }
        );
    } catch (err) {
        console.error('Error hashing password:', err.message);

        res.status(500).json({
            error: 'Server error'
        });
    }
});

app.post('/api/login', (req, res) => {
    const { username, email, password } = req.body;

    const identity = (email || username || '').trim().toLowerCase();

    if (!identity || !password) {
        return res.status(400).json({
            error: 'Email or username and password are required'
        });
    }

    db.get(
        `SELECT
            ID AS user_id,
            Name AS username,
            Email AS email,
            Password AS password
         FROM users
         WHERE lower(Email) = ? OR lower(Name) = ?`,
        [identity, identity],
        async (err, user) => {
            if (err) {
                console.error('Error looking up user:', err.message);

                return res.status(500).json({
                    error: 'Database error'
                });
            }

            if (!user) {
                return res.status(401).json({
                    error: 'Invalid username or password'
                });
            }

            try {
                const match = await bcrypt.compare(password, user.password);

                if (!match) {
                    return res.status(401).json({
                        error: 'Invalid username or password'
                    });
                }

                db.run(
                    'UPDATE users SET sign_in_date = CURRENT_TIMESTAMP WHERE ID = ?',
                    [user.user_id],
                    function (updateError) {
                        if (updateError) {
                            console.error('Error recording sign-in:', updateError.message);

                            return res.status(500).json({
                                error: 'Database error'
                            });
                        }

                        db.get(
                            'SELECT sign_in_date FROM users WHERE ID = ?',
                            [user.user_id],
                            (dateError, row) => {
                                if (dateError) {
                                    console.error('Error reading sign-in date:', dateError.message);

                                    return res.status(500).json({
                                        error: 'Database error'
                                    });
                                }

                                res.json({
                                    userId: user.user_id,
                                    username: user.username,
                                    email: user.email,
                                    signInDate: row.sign_in_date
                                });
                            }
                        );
                    }
                );
            } catch (compareError) {
                console.error('Error verifying password:', compareError.message);

                res.status(500).json({
                    error: 'Server error'
                });
            }
        }
    );
});

app.get('/api/user/:id', (req, res) => {
    db.get(
        'SELECT Name AS username, Email AS email FROM users WHERE ID = ?',
        [req.params.id],
        (err, user) => {
            if (err) {
                console.error('Error retrieving user:', err.message);

                return res.status(500).json({
                    error: 'Database error'
                });
            }

            if (!user) {
                return res.status(404).json({
                    error: 'User not found'
                });
            }

            res.json({
                username: user.username,
                email: user.email
            });
        }
    );
});

app.post('/api/send-message', (req, res) => {
    const { recipient, message } = req.body;

    if (!recipient || !message?.trim()) {
        return res.status(400).json({
            error: 'Recipient and message are required'
        });
    }

    if (message.length > 500) {
        return res.status(400).json({
            error: 'Message is too long (max 500 characters)'
        });
    }

    db.get(
        'SELECT ID AS user_id FROM users WHERE lower(Name) = ?',
        [recipient.toLowerCase()],
        (err, user) => {
            if (err) {
                console.error('Error looking up message recipient:', err.message);

                return res.status(500).json({
                    error: 'Database error'
                });
            }

            if (!user) {
                return res.status(404).json({
                    error: 'User not found'
                });
            }

            db.run(
                'INSERT INTO messages (recipient_id, text) VALUES (?, ?)',
                [user.user_id, message.trim()],
                (err) => {
                    if (err) {
                        console.error('Error saving message:', err.message);

                        return res.status(500).json({
                            error: 'Database error'
                        });
                    }

                    res.status(201).json({
                        success: true
                    });
                }
            );
        }
    );
});

app.get('/api/inbox/:userId', (req, res) => {
    db.all(
        `SELECT
            id,
            text AS message,
            created_at AS createdAt
         FROM messages
         WHERE recipient_id = ?
         ORDER BY created_at DESC`,
        [req.params.userId],
        (err, rows) => {
            if (err) {
                console.error('Error retrieving inbox:', err.message);

                return res.status(500).json({
                    error: 'Database error'
                });
            }

            res.json(rows);
        }
    );
});


app.patch('/api/tasks/:id', (req, res) => {
    const taskId = Number(req.params.id);
    const userId = Number(req.body.userId);

    if (!Number.isInteger(taskId) || taskId < 1 ||
        !Number.isInteger(userId) || userId < 1) {
        return res.status(400).json({ error: 'A valid task id and userId are required' });
    }

    const fields = [];
    const values = [];

    if (typeof req.body.title === 'string') {
        const title = req.body.title.trim();
        if (!title) return res.status(400).json({ error: 'Assignment title is required' });
        fields.push('title = ?');
        values.push(title);
    }
    if (typeof req.body.description === 'string') {
        fields.push('description = ?');
        values.push(req.body.description);
    }
    if (typeof req.body.date === 'string') {
        if (req.body.date && !/^\d{4}-\d{2}-\d{2}$/.test(req.body.date)) {
            return res.status(400).json({ error: 'Date must use YYYY-MM-DD format' });
        }
        fields.push('date = ?');
        values.push(req.body.date);
    }
    if (typeof req.body.priority === 'string') {
        fields.push('priority = ?');
        values.push(req.body.priority);
    }
    if (typeof req.body.completed === 'boolean') {
        fields.push('completed = ?');
        values.push(req.body.completed ? 1 : 0);
    }

    if (fields.length === 0) {
        return res.status(400).json({ error: 'No task fields were provided' });
    }

    values.push(taskId, userId);
    db.run(
        `UPDATE tasks SET ${fields.join(', ')} WHERE id = ? AND user_id = ?`,
        values,
        function (err) {
            if (err) {
                console.error('Error updating task:', err.message);
                return res.status(500).json({ error: 'Database error' });
            }

            if (this.changes === 0) {
                return res.status(404).json({ error: 'Task not found' });
            }

            db.get(
                `SELECT id, title, description, date, priority, completed, created_at
                 FROM tasks
                 WHERE id = ? AND user_id = ?`,
                [taskId, userId],
                (fetchError, row) => {
                    if (fetchError || !row) {
                        console.error('Error retrieving updated task:', fetchError?.message);
                        return res.status(500).json({ error: 'Task updated but could not be retrieved' });
                    }

                    res.json(normalizeTask(row));
                }
            );
        }
    );
});

app.delete('/api/tasks/:id', (req, res) => {
    const taskId = Number(req.params.id);
    const userId = Number(req.query.userId);

    if (!Number.isInteger(taskId) || taskId < 1 ||
        !Number.isInteger(userId) || userId < 1) {
        return res.status(400).json({ error: 'A valid task id and userId are required' });
    }

    db.run(
        'DELETE FROM tasks WHERE id = ? AND user_id = ?',
        [taskId, userId],
        function (err) {
            if (err) {
                console.error('Error deleting task:', err.message);
                return res.status(500).json({ error: 'Database error' });
            }

            if (this.changes === 0) {
                return res.status(404).json({ error: 'Task not found' });
            }

            res.json({ success: true, id: taskId });
        }
    );
});
