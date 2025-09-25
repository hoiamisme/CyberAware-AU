import React from 'react';
import { getLevelConfig, COURSE_LEVELS, CourseLevel } from '../utils/courseUtils';

// Contoh komponen untuk menampilkan semua level kursus
export default function CourseLevelExample() {
  const levels: CourseLevel[] = ['beginner', 'intermediate', 'expert'];

  return (
    <div className="p-6 bg-gray-900 min-h-screen">
      <h1 className="text-3xl font-bold text-white mb-8 text-center">
        📚 Course Level System
      </h1>
      
      <div className="max-w-4xl mx-auto space-y-6">
        {levels.map((level) => {
          const config = getLevelConfig(level);
          
          return (
            <div 
              key={level}
              className="bg-gray-800/50 backdrop-blur-xl rounded-2xl p-6 border border-gray-700/50"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="text-4xl">{config.icon}</div>
                  <div>
                    <h2 className="text-2xl font-bold text-white">
                      {config.label}
                    </h2>
                    <p className="text-gray-300 mt-1">
                      {config.description}
                    </p>
                  </div>
                </div>
                
                <div className={`px-4 py-2 rounded-full font-medium text-sm ${config.color} ${config.bgColor} border border-current/30`}>
                  Level: {config.label}
                </div>
              </div>
              
              {/* Contoh kursus */}
              <div className="mt-4 grid md:grid-cols-2 gap-4">
                <div className="bg-gray-700/30 rounded-xl p-4">
                  <h3 className="font-semibold text-white mb-2">
                    Contoh Kursus {config.label}
                  </h3>
                  <p className="text-gray-300 text-sm">
                    {level === 'beginner' && 'Dasar Keamanan Jaringan - Pelajari konsep dasar cybersecurity'}
                    {level === 'intermediate' && 'Ethical Hacking - Teknik penetration testing dan vulnerability assessment'}  
                    {level === 'expert' && 'Advanced Cyber Forensics - Investigasi digital dan analisis malware tingkat lanjut'}
                  </p>
                  <div className="flex items-center mt-2 space-x-2">
                    <span className={`px-2 py-1 rounded-full text-xs ${config.color} ${config.bgColor}`}>
                      {config.icon} {config.label}
                    </span>
                    <span className="px-2 py-1 rounded-full text-xs text-blue-300 bg-blue-500/20">
                      🕒 {level === 'beginner' ? '2 jam' : level === 'intermediate' ? '4 jam' : '6 jam'}
                    </span>
                  </div>
                </div>
                
                <div className="bg-gray-700/30 rounded-xl p-4">
                  <h3 className="font-semibold text-white mb-2">Target Audience</h3>
                  <ul className="text-gray-300 text-sm space-y-1">
                    {level === 'beginner' && (
                      <>
                        <li>• Personel TNI AU yang baru mengenal cybersecurity</li>
                        <li>• Staff IT yang ingin mempelajari dasar keamanan</li>
                        <li>• Siapa saja yang tertarik dengan keamanan digital</li>
                      </>
                    )}
                    {level === 'intermediate' && (
                      <>
                        <li>• Personel dengan pengalaman IT dasar</li>
                        <li>• Security officer yang ingin meningkatkan skill</li>
                        <li>• Administrator sistem yang membutuhkan pengetahuan security</li>
                      </>
                    )}
                    {level === 'expert' && (
                      <>
                        <li>• Security specialist berpengalaman</li>
                        <li>• Incident response team</li>
                        <li>• Cybersecurity consultant dan auditor</li>
                      </>
                    )}
                  </ul>
                </div>
              </div>
            </div>
          );
        })}
      </div>
      
      <div className="max-w-4xl mx-auto mt-8 bg-gradient-to-r from-blue-900/50 to-purple-900/50 rounded-2xl p-6 border border-blue-500/30">
        <h2 className="text-xl font-bold text-white mb-4 flex items-center">
          <span className="mr-2">💡</span>
          Tips Memilih Level Kursus
        </h2>
        <div className="grid md:grid-cols-3 gap-4 text-sm">
          <div className="space-y-2">
            <h3 className="font-semibold text-green-300 flex items-center">
              <span className="mr-2">🌱</span>
              Mulai dari Beginner jika:
            </h3>
            <ul className="text-gray-300 space-y-1 text-xs">
              <li>• Baru mengenal cybersecurity</li>
              <li>• Belum punya background IT</li>
              <li>• Ingin membangun fondasi yang kuat</li>
            </ul>
          </div>
          
          <div className="space-y-2">
            <h3 className="font-semibold text-yellow-300 flex items-center">
              <span className="mr-2">📈</span>
              Pilih Intermediate jika:
            </h3>
            <ul className="text-gray-300 space-y-1 text-xs">
              <li>• Sudah paham IT dasar</li>
              <li>• Pernah bekerja dengan sistem jaringan</li>
              <li>• Ingin skill security yang praktis</li>
            </ul>
          </div>
          
          <div className="space-y-2">
            <h3 className="font-semibold text-red-300 flex items-center">
              <span className="mr-2">🚀</span>
              Ambil Expert jika:
            </h3>
            <ul className="text-gray-300 space-y-1 text-xs">
              <li>• Sudah berpengalaman di security</li>
              <li>• Ingin spesialisasi mendalam</li>
              <li>• Bertanggung jawab pada security systems</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}