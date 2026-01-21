document.getElementById("iletisimForm").addEventListener("submit", function (e) {
    e.preventDefault();

    let adsoyad = document.getElementById("adsoyad").value.trim();
    let email = document.getElementById("email").value.trim();
    let mesaj = document.getElementById("mesaj").value.trim();
    let sonuc = document.getElementById("sonuc");

    if (adsoyad === "" || email === "" || mesaj === "") {
        sonuc.style.color = "red";
        sonuc.innerText = "Lütfen tüm alanları doldurunuz.";
        return;
    }

    fetch("http://localhost:3000/iletisim", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ adsoyad, email, mesaj })
    })
    .then(res => res.json())
    .then(data => {
        sonuc.style.color = "green";
        sonuc.innerText = "Mesajınız başarıyla gönderildi.";
        document.getElementById("iletisimForm").reset();
    })
    .catch(err => {
        sonuc.style.color = "red";
        sonuc.innerText = "Bir hata oluştu.";
    });
});
