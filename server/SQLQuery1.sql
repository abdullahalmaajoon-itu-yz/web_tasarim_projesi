USE SaglikliYasamDB;
GO
CREATE TABLE IletisimMesajlari (
    Id INT IDENTITY(1,1) PRIMARY KEY,
    AdSoyad NVARCHAR(100) NOT NULL,
    Email NVARCHAR(100) NOT NULL,
    Mesaj NVARCHAR(500) NOT NULL,
    Tarih DATETIME DEFAULT GETDATE()
);
INSERT INTO IletisimMesajlari (AdSoyad, Email, Mesaj)
VALUES (N'Abdullah', N'test@test.com', N'Deneme mesajı');

SELECT * FROM IletisimMesajlari;
