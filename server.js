const express = require('express');
const mysql = require('mysql2');
const bodyParser = require('body-parser');
const session = require('express-session');
const path = require('path');

const app = express();
const PORT = 3000;

// ======================== MIDDLEWARE ========================
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));
app.use(session({
    secret: 'secret-key',
    resave: false,
    saveUninitialized: true
}));

// ======================== MYSQL CONNECT ========================
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'xyIPk4yl0846',   
    database: 'seneir'
});

db.connect(err => {
    if (err) {
        console.error('❌ Database connection failed:', err);
        return;
    }
    console.log('✅ Connected to MySQL Database');
});

// ======================== LOGIN ========================
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public/login.html'));
});

app.post('/login', (req, res) => {
    const { username, password } = req.body;

    db.query(
        'SELECT * FROM users WHERE username = ? AND password = ?', 
        [username, password], 
        (err, results) => {
            if (err) throw err;

            if (results.length > 0) {
                req.session.user = results[0];
                res.redirect('/home');
            } else {
                res.send('<h3>❌ Login ผิดพลาด</h3><a href="/">กลับไปหน้า Login</a>');
            }
        }
    );
});

// ======================== HOME PAGE ========================
app.get('/home', (req, res) => {
    if (req.session.user) {
        res.sendFile(path.join(__dirname, 'public/home.html'));
    } else {
        res.redirect('/');
    }
});

// ======================== API: SCHEDULE ========================
// ======================== API: SCHEDULE ========================
app.post('/api/schedule', (req, res) => {
    const { subject, credit, day, time, teacher } = req.body;

    // ถ้าต้องการ ความปลอดภัย: ตรวจรูปแบบเวลา (simple)
    // time ควรเป็น "HH:MM-HH:MM"
    if (!subject || !day || !time) {
        return res.status(400).json({ error: 'กรุณากรอก subject, day, time ให้ครบ' });
    }

    db.query(
        'INSERT INTO schedule (subject, credit, day, time, teacher) VALUES (?, ?, ?, ?, ?)',
        [subject, credit || null, day, time, teacher || null],
        (err, result) => {
            if (err) {
                console.error(err);
                return res.status(500).json({ error: err });
            }
            res.json({ message: '✅ เพิ่มตารางเรียนสำเร็จ' });
        }
    );
});



app.get('/api/schedule', (req, res) => {
    db.query(
        'SELECT id, subject, credit, day, time, teacher FROM schedule',
        (err, results) => {
            if (err) return res.status(500).json({ error: err });
            res.json(results);
        }
    );
});

// ======================== API: ASSIGNMENTS ========================
app.post('/api/assignments', (req, res) => {
    const { title, due_date, course } = req.body;

    db.query(
        'INSERT INTO assignments (title, due_date, course) VALUES (?, ?, ?)',
        [title, due_date, course],
        (err) => {
            if (err) return res.status(500).json({ error: err });
            res.json({ message: '✅ เพิ่มงานที่ต้องส่งสำเร็จ' });
        }
    );
});

app.get('/api/assignments', (req, res) => {
    db.query(
        'SELECT title, due_date, course FROM assignments',
        (err, results) => {
            if (err) return res.status(500).json({ error: err });
            res.json(results);
        }
    );
});

// ======================== API: NEWS ========================
app.post('/api/news', (req, res) => {
    const { message } = req.body;

    db.query(
        'INSERT INTO news (message) VALUES (?)',
        [message],
        (err) => {
            if (err) return res.status(500).json({ error: err });
            res.json({ message: '✅ เพิ่มข่าวสารสำเร็จ' });
        }
    );
});

app.get('/api/news', (req, res) => {
    db.query(
        'SELECT message, created_at FROM news ORDER BY created_at DESC',
        (err, results) => {
            if (err) return res.status(500).json({ error: err });
            res.json(results);
        }
    );
});

// ======================== UPDATE + DELETE SCHEDULE ========================
app.put("/api/updateSchedule/:id", (req, res) => {
    const { id } = req.params;
    const { name, credit, day, time, teacher } = req.body;

    const sql = `
        UPDATE schedule 
        SET subject = ?, credit = ?, day = ?, time = ?, teacher = ?
        WHERE id = ?
    `;

    db.query(sql, [name, credit || null, day, time, teacher || null, id], (err) => {
        if (err) return res.status(500).json({ message: "❌ อัปเดตไม่สำเร็จ" });
        res.json({ message: "✅ อัปเดตข้อมูลสำเร็จ" });
    });
});


app.delete("/api/deleteSchedule/:id", (req, res) => {
    const { id } = req.params;

    db.query("DELETE FROM schedule WHERE id = ?", [id], (err) => {
        if (err) return res.status(500).json({ message: "❌ ลบไม่สำเร็จ" });
        res.json({ message: "✅ ลบข้อมูลสำเร็จ" });
    });
});

// ======================== RUN SERVER ========================
app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
});
