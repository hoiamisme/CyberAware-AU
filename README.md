# CyberAware AU 🛡️

Platform edukasi keamanan siber berbasis web untuk meningkatkan kesadaran cybersecurity di Indonesia.

## 📋 Deskripsi

CyberAware AU adalah Learning Management System (LMS) yang dirancang khusus untuk pelatihan dan edukasi keamanan siber. Platform ini menyediakan kursus interaktif, quiz, gamification, dan sertifikat untuk meningkatkan engagement pengguna dalam belajar cybersecurity.

## ✨ Fitur Utama

- 🎓 **Manajemen Kursus** - Sistem pembelajaran terstruktur dengan berbagai level
- 📝 **Quiz Interaktif** - Evaluasi pemahaman dengan sistem quiz yang dinamis
- 🎮 **Gamification** - Sistem poin, badges, dan leaderboard untuk meningkatkan engagement
- 🏆 **Sertifikat Digital** - Generate sertifikat otomatis setelah menyelesaikan kursus
- 📊 **Dashboard Admin** - Monitoring dan manajemen konten pembelajaran
- 📈 **Analytics & Reporting** - Tracking progress dan performa pengguna
- 🔒 **Keamanan Berlapis** - Implementasi best practices security
- 📱 **Responsive Design** - Akses dari berbagai perangkat

## 🛠️ Tech Stack

### Frontend
- **Framework**: Next.js 14 dengan TypeScript
- **UI Library**: React 18
- **Styling**: Tailwind CSS
- **State Management**: React Context API
- **HTTP Client**: Axios
- **PDF Generation**: jsPDF & html2canvas

### Backend
- **Framework**: NestJS dengan TypeScript
- **Database**: PostgreSQL / SQLite
- **ORM**: Prisma
- **Authentication**: JWT
- **API Documentation**: Swagger

### Monitoring & DevOps
- **Monitoring**: Prometheus & Grafana
- **Containerization**: Docker & Docker Compose
- **Version Control**: Git & GitHub

## 📦 Struktur Proyek

```
CyberAwareAU/
├── frontend/          # Next.js application
│   ├── src/
│   │   ├── components/  # Reusable components
│   │   ├── pages/       # Next.js pages
│   │   ├── styles/      # Global styles
│   │   ├── types/       # TypeScript types
│   │   └── utils/       # Utility functions
│   ├── public/          # Static assets
│   └── prisma/          # Database schema & migrations
├── backend/           # NestJS application
│   ├── src/
│   │   ├── auth/        # Authentication module
│   │   ├── users/       # User management
│   │   ├── course/      # Course management
│   │   ├── lessons/     # Lesson management
│   │   └── prisma/      # Prisma service
│   └── prisma/          # Database schema
├── monitoring/        # Prometheus & Grafana configs
└── docker-compose.yml # Docker orchestration
```

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- PostgreSQL 14+ (atau gunakan SQLite untuk development)
- Docker & Docker Compose (optional)

### Installation

1. **Clone repository**
```bash
git clone https://github.com/hoiamisme/CyberAware-AU.git
cd CyberAware-AU
```

2. **Setup Frontend**
```bash
cd frontend
npm install
cp .env.example .env.local
# Edit .env.local dengan konfigurasi Anda
npx prisma generate
npx prisma migrate dev
npm run dev
```

3. **Setup Backend**
```bash
cd backend/backend
npm install
cp .env.example .env
# Edit .env dengan konfigurasi Anda
npx prisma generate
npx prisma migrate dev
npm run start:dev
```

4. **Setup Monitoring (Optional)**
```bash
docker-compose -f docker-compose.monitoring.yml up -d
```

### Akses Aplikasi

- Frontend: http://localhost:3000
- Backend API: http://localhost:3001
- Grafana: http://localhost:3002
- Prometheus: http://localhost:9090

## 📝 Environment Variables

### Frontend (.env.local)
```env
DATABASE_URL="postgresql://user:password@localhost:5432/cyberaware"
NEXTAUTH_SECRET="your-secret-key"
NEXTAUTH_URL="http://localhost:3000"
NEXT_PUBLIC_API_URL="http://localhost:3001"
```

### Backend (.env)
```env
DATABASE_URL="postgresql://user:password@localhost:5432/cyberaware"
JWT_SECRET="your-jwt-secret"
PORT=3001
```

## 🧪 Testing

```bash
# Frontend tests
cd frontend
npm run test

# Backend tests
cd backend/backend
npm run test
npm run test:e2e
```

## 📊 Database Schema

Database menggunakan Prisma ORM dengan schema yang mencakup:
- Users & Authentication
- Courses & Lessons
- Quiz & Questions
- Enrollments & Progress
- Certificates
- Gamification (Points, Badges, Achievements)

## 🔐 Security Features

- JWT-based authentication
- Password hashing dengan bcrypt
- CORS configuration
- Rate limiting
- Input validation
- SQL injection prevention (Prisma ORM)
- XSS protection

## 🤝 Contributing

Kontribusi sangat diterima! Silakan:

1. Fork repository ini
2. Buat branch fitur Anda (`git checkout -b feature/AmazingFeature`)
3. Commit perubahan (`git commit -m 'Add some AmazingFeature'`)
4. Push ke branch (`git push origin feature/AmazingFeature`)
5. Buat Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 👥 Authors

- **Azzam** - *Initial work* - [hoiamisme](https://github.com/hoiamisme)

## 🙏 Acknowledgments

- Terima kasih kepada komunitas open source
- Next.js & React documentation
- NestJS framework
- Prisma ORM team

## 📞 Contact

Untuk pertanyaan atau saran, silakan hubungi:
- GitHub: [@hoiamisme](https://github.com/hoiamisme)
- Repository: [CyberAware-AU](https://github.com/hoiamisme/CyberAware-AU)

---

⭐ Jangan lupa beri star jika proyek ini membantu Anda!
