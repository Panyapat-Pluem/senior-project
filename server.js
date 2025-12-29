const express = require('express');
const mysql = require('mysql2');
const bodyParser = require('body-parser');
const session = require('express-session');
const path = require('path');

const app = express();

// ✅ Railway ใช้ PORT จาก environment
const PORT = process.env.PORT || 3000;

// ======================== MIDDLEWARE ========================
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());

// static files (html, css, js)
app.use(express.static(path.join(__dirname, 'public')));

// session
app.use(session({
    secret: 'secret-key',
    resave: false,
    saveUninitialized: true
}));

// ======================== MYSQL (SAFE MODE) ========================
// Railway ไม่มี MySQL → กันระบบพัง
let db = null;

try {
    db = mysql.createConnection({
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASS || '',
        database: process.env.DB_NAME || 'seneir'
    });

    db.connect(err => {
        if (err) {
            console.warn('⚠️ MySQL not connected (OK for prototype)');
            db = null;
        } else {
            console.log('✅ Connected to MySQL Database');
        }
    });
} catch (err) {
    console.warn('⚠️ DB init skipped');
    db = null;
}

// ======================== ROUTES ========================

// Login page
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public/login.html'));
});

// Health check (Railway)
app.get('/health', (req, res) => {
    res.send('OK');
});

// ======================== DEMO LOGIN ========================
app.post('/login', (req, res) => {
    const { username, password } = req.body;

    // ✅ Demo account สำหรับทดสอบ
    if (username === 'student' && password === '1234') {
        req.session.user = {
            username: 'student',
            role: 'student'
        };
        return res.redirect('/home');
    }

    res.send(`
        <h3>❌ Login ผิดพลาด</h3>
        <p><b>Demo Account สำหรับทดสอบ</b></p>
        <p>Username: <b>student</b></p>
        <p>Password: <b>1234</b></p>
        <a href="/">กลับไปหน้า Login</a>
    `);
});

// ======================== HOME ========================
app.get('/home', (req, res) => {
    if (!req.session.user) {
        return res.redirect('/');
    }
    res.sendFile(path.join(__dirname, 'public/home.html'));
});

// ======================== API: SCHEDULE ========================
app.get('/api/schedule', (req, res) => {
    if (!db) {
        // mock data สำหรับ demo
        return res.json([
            { day: 'จันทร์', subject: 'Web Programming', time: '09:00-12:00' },
            { day: 'พฤหัสบดี', subject: 'Software Engineering', time: '13:00-16:00' }
        ]);
    }

    db.query('SELECT subject, day, time FROM schedule', (err, results) => {
        if (err) return res.json([]);
        res.json(results);
    });
});

// ======================== API: ASSIGNMENTS ========================
app.get('/api/assignments', (req, res) => {
    if (!db) {
        // mock data
        return res.json([
            { title: 'Senior Project Proposal', due_date: '2025-09-01', course: 'DST' },
            { title: 'Use Case Diagram', due_date: '2025-09-05', course: 'SE' }
        ]);
    }

    db.query(
        'SELECT title, due_date, course FROM assignments',
        (err, results) => {
            if (err) return res.json([]);
            res.json(results);
        }
    );
});

// ======================== API: NEWS ========================
app.get('/api/news', (req, res) => {
    if (!db) {
        return res.json([
            { message: '📢 ใกล้ถึงเดดไลน์ Senior Project', created_at: 'วันนี้' }
        ]);
    }

    db.query(
        'SELECT message, created_at FROM news ORDER BY created_at DESC',
        (err, results) => {
            if (err) return res.json([]);
            res.json(results);
        }
    );
});

// ======================== LOGOUT ========================
app.get('/logout', (req, res) => {
    req.session.destroy(() => {
        res.redirect('/');
    });
});

// ======================== START SERVER ========================
app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
});
