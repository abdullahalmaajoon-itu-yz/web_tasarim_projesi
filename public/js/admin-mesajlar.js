// public/js/admin-mesajlar.js

const API_LIST = "/api/iletisim";       // GET: يرجّع كل الرسائل JSON
const API_DELETE = (id) => `/api/iletisim/${id}`; // DELETE: يحذف رسالة حسب id

const rowsEl = document.getElementById("rows");
const countEl = document.getElementById("count");
const statusEl = document.getElementById("status");
const refreshBtn = document.getElementById("refreshBtn");

function escapeHtml(str) {
  return String(str ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function formatDate(d) {
  if (!d) return "-";
  const date = new Date(d);
  if (isNaN(date.getTime())) return String(d);
  return date.toLocaleString("tr-TR");
}

function setStatus(text, type = "muted") {
  statusEl.textContent = text || "";
  statusEl.style.color =
    type === "error" ? "#ff5a5a" :
    type === "ok" ? "#4caf50" :
    "#9ca3af";
}

function renderRows(list) {
  rowsEl.innerHTML = "";

  if (!Array.isArray(list) || list.length === 0) {
    rowsEl.innerHTML = `
      <tr>
        <td colspan="6" style="padding:12px;" class="muted">
          Kayıt bulunamadı.
        </td>
      </tr>
    `;
    countEl.textContent = "0";
    return;
  }

  countEl.textContent = String(list.length);

  // يدعم: Id أو id + CreatedAt أو createdAt
  list.forEach((m) => {
    const id = m.Id ?? m.id ?? "-";
    const ad = m.AdSoyad ?? m.adSoyad ?? "";
    const email = m.Email ?? m.email ?? "";
    const mesaj = m.Mesaj ?? m.mesaj ?? "";
    const tarih = m.CreatedAt ?? m.createdAt ?? m.Tarih ?? m.tarih ?? "";

    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td style="padding:10px; white-space:nowrap;">${escapeHtml(id)}</td>
      <td style="padding:10px; white-space:nowrap;">${escapeHtml(ad)}</td>
      <td style="padding:10px; white-space:nowrap;">${escapeHtml(email)}</td>
      <td style="padding:10px; min-width:260px;">${escapeHtml(mesaj)}</td>
      <td style="padding:10px; white-space:nowrap;">${escapeHtml(formatDate(tarih))}</td>
      <td style="padding:10px; white-space:nowrap;">
        <button class="btn btn-ghost deleteBtn" data-id="${escapeHtml(id)}" type="button">
          Sil
        </button>
      </td>
      <td style="padding:10px; white-space:nowrap;">
  <button class="btn btn-ghost editBtn" data-id="${escapeHtml(id)}" data-mesaj="${escapeHtml(mesaj)}" type="button">
    Düzenle
  </button>
  </td>
    `;
    rowsEl.appendChild(tr);
  });
}

async function fetchMessages() {
  setStatus("Yükleniyor...");
  refreshBtn.disabled = true;

  try {
    const res = await fetch(API_LIST, { headers: { "Accept": "application/json" } });

    // إذا رجع HTML بالغلط
    const contentType = res.headers.get("content-type") || "";
    if (!contentType.includes("application/json")) {
      const txt = await res.text();
      throw new Error("JSON yerine farklı bir cevap geldi. İlk 120 karakter: " + txt.slice(0, 120));
    }

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data?.message || "Sunucu hatası");
    }

    renderRows(data);
    setStatus("✔ Liste güncellendi", "ok");
  } catch (err) {
    console.error(err);
    renderRows([]);
    setStatus("Veriler alınamadı (Sunucu/DB kontrol edin). " + err.message, "error");
  } finally {
    refreshBtn.disabled = false;
  }
}

async function deleteMessage(id) {
  if (!id || id === "-") return;

  const ok = confirm(`ID: ${id} mesajını silmek istiyor musunuz?`);
  if (!ok) return;

  setStatus("Siliniyor...");

  try {
    const res = await fetch(API_DELETE(id), { method: "DELETE" });

    if (!res.ok) {
      const txt = await res.text();
      throw new Error(txt || "Silme işlemi başarısız");
    }

    setStatus("✔ Mesaj silindi", "ok");
    await fetchMessages();
  } catch (err) {
    console.error(err);
    setStatus("Silme hatası: " + err.message, "error");
  }
}

// زر refresh
refreshBtn.addEventListener("click", fetchMessages);

// Delete buttons (event delegation)
rowsEl.addEventListener("click", (e) => {
  const del = e.target.closest(".deleteBtn");
  if (del) {
    const id = del.getAttribute("data-id");
    deleteMessage(id);
    return;
  }

  const edit = e.target.closest(".editBtn");
  if (edit) {
    const id = edit.getAttribute("data-id");
    const oldMesaj = edit.getAttribute("data-mesaj") || "";
    const newMesaj = prompt("Yeni mesajı giriniz:", oldMesaj);
    if (newMesaj === null) return; // cancel
    if (!newMesaj.trim()) {
      alert("Mesaj boş olamaz!");
      return;
    }
    updateMessage(id, newMesaj.trim());
  }
});


// أول تحميل
document.addEventListener("DOMContentLoaded", fetchMessages);

// DELETE /api/iletisim/:id  (Silme)
app.delete("/api/iletisim/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (!id) return res.status(400).send("Geçersiz ID");

    const pool = await sql.connect(dbConfig);
    const result = await pool.request()
      .input("Id", sql.Int, id)
      .query("DELETE FROM IletisimMesajlari WHERE Id = @Id");

    if (result.rowsAffected[0] === 0) {
      return res.status(404).send("Kayıt bulunamadı");
    }

    res.send("OK");
  } catch (err) {
    console.error("❌ Silme hatası:", err);
    res.status(500).send("Veritabanı hatası");
  }
});
async function updateMessage(id, newMesaj) {
  setStatus("Güncelleniyor...");

  try {
    const res = await fetch(`/api/iletisim/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mesaj: newMesaj })
    });

    if (!res.ok) {
      const txt = await res.text();
      throw new Error(txt || "Güncelleme başarısız");
    }

    setStatus("✔ Mesaj güncellendi", "ok");
    await fetchMessages();
  } catch (err) {
    console.error(err);
    setStatus("Güncelleme hatası: " + err.message, "error");
  }
}

