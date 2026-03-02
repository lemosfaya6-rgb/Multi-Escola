import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database("school_platform.db");

// Initialize Database Schema
db.exec(`
  CREATE TABLE IF NOT EXISTS schools (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    province TEXT NOT NULL,
    municipality TEXT NOT NULL,
    category TEXT NOT NULL,
    photo_url TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    school_id INTEGER,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    role TEXT CHECK(role IN ('super_admin', 'school_admin', 'teacher', 'guardian')) NOT NULL,
    gender TEXT CHECK(gender IN ('M', 'F')),
    FOREIGN KEY(school_id) REFERENCES schools(id)
  );

  CREATE TABLE IF NOT EXISTS classes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    school_id INTEGER NOT NULL,
    name TEXT NOT NULL,
    grade TEXT NOT NULL,
    period TEXT CHECK(period IN ('Manhã', 'Tarde', 'Noite')) NOT NULL,
    category TEXT CHECK(category IN ('Regular', 'EJA')) NOT NULL,
    is_unique BOOLEAN DEFAULT 0,
    FOREIGN KEY(school_id) REFERENCES schools(id)
  );

  CREATE TABLE IF NOT EXISTS students (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    school_id INTEGER NOT NULL,
    class_id INTEGER,
    name TEXT NOT NULL,
    gender TEXT CHECK(gender IN ('M', 'F')),
    status TEXT DEFAULT 'Ativo',
    FOREIGN KEY(school_id) REFERENCES schools(id),
    FOREIGN KEY(class_id) REFERENCES classes(id)
  );

  CREATE TABLE IF NOT EXISTS grades (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    student_id INTEGER NOT NULL,
    term INTEGER CHECK(term IN (1, 2, 3, 4)), -- 4 for Final
    subject TEXT NOT NULL,
    value REAL NOT NULL,
    visibility TEXT DEFAULT 'Direção',
    FOREIGN KEY(student_id) REFERENCES students(id)
  );

  CREATE TABLE IF NOT EXISTS messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    school_id INTEGER NOT NULL,
    sender_id INTEGER NOT NULL,
    receiver_id INTEGER NOT NULL,
    content TEXT NOT NULL,
    attachment_url TEXT,
    is_admin_doc BOOLEAN DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(school_id) REFERENCES schools(id),
    FOREIGN KEY(sender_id) REFERENCES users(id),
    FOREIGN KEY(receiver_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS payments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    student_id INTEGER NOT NULL,
    amount REAL NOT NULL,
    type TEXT CHECK(type IN ('Mensal', 'Anual')) NOT NULL,
    status TEXT DEFAULT 'Pendente',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(user_id) REFERENCES users(id),
    FOREIGN KEY(student_id) REFERENCES students(id)
  );

  -- Mock Data
  INSERT OR IGNORE INTO users (name, email, password, role, gender) VALUES ('Super Admin', 'admin@angola.edu', 'admin123', 'super_admin', 'M');
  INSERT OR IGNORE INTO schools (name, province, municipality, category) VALUES ('Escola Primária 123', 'Luanda', 'Belas', '1º Ciclo');
  INSERT OR IGNORE INTO users (school_id, name, email, password, role, gender) VALUES (1, 'Diretor João', 'diretor@escola.edu', 'diretor123', 'school_admin', 'M');
  INSERT OR IGNORE INTO users (school_id, name, email, password, role, gender) VALUES (1, 'Professora Maria', 'maria@escola.edu', 'prof123', 'teacher', 'F');
  INSERT OR IGNORE INTO classes (school_id, name, grade, period, category) VALUES (1, '7ª A', '7ª Classe', 'Manhã', 'Regular');
  INSERT OR IGNORE INTO students (school_id, class_id, name, gender) VALUES (1, 1, 'António Manuel', 'M');
  INSERT OR IGNORE INTO students (school_id, class_id, name, gender) VALUES (1, 1, 'Isabel Costa', 'F');
`);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // --- API Routes ---

  // Auth Mock (For demo purposes, in real app use JWT/Sessions)
  app.post("/api/login", (req, res) => {
    const { email, password } = req.body;
    const user = db.prepare("SELECT * FROM users WHERE email = ?").get(email);
    if (user) {
      res.json(user);
    } else {
      res.status(401).json({ error: "Invalid credentials" });
    }
  });

  // Schools
  app.get("/api/schools", (req, res) => {
    const schools = db.prepare("SELECT * FROM schools").all();
    res.json(schools);
  });

  app.post("/api/schools", (req, res) => {
    const { name, province, municipality, category, photo_url } = req.body;
    const info = db.prepare("INSERT INTO schools (name, province, municipality, category, photo_url) VALUES (?, ?, ?, ?, ?)")
      .run(name, province, municipality, category, photo_url);
    res.json({ id: info.lastInsertRowid });
  });

  // Classes
  app.get("/api/schools/:schoolId/classes", (req, res) => {
    const classes = db.prepare("SELECT * FROM classes WHERE school_id = ?").all(req.params.schoolId);
    res.json(classes);
  });

  app.post("/api/classes", (req, res) => {
    const { school_id, name, grade, period, category, is_unique } = req.body;
    const info = db.prepare("INSERT INTO classes (school_id, name, grade, period, category, is_unique) VALUES (?, ?, ?, ?, ?, ?)")
      .run(school_id, name, grade, period, category, is_unique ? 1 : 0);
    res.json({ id: info.lastInsertRowid });
  });

  // Students
  app.get("/api/schools/:schoolId/students", (req, res) => {
    const students = db.prepare("SELECT * FROM students WHERE school_id = ?").all(req.params.schoolId);
    res.json(students);
  });

  // Statistics
  app.get("/api/schools/:schoolId/stats", (req, res) => {
    const schoolId = req.params.schoolId;
    const stats = {
      totalStudents: db.prepare("SELECT COUNT(*) as count FROM students WHERE school_id = ?").get(schoolId).count,
      totalTeachers: db.prepare("SELECT COUNT(*) as count FROM users WHERE school_id = ? AND role = 'teacher'").get(schoolId).count,
      totalClasses: db.prepare("SELECT COUNT(*) as count FROM classes WHERE school_id = ?").get(schoolId).count,
      genderDist: db.prepare("SELECT gender, COUNT(*) as count FROM students WHERE school_id = ? GROUP BY gender").all(schoolId),
    };
    res.json(stats);
  });

  // --- Vite Middleware ---
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
