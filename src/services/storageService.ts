import {
  deleteObject,
  getDownloadURL,
  ref,
  uploadBytesResumable,
  type StorageError,
} from 'firebase/storage';
import { firebaseProjectInfo, storage } from '../lib/firebase';

export type MediaFolder = 'courses' | 'branding' | 'hero' | 'seo';

const ALLOWED_IMAGE_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/avif',
  'image/gif',
]);

const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB

function sanitizeFilename(originalName: string): string {
  const parts = originalName.split('.');
  const rawExt = parts.length > 1 ? parts.pop() || 'jpg' : 'jpg';
  const ext = rawExt.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 5) || 'jpg';
  const base = parts
    .join('-')
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 40) || 'image';
  return `${Date.now()}-${base}.${ext}`;
}

export function formatStorageErrorMessage(error: unknown): string {
  const err = error as Partial<StorageError> & { message?: string };
  const code = err?.code || '';

  if (code === 'storage/unauthorized') {
    return 'تم رفض رفع الصورة من قواعد Firebase Storage. تأكد من تفعيل Storage ونشر ملف storage.rules في Firebase Console ومن تسجيل دخولك بحساب الأدمن المعتمد.';
  }
  if (code === 'storage/bucket-not-found' || code === 'storage/project-not-found') {
    return 'مساحة Firebase Storage غير مفعّلة بعد في المشروع (arven-ffd85). فعّل Storage من Firebase Console أو استخدم رابط صورة HTTPS مباشر مؤقتاً.';
  }
  if (code === 'storage/retry-limit-exceeded') {
    return 'تعذّر إكمال رفع الصورة بسبب انقطاع الاتصال. تحقق من الإنترنت وحاول مرة أخرى.';
  }
  if (code === 'storage/canceled') {
    return 'تم إلغاء عملية رفع الصورة.';
  }
  if (code === 'storage/quota-exceeded') {
    return 'تم تجاوز حصة التخزين المتاحة في Firebase Storage.';
  }

  return err?.message
    ? `تعذّر رفع الصورة: ${err.message}`
    : 'حدث خطأ غير متوقع أثناء رفع الصورة إلى Firebase Storage.';
}

export async function uploadArvenMedia(
  file: File,
  folder: MediaFolder,
  onProgress?: (percent: number) => void
): Promise<string> {
  if (!ALLOWED_IMAGE_MIME_TYPES.has(file.type)) {
    throw new Error('صيغة الصورة غير مدعومة. الصيغ المسموحة: JPG, PNG, WebP, AVIF, GIF.');
  }

  if (file.size > MAX_IMAGE_BYTES) {
    throw new Error('حجم الصورة يتجاوز الحد الأقصى المسموح (5 ميجابايت).');
  }

  const safeName = sanitizeFilename(file.name);
  const storagePath = `arven-media/${folder}/${safeName}`;
  const storageRef = ref(storage, storagePath);

  return new Promise<string>((resolve, reject) => {
    const task = uploadBytesResumable(storageRef, file, {
      contentType: file.type,
      cacheControl: 'public, max-age=31536000, immutable',
    });

    task.on(
      'state_changed',
      (snapshot) => {
        if (snapshot.totalBytes > 0 && onProgress) {
          const percent = Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100);
          onProgress(percent);
        }
      },
      (error) => {
        reject(new Error(formatStorageErrorMessage(error)));
      },
      async () => {
        try {
          const url = await getDownloadURL(task.snapshot.ref);
          resolve(url);
        } catch (error) {
          reject(new Error(formatStorageErrorMessage(error)));
        }
      }
    );
  });
}

export function isProjectStorageUrl(url: string): boolean {
  if (!url || !url.startsWith('https://')) return false;
  return (
    url.includes(firebaseProjectInfo.storageBucket) ||
    url.includes(`/b/${firebaseProjectInfo.projectId}`)
  );
}

/**
 * Safely deletes a previously uploaded image if it belongs to this Firebase Storage bucket.
 * Non-blocking: ignores object-not-found or external URLs.
 */
export async function deleteArvenMediaByUrl(url: string): Promise<void> {
  if (!isProjectStorageUrl(url)) return;
  try {
    const fileRef = ref(storage, url);
    await deleteObject(fileRef);
  } catch (error) {
    const code = (error as Partial<StorageError>)?.code;
    if (code !== 'storage/object-not-found') {
      console.warn('Could not delete previous media object from Storage:', error);
    }
  }
}
