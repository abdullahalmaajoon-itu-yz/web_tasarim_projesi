const express = require("express");
const sql = require("mssql");
const path = require("path");

const app = express();
const PORT = 3000;

/* ================================
   MIDDLEWARE
================================ */
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

/* ================================
   STATIC FILES
================================ */
app.use(express.static(path.join(__dirname, "../public")));

/* ================================
   MSSQL CONFIG (sa USER)
================================ */
const dbConfig = {
  user: "sa",
  password: "Sa@123456",
  server: "localhost",
  database: "SaglikliYasamDB",
  options: {
    encrypt: false,
    trustServerCertificate: true,
  },
};

/* ================================
   TEST DB CONNECTION
================================ */
sql.connect(dbConfig)
  .then(() => {
    console.log("✅ MSSQL bağlantısı başarılı");
  })
  .catch((err) => {
    console.error("❌ MSSQL bağlantı hatası:", err);
  });

/* ================================
   ROUTES
================================ */

// Ana sayfa
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "../public/index.html"));
});

// İletişim formu POST (كما هو - ما لمست شي)
app.post("/iletisim", async (req, res) => {
  try {
    const { adsoyad, email, mesaj } = req.body;

    if (!adsoyad || !email || !mesaj) {
      return res.status(400).send("Eksik bilgi gönderildi");
    }

    const pool = await sql.connect(dbConfig);

    await pool.request()
      .input("AdSoyad", sql.NVarChar, adsoyad)
      .input("Email", sql.NVarChar, email)
      .input("Mesaj", sql.NVarChar, mesaj)
      .query(`
        INSERT INTO IletisimMesajlari (AdSoyad, Email, Mesaj)
        VALUES (@AdSoyad, @Email, @Mesaj)
      `);

    // نفس ردّك الحالي
    res.send("Mesajınız başarıyla gönderildi");
  } catch (err) {
    console.error("❌ Veritabanı hatası:", err);
    res.status(500).send("Veritabanı hatası");
  }
});

/* ================================
   CRUD - READ (GET)
   يجيب كل الرسائل من قاعدة البيانات
================================ */
app.get("/api/iletisim", async (req, res) => {
  try {
    const pool = await sql.connect(dbConfig);

    const result = await pool.request().query(`
      SELECT Id, AdSoyad, Email, Mesaj, CreatedAt
      FROM IletisimMesajlari
      ORDER BY Id DESC
    `);

    res.json(result.recordset);
  } catch (err) {
    console.error("❌ READ hatası:", err);
    res.status(500).json({ error: "Veritabanı hatası" });
  }
});

/* ================================
   CRUD - DELETE (DELETE)
   يحذف رسالة حسب Id
================================ */
app.delete("/api/iletisim/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: "Geçersiz Id" });
    }

    const pool = await sql.connect(dbConfig);

    const result = await pool.request()
      .input("Id", sql.Int, id)
      .query(`
        DELETE FROM IletisimMesajlari
        WHERE Id = @Id
      `);

    // rowsAffected[0] = عدد الصفوف المحذوفة
    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ error: "Kayıt bulunamadı" });
    }

    res.json({ ok: true, deletedId: id });
  } catch (err) {
    console.error("❌ DELETE hatası:", err);
    res.status(500).json({ error: "Veritabanı hatası" });
  }
});

/* ================================
   CRUD - READ (GET ALL)
================================ */
app.get("/api/iletisim", async (req, res) => {
  try {
    const pool = await sql.connect(dbConfig);

    const result = await pool.request().query(`
      SELECT Id, AdSoyad, Email, Mesaj, CreatedAt
      FROM IletisimMesajlari
      ORDER BY CreatedAt DESC
    `);

    return res.json(result.recordset); // JSON response
  } catch (err) {
    console.error("❌ READ /api/iletisim hatası:", err);
    return res.status(500).json({ error: "Veritabanı hatası" });
  }
});

/* ================================
   CRUD - DELETE (BY ID)
================================ */
app.delete("/api/iletisim/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!id) return res.status(400).json({ error: "Geçersiz ID" });

    const pool = await sql.connect(dbConfig);

    const result = await pool.request()
      .input("Id", sql.Int, id)
      .query(`DELETE FROM IletisimMesajlari WHERE Id = @Id`);

    // rowsAffected[0] = kaç satır silindi
    if (result.rowsAffected && result.rowsAffected[0] > 0) {
      return res.json({ success: true });
    } else {
      return res.status(404).json({ success: false, error: "Kayıt bulunamadı" });
    }
  } catch (err) {
    console.error("❌ DELETE /api/iletisim/:id hatası:", err);
    return res.status(500).json({ error: "Veritabanı hatası" });
  }
});

/* ================================
   CRUD - UPDATE (PUT)
   Mesaj güncelleme (ID ile)
================================ */
app.put("/api/iletisim/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (!id) return res.status(400).json({ error: "Geçersiz ID" });

    // نسمح بتحديث Mesaj فقط (أكثر أمانًا وأسهل للدكتور)
    const { mesaj } = req.body;
    if (!mesaj || !mesaj.trim()) {
      return res.status(400).json({ error: "Mesaj boş olamaz" });
    }

    const pool = await sql.connect(dbConfig);

    const result = await pool.request()
      .input("Id", sql.Int, id)
      .input("Mesaj", sql.NVarChar, mesaj)
      .query(`
        UPDATE IletisimMesajlari
        SET Mesaj = @Mesaj
        WHERE Id = @Id
      `);

    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ error: "Kayıt bulunamadı" });
    }

    return res.json({ ok: true });
  } catch (err) {
    console.error("❌ UPDATE hatası:", err);
    return res.status(500).json({ error: "Veritabanı hatası" });
  }
});

/* ================================
   START SERVER
================================ */
app.listen(PORT, () => {
  console.log(`🚀 Server çalışıyor: http://localhost:${PORT}`);
});
