// src/tools/media/video-player/uploader-card.tsx
import { useRef, useState } from 'react';
import { Card } from '@/core/components/ui';

interface UploaderCardProps {
  onAddUrl: (url: string) => Promise<boolean>;
  onAddFiles: (files: FileList | File[]) => void;
  urlCheckError: string | null;
  isCheckingUrl: boolean;
}

export function UploaderCard({
  onAddUrl,
  onAddFiles,
  urlCheckError,
  isCheckingUrl,
}: UploaderCardProps): React.JSX.Element {
  const [videoUrl, setVideoUrl] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const folderInputRef = useRef<HTMLInputElement>(null);

  const handlePlayClick = async (): Promise<void> => {
    const trimmedUrl = videoUrl.trim();
    if (!trimmedUrl || isCheckingUrl) return;
    const isUrlAdded = await onAddUrl(trimmedUrl);
    if (isUrlAdded) {
      setVideoUrl('');
    }
  };

  const handleFileChange = (
    changeEvent: React.ChangeEvent<HTMLInputElement>
  ): void => {
    if (changeEvent.target.files && changeEvent.target.files.length > 0) {
      onAddFiles(changeEvent.target.files);
      changeEvent.target.value = '';
    }
  };

  const uploadButtonClass =
    'flex-1 h-11 px-4 text-sm font-medium rounded-lg bg-white dark:bg-gray-900 text-[#3C4043] dark:text-gray-300 border border-[#DADCE0] dark:border-gray-700 hover:bg-[#F8F9FA] dark:hover:bg-gray-800 transition-colors';

  return (
    <Card className="p-5">
      <div className="flex flex-col gap-4">
        <div className="flex items-center gap-3">
          <button
            onClick={() => fileInputRef.current?.click()}
            className={uploadButtonClass}
          >
            Upload files
          </button>

          <button
            onClick={() => folderInputRef.current?.click()}
            className={uploadButtonClass}
          >
            Upload folder
          </button>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="video/*,.mkv,.avi,.mov,.ts"
          className="hidden"
          onChange={handleFileChange}
        />

        <input
          ref={folderInputRef}
          type="file"
          multiple
          accept="video/*"
          className="hidden"
          onChange={handleFileChange}
          {...({ webkitdirectory: '' } as Record<string, string>)}
        />

        <hr className="border-gray-200 dark:border-gray-700" />

        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2 h-12 p-1 pl-4 rounded-lg border border-[#DADCE0] dark:border-gray-700 bg-white dark:bg-gray-900 focus-within:border-[#1A73E8] focus-within:ring-1 focus-within:ring-[#1A73E8] transition-colors">
            <input
              type="url"
              value={videoUrl}
              onChange={(changeEvent) => setVideoUrl(changeEvent.target.value)}
              onKeyDown={(keyboardEvent) => {
                if (keyboardEvent.key === 'Enter') {
                  void handlePlayClick();
                }
              }}
              placeholder="Paste a direct video link"
              aria-label="Video URL"
              disabled={isCheckingUrl}
              className="flex-1 h-full bg-transparent text-sm text-[#202124] dark:text-white placeholder:text-[#9AA0A6] focus:outline-none disabled:opacity-60"
            />

            <button
              onClick={() => void handlePlayClick()}
              disabled={!videoUrl.trim() || isCheckingUrl}
              className="h-full px-5 text-sm font-medium rounded-md bg-[#1A73E8] text-white hover:bg-[#1557B0] disabled:opacity-50 disabled:cursor-not-allowed transition-colors shrink-0"
            >
              {isCheckingUrl ? 'Checking...' : 'Play'}
            </button>
          </div>

          {urlCheckError && (
            <p className="text-xs text-red-600 dark:text-red-400 px-1">
              {urlCheckError}
            </p>
          )}
        </div>
      </div>
    </Card>
  );
}