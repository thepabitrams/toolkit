// src/shared/components/uploaders/staged-gallery/StagedGallery.tsx
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion, Reorder } from 'motion/react';
import { useFileStore } from '@/shared/store/file-store';
import type { FileReference } from '@/shared/store/file-store';
import { GalleryThumbnail } from '../gallery-uploader';
import { Button } from '@/core/components/ui/Button';
import { Card } from '@/core/components/ui';
import { ToolHub } from '@/core/components/tool-hub';
import { Overlay } from '@/core/components/ui/Overlay';
import { useStagedAction } from './useStagedAction';
import type { ToolDataType } from '@/config/tools';

const STAGED_BUCKET = 'staged';

interface StagedGalleryProperties {
  stagedFileReferences: FileReference[];
  currentToolSlug: string;
  outputType: ToolDataType | null;
  handleBatchMoveToTool: (targetToolSlug: string) => Promise<void>;
}

export const StagedGallery: React.FC<StagedGalleryProperties> = ({
  stagedFileReferences,
  currentToolSlug,
  outputType,
  handleBatchMoveToTool,
}) => {
  const reorderBucketAction = useFileStore((state) => state.reorderBucket);

  const {
    isActionMenuOpen,
    handleOpenActionMenu,
    handleCloseActionMenu,
    requiredAccepts,
    excludeSlugs,
  } = useStagedAction({ toolId: currentToolSlug, outputType });

  const [displayedFileReferences, setDisplayedFileReferences] =
    useState<FileReference[]>(stagedFileReferences);
  const draggedFileIdentifierReference = useRef<string | null>(null);

  const displayedFileReferencesReference = useRef(displayedFileReferences);
  displayedFileReferencesReference.current = displayedFileReferences;

  const originalFileReferencesReference = useRef(stagedFileReferences);
  originalFileReferencesReference.current = stagedFileReferences;

  useEffect(() => {
    if (draggedFileIdentifierReference.current) return;
    setDisplayedFileReferences(stagedFileReferences);
  }, [stagedFileReferences]);

  const handleReorder = useCallback((updatedFileOrder: FileReference[]) => {
    setDisplayedFileReferences(updatedFileOrder);
  }, []);

  const handleThumbnailDragStart = useCallback((fileIdentifier: string) => {
    draggedFileIdentifierReference.current = fileIdentifier;
  }, []);

  const handleThumbnailDragEnd = useCallback(() => {
    const draggedFileIdentifier = draggedFileIdentifierReference.current;
    draggedFileIdentifierReference.current = null;
    if (!draggedFileIdentifier) return;

    const originalFileIndex = originalFileReferencesReference.current.findIndex(
      (fileReference) => fileReference.id === draggedFileIdentifier
    );
    const targetFileIndex = displayedFileReferencesReference.current.findIndex(
      (fileReference) => fileReference.id === draggedFileIdentifier
    );

    if (
      originalFileIndex !== -1 &&
      targetFileIndex !== -1 &&
      originalFileIndex !== targetFileIndex
    ) {
      reorderBucketAction(STAGED_BUCKET, originalFileIndex, targetFileIndex);
    }
  }, [reorderBucketAction]);

  const handleThumbnailClick = useCallback((_fileIdentifier: string) => {
    return;
  }, []);

  const handleToolSelection = async (selectedToolSlug: string): Promise<void> => {
    if (!selectedToolSlug) return;
    await handleBatchMoveToTool(selectedToolSlug);
    handleCloseActionMenu();
  };

  const hasStagedFiles = stagedFileReferences.length > 0;

  return (
    <>
      <div className="w-full">
        <Card className="relative flex flex-col overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-100 px-4 pb-2 pt-4 dark:border-gray-800/50">
            <h3 className="select-none text-sm font-semibold text-slate-700 dark:text-gray-300">
              {displayedFileReferences.length}{' '}
              {displayedFileReferences.length === 1 ? 'Staged file' : 'Staged files'}
            </h3>
            <Button
              onClick={handleOpenActionMenu}
              variant="primary"
              disabled={!hasStagedFiles}
              className="flex h-auto items-center justify-center rounded-lg px-3 py-1.5 text-xs disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span>Move to tool</span>
            </Button>
          </div>

          <motion.div
            layoutScroll
            className="flex w-full select-none flex-nowrap items-center overflow-x-auto overflow-y-hidden overscroll-x-contain px-4 pb-3 pt-4 [-webkit-touch-callout:none] [-webkit-user-select:none] [&::-webkit-scrollbar]:h-1.5 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-slate-300 [&::-webkit-scrollbar-track]:bg-transparent dark:[&::-webkit-scrollbar-thumb]:bg-slate-600"
          >
            {displayedFileReferences.length === 0 && (
              <div className="pointer-events-none flex w-full flex-col items-center justify-center py-8 text-center">
                <p className="text-sm text-slate-500 dark:text-gray-400">
                  No staged files yet.
                </p>
                <p className="mt-1 text-xs text-slate-400 dark:text-gray-500">
                  Edit a file and click "Stage file" to add it here.
                </p>
              </div>
            )}

            <Reorder.Group
              axis="x"
              values={displayedFileReferences}
              onReorder={handleReorder}
              className="flex w-max select-none items-center gap-4"
            >
              {displayedFileReferences.map((fileReference) => (
                <GalleryThumbnail
                  key={fileReference.id}
                  fileReference={fileReference}
                  isActive={false}
                  handleThumbnailClick={handleThumbnailClick}
                  handleThumbnailDragStart={handleThumbnailDragStart}
                  handleThumbnailDragEnd={handleThumbnailDragEnd}
                />
              ))}
            </Reorder.Group>

            {displayedFileReferences.length > 0 && (
              <div className="pointer-events-none h-24 w-8 shrink-0" />
            )}
          </motion.div>
        </Card>
      </div>

      <Overlay isOpen={isActionMenuOpen} onClose={handleCloseActionMenu}>
        <ToolHub
          displayVariant="grid"
          requiredAccepts={requiredAccepts}
          excludeSlugs={excludeSlugs}
          handleToolSelect={handleToolSelection}
        />
      </Overlay>
    </>
  );
};