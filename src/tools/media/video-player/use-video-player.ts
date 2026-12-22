// src/tools/media/video-player/use-video-player.ts
import { useState, useCallback, useRef, useEffect } from 'react';
import type { PlaylistItem } from './types';
import {
  deleteFile,
  loadFile,
  readPlaylist,
  saveFile,
  writePlaylist,
} from './session-storage';

interface UrlCheckResult {
  isPlayable: boolean;
  reason: string | null;
}

const checkVideoUrl = async (url: string): Promise<UrlCheckResult> => {
  let parsedUrl: URL;
  try {
    parsedUrl = new URL(url);
  } catch {
    return {
      isPlayable: false,
      reason: 'Invalid URL format. Include http:// or https://.',
    };
  }

  if (parsedUrl.protocol !== 'http:' && parsedUrl.protocol !== 'https:') {
    return {
      isPlayable: false,
      reason: 'Only http:// and https:// video links are supported.',
    };
  }

  try {
    const response = await fetch(url, {
      method: 'GET',
      headers: { Range: 'bytes=0-1' },
      mode: 'cors',
      signal: AbortSignal.timeout(8000),
    });

    if (response.type === 'opaque') {
      return {
        isPlayable: false,
        reason: 'CORS blocked — this server does not allow browser playback.',
      };
    }

    if (!response.ok && response.status !== 206) {
      return {
        isPlayable: false,
        reason: `Server returned HTTP ${response.status}. The link is not reachable or playable.`,
      };
    }

    return { isPlayable: true, reason: null };
  } catch (caughtError) {
    const errorMessage =
      caughtError instanceof Error ? caughtError.message : '';
    const isTimeout =
      caughtError instanceof DOMException &&
      caughtError.name === 'TimeoutError';

    if (isTimeout) {
      return {
        isPlayable: false,
        reason: 'Connection timed out. The server did not respond in time.',
      };
    }

    if (errorMessage.toLowerCase().includes('cors')) {
      return {
        isPlayable: false,
        reason: 'CORS blocked — this server does not allow browser playback.',
      };
    }

    return {
      isPlayable: false,
      reason: 'Could not reach this URL. Check the link or your network.',
    };
  }
};

export function useVideoPlayer() {
  const [playlistItems, setPlaylistItems] = useState<PlaylistItem[]>([]);
  const [urlCheckError, setUrlCheckError] = useState<string | null>(null);
  const [isCheckingUrl, setIsCheckingUrl] = useState(false);
  const objectUrlsRef = useRef<string[]>([]);
  const [isRestoring, setIsRestoring] = useState(true);

  useEffect(() => {
    let isCancelled = false;

    const restorePlaylist = async (): Promise<void> => {
      const restoredItems = await Promise.all(
        readPlaylist().map(async (item): Promise<PlaylistItem | null> => {
          if (!item.isObjectUrl) return item;
          const file = await loadFile(item.id).catch(() => undefined);
          if (!file || isCancelled) return null;
          const objectUrl = URL.createObjectURL(file);
          objectUrlsRef.current.push(objectUrl);
          return { ...item, src: objectUrl };
        })
      );
      if (isCancelled) return;
      setPlaylistItems((previousItems) => [
        ...restoredItems.filter((item): item is PlaylistItem => item !== null),
        ...previousItems,
      ]);
      setIsRestoring(false);
    };

    void restorePlaylist();
    return (): void => {
      isCancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!isRestoring) {
      writePlaylist(playlistItems);
    }
  }, [isRestoring, playlistItems]);

  const addUrl = useCallback(async (url: string): Promise<boolean> => {
    setUrlCheckError(null);
    setIsCheckingUrl(true);

    try {
      const checkResult = await checkVideoUrl(url);
      if (!checkResult.isPlayable) {
        setUrlCheckError(checkResult.reason || 'This URL cannot be played.');
        return false;
      }

      const itemId = crypto.randomUUID();
      const title = url.split('/').pop()?.split('?')[0] || url;
      setPlaylistItems((previousItems) => [
        ...previousItems,
        { id: itemId, src: url, title },
      ]);
      return true;
    } finally {
      setIsCheckingUrl(false);
    }
  }, []);

  const clearUrlCheckError = useCallback((): void => {
    setUrlCheckError(null);
  }, []);

  const addFiles = useCallback((files: FileList | File[]): void => {
    const selectedFiles = Array.from(files);
    const newItems: PlaylistItem[] = selectedFiles.map((file) => {
      const objectUrl = URL.createObjectURL(file);
      objectUrlsRef.current.push(objectUrl);
      const itemId = crypto.randomUUID();
      saveFile(itemId, file).catch(() => {
        setUrlCheckError(`Not enough browser storage to keep "${file.name}" after a refresh.`);
      });
      return {
        id: itemId,
        src: objectUrl,
        title: file.name,
        isObjectUrl: true,
      };
    });
    setPlaylistItems((previousItems) => [...previousItems, ...newItems]);
  }, []);

  const removeItem = useCallback((itemId: string): void => {
    void deleteFile(itemId).catch(() => undefined);
    setPlaylistItems((previousItems) => {
      const removedItem = previousItems.find((item) => item.id === itemId);
      if (removedItem?.isObjectUrl && removedItem.src.startsWith('blob:')) {
        URL.revokeObjectURL(removedItem.src);
        objectUrlsRef.current = objectUrlsRef.current.filter(
          (objectUrl) => objectUrl !== removedItem.src
        );
      }
      return previousItems.filter((item) => item.id !== itemId);
    });
  }, []);

  const clearAll = useCallback((): void => {
    readPlaylist().forEach((item) => void deleteFile(item.id).catch(() => undefined));
    objectUrlsRef.current.forEach((objectUrl) => URL.revokeObjectURL(objectUrl));
    objectUrlsRef.current = [];
    setPlaylistItems([]);
    setUrlCheckError(null);
  }, []);

  useEffect(() => {
    return (): void => {
      objectUrlsRef.current.forEach((objectUrl) => URL.revokeObjectURL(objectUrl));
    };
  }, []);

  return {
    playlistItems,
    urlCheckError,
    isCheckingUrl,
    isRestoring,
    addUrl,
    addFiles,
    removeItem,
    clearAll,
    clearUrlCheckError,
  };
}