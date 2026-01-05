import { useState, useCallback } from 'react';
import PDFViewer from './components/PDFViewer';
import './App.css';

function App() {
  const [pdfFile, setPdfFile] = useState<string>('');

  const handleFileSelect = useCallback((file: File) => {
    // Blob URL oluştur
    const blobUrl = URL.createObjectURL(file);
    setPdfFile(blobUrl);
  }, []);

  return (
    <div style={appStyles}>
      {!pdfFile ? (
        <div style={uploadStyles}>
          <div style={uploadBoxStyles}>
            <div style={iconStyles}>📄</div>
            <h1 style={titleStyles}>PDF Editörü</h1>
            <p style={descriptionStyles}>
              PDF dosyanızı yükleyin ve üzerine çizim yapın, metin ekleyin, şekiller çizin.
            </p>
            <label style={fileLabelStyles}>
              PDF Dosyası Seçin
              <input
                type="file"
                accept=".pdf"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleFileSelect(file);
                }}
                style={fileInputStyles}
              />
            </label>
          </div>
        </div>
      ) : (
        <PDFViewer pdfFile={pdfFile} />
      )}
    </div>
  );
}

const appStyles: React.CSSProperties = {
  width: '100%',
  height: '100vh',
  margin: 0,
  padding: 0,
  overflow: 'hidden',
};

const uploadStyles: React.CSSProperties = {
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  height: '100vh',
  backgroundColor: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
};

const uploadBoxStyles: React.CSSProperties = {
  backgroundColor: '#fff',
  borderRadius: '20px',
  padding: '60px 80px',
  textAlign: 'center',
  boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
  maxWidth: '500px',
};

const iconStyles: React.CSSProperties = {
  fontSize: '80px',
  marginBottom: '20px',
};

const titleStyles: React.CSSProperties = {
  fontSize: '32px',
  fontWeight: 'bold',
  color: '#333',
  margin: '0 0 15px 0',
};

const descriptionStyles: React.CSSProperties = {
  fontSize: '16px',
  color: '#666',
  marginBottom: '30px',
  lineHeight: '1.6',
};

const fileLabelStyles: React.CSSProperties = {
  display: 'inline-block',
  padding: '15px 40px',
  backgroundColor: '#667eea',
  color: '#fff',
  borderRadius: '10px',
  cursor: 'pointer',
  fontSize: '16px',
  fontWeight: 'bold',
  transition: 'all 0.3s',
};

const fileInputStyles: React.CSSProperties = {
  display: 'none',
};

export default App;
