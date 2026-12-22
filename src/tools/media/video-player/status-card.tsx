import { MdClose } from 'react-icons/md';
import { Card, IconButton } from '@/core/components/ui';

interface StatusCardProps {
  fileName: string;
  onRemove: () => void;
}

export function StatusCard({ fileName, onRemove }: StatusCardProps): React.JSX.Element {
  const handleRemove = (): void => {
    if (window.confirm(`Remove "${fileName}"?`)) {
      onRemove();
    }
  };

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

        <IconButton
          variant="standard"
          size="md"
          onClick={handleRemove}
          ariaLabel={`Remove ${fileName}`}
          title="Remove video"
          className="
            shrink-0
            !text-[#9AA0A6]
            hover:!bg-red-50 hover:!text-red-500
            dark:hover:!bg-red-900/20
          "
        >
          <MdClose className="w-5 h-5" aria-hidden="true" />
        </IconButton>
      </div>
    </Card>
  );
}