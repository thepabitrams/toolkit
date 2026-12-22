// src/tools/media/video-player/status-card.tsx
import { MdClose } from 'react-icons/md';
import { Card } from '@/core/components/ui';

interface StatusCardProps {
  fileName: string;
  onRemove: () => void;
}

export function StatusCard({ fileName, onRemove }: StatusCardProps): React.JSX.Element {
  if (!fileName) {
    return (
      <Card className="px-5 py-3">
        <p className="text-sm text-[#5F6368] dark:text-gray-400">
          No video loaded yet. Add a URL or upload a file.
        </p>
      </Card>
    );
  }

  return (
    <Card className="px-5 py-3">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-wide text-[#5F6368] dark:text-gray-400">
            Now playing
          </p>
          <p className="text-sm font-medium text-[#202124] dark:text-white truncate">
            {fileName}
          </p>
        </div>
        <button
          type="button"
          onClick={onRemove}
          title="Remove video"
          aria-label={`Remove ${fileName}`}
          className="shrink-0 rounded-full p-2 text-[#9AA0A6] transition-colors hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-900/20"
        >
          <MdClose className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
    </Card>
  );
}