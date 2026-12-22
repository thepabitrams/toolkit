import { MdClose, MdPlayArrow } from 'react-icons/md';
import { Card, IconButton } from '@/core/components/ui';
import type { PlaylistItem } from './types';

interface PlaylistCardProps {
  items: PlaylistItem[];
  activeIndex: number;
  isAutoplayNext: boolean;
  onSelect: (itemIndex: number) => void;
  onRemove: (itemId: string) => void;
  onToggleAutoplayNext: () => void;
}

export function PlaylistCard({
  items,
  activeIndex,
  isAutoplayNext,
  onSelect,
  onRemove,
  onToggleAutoplayNext,
}: PlaylistCardProps): React.JSX.Element {
  const handleRemove = (item: PlaylistItem): void => {
    if (window.confirm(`Remove "${item.title}" from the playlist?`)) {
      onRemove(item.id);
    }
  };

  if (items.length === 0) {
    return (
      <Card className="p-5">
        <p className="text-sm text-[#5F6368] dark:text-gray-400 text-center">
          No videos in playlist. Add a URL or upload a file.
        </p>
      </Card>
    );
  }

  return (
    <Card className="p-0 overflow-hidden">
      <div className="flex items-center justify-between border-b border-black/10 px-4 py-3 dark:border-white/10">
        <h3 className="text-sm font-semibold text-[#202124] dark:text-white">
          Playlist
        </h3>

        <button
          type="button"
          role="switch"
          aria-checked={isAutoplayNext}
          onClick={onToggleAutoplayNext}
          className="flex items-center gap-2 text-sm font-medium text-[#5F6368] dark:text-gray-300"
        >
          Autoplay
          <span
            className={`relative h-5 w-9 rounded-full transition-colors ${
              isAutoplayNext
                ? 'bg-[#1A73E8]'
                : 'bg-[#BDC1C6] dark:bg-gray-600'
            }`}
          >
            <span
              className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all ${
                isAutoplayNext ? 'left-[18px]' : 'left-0.5'
              }`}
            />
          </span>
        </button>
      </div>

      <ul className="flex max-h-96 flex-col gap-1 overflow-y-auto p-2">
        {items.map((item, itemIndex) => {
          const isActive = itemIndex === activeIndex;

          return (
            <li
              key={item.id}
              className={`flex items-center gap-2 rounded-xl pr-2 transition-colors ${
                isActive
                  ? 'bg-[#E8F0FE] dark:bg-[#8AB4F8]/15'
                  : 'hover:bg-[#F1F3F4] dark:hover:bg-white/5'
              }`}
            >
              <button
                type="button"
                onClick={() => onSelect(itemIndex)}
                aria-current={isActive}
                className="flex min-w-0 flex-1 items-center gap-3 p-2 text-left"
              >
                <span className="flex h-11 w-16 shrink-0 items-center justify-center rounded-lg bg-[#202124] dark:bg-black">
                  <MdPlayArrow
                    className="h-6 w-6 text-white"
                    aria-hidden="true"
                  />
                </span>

                <span className="min-w-0">
                  <span
                    className={`block truncate text-sm font-medium ${
                      isActive
                        ? 'text-[#1A73E8] dark:text-[#8AB4F8]'
                        : 'text-[#202124] dark:text-gray-200'
                    }`}
                  >
                    {item.title}
                  </span>

                  <span className="block text-xs text-[#5F6368] dark:text-gray-400">
                    {isActive
                      ? 'Now playing'
                      : item.isObjectUrl
                        ? 'Device file'
                        : 'Web link'}
                  </span>
                </span>
              </button>

              <IconButton
                variant="standard"
                size="md"
                onClick={() => handleRemove(item)}
                ariaLabel={`Remove ${item.title}`}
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
            </li>
          );
        })}
      </ul>
    </Card>
  );
}