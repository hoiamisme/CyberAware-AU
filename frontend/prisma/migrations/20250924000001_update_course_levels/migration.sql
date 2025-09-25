-- Migration to update course levels from Indonesian to English
-- This migration updates existing course levels and sets the new default

-- Update existing level values
UPDATE Course SET level = 'beginner' WHERE level IN ('Pemula', 'Dasar', 'Basic');
UPDATE Course SET level = 'intermediate' WHERE level IN ('Menengah', 'Intermediate');
UPDATE Course SET level = 'expert' WHERE level IN ('Lanjutan', 'Lanjut', 'Advanced', 'Mahir', 'Expert');

-- Set any remaining null or empty levels to 'beginner'
UPDATE Course SET level = 'beginner' WHERE level IS NULL OR level = '';