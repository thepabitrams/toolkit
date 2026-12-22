// src/tools/media/video-player/session-storage.ts
import type { PlaylistItem } from './types';

export interface PlaybackSession {
  activeItemId: string;
  seconds: number;
}

const DATABASE_NAME = 'video-player';
const FILE_STORE_NAME = 'files';
const PLAYLIST_KEY = 'video-player:playlist';
const PLAYBACK_KEY = 'video-player:playback';
const AUTOPLAY_KEY = 'video-player:autoplay';

function readJson<T>(key: string, fallback: T): T {
  try {
    const storedValue = localStorage.getItem(key);
    return storedValue ? (JSON.parse(storedValue) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.warn('Could not save the player state.', error);
  }
}

export const readPlaylist = (): PlaylistItem[] => readJson<PlaylistItem[]>(PLAYLIST_KEY, []);

export const writePlaylist = (items: PlaylistItem[]): void => {
  writeJson(
    PLAYLIST_KEY,
    items.map((item) => (item.isObjectUrl ? { ...item, src: '' } : item))
  );
};

export const readPlayback = (): PlaybackSession | null =>
  readJson<PlaybackSession | null>(PLAYBACK_KEY, null);

export const writePlayback = (session: PlaybackSession): void => writeJson(PLAYBACK_KEY, session);

export const readAutoplay = (): boolean => readJson<boolean>(AUTOPLAY_KEY, true);

export const writeAutoplay = (isEnabled: boolean): void => writeJson(AUTOPLAY_KEY, isEnabled);

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DATABASE_NAME, 1);
    request.onupgradeneeded = (): void => {
      request.result.createObjectStore(FILE_STORE_NAME);
    };
    request.onsuccess = (): void => resolve(request.result);
    request.onerror = (): void => reject(request.error);
  });
}

async function runFileRequest<T>(
  mode: IDBTransactionMode,
  createRequest: (store: IDBObjectStore) => IDBRequest<T>
): Promise<T> {
  const database = await openDatabase();
  return new Promise<T>((resolve, reject) => {
    const transaction = database.transaction(FILE_STORE_NAME, mode);
    const request = createRequest(transaction.objectStore(FILE_STORE_NAME));
    transaction.oncomplete = (): void => resolve(request.result);
    transaction.onabort = (): void => reject(transaction.error);
  }).finally(() => database.close());
}

export const saveFile = (itemId: string, file: File): Promise<IDBValidKey> =>
  runFileRequest('readwrite', (store) => store.put(file, itemId));

export const loadFile = (itemId: string): Promise<File | undefined> =>
  runFileRequest('readonly', (store) => store.get(itemId));

export const deleteFile = (itemId: string): Promise<undefined> =>
  runFileRequest('readwrite', (store) => store.delete(itemId));