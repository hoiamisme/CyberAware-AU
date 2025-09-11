"use strict";exports.id=9888,exports.ids=[9888],exports.modules={9888:(e,t,r)=>{r.d(t,{Z:()=>__WEBPACK_DEFAULT_EXPORT__});var a=r(997),i=r(6689),l=r(8950);let __WEBPACK_DEFAULT_EXPORT__=({courseTitle:e,completedDate:t,courseId:r,onClose:o})=>{let{user:n}=(0,l.a)(),s=(0,i.useRef)(null);return a.jsx("div",{className:"fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4",children:(0,a.jsxs)("div",{className:"bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900 rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto border border-yellow-400/30 shadow-2xl",children:[(0,a.jsxs)("div",{className:"p-6 border-b border-gray-700/50 flex justify-between items-center",children:[a.jsx("h2",{className:"text-2xl font-bold text-white",children:"\uD83C\uDFC6 Sertifikat Kelulusan"}),(0,a.jsxs)("div",{className:"flex gap-3",children:[(0,a.jsxs)("button",{onClick:()=>{if(s.current){let t=s.current,r=window.open("","_blank");r&&(r.document.write(`
          <html>
            <head>
              <title>Sertifikat - ${e}</title>
              <style>
                body { 
                  margin: 0; 
                  padding: 20px; 
                  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                  background: linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #334155 100%);
                  color: white;
                  min-height: 100vh;
                }
                .certificate-container {
                  max-width: 800px;
                  margin: 0 auto;
                  background: linear-gradient(135deg, #1e293b 0%, #334155 50%, #475569 100%);
                  border: 3px solid #fbbf24;
                  border-radius: 20px;
                  padding: 40px;
                  box-shadow: 0 25px 50px rgba(0, 0, 0, 0.5);
                  position: relative;
                  overflow: hidden;
                }
                .certificate-container::before {
                  content: '';
                  position: absolute;
                  top: -50%;
                  left: -50%;
                  width: 200%;
                  height: 200%;
                  background: repeating-conic-gradient(from 0deg at 50% 50%, transparent 0deg, rgba(59, 130, 246, 0.1) 2deg, transparent 4deg);
                  animation: rotate 20s linear infinite;
                }
                @keyframes rotate { to { transform: rotate(360deg); } }
                .certificate-content { position: relative; z-index: 10; }
                .header { text-align: center; margin-bottom: 40px; }
                .logo { font-size: 48px; margin-bottom: 20px; }
                .title { font-size: 36px; font-weight: bold; color: #fbbf24; margin-bottom: 10px; }
                .subtitle { font-size: 20px; color: #cbd5e1; }
                .main-content { text-align: center; margin: 40px 0; }
                .recipient { font-size: 24px; margin: 20px 0; color: #e2e8f0; }
                .course-title { font-size: 28px; font-weight: bold; color: #3b82f6; margin: 30px 0; text-transform: uppercase; }
                .description { font-size: 16px; color: #cbd5e1; margin: 20px 0; line-height: 1.6; }
                .footer { display: flex; justify-content: space-between; margin-top: 60px; padding-top: 30px; border-top: 2px solid #fbbf24; }
                .signature { text-align: center; flex: 1; }
                .signature-line { border-top: 2px solid #cbd5e1; margin-top: 40px; padding-top: 10px; font-size: 14px; color: #94a3b8; }
                .cert-id { position: absolute; bottom: 20px; right: 20px; font-size: 12px; color: #64748b; }
                @media print {
                  body { background: white !important; color: black !important; }
                  .certificate-container { border-color: #000 !important; }
                  .title, .course-title { color: #000 !important; }
                }
              </style>
            </head>
            <body>
              ${t.innerHTML}
            </body>
          </html>
        `),r.document.close(),r.print())}},className:"bg-gradient-to-r from-green-500 to-green-600 text-white px-6 py-2 rounded-xl font-semibold hover:from-green-600 hover:to-green-700 transition-all duration-300 flex items-center gap-2",children:[a.jsx("span",{children:"\uD83D\uDCE5"})," Unduh Sertifikat"]}),a.jsx("button",{onClick:o,className:"bg-gradient-to-r from-gray-600 to-gray-700 text-white px-6 py-2 rounded-xl font-semibold hover:from-gray-700 hover:to-gray-800 transition-all duration-300",children:"✕ Tutup"})]})]}),a.jsx("div",{className:"p-8",children:(0,a.jsxs)("div",{ref:s,className:"certificate-container bg-gradient-to-br from-gray-800 via-blue-800 to-purple-800 border-4 border-yellow-400 rounded-2xl p-12 relative overflow-hidden",children:[(0,a.jsxs)("div",{className:"absolute inset-0 opacity-10",children:[a.jsx("div",{className:"absolute top-10 left-10 w-32 h-32 bg-blue-500 rounded-full mix-blend-multiply filter blur-xl animate-pulse"}),a.jsx("div",{className:"absolute top-20 right-10 w-32 h-32 bg-purple-500 rounded-full mix-blend-multiply filter blur-xl animate-pulse animation-delay-2000"}),a.jsx("div",{className:"absolute bottom-10 left-20 w-32 h-32 bg-cyan-500 rounded-full mix-blend-multiply filter blur-xl animate-pulse animation-delay-4000"})]}),(0,a.jsxs)("div",{className:"certificate-content relative z-10",children:[(0,a.jsxs)("div",{className:"header text-center mb-12",children:[a.jsx("div",{className:"logo text-6xl mb-6",children:"\uD83D\uDEE1️"}),a.jsx("h1",{className:"title text-4xl font-bold bg-gradient-to-r from-yellow-400 via-yellow-300 to-yellow-200 bg-clip-text text-transparent mb-4",children:"SERTIFIKAT KELULUSAN"}),a.jsx("div",{className:"subtitle text-xl text-blue-300",children:"CYBER SECURITY CERTIFICATION"}),a.jsx("div",{className:"text-lg text-gray-400 mt-2",children:"TNI Angkatan Udara - Cyber Aware Program"})]}),(0,a.jsxs)("div",{className:"main-content text-center",children:[a.jsx("div",{className:"text-xl text-gray-300 mb-6",children:"Dengan ini menyatakan bahwa"}),(0,a.jsxs)("div",{className:"recipient text-3xl font-bold text-white mb-8 p-4 bg-gradient-to-r from-blue-600/30 to-purple-600/30 rounded-xl border border-blue-500/30",children:[n?.rank||"Letnan"," ",n?.name||"Demo User TNI AU"]}),a.jsx("div",{className:"text-xl text-gray-300 mb-6",children:"telah berhasil menyelesaikan kursus"}),a.jsx("div",{className:"course-title text-3xl font-bold bg-gradient-to-r from-blue-400 via-cyan-400 to-blue-500 bg-clip-text text-transparent mb-8 p-4 bg-gradient-to-r from-gray-700/50 to-gray-800/50 rounded-xl border border-cyan-500/30",children:e}),a.jsx("div",{className:"description text-lg text-gray-300 leading-relaxed max-w-2xl mx-auto",children:"Peserta telah menunjukkan kompetensi dan dedikasi dalam mempelajari materi keamanan siber sesuai dengan standar kurikulum TNI AU. Sertifikat ini diberikan sebagai pengakuan atas pencapaian dan komitmen dalam meningkatkan kemampuan cyber security."}),(0,a.jsxs)("div",{className:"mt-8 text-lg text-yellow-400 font-semibold",children:["Tanggal Kelulusan: ",(e=>{let t=new Date(e);return t.toLocaleDateString("id-ID",{day:"numeric",month:"long",year:"numeric"})})(t)]})]}),(0,a.jsxs)("div",{className:"footer flex justify-between items-end mt-16 pt-8 border-t-2 border-yellow-400/50",children:[(0,a.jsxs)("div",{className:"signature text-center flex-1",children:[a.jsx("div",{className:"text-lg font-semibold text-white mb-12",children:"Kepala Program Cyber Aware"}),a.jsx("div",{className:"signature-line border-t-2 border-gray-400 pt-3 text-sm text-gray-400",children:"TNI AU Cyber Command"})]}),(0,a.jsxs)("div",{className:"text-center mx-8",children:[a.jsx("div",{className:"w-24 h-24 bg-gradient-to-br from-yellow-400 to-yellow-600 rounded-full flex items-center justify-center text-2xl font-bold text-blue-900 mb-4",children:"TNI AU"}),a.jsx("div",{className:"text-sm text-gray-400",children:"Sertifikat Resmi"})]}),(0,a.jsxs)("div",{className:"signature text-center flex-1",children:[a.jsx("div",{className:"text-lg font-semibold text-white mb-12",children:"Instruktur Kursus"}),a.jsx("div",{className:"signature-line border-t-2 border-gray-400 pt-3 text-sm text-gray-400",children:"Tim Instruktur Cyber Security"})]})]}),(0,a.jsxs)("div",{className:"cert-id absolute bottom-6 right-6 text-xs text-gray-500 font-mono",children:["ID: ",`CYB-${r}-${Date.now()}-${Math.random().toString(36).substr(2,9)}`]}),a.jsx("div",{className:"absolute top-6 left-6 w-12 h-12 border-l-4 border-t-4 border-yellow-400 rounded-tl-lg"}),a.jsx("div",{className:"absolute top-6 right-6 w-12 h-12 border-r-4 border-t-4 border-yellow-400 rounded-tr-lg"}),a.jsx("div",{className:"absolute bottom-6 left-6 w-12 h-12 border-l-4 border-b-4 border-yellow-400 rounded-bl-lg"}),a.jsx("div",{className:"absolute bottom-6 right-6 w-12 h-12 border-r-4 border-b-4 border-yellow-400 rounded-br-lg"})]})]})})]})})}}};