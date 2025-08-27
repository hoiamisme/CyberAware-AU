-- Step 4: Tambah quiz options
INSERT INTO QuizOption (text, quizId, createdAt, updatedAt) VALUES 
-- Options untuk quiz 1 (Defense in Depth)
('Menggunakan hanya satu layer keamanan', 1, datetime('now'), datetime('now')),
('Menggunakan multiple layers untuk keamanan', 1, datetime('now'), datetime('now')),
('Menyerang dari berbagai arah', 1, datetime('now'), datetime('now')),

-- Options untuk quiz 2 (SIEM)
('Monitoring jaringan', 2, datetime('now'), datetime('now')),
('Menganalisis log dan event keamanan', 2, datetime('now'), datetime('now')),
('Backup data', 2, datetime('now'), datetime('now')),

-- Options untuk quiz 3 (Incident Response)
('Preparation/Persiapan', 3, datetime('now'), datetime('now')),
('Containment/Pembatasan', 3, datetime('now'), datetime('now')),
('Recovery/Pemulihan', 3, datetime('now'), datetime('now')),

-- Options untuk quiz 4 (Digital Forensics)
('Menghapus evidence', 4, datetime('now'), datetime('now')),
('Mengumpulkan dan menganalisis evidence digital', 4, datetime('now'), datetime('now')),
('Membuat virus', 4, datetime('now'), datetime('now'));
