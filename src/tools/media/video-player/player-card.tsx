
// src/tools/media/video-player/player-card.tsx

import { MoviPlayer } from 'movi-player/react/slim';
import type { MoviElement } from 'movi-player/element';
import type { PlaylistItem } from './types';
import { Card } from '@/core/components/ui';

const wasmUrl = `${import.meta.env.BASE_URL}wasm/movi-player/movi.wasm`;

const PLAY_BUTTON_SELECTOR = '.movi-center-play-pause.movi-center-play-pause';

const PLAY_BUTTON_CSS = `
  :host([theme="light"]) ${PLAY_BUTTON_SELECTOR} {
    background: #fff !important;
    border-color: #1A73E8 !important;
    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3) !important;
  }

  :host([theme="dark"]) ${PLAY_BUTTON_SELECTOR} {
    background: #202124 !important;
    border-color: #8AB4F8 !important;
    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.5) !important;
  }

  :host([theme="light"]) ${PLAY_BUTTON_SELECTOR} svg {
    color: #1A73E8 !important;
    fill: #1A73E8 !important;
    filter: none !important;
  }

  :host([theme="dark"]) ${PLAY_BUTTON_SELECTOR} svg {
    color: #8AB4F8 !important;
    fill: #8AB4F8 !important;
    filter: none !important;
  }

  ${PLAY_BUTTON_SELECTOR}::before {
    display: none;
  }
`;

function stylePlayButton(player: MoviElement): void {
  const shadowRoot = player.shadowRoot;

  if (
    !shadowRoot ||
    shadowRoot.querySelector('style[data-toolkit]')
  ) {
    return;
  }

  const styleElement = document.createElement('style');

  styleElement.dataset.toolkit = '';
  styleElement.textContent = PLAY_BUTTON_CSS;

  shadowRoot.appendChild(styleElement);
}

interface PlayerCardProps {
  items: PlaylistItem[];
  activeIndex: number;
  isAutoStart: boolean;
  playerRef: React.RefObject<MoviElement | null>;
  theme: 'light' | 'dark';
}

export function PlayerCard({
  items,
  activeIndex,
  isAutoStart,
  playerRef,
  theme,
}: PlayerCardProps): React.JSX.Element {
  if (items.length === 0) {
    return (
      <Card className="flex items-center justify-center h-96">
        <p className="text-sm text-[#5F6368] dark:text-gray-400">
          Add a video to start playing.
        </p>
      </Card>
    );
  }

  const playlistJson = JSON.stringify(
    items.map((item) => ({
      src: item.src,
      title: item.title,
    }))
  );

  return (
    <Card className="p-0 overflow-hidden">
      <MoviPlayer
        ref={playerRef}
        wasmurl={wasmUrl}
        onReady={stylePlayButton}
        playlist={playlistJson}
        playlistindex={activeIndex}
        controls
        autoplay={isAutoStart}
        muted
        theme={theme}
        themecolor="#1A73E8"
        ambientmode
        stablevolume
        cropbars
        subtitlepicker
        persist="volume speed audiolang subtitlelang"
        style={{ width: '100%', height: '70vh' }}
      />
    </Card>
  );
}
