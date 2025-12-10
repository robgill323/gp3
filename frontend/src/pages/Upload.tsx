import React, { useState } from 'react';
import api from '../services/api';
import { UploadCloud, FileText, CheckCircle, AlertTriangle } from 'lucide-react';

const Upload: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [message, setMessage] = useState<string>('');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setFile(e.target.files[0]);
    }
  };

  const handleUpload = async () => {
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await api.post('/logs/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      setMessage(`Success: ${response.data.message}`);
    } catch (error) {
      setMessage('Error uploading file');
      console.error(error);
    }
  };

  return (
    <div className="container">
      <div className="card" style={{ maxWidth: '600px', margin: '4rem auto', textAlign: 'center', padding: '4rem 2rem' }}>
        <div style={{ 
          display: 'inline-flex', 
          padding: '1.5rem', 
          borderRadius: '50%', 
          background: 'rgba(59, 130, 246, 0.1)', 
          marginBottom: '2rem',
          boxShadow: '0 0 20px rgba(59, 130, 246, 0.2)'
        }}>
          <UploadCloud size={64} className="text-primary" />
        </div>
        
        <h1 style={{ marginBottom: '1rem', fontSize: '2.5rem' }}>Ingest Network Logs</h1>
        <p className="text-muted" style={{ marginBottom: '3rem', fontSize: '1.1rem' }}>
          Upload your CSV log files to begin the automated triage process.
        </p>
        
// ...existing code...
        <div style={{ 
          background: 'rgba(15, 23, 42, 0.5)', 
          padding: '1.5rem', 
          borderRadius: '0.75rem', 
          marginBottom: '2rem',
          textAlign: 'left',
          border: '1px dashed var(--border)'
        }}>
          <div className="text-sm text-muted uppercase mb-2 font-bold flex items-center gap-2">
            <FileText size={14} /> Required CSV Format
          </div>
          <code style={{ 
            display: 'block', 
            background: '#0f172a', 
            padding: '1rem', 
            borderRadius: '0.5rem', 
            color: '#94a3b8',
            fontSize: '0.85rem',
            border: '1px solid var(--border)',
            fontFamily: 'JetBrains Mono, monospace'
          }}>
            timestamp, source_ip, destination_asset_id, event_type, raw_data
          </code>
        </div>
// ...existing code...
        
        <div style={{ marginBottom: '2rem' }}>
          <input 
            type="file" 
            accept=".csv" 
            onChange={handleFileChange} 
            id="file-upload"
            style={{ display: 'none' }}
          />
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
            <label 
              htmlFor="file-upload" 
              className="btn btn-secondary"
              style={{ cursor: 'pointer', padding: '0.75rem 1.5rem' }}
            >
              <FileText size={18} />
              {file ? file.name : 'Select CSV File'}
            </label>
            
            <button 
              className="btn btn-primary" 
              onClick={handleUpload} 
              disabled={!file}
              style={{ padding: '0.75rem 1.5rem' }}
            >
              <UploadCloud size={18} />
              Process Logs
            </button>
          </div>
        </div>

        {message && (
          <div style={{ 
            padding: '1rem', 
            background: message.includes('Success') ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
            color: message.includes('Success') ? '#34d399' : '#f87171',
            borderRadius: 'var(--radius)',
            fontWeight: '500',
            border: message.includes('Success') ? '1px solid rgba(16, 185, 129, 0.2)' : '1px solid rgba(239, 68, 68, 0.2)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.5rem'
          }}>
            {message.includes('Success') ? <CheckCircle size={18} /> : <AlertTriangle size={18} />}
            {message}
          </div>
        )}
      </div>
    </div>
  );
};

export default Upload;
