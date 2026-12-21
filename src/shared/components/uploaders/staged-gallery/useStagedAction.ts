// src/shared/components/uploaders/staged-gallery/useStagedAction.ts
import { useState, useCallback } from 'react';
import type { ToolDataType } from '@/config/tools';

interface UseStagedActionOptions {
  toolId: string;
  outputType: ToolDataType | null;
}

export const useStagedAction = ({ toolId, outputType }: UseStagedActionOptions) => {
  const [isActionMenuOpen, setIsActionMenuOpen] = useState(false);

  const handleOpenActionMenu = useCallback(() => setIsActionMenuOpen(true), []);
  const handleCloseActionMenu = useCallback(() => setIsActionMenuOpen(false), []);

  return {
    isActionMenuOpen,
    handleOpenActionMenu,
    handleCloseActionMenu,
    requiredAccepts: outputType,
    excludeSlugs: [toolId],
  };
};