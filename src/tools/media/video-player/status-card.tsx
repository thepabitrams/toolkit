// src/tools/media/video-player/status-card.tsx
import { Card } from '@/core/components/ui';

interface StatusCardProps {
  fileName: string;
}

export function StatusCard({ fileName }: StatusCardProps): React.JSX.Element {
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
      </div>
    </Card>
  );
}