-- Step 3: Tambah quizzes
INSERT INTO Quiz (question, answer, courseId, createdAt, updatedAt) VALUES 
-- Quiz untuk Advanced Network Security (courseId: 4)
('Apa yang dimaksud dengan Defense in Depth?', 1, 4, datetime('now'), datetime('now')),
('SIEM berfungsi untuk?', 2, 4, datetime('now'), datetime('now')),

-- Quiz untuk Incident Response (courseId: 5)
('Tahap pertama dalam incident response adalah?', 0, 5, datetime('now'), datetime('now')),
('Apa tujuan digital forensics?', 1, 5, datetime('now'), datetime('now'));
