import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database("dental_log.db");

// Initialize database
db.exec(`
  CREATE TABLE IF NOT EXISTS patients (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    phone TEXT,
    email TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS appointments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    patient_id INTEGER,
    patient_name TEXT NOT NULL,
    appointment_date TEXT NOT NULL,
    status TEXT DEFAULT 'Scheduled',
    notes TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(patient_id) REFERENCES patients(id)
  );

  CREATE TABLE IF NOT EXISTS treatments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    patient_id INTEGER NOT NULL,
    procedure TEXT NOT NULL,
    treatment_date TEXT NOT NULL,
    notes TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(patient_id) REFERENCES patients(id)
  );

  CREATE TABLE IF NOT EXISTS logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    patient_name TEXT NOT NULL,
    dentist_name TEXT NOT NULL,
    procedure TEXT NOT NULL,
    visit_date TEXT NOT NULL,
    status TEXT DEFAULT 'Completed',
    notes TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Patients API
  app.get("/api/patients", (req, res) => {
    try {
      const patients = db.prepare("SELECT * FROM patients ORDER BY name ASC").all();
      res.json(patients);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch patients" });
    }
  });

  app.post("/api/patients", (req, res) => {
    const { name, phone, email } = req.body;
    try {
      const info = db.prepare("INSERT INTO patients (name, phone, email) VALUES (?, ?, ?)").run(name, phone, email);
      res.json({ id: info.lastInsertRowid });
    } catch (error) {
      res.status(500).json({ error: "Failed to create patient" });
    }
  });

  app.get("/api/patients/:id/history", (req, res) => {
    try {
      const appointments = db.prepare("SELECT * FROM appointments WHERE patient_id = ? ORDER BY appointment_date DESC").all(req.params.id);
      const treatments = db.prepare("SELECT * FROM treatments WHERE patient_id = ? ORDER BY treatment_date DESC").all(req.params.id);
      res.json({ appointments, treatments });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch patient history" });
    }
  });

  // Appointments API
  app.get("/api/appointments", (req, res) => {
    try {
      const appointments = db.prepare("SELECT * FROM appointments ORDER BY appointment_date ASC").all();
      res.json(appointments);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch appointments" });
    }
  });

  app.post("/api/appointments", (req, res) => {
    const { patient_id, patient_name, appointment_date, status, notes } = req.body;
    try {
      const info = db.prepare(`
        INSERT INTO appointments (patient_id, patient_name, appointment_date, status, notes)
        VALUES (?, ?, ?, ?, ?)
      `).run(patient_id, patient_name, appointment_date, status, notes);
      res.json({ id: info.lastInsertRowid });
    } catch (error) {
      res.status(500).json({ error: "Failed to create appointment" });
    }
  });

  // Treatments API
  app.get("/api/treatments", (req, res) => {
    try {
      const treatments = db.prepare(`
        SELECT t.*, p.name as patient_name 
        FROM treatments t 
        JOIN patients p ON t.patient_id = p.id 
        ORDER BY t.treatment_date DESC
      `).all();
      res.json(treatments);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch treatments" });
    }
  });

  app.post("/api/treatments", (req, res) => {
    const { patient_id, procedure, treatment_date, notes } = req.body;
    try {
      const info = db.prepare(`
        INSERT INTO treatments (patient_id, procedure, treatment_date, notes)
        VALUES (?, ?, ?, ?)
      `).run(patient_id, procedure, treatment_date, notes);
      res.json({ id: info.lastInsertRowid });
    } catch (error) {
      res.status(500).json({ error: "Failed to create treatment record" });
    }
  });

  // Legacy Logs API
  app.get("/api/logs", (req, res) => {
    try {
      const logs = db.prepare("SELECT * FROM logs ORDER BY visit_date DESC").all();
      res.json(logs);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch logs" });
    }
  });

  app.post("/api/logs", (req, res) => {
    const { patient_name, dentist_name, procedure, visit_date, status, notes } = req.body;
    try {
      const info = db.prepare(`
        INSERT INTO logs (patient_name, dentist_name, procedure, visit_date, status, notes)
        VALUES (?, ?, ?, ?, ?, ?)
      `).run(patient_name, dentist_name, procedure, visit_date, status, notes);
      res.json({ id: info.lastInsertRowid });
    } catch (error) {
      res.status(500).json({ error: "Failed to create log entry" });
    }
  });

  app.delete("/api/logs/:id", (req, res) => {
    try {
      db.prepare("DELETE FROM logs WHERE id = ?").run(req.params.id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete log entry" });
    }
  });

  // Vite middleware for development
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
