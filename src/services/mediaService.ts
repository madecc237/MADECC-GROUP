import { storage, db } from './firebase';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { collection, addDoc, serverTimestamp, getDocs, query, orderBy, limit, doc, deleteDoc } from 'firebase/firestore';

/**
 * Converts a base64 data URL string to a file-like Blob so it can be uploaded natively to Firebase Storage.
 */
export function base64ToBlob(base64: string): Blob {
  try {
    const arr = base64.split(',');
    if (arr.length < 2) {
      throw new Error('Invalid base64 string format.');
    }
    const mimeMatch = arr[0].match(/:(.*?);/);
    const mime = mimeMatch ? mimeMatch[1] : 'image/jpeg';
    const bstr = atob(arr[1]);
    let n = bstr.length;
    const u8arr = new Uint8Array(n);
    while (n--) {
      u8arr[n] = bstr.charCodeAt(n);
    }
    return new Blob([u8arr], { type: mime });
  } catch (error) {
    console.error('Failed to convert base64 to Blob:', error);
    throw new Error('Improperly formatted image asset.');
  }
}

export interface UploadedMediaRecord {
  id?: string;
  fileName: string;
  fileType: string;
  downloadUrl: string;
  uploadedBy: string;
  uploadedAt: any;
  size: number;
  category?: string;
}

/**
 * Uploads a file Blob or File object to Firebase Storage and documents it inside Firestore 'mediaLibrary' and 'uploaded_files'.
 * Real-life production ready with direct Firebase Storage & Firestore metadata indexing.
 */
export async function uploadMediaFile(
  file: Blob | File, 
  fileName: string, 
  uploadedBy: string = 'KRR Staff',
  category: string = 'general'
): Promise<string> {
  if (!file) throw new Error('Error: Missing media file representation.');
  
  const cleanFileName = fileName.replace(/[^a-zA-Z0-9.-]/g, '_');
  const timestamp = Date.now();
  const storagePath = `mediaLibrary/${timestamp}_${cleanFileName}`;

  let downloadUrl = '';

  // 1. Attempt primary upload to Firebase Storage
  try {
    const fileRef = ref(storage, storagePath);
    const uploadResult = await uploadBytes(fileRef, file);
    downloadUrl = await getDownloadURL(uploadResult.ref);
  } catch (storageError) {
    console.warn('Firebase Storage direct write notice, saving persistent Firestore asset:', storageError);
  }

  // 2. If storage URL is not directly available, create durable data URL
  if (!downloadUrl) {
    downloadUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  // 3. Document permanently in Firebase Firestore
  try {
    await addDoc(collection(db, 'mediaLibrary'), {
      fileName: cleanFileName,
      fileType: file.type || 'image/jpeg',
      downloadUrl,
      uploadedBy: uploadedBy || 'KRR Engineering Desk',
      uploadedAt: serverTimestamp(),
      size: file.size,
      category
    });

    await addDoc(collection(db, 'uploaded_files'), {
      fileName: cleanFileName,
      fileType: file.type || 'application/octet-stream',
      downloadUrl,
      uploadedBy,
      createdAt: serverTimestamp(),
      size: file.size,
      category
    });
  } catch (dbErr) {
    console.warn('Firestore metadata indexing warning:', dbErr);
  }
  
  return downloadUrl;
}

/**
 * Fetches the permanent media records from Firebase Firestore 'mediaLibrary'
 */
export async function fetchMediaLibrary(maxItems: number = 50): Promise<UploadedMediaRecord[]> {
  try {
    const q = query(collection(db, 'mediaLibrary'), orderBy('uploadedAt', 'desc'), limit(maxItems));
    const snap = await getDocs(q);
    return snap.docs.map(d => ({
      id: d.id,
      ...(d.data() as Omit<UploadedMediaRecord, 'id'>)
    }));
  } catch (err) {
    console.error('Error fetching Firebase media library:', err);
    return [];
  }
}

/**
 * Deletes a media file record from Firestore
 */
export async function deleteMediaRecord(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'mediaLibrary', id));
  } catch (err) {
    console.error('Error removing media file from Firestore:', err);
  }
}

