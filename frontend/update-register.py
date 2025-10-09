# Script untuk menambahkan Security Questions ke register.tsx
# Cara pakai: python update-register.py

import re

def update_register_file():
    file_path = r'c:\Users\azzam\CyberAwareAU\frontend\src\pages\register.tsx'
    
    # Baca file
    with open(file_path, 'r', encoding='utf-8') as f:
        content = f.read()
    
    # 1. Tambah import
    old_import = "import { useAuth } from '../contexts/AuthContext'"
    new_import = """import { useAuth } from '../contexts/AuthContext'
import { SECURITY_QUESTIONS, validateSecurityAnswer } from '../utils/securityQuestions'"""
    
    if 'securityQuestions' not in content:
        content = content.replace(old_import, new_import)
        print("✅ Import ditambahkan")
    else:
        print("⏭️  Import sudah ada")
    
    # 2. Tambah fields ke formData state
    old_form_data = """  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    rank: '',
    unit: ''
  })"""
    
    new_form_data = """  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    rank: '',
    unit: '',
    securityQuestion1: '',
    securityAnswer1: '',
    securityQuestion2: '',
    securityAnswer2: '',
    securityQuestion3: '',
    securityAnswer3: ''
  })"""
    
    if 'securityQuestion1' not in content:
        content = content.replace(old_form_data, new_form_data)
        print("✅ FormData state diupdate")
    else:
        print("⏭️  FormData sudah diupdate")
    
    # 3. Tambah validasi security questions (sebelum captcha validation)
    security_validation = """
    // Security Questions Validation
    if (!formData.securityQuestion1 || !formData.securityQuestion2 || !formData.securityQuestion3) {
      setError('Pilih 3 pertanyaan keamanan yang berbeda')
      return false
    }

    // Check for duplicate questions
    const questions = [formData.securityQuestion1, formData.securityQuestion2, formData.securityQuestion3]
    const uniqueQuestions = new Set(questions)
    if (uniqueQuestions.size !== 3) {
      setError('Ketiga pertanyaan keamanan harus berbeda')
      return false
    }

    // Validate security answers
    const answer1Valid = validateSecurityAnswer(formData.securityAnswer1)
    const answer2Valid = validateSecurityAnswer(formData.securityAnswer2)
    const answer3Valid = validateSecurityAnswer(formData.securityAnswer3)

    if (!answer1Valid.valid) {
      setError(`Jawaban 1: ${answer1Valid.message}`)
      return false
    }
    if (!answer2Valid.valid) {
      setError(`Jawaban 2: ${answer2Valid.message}`)
      return false
    }
    if (!answer3Valid.valid) {
      setError(`Jawaban 3: ${answer3Valid.message}`)
      return false
    }

"""
    
    captcha_validation_marker = "    // Captcha validation\n    if (!captchaVerified) {"
    if 'Security Questions Validation' not in content and captcha_validation_marker in content:
        content = content.replace(captcha_validation_marker, security_validation + captcha_validation_marker)
        print("✅ Validasi security questions ditambahkan")
    elif 'Security Questions Validation' in content:
        print("⏭️  Validasi sudah ada")
    else:
        print("❌ Tidak menemukan marker untuk validasi")
    
    # 4. Update API call
    old_api_body = """          name: formData.name,
          email: formData.email,
          password: formData.password,
          rank: formData.rank,
          unit: formData.unit"""
    
    new_api_body = """          name: formData.name,
          email: formData.email,
          password: formData.password,
          rank: formData.rank,
          unit: formData.unit,
          securityQuestion1: formData.securityQuestion1,
          securityAnswer1: formData.securityAnswer1,
          securityQuestion2: formData.securityQuestion2,
          securityAnswer2: formData.securityAnswer2,
          securityQuestion3: formData.securityQuestion3,
          securityAnswer3: formData.securityAnswer3"""
    
    if 'securityQuestion1: formData.securityQuestion1' not in content:
        content = content.replace(old_api_body, new_api_body)
        print("✅ API body diupdate")
    else:
        print("⏭️  API body sudah diupdate")
    
    # 5. Tambah UI - cari closing div dari Unit/Satuan field
    # Ini lebih kompleks, akan ditambahkan secara manual atau dengan marker khusus
    
    # Simpan file
    with open(file_path, 'w', encoding='utf-8') as f:
        f.write(content)
    
    print("\n✨ File berhasil diupdate!")
    print("⚠️  CATATAN: UI untuk security questions belum ditambahkan.")
    print("📝 Silakan tambahkan UI secara manual mengikuti REGISTER_UPDATE_GUIDE.md bagian #5")

if __name__ == '__main__':
    try:
        update_register_file()
    except Exception as e:
        print(f"❌ Error: {e}")
        print("Silakan lakukan update manual menggunakan REGISTER_UPDATE_GUIDE.md")
