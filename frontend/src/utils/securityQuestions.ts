// Daftar pertanyaan keamanan untuk TNI AU
export const SECURITY_QUESTIONS = [
  // Pertanyaan Personal
  "Siapa nama ibu kandung Anda?",
  "Di kota mana Anda dilahirkan?",
  "Apa nama hewan peliharaan pertama Anda?",
  "Apa nama sekolah dasar Anda?",
  
  // Pertanyaan Militer TNI AU
  "Di pangkalan mana Anda pertama kali bertugas?",
  "Siapa nama komandan pertama Anda saat baru masuk TNI AU?",
  "Apa nomor 4 digit terakhir NRP (Nomor Registrasi Personel) Anda?",
  "Di tahun berapa Anda lulus pendidikan dasar militer?",
  "Apa nama kota tempat Anda mengikuti pendidikan militer pertama?",
  
  // Pertanyaan Keluarga
  "Apa nama panggilan ayah Anda?",
  "Di bulan apa Anda menikah? (atau jika belum: bulan lahir adik/kakak tertua)",
  "Apa nama lengkap kakek dari pihak ayah Anda?",
  
  // Pertanyaan Preferensi
  "Apa makanan favorit Anda saat masa kecil?",
  "Apa merk mobil/motor pertama yang Anda miliki?",
  "Apa nama tim olahraga favorit Anda?",
  
  // Pertanyaan Kenangan
  "Di kota mana Anda menghabiskan liburan terbaik Anda?",
  "Apa hobi Anda saat remaja?",
  "Siapa nama sahabat terbaik Anda saat SMA?",
];

// Validasi jawaban keamanan
export const validateSecurityAnswer = (answer: string): { valid: boolean; message?: string } => {
  if (!answer || answer.trim().length === 0) {
    return { valid: false, message: 'Jawaban tidak boleh kosong' };
  }
  
  if (answer.trim().length < 2) {
    return { valid: false, message: 'Jawaban terlalu pendek (minimal 2 karakter)' };
  }
  
  if (answer.trim().length > 100) {
    return { valid: false, message: 'Jawaban terlalu panjang (maksimal 100 karakter)' };
  }
  
  return { valid: true };
};

// Normalize jawaban untuk perbandingan (case-insensitive, trim whitespace)
export const normalizeAnswer = (answer: string): string => {
  return answer.trim().toLowerCase();
};
