document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("iletisimForm");
  const msg = document.getElementById("formMessage");

  form.addEventListener("submit", async (e) => {
    e.preventDefault(); // 

    const formData = new FormData(form);
    const data = Object.fromEntries(formData.entries());

    try {
      const res = await fetch("/api/iletisim", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
      });

      const result = await res.json();

      if (result.success) {
        msg.style.color = "lightgreen";
        msg.textContent = "Mesajınız başarıyla gönderildi ✅";
        form.reset();
      } else {
        msg.style.color = "red";
        msg.textContent = "Veritabanı hatası ❌";
      }

    } catch (err) {
      msg.style.color = "red";
      msg.textContent = "Sunucu hatası ❌";
    }
  });
});
