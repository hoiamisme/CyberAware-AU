import React, { useRef } from 'react'
import { useAuth } from '../contexts/AuthContext'

interface CertificateProps {
  courseTitle: string
  completedDate: string
  courseId: number
  onClose: () => void
}

const Certificate: React.FC<CertificateProps> = ({ 
  courseTitle, 
  completedDate, 
  courseId, 
  onClose 
}) => {
  const { user } = useAuth()
  const certificateRef = useRef<HTMLDivElement>(null)

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('id-ID', { 
      day: 'numeric', 
      month: 'long', 
      year: 'numeric' 
    })
  }

  const generateCertificateId = () => {
    return `CYB-${courseId}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
  }

  const downloadCertificate = () => {
    if (certificateRef.current) {
      // Create certificate HTML content - Same as dashboard template
      const certificateHTML = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="UTF-8">
          <title>Sertifikat - ${courseTitle}</title>
          <style>
            @page {
              size: A4 portrait;
              margin: 0.5in;
            }
            body {
              font-family: 'Times New Roman', serif;
              margin: 0;
              padding: 0;
              background: linear-gradient(135deg, #1e3a8a 0%, #3730a3 50%, #1e40af 100%);
              color: #333;
              display: flex;
              align-items: center;
              justify-content: center;
              min-height: 100vh;
              box-sizing: border-box;
            }
            .certificate {
              background: white;
              width: 100%;
              max-width: 700px;
              padding: 30px;
              text-align: center;
              border: 6px solid #1e40af;
              border-radius: 15px;
              box-shadow: 0 0 20px rgba(0,0,0,0.3);
              position: relative;
              min-height: 9in;
              display: flex;
              flex-direction: column;
              justify-content: space-between;
            }
            .certificate::before {
              content: '';
              position: absolute;
              top: 15px;
              left: 15px;
              right: 15px;
              bottom: 15px;
              border: 2px solid #fbbf24;
              border-radius: 10px;
            }
            .header {
              margin-bottom: 20px;
            }
            .logo {
              width: 60px;
              height: 60px;
              margin: 0 auto 15px;
              background: #1e40af;
              border-radius: 50%;
              display: flex;
              align-items: center;
              justify-content: center;
              color: white;
              font-size: 24px;
              font-weight: bold;
            }
            .title {
              font-size: 36px;
              font-weight: bold;
              color: #1e40af;
              margin-bottom: 8px;
              text-transform: uppercase;
              letter-spacing: 2px;
            }
            .subtitle {
              font-size: 14px;
              color: #6b7280;
              margin-bottom: 25px;
            }
            .content {
              flex: 1;
              display: flex;
              flex-direction: column;
              justify-content: center;
            }
            .recipient {
              font-size: 18px;
              margin-bottom: 10px;
              color: #374151;
            }
            .name {
              font-size: 28px;
              font-weight: bold;
              color: #1e40af;
              margin: 15px 0;
              text-decoration: underline;
              text-decoration-color: #fbbf24;
            }
            .course-info {
              font-size: 16px;
              margin: 20px 0;
              color: #374151;
              line-height: 1.4;
            }
            .course-title {
              font-weight: bold;
              color: #1e40af;
              font-size: 18px;
            }
            .completion-grid {
              display: grid;
              grid-template-columns: 1fr 1fr;
              gap: 10px;
              margin: 20px 0;
              font-size: 12px;
              background: #f9fafb;
              padding: 15px;
              border-radius: 8px;
              border-left: 4px solid #10b981;
            }
            .completion-item {
              text-align: left;
              padding: 2px 0;
            }
            .completion-item strong {
              color: #1e40af;
            }
            .motto {
              font-style: italic;
              color: #fbbf24;
              font-size: 16px;
              margin: 15px 0;
              font-weight: bold;
            }
            .footer {
              margin-top: 40px;
            }
            .date {
              font-size: 12px;
              color: #6b7280;
              margin-bottom: 40px;
            }
            .signature-section {
              display: flex;
              justify-content: center;
              margin-top: 30px;
            }
            .signature {
              text-align: center;
              border-top: 2px solid #374151;
              padding-top: 15px;
              font-size: 12px;
              width: 250px;
              margin: 0 auto;
            }
            .signature-title {
              font-weight: bold;
              color: #1e40af;
              margin-bottom: 8px;
            }
            .signature-name {
              font-weight: bold;
              color: #374151;
              margin-bottom: 4px;
              font-size: 13px;
            }
            .signature-rank {
              color: #6b7280;
              font-size: 11px;
            }
            .watermark {
              position: absolute;
              top: 50%;
              left: 50%;
              transform: translate(-50%, -50%) rotate(-45deg);
              font-size: 80px;
              color: rgba(30, 64, 175, 0.03);
              font-weight: bold;
              z-index: 1;
              pointer-events: none;
            }
            @media print {
              body {
                background: white;
              }
              .certificate {
                box-shadow: none;
                border: 3px solid #1e40af;
                min-height: auto;
                height: auto;
              }
            }
          </style>
        </head>
        <body>
          <div class="certificate">
            <div class="watermark">TNI AU</div>
            
            <div class="header">
              <div class="logo">🛡️</div>
              <div class="title">SERTIFIKAT</div>
              <div class="subtitle">Tentara Nasional Indonesia Angkatan Udara</div>
            </div>
            
            <div class="content">
              <div class="recipient">Dengan ini menyatakan bahwa</div>
              
              <div class="name">${user?.rank || 'Kolonel'} ${user?.name || 'User Demo TNI AU'}</div>
              
              <div class="course-info">
                telah berhasil menyelesaikan kursus<br>
                <span class="course-title">"${courseTitle}"</span><br>
                dalam program Cyber Security Awareness
              </div>
              
              <div class="completion-grid">
                <div class="completion-item"><strong>✅ Status:</strong> Lulus dengan nilai sempurna</div>
                <div class="completion-item"><strong>📅 Tanggal Selesai:</strong> ${formatDate(completedDate)}</div>
                <div class="completion-item"><strong>🎯 Progress:</strong> 100% (Completed)</div>
                <div class="completion-item"><strong>🏛️ Unit:</strong> ${user?.unit || 'Skadron 1 Lanud Halim'}</div>
                <div class="completion-item"><strong>📋 Kategori:</strong> Cyber Security</div>
                <div class="completion-item"><strong>📊 Level:</strong> Pemula</div>
              </div>
              
              <div class="motto">"DIRGANTARA CYBER SHIELD"</div>
            </div>
            
            <div class="footer">
              <div class="date">
                Diterbitkan pada ${new Date().toLocaleDateString('id-ID')}<br>
                <small>ID Sertifikat: TNI-AU-${courseId}-${Date.now()}</small>
              </div>
              
              <div class="signature-section">
                <div class="signature">
                  <div class="signature-title">Dansatsiberau</div>
                  <div class="signature-name">I Ketut Sadewa Wahyu Wijaya</div>
                  <div class="signature-rank">Marsekal Pertama TNI</div>
                </div>
              </div>
            </div>
          </div>
        </body>
        </html>
      `;

      // Create a new window/tab for printing
      const printWindow = window.open('', '_blank');
      if (printWindow) {
        printWindow.document.write(certificateHTML);
        printWindow.document.close();
        
        // Wait for content to load then print
        printWindow.onload = () => {
          setTimeout(() => {
            printWindow.print();
            // Show success message
            setTimeout(() => {
              alert('🎉 Sertifikat berhasil dibuat! Silakan simpan atau print dari dialog browser.');
              printWindow.close();
            }, 1000);
          }, 500);
        };
      } else {
        // Fallback: download as HTML file
        const blob = new Blob([certificateHTML], { type: 'text/html' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `Sertifikat_${courseTitle.replace(/\s+/g, '_')}_${user?.name?.replace(/\s+/g, '_') || 'User'}.html`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        alert('🎉 Sertifikat berhasil diunduh sebagai file HTML! Buka file tersebut di browser dan print sebagai PDF.');
      }
    }
  }

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900 rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto border border-yellow-400/30 shadow-2xl">
        
        {/* Header Controls */}
        <div className="p-6 border-b border-gray-700/50 flex justify-between items-center">
          <h2 className="text-2xl font-bold text-white">🏆 Sertifikat Kelulusan</h2>
          <div className="flex gap-3">
            <button
              onClick={downloadCertificate}
              className="bg-gradient-to-r from-green-500 to-green-600 text-white px-6 py-2 rounded-xl font-semibold hover:from-green-600 hover:to-green-700 transition-all duration-300 flex items-center gap-2"
            >
              <span>📥</span> Unduh Sertifikat
            </button>
            <button
              onClick={onClose}
              className="bg-gradient-to-r from-gray-600 to-gray-700 text-white px-6 py-2 rounded-xl font-semibold hover:from-gray-700 hover:to-gray-800 transition-all duration-300"
            >
              ✕ Tutup
            </button>
          </div>
        </div>

        {/* Certificate Content */}
        <div className="p-8">
          <div 
            ref={certificateRef}
            className="bg-white border-2 border-blue-800 rounded-lg p-6 relative max-w-2xl mx-auto"
          >
            {/* Header */}
            <div className="text-center mb-6">
              <div className="w-12 h-12 bg-blue-800 rounded-full flex items-center justify-center mx-auto mb-3">
                <span className="text-white text-xl">🛡️</span>
              </div>
              <h1 className="text-2xl font-bold text-blue-800 uppercase tracking-wider">SERTIFIKAT</h1>
              <p className="text-xs text-gray-600 mt-1">Tentara Nasional Indonesia Angkatan Udara</p>
            </div>

            {/* Content */}
            <div className="text-center space-y-4">
              <p className="text-sm text-gray-700">Dengan ini menyatakan bahwa</p>
              
              <div className="text-xl font-bold text-blue-800 underline decoration-yellow-500 decoration-2">
                {user?.rank || 'Kolonel'} {user?.name || 'User Demo TNI AU'}
              </div>
              
              <div className="text-sm text-gray-700 leading-relaxed">
                telah berhasil menyelesaikan kursus<br />
                <span className="font-bold text-blue-800 text-base">"{courseTitle}"</span><br />
                dalam program Cyber Security Awareness
              </div>

              {/* Completion Info Grid */}
              <div className="grid grid-cols-2 gap-2 bg-gray-50 p-3 rounded-lg border-l-4 border-green-500 text-xs">
                <div className="text-left"><strong className="text-blue-800">✅ Status:</strong> Lulus dengan nilai sempurna</div>
                <div className="text-left"><strong className="text-blue-800">📅 Tanggal Selesai:</strong> {formatDate(completedDate)}</div>
                <div className="text-left"><strong className="text-blue-800">🎯 Progress:</strong> 100% (Completed)</div>
                <div className="text-left"><strong className="text-blue-800">🏛️ Unit:</strong> {user?.unit || 'Skadron 1 Lanud Halim'}</div>
                <div className="text-left"><strong className="text-blue-800">📋 Kategori:</strong> Cyber Security</div>
                <div className="text-left"><strong className="text-blue-800">📊 Level:</strong> Pemula</div>
              </div>

              <div className="text-yellow-500 font-bold italic text-sm mt-4">
                "DIRGANTARA CYBER SHIELD"
              </div>
            </div>

            {/* Footer */}
            <div className="mt-8 text-center">
              <div className="text-xs text-gray-500 mb-8">
                Diterbitkan pada {new Date().toLocaleDateString('id-ID')}<br />
                <small>ID Sertifikat: TNI-AU-{courseId}-{Date.now()}</small>
              </div>
              
              <div className="flex justify-center mt-6">
                <div className="text-center border-t-2 border-gray-900 pt-4 text-xs w-64">
                  <div className="font-bold text-blue-800 mb-2">Dansatsiberau</div>
                  <div className="font-bold text-gray-700 mb-1">I Ketut Sadewa Wahyu Wijaya</div>
                  <div className="text-gray-600">Marsekal Pertama TNI</div>
                </div>
              </div>
            </div>

            {/* Watermark */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="text-6xl text-blue-800 opacity-5 transform rotate-45 font-bold">
                TNI AU
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Certificate
