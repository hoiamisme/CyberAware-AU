-- step4-quiz-options-fixed.sql
-- Tambah quiz options tanpa timestamp

INSERT INTO QuizOption (text, "order", quizId) VALUES 
-- Options untuk Quiz ID 4 (Advanced Network Security - Firewalls)
('Firewall hardware saja', 0, 4),
('Firewall software saja', 1, 4),
('Kombinasi hardware dan software firewall', 2, 4),
('Tidak perlu firewall', 3, 4),

-- Options untuk Quiz ID 5 (Advanced Network Security - IDS vs IPS)
('IDS hanya mendeteksi, IPS dapat memblokir', 0, 5),
('IDS dan IPS sama saja', 1, 5),
('IPS hanya mendeteksi, IDS dapat memblokir', 2, 5),
('Keduanya tidak berguna', 3, 5),

-- Options untuk Quiz ID 6 (Incident Response - SIEM)
('Sistem untuk backup data', 0, 6),
('Security Information and Event Management', 1, 6),
('Software untuk install aplikasi', 2, 6),
('Sistem untuk email', 3, 6);
