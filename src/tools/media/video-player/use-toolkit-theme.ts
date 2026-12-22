// src/tools/media/video-player/use-toolkit-theme.ts
import { useSyncExternalStore } from 'react';

type Theme = 'light' | 'dark';

function getTheme(): Theme {
  const root = document.documentElement;
  return root.classList.contains('dark') || root.dataset.theme === 'dark'
    ? 'dark'
    : 'light';
}

function subscribe(onChange: () => void): () => void {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['class', 'data-theme'],
  });
  return () => observer.disconnect();
}

export function useToolkitTheme(): Theme {
  return useSyncExternalStore(subscribe, getTheme, (): Theme => 'light');
}