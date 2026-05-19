import React, { useState } from 'react';
import { Link, ExternalLink } from 'lucide-react';

export function LinkPicker({ onSubmit, onCancel }) {
  const [linkType, setLinkType] = useState('url');
  const [name, setName] = useState('');
  const [url, setUrl] = useState('');

  const handleSubmit = () => {
    if (!name || !url) return;
    onSubmit({
      name,
      url: linkType === 'local' ? '' : url,
      path: linkType === 'local' ? url : '',
      linkType
    });
  };

  const isValid = name && url;

  return (
    <div className="p-4 space-y-3" style={{ background: 'var(--bg-tint)', borderRadius: 'var(--radius-1)' }}>
      <div className="text-sm font-medium" style={{ color: 'var(--fg-1)' }}>Add Link to Document</div>
      <div className="flex gap-2">
        {['url', 'onedrive', 'local'].map(type => (
          <button key={type} type="button" onClick={() => setLinkType(type)}
            className="flex-1 px-3 py-1.5 rounded text-xs font-medium"
            style={{
              background: linkType === type ? 'var(--qaic-navy)' : 'var(--white)',
              color: linkType === type ? 'var(--white)' : 'var(--fg-1)',
              border: `1px solid ${linkType === type ? 'var(--qaic-navy)' : 'var(--border-hairline)'}`,
              borderRadius: 'var(--radius-1)',
            }}>
            {type === 'url' ? 'Web URL' : type === 'onedrive' ? 'OneDrive' : 'Local File'}
          </button>
        ))}
      </div>
      <input type="text" value={name} onChange={e => setName(e.target.value)}
        className="input w-full"
        placeholder="Display name (e.g., Q4 Earnings Report)" />
      <input type="text" value={url} onChange={e => setUrl(e.target.value)}
        className="input w-full"
        placeholder={linkType === 'local' ? 'File path' : linkType === 'onedrive' ? 'OneDrive link' : 'URL (https://...)'} />
      <div className="flex justify-end gap-2">
        <button type="button" onClick={onCancel}
          className="btn btn--ghost btn--sm">Cancel</button>
        <button type="button" onClick={handleSubmit} disabled={!isValid}
          className="btn btn--sm"
          style={{ opacity: isValid ? 1 : 0.5 }}>
          Add Link
        </button>
      </div>
    </div>
  );
}
