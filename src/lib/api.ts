import type { Photo, PhotoDraft, PhotoSlotKey, Task, TaskDraft, UploadFolder } from './types';

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...init,
    headers: init?.body ? { 'Content-Type': 'application/json' } : undefined,
  });

  if (!response.ok) {
    const detail = await response.json().catch(() => null);
    throw new Error(detail?.issues?.[0] ?? detail?.error ?? `Request failed (${response.status})`);
  }

  return response.status === 204 ? (undefined as T) : ((await response.json()) as T);
}

export const listTasks = () => request<Task[]>('/api/tasks');

export const createTask = (draft: TaskDraft) =>
  request<Task>('/api/tasks', { method: 'POST', body: JSON.stringify(draft) });

export const updateTask = (id: string, patch: Partial<Task>) =>
  request<Task>(`/api/tasks/${id}`, { method: 'PATCH', body: JSON.stringify(patch) });

export const deleteTask = (id: string) => request<void>(`/api/tasks/${id}`, { method: 'DELETE' });

export const listPhotos = () => request<Photo[]>('/api/photos');

/** Replaces a frame's picture outright — see savePhotoSchema for why not PATCH. */
export const savePhoto = (slot: PhotoSlotKey, draft: PhotoDraft) =>
  request<Photo>(`/api/photos/${slot}`, { method: 'PUT', body: JSON.stringify(draft) });

/** Puts the built-in duck drawing back. */
export const resetPhoto = (slot: PhotoSlotKey) =>
  request<void>(`/api/photos/${slot}`, { method: 'DELETE' });

interface PresignedUpload {
  uploadUrl: string;
  key: string;
  publicUrl: string;
}

/** Asks our API for a presigned URL, then PUTs the file straight to R2. */
export async function uploadImage(
  file: File,
  folder: UploadFolder = 'tasks',
): Promise<{ key: string; url: string }> {
  const { uploadUrl, key, publicUrl } = await request<PresignedUpload>('/api/upload', {
    method: 'POST',
    body: JSON.stringify({
      filename: file.name,
      contentType: file.type,
      size: file.size,
      folder,
    }),
  });

  const put = await fetch(uploadUrl, {
    method: 'PUT',
    body: file,
    headers: { 'Content-Type': file.type },
  });
  if (!put.ok) throw new Error('Upload to storage failed');

  return { key, url: publicUrl };
}

/** Best-effort cleanup of a blob that never made it onto a saved task or frame. */
export async function discardImage(key: string): Promise<void> {
  try {
    await fetch('/api/upload', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ key }),
    });
  } catch {
    // The sweep script catches anything missed here.
  }
}
