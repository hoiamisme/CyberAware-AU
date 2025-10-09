// Simple test page for PDF generation
import React from 'react';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

export default function TestPDF() {
  const testPDFGeneration = () => {
    try {
      console.log('Starting simple PDF test...');
      
      const pdf = new jsPDF();
      
      // Add text
      pdf.setFontSize(16);
      pdf.text('Test PDF Generation', 20, 20);
      
      // Add table
      const tableData = [
        ['Course 1', 'Beginner', '10', '8', '80%'],
        ['Course 2', 'Expert', '5', '5', '100%'],
      ];
      
      autoTable(pdf, {
        startY: 30,
        head: [['Course', 'Level', 'Enrolled', 'Completed', 'Rate']],
        body: tableData,
        theme: 'grid'
      });
      
      // Save
      pdf.save('test-simple.pdf');
      console.log('✅ Simple PDF generated successfully!');
      alert('✅ Test PDF berhasil dibuat!');
      
    } catch (error) {
      console.error('❌ Test PDF failed:', error);
      alert(`❌ Error: ${error instanceof Error ? error.message : 'Unknown'}`);
    }
  };
  
  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center">
      <div className="bg-white p-8 rounded-lg shadow-lg">
        <h1 className="text-2xl font-bold mb-4">PDF Generation Test</h1>
        <p className="mb-6 text-gray-600">
          Click button below to test PDF generation with jsPDF + autoTable
        </p>
        <button
          onClick={testPDFGeneration}
          className="bg-blue-500 text-white px-6 py-3 rounded-lg hover:bg-blue-600 transition"
        >
          🧪 Generate Test PDF
        </button>
        <div className="mt-6 p-4 bg-gray-50 rounded">
          <p className="text-sm text-gray-700">
            <strong>Expected:</strong> A simple PDF with text and table should download
          </p>
          <p className="text-sm text-gray-700 mt-2">
            <strong>Check console:</strong> Open F12 → Console tab for logs
          </p>
        </div>
      </div>
    </div>
  );
}
