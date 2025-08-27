-- add-courses.sql
-- Menambah kursus Pentest & Vulnerability Assessment
INSERT INTO Course (title, description, level, duration, createdAt, updatedAt) VALUES 
('Pentest & Vulnerability Assessment', 'Kursus lanjutan untuk melakukan penetration testing dan vulnerability assessment pada sistem IT TNI AU', 'Lanjutan', '8 jam', datetime('now'), datetime('now'));

-- Menambah kursus Social Engineering Defense  
INSERT INTO Course (title, description, level, duration, createdAt, updatedAt) VALUES 
('Social Engineering & Phishing Defense', 'Memahami teknik social engineering dan cara melindungi personel TNI AU dari serangan phishing dan manipulasi sosial', 'Menengah', '6 jam', datetime('now'), datetime('now'));

-- Menambah chapters untuk Pentest course (ID 4)
INSERT INTO Chapter (title, content, videoUrl, "order", courseId, createdAt, updatedAt) VALUES 
('Pengantar Penetration Testing', 'Penetration testing adalah metode untuk menguji keamanan sistem dengan cara mensimulasikan serangan cyber. Dalam modul ini, Anda akan mempelajari metodologi, tools, dan best practices dalam melakukan pentest yang aman dan efektif.', 'https://www.youtube.com/embed/10JZ_D3ELwOQ', 1, 4, datetime('now'), datetime('now')),
('Scanning & Enumeration', 'Tahap scanning dan enumeration adalah fase krusial dalam penetration testing. Anda akan belajar menggunakan tools seperti Nmap, Masscan, dan Burp Suite untuk mengidentifikasi target dan mengumpulkan informasi sistem.', 'https://www.youtube.com/embed/11JZ_D3ELwOQ', 2, 4, datetime('now'), datetime('now')),
('Exploitation & Post-Exploitation', 'Setelah menemukan vulnerability, tahap exploitation dimulai. Modul ini mengajarkan cara mengeksploitasi kerentanan dengan aman, mendapatkan akses, dan melakukan post-exploitation untuk assessment yang komprehensif.', 'https://www.youtube.com/embed/12JZ_D3ELwOQ', 3, 4, datetime('now'), datetime('now'));

-- Menambah chapters untuk Social Engineering course (ID 5)
INSERT INTO Chapter (title, content, videoUrl, "order", courseId, createdAt, updatedAt) VALUES 
('Psikologi Social Engineering', 'Social engineering memanfaatkan psikologi manusia untuk mendapatkan akses atau informasi. Pelajari bagaimana penyerang menggunakan manipulasi psikologis dan cara mengenali teknik-teknik ini.', 'https://www.youtube.com/embed/13JZ_D3ELwOQ', 1, 5, datetime('now'), datetime('now')),
('Jenis-jenis Serangan Phishing', 'Phishing memiliki banyak variasi: email phishing, spear phishing, vishing, smishing. Setiap jenis memiliki karakteristik dan target yang berbeda. Pelajari cara mengidentifikasi dan menghindari setiap jenis serangan.', 'https://www.youtube.com/embed/14JZ_D3ELwOQ', 2, 5, datetime('now'), datetime('now')),
('Pertahanan dan Awareness', 'Membangun kultur keamanan siber yang kuat dimulai dari awareness setiap individu. Pelajari strategi untuk meningkatkan kesadaran keamanan dan membuat protokol pertahanan yang efektif.', 'https://www.youtube.com/embed/15JZ_D3ELwOQ', 3, 5, datetime('now'), datetime('now'));

-- Menambah quiz untuk Pentest course (ID 4)
INSERT INTO Quiz (question, answer, courseId, createdAt, updatedAt) VALUES 
('Apa tujuan utama penetration testing?', 1, 4, datetime('now'), datetime('now')),
('Tool manakah yang paling umum digunakan untuk network scanning?', 0, 4, datetime('now'), datetime('now')),
('Apa yang dimaksud dengan post-exploitation?', 2, 4, datetime('now'), datetime('now'));

-- Menambah quiz untuk Social Engineering course (ID 5)
INSERT INTO Quiz (question, answer, courseId, createdAt, updatedAt) VALUES 
('Apa yang dimaksud dengan spear phishing?', 1, 5, datetime('now'), datetime('now')),
('Manakah tanda-tanda email phishing?', 2, 5, datetime('now'), datetime('now'));

-- Menambah quiz options untuk Pentest quiz
INSERT INTO QuizOption (text, "order", quizId) VALUES 
-- Quiz 1 options (quizId 6)
('Mencari kelemahan sistem', 0, 6),
('Mengidentifikasi dan menguji kerentanan keamanan', 1, 6),
('Merusak sistem target', 2, 6),
('Menginstall malware', 3, 6),
-- Quiz 2 options (quizId 7)
('Nmap', 0, 7),
('Microsoft Word', 1, 7),
('Google Chrome', 2, 7),
('Adobe Photoshop', 3, 7),
-- Quiz 3 options (quizId 8)
('Mematikan sistem', 0, 8),
('Scanning network', 1, 8),
('Aktivitas setelah berhasil masuk ke sistem', 2, 8),
('Membuat laporan', 3, 8);

-- Menambah quiz options untuk Social Engineering quiz
INSERT INTO QuizOption (text, "order", quizId) VALUES 
-- Quiz 4 options (quizId 9)
('Phishing massal ke banyak orang', 0, 9),
('Phishing yang menargetkan individu atau organisasi tertentu', 1, 9),
('Phishing melalui telepon', 2, 9),
('Phishing melalui media sosial', 3, 9),
-- Quiz 5 options (quizId 10)
('Sender yang dikenal', 0, 10),
('Tidak ada link mencurigakan', 1, 10),
('Urgensi palsu dan grammar yang buruk', 2, 10),
('Alamat email resmi', 3, 10);
