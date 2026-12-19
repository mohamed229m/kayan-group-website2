const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const cors = require("cors");
const path = require("path");

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));

const db = new sqlite3.Database(path.join(__dirname, "quotes.db"));

db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS quotes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      client_name TEXT NOT NULL,
      client_phone TEXT NOT NULL,
      band TEXT,
      details TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);
});

app.post("/api/quotes", (req, res) => {
  const { clientName, clientPhone, band, details } = req.body;

  if (!clientName || !clientPhone) {
    return res.status(400).json({ ok: false, message: "الاسم ورقم الهاتف مطلوبان" });
  }

  const sql = `
    INSERT INTO quotes (client_name, client_phone, band, details)
    VALUES (?, ?, ?, ?)
  `;

  db.run(sql, [clientName, clientPhone, band || "", details || ""], function (err) {
    if (err) {
      console.error(err.message);
      return res.status(500).json({ ok: false, message: "حدث خطأ أثناء الحفظ" });
    }
    res.json({ ok: true, id: this.lastID, message: "تم حفظ طلب التسعير بنجاح" });
  });
});

app.get("/api/quotes", (req, res) => {
  db.all("SELECT * FROM quotes ORDER BY id DESC", [], (err, rows) => {
    if (err) {
      return res.status(500).json({ ok: false, message: "خطأ في قراءة البيانات" });
    }
    res.json({ ok: true, data: rows });
  });
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Kayan Group server running at http://localhost:${PORT}`);
});