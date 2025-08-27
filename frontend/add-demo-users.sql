-- Add demo users for enrollment testing
INSERT OR IGNORE INTO User (id, name, email, password, role, rank, unit, createdAt, updatedAt) VALUES 
(1, 'Administrator TNI AU', 'admin@tni.au.mil.id', '$2a$10$demo.hash.password.admin123', 'admin', 'Kolonel', 'Cyber Command', datetime('now'), datetime('now')),
(2, 'Demo User TNI AU', 'demo@tni.au.mil.id', '$2a$10$demo.hash.password.demo123', 'student', 'Letnan', 'Skuadron 11', datetime('now'), datetime('now'));
