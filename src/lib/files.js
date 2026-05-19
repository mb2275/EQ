import Dexie from 'dexie';

const db = new Dexie('EquityResearchFiles');

db.version(1).stores({
  files: 'id, name, mimeType, size, addedBy, addedDate'
});

export async function storeFile(file, addedBy) {
  const fileId = 'file_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
  const arrayBuffer = await file.arrayBuffer();
  const blob = new Blob([arrayBuffer], { type: file.type });

  await db.files.put({
    id: fileId,
    name: file.name,
    mimeType: file.type,
    size: file.size,
    blob,
    addedBy,
    addedDate: new Date().toISOString().split('T')[0]
  });

  return {
    fileId,
    name: file.name,
    size: file.size,
    mimeType: file.type,
    addedBy,
    addedDate: new Date().toISOString().split('T')[0]
  };
}

export async function getFileBlob(fileId) {
  try {
    const record = await db.files.get(fileId);
    if (!record) return null;
    return record.blob;
  } catch (err) {
    console.warn('Error retrieving file from Dexie:', err);
    return null;
  }
}

export async function openFile(fileId) {
  try {
    const blob = await getFileBlob(fileId);
    if (!blob) {
      console.warn('File not found in storage:', fileId);
      return false;
    }
    const url = URL.createObjectURL(blob);
    const win = window.open(url, '_blank');
    // Revoke after a short delay to allow the new tab to load
    setTimeout(() => URL.revokeObjectURL(url), 60000);
    return !!win;
  } catch (err) {
    console.warn('Error opening file:', err);
    return false;
  }
}

export async function deleteFile(fileId) {
  try {
    await db.files.delete(fileId);
  } catch (err) {
    console.warn('Error deleting file from Dexie:', err);
  }
}

export { db };
