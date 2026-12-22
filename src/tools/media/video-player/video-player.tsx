// src/tools/media/video-player/video-player.tsx
import { useRef, useState, useCallback, useEffect } from 'react';
import type { MoviElement } from 'movi-player/element';
import { useVideoPlayer } from './use-video-player';
import { UploaderCard } from './uploader-card';
import { StatusCard } from './status-card';
import { PlayerCard } from './player-card';
import { PlaylistCard } from './playlist-card';
import { useToolkitTheme } from './use-toolkit-theme';
import {
  readAutoplay,
  readPlayback,
  readPlaylist,
  writeAutoplay,
  writePlayback,
} from './session-storage';
import './movi-theme.css';

interface VideoPlayerProps {
  category: string;
  toolId: string;
}

export const VideoPlayer: React.FC<VideoPlayerProps> = () => {
  const {
    playlistItems,
    urlCheckError,
    isCheckingUrl,
    isRestoring,
    addUrl,
    addFiles,
    removeItem,
  } = useVideoPlayer();

  const [activeIndex, setActiveIndex] = useState(() => {
    const savedItemId = readPlayback()?.activeItemId;
    return Math.max(readPlaylist().findIndex((item) => item.id === savedItemId), 0);
  });
  const resumeRef = useRef(readPlayback());
  const [isAutoStart, setIsAutoStart] = useState(() => readPlaylist().length === 0);
  const shouldStartPausedRef = useRef(!isAutoStart);
  const activeItemIdRef = useRef<string | undefined>(undefined);
  const [playbackError, setPlaybackError] = useState<string | null>(null);
  const [isAutoplayNext, setIsAutoplayNext] = useState(readAutoplay);
  const playerRef = useRef<MoviElement | null>(null);

  const toolkitTheme = useToolkitTheme();

  const hasPlaylistItems = playlistItems.length > 0;

  useEffect(() => {
    if (isRestoring) return;
    setActiveIndex((previousIndex) => {
      if (playlistItems.length === 0) return 0;
      return Math.min(previousIndex, playlistItems.length - 1);
    });
  }, [isRestoring, playlistItems.length]);

  useEffect(() => {
    const playerElement = playerRef.current;
    if (!playerElement) return;

    const handleItemChange = (itemChangeEvent: Event): void => {
      const customEvent = itemChangeEvent as CustomEvent;
      const eventDetail = customEvent.detail as { index?: number };
      if (typeof eventDetail?.index === 'number') {
        setActiveIndex(eventDetail.index);
        setPlaybackError(null);
      }
    };

    const handleErrorDisplay = (errorEvent: Event): void => {
      const customEvent = errorEvent as CustomEvent;
      const eventDetail = customEvent.detail as {
        title?: string;
        message?: string;
      };
      setPlaybackError(
        eventDetail?.message || eventDetail?.title || 'This video could not be played.'
      );
    };

    const handleError = (): void => {
      setPlaybackError(
        'Playback failed. The format or stream could not be decoded.'
      );
    };

    const handlePlay = (): void => {
      setPlaybackError(null);
    };

    const handleNativeFallback = (): void => {
      console.warn('movi-player fell back to native video. Check that movi.wasm loads.');
    };

    const savePosition = (): void => {
      const activeItemId = activeItemIdRef.current;
      const { currentTime } = playerElement;
      if (!activeItemId || resumeRef.current || !Number.isFinite(currentTime)) return;
      writePlayback({ activeItemId, seconds: currentTime });
    };

    const resumePosition = (stateChangeEvent: Event): void => {
      const playerState = (stateChangeEvent as CustomEvent<string>).detail;
      if (playerState !== 'paused' && playerState !== 'playing') return;
      const resume = resumeRef.current;
      resumeRef.current = null;
      if (resume && resume.activeItemId === activeItemIdRef.current) {
        playerElement.currentTime = resume.seconds;
      }
    };

    const holdPaused = (stateChangeEvent: Event): void => {
      const playerState = (stateChangeEvent as CustomEvent<string>).detail;
      if (shouldStartPausedRef.current && playerState === 'playing') {
        playerElement.pause();
      }
    };

    const releaseHold = (): void => {
      shouldStartPausedRef.current = false;
      setIsAutoStart(true);
    };

    playerElement.addEventListener('statechange', holdPaused);
    playerElement.addEventListener('statechange', resumePosition);
    playerElement.addEventListener('pointerdown', releaseHold, true);
    playerElement.addEventListener('keydown', releaseHold, true);
    playerElement.addEventListener('timeupdate', savePosition);
    window.addEventListener('pagehide', savePosition);
    playerElement.addEventListener('nativefallback', handleNativeFallback);
    playerElement.addEventListener('itemchange', handleItemChange);
    playerElement.addEventListener('errordisplay', handleErrorDisplay);
    playerElement.addEventListener('error', handleError);
    playerElement.addEventListener('play', handlePlay);

    return (): void => {
      playerElement.removeEventListener('statechange', holdPaused);
      playerElement.removeEventListener('statechange', resumePosition);
      playerElement.removeEventListener('pointerdown', releaseHold, true);
      playerElement.removeEventListener('keydown', releaseHold, true);
      playerElement.removeEventListener('timeupdate', savePosition);
      window.removeEventListener('pagehide', savePosition);
      playerElement.removeEventListener('nativefallback', handleNativeFallback);
      playerElement.removeEventListener('itemchange', handleItemChange);
      playerElement.removeEventListener('errordisplay', handleErrorDisplay);
      playerElement.removeEventListener('error', handleError);
      playerElement.removeEventListener('play', handlePlay);
    };
  }, [hasPlaylistItems]);

  useEffect(() => {
    writeAutoplay(isAutoplayNext);
    if (playerRef.current) {
      playerRef.current.autoAdvance = isAutoplayNext;
    }
  }, [isAutoplayNext, hasPlaylistItems]);

  const handleSelect = useCallback((itemIndex: number): void => {
    shouldStartPausedRef.current = false;
    setIsAutoStart(true);
    setPlaybackError(null);
    setActiveIndex(itemIndex);
    playerRef.current?.playItem?.(itemIndex);
  }, []);

  const handleRemove = useCallback(
    (itemId: string): void => {
      const removedIndex = playlistItems.findIndex((item) => item.id === itemId);
      if (removedIndex < activeIndex) {
        setActiveIndex(activeIndex - 1);
      }
      resumeRef.current = readPlayback();
      removeItem(itemId);
    },
    [activeIndex, playlistItems, removeItem]
  );

  const handleAddFiles = (files: FileList | File[]): void => {
    resumeRef.current = readPlayback();
    addFiles(files);
  };

  const handleAddUrl = async (videoUrl: string): Promise<boolean> => {
    const isUrlAdded = await addUrl(videoUrl);
    if (isUrlAdded) {
      resumeRef.current = readPlayback();
    }
    return isUrlAdded;
  };

  const activePlaylistItem = playlistItems[activeIndex] ?? null;

  activeItemIdRef.current = activePlaylistItem?.id;

  return (
    <div className="flex w-full flex-col gap-6 py-2">
      <UploaderCard
        onAddUrl={handleAddUrl}
        onAddFiles={handleAddFiles}
        urlCheckError={urlCheckError}
        isCheckingUrl={isCheckingUrl}
      />

      {hasPlaylistItems && (
        <>
          <StatusCard
            fileName={activePlaylistItem?.title || ''}
            onRemove={() => {
              if (activePlaylistItem) {
                handleRemove(activePlaylistItem.id);
              }
            }}
          />

          {playbackError && (
            <div className="rounded-lg border border-red-200 dark:border-red-900/50 bg-red-50 dark:bg-red-950/30 px-5 py-3 text-sm text-red-700 dark:text-red-400">
              {playbackError}
            </div>
          )}

          <PlayerCard
            items={playlistItems}
            activeIndex={activeIndex}
            isAutoStart={isAutoStart}
            playerRef={playerRef}
            theme={toolkitTheme}
          />

          <PlaylistCard
            items={playlistItems}
            activeIndex={activeIndex}
            onSelect={handleSelect}
            onRemove={handleRemove}
            isAutoplayNext={isAutoplayNext}
            onToggleAutoplayNext={() => setIsAutoplayNext((previousValue) => !previousValue)}
          />
        </>
      )}
    </div>
  );
};