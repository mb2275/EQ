import React, { useRef, useState } from 'react';
import { storeFile } from '../../lib/files.js';
import { MAX_FILE_SIZE_BYTES } from '../../constants/index.js';

export function FileAttachment({ onFileStored, userName, compact }) {
  const fileInputRef = useRef(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleFileSelect = async (e) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setError('');
    setLoading(true);

    try {
      for (const file of Array.from(files)) {
        if (file.size > MAX_FILE_SIZE_BYTES) {
          setError(`File "${file.name}" exceeds 25 MB limit.`);
          continue;
        }
        const meta = await storeFile(file, userName);
        onFileStored({
          id: 'link' + Date.now() + Math.random().toString(36).substr(2, 9),
          name: meta.name,
          linkType: 'local',
          fileId: meta.fileId,
          size: meta.size,
          mimeType: meta.mimeType,
          addedBy: meta.addedBy,
          addedDate: meta.addedDate,
          url: '',
          path: ''
        });
      }
    } catch (err) {
      console.error('File storage error:', err);
      setError('Failed to store file. Please try again.');
    } finally {
      setLoading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  if (compact) {
    return (
      <div className="inline-flex">
        <input type="file" ref={fileInputRef} onChange={handleFileSelect} multiple className="hidden" />
        <button type="button" onClick={() => fileInputRef.current?.click()} disabled={loading}
          title="Browse Files"
          style={{ color: 'var(--fg-2)' }}>
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
          </svg>
        </button>
      </div>
    );
  }

  return (
    <div>
      <input type="file" ref={fileInputRef} onChange={handleFileSelect}
        multiple className="hidden" />
      <button type="button" onClick={() => fileInputRef.current?.click()} disabled={loading}
        className="btn btn--ghost btn--sm">
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
        </svg>
        {loading ? 'Storing...' : 'Browse Files'}
      </button>
      {error && <p className="text-xs mt-1" style={{ color: 'var(--qaic-maroon)' }}>{error}</p>}
    </div>
  );
}
