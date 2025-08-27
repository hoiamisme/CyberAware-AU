-- Step 2: Tambah chapters untuk course ID 4 dan 5
INSERT INTO Chapter (title, content, videoUrl, "order", courseId, createdAt, updatedAt) VALUES 
-- Chapters untuk Advanced Network Security (courseId: 4)
('Network Security Architecture', 'Arsitektur keamanan jaringan enterprise mencakup defense in depth, network segmentation, dan secure network design principles untuk infrastruktur TNI AU.', 'https://www.youtube.com/embed/20JZ_D3ELwOQ', 1, 4, datetime('now'), datetime('now')),
('Advanced Firewall & IPS', 'Konfigurasi dan management advanced firewall, IPS/IDS, dan security appliances untuk melindungi jaringan critical infrastructure TNI AU.', 'https://www.youtube.com/embed/21JZ_D3ELwOQ', 2, 4, datetime('now'), datetime('now')),
('Network Monitoring & SIEM', 'Implementasi network monitoring tools dan Security Information Event Management (SIEM) untuk deteksi dini ancaman cyber.', 'https://www.youtube.com/embed/22JZ_D3ELwOQ', 3, 4, datetime('now'), datetime('now')),

-- Chapters untuk Incident Response (courseId: 5)
('Incident Response Framework', 'Framework dan metodologi untuk incident response, termasuk NIST framework dan best practices untuk organisasi militer.', 'https://www.youtube.com/embed/23JZ_D3ELwOQ', 1, 5, datetime('now'), datetime('now')),
('Digital Evidence Collection', 'Teknik pengumpulan dan preservasi digital evidence sesuai standar forensik untuk keperluan investigasi dan legal.', 'https://www.youtube.com/embed/24JZ_D3ELwOQ', 2, 5, datetime('now'), datetime('now')),
('Malware Analysis', 'Analisis static dan dynamic malware untuk memahami attack vector dan dampak serangan pada sistem TNI AU.', 'https://www.youtube.com/embed/25JZ_D3ELwOQ', 3, 5, datetime('now'), datetime('now'));
