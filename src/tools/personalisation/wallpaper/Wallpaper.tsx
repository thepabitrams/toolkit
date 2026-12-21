// src/tools/personalisation/wallpaper/Wallpaper.tsx
import { useState, useCallback, useEffect } from 'react';
import { motion, type Variants } from 'motion/react';
import { useFileStore } from '@/shared/store/file-store';
import type { FileReference } from '@/shared/store/file-store';
import { StagedGallery } from '@/shared/components/uploaders';
import { FileCard } from '@/shared/components/file-card';
import { ExportPanel } from '@/shared/components/export-panel';
import { Card } from '@/core/components/ui';
import { spring, stagger } from '@/config/motion';
import { Preview } from './Preview';
import { Controls } from './Controls';
import { useGenerator } from './useGenerator';

const PROCESS_BUCKET = 'process';
const STAGED_BUCKET = 'staged';
const MAXIMUM_TOOL_FILES = 15;

const workspaceContainerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: stagger.standard } },
};

const workspaceCardVariants: Variants = {
  hidden: { opacity: 0, scale: 0.95, y: 10 },
  visible: { opacity: 1, scale: 1, y: 0, transition: spring.standard },
};

interface WallpaperProps {
  category: string;
  toolId: string;
}

const extractNumberFromName = (name: string, prefix: string): number => {
  const baseName = name.replace(/\.[^.]+$/, '');
  const match = baseName.match(new RegExp(`^${prefix}(\\d+)$`));
  return match ? parseInt(match[1], 10) : 0;
};

const getNextNumber = (
  fileReferences: FileReference[],
  prefix: string
): number => {
  const highestNumber = fileReferences.reduce(
    (maximumNumber, fileReference) =>
      Math.max(maximumNumber, extractNumberFromName(fileReference.name, prefix)),
    0
  );
  return highestNumber + 1;
};

export function Wallpaper({ toolId }: WallpaperProps): React.JSX.Element {
  const {
    init,
    save,
    selectAll,
    deleteFile,
    deleteBucket,
    moveToTool,
    getRawFile,
  } = useFileStore();

  const [isGenerating, setIsGenerating] = useState(false);
  const [selectedColor, setSelectedColor] = useState('#3B82F6');
  const [imageWidth, setImageWidth] = useState(1920);
  const [imageHeight, setImageHeight] = useState(1080);
  const [exportFormat, setExportFormat] = useState<'png' | 'jpeg' | 'webp'>('png');

  const { generateWallpaper } = useGenerator();

  useEffect(() => {
    init(MAXIMUM_TOOL_FILES);
  }, [init]);

  const processedFileReferences = selectAll(PROCESS_BUCKET);
  const latestProcessedFileReference =
    processedFileReferences.length > 0
      ? processedFileReferences[processedFileReferences.length - 1]
      : null;

  const stagedFileReferences = selectAll(STAGED_BUCKET);

  const handleGenerate = useCallback(async (): Promise<void> => {
    setIsGenerating(true);
    try {
      const generatedBlob = await generateWallpaper(
        selectedColor,
        imageWidth,
        imageHeight,
        exportFormat
      );
      const fileExtension = exportFormat === 'jpeg' ? 'jpg' : exportFormat;
      const resolvedMimeType =
        generatedBlob.type || (exportFormat === 'jpeg' ? 'image/jpeg' : `image/${exportFormat}`);
      const processName = `process${getNextNumber(processedFileReferences, 'process')}`;
      const resultFile = new File(
        [generatedBlob],
        `${processName}.${fileExtension}`,
        { type: resolvedMimeType }
      );

      await save(
        [resultFile],
        PROCESS_BUCKET,
        MAXIMUM_TOOL_FILES,
        undefined,
        processedFileReferences.length,
        processName
      );
    } catch (caughtError) {
      console.error('Failed to generate wallpaper:', caughtError);
    } finally {
      setIsGenerating(false);
    }
  }, [
    selectedColor,
    imageWidth,
    imageHeight,
    exportFormat,
    generateWallpaper,
    save,
    processedFileReferences,
  ]);

  const handleStageFile = useCallback(async (): Promise<void> => {
    if (!latestProcessedFileReference) return;

    const alreadyStaged = stagedFileReferences.some(
      (stagedFileReference) =>
        stagedFileReference.parentId === latestProcessedFileReference.id
    );
    if (alreadyStaged) return;

    try {
      const rawFile = await getRawFile(latestProcessedFileReference.storageKey);
      if (!rawFile) return;

      const resolvedMimeType = latestProcessedFileReference.type || 'image/png';
      const fileExtension = resolvedMimeType.split('/')[1] || 'png';
      const stagedName = `staged${getNextNumber(stagedFileReferences, 'staged')}`;

      const stagedFile = new File(
        [rawFile],
        `${stagedName}.${fileExtension}`,
        { type: resolvedMimeType }
      );

      await save(
        [stagedFile],
        STAGED_BUCKET,
        MAXIMUM_TOOL_FILES,
        latestProcessedFileReference.id,
        stagedFileReferences.length,
        stagedName
      );
    } catch (caughtError) {
      console.warn('Stage failed:', caughtError);
    }
  }, [latestProcessedFileReference, stagedFileReferences, getRawFile, save]);

  const handleBatchMoveToTool = useCallback(
    async (targetToolSlug: string): Promise<void> => {
      if (!targetToolSlug || stagedFileReferences.length === 0) return;

      for (const stagedFileReference of stagedFileReferences) {
        const matchingProcessedFile = processedFileReferences.find(
          (processedFile) => processedFile.id === stagedFileReference.parentId
        );

        if (!matchingProcessedFile) continue;

        await moveToTool(matchingProcessedFile.name, targetToolSlug);
        await deleteFile(STAGED_BUCKET, stagedFileReference.name);
      }

      window.location.href = `/${targetToolSlug}`;
    },
    [stagedFileReferences, processedFileReferences, moveToTool, deleteFile]
  );

  const handleClearWorkspace = useCallback(async (): Promise<void> => {
    await deleteBucket(PROCESS_BUCKET);
    await deleteBucket(STAGED_BUCKET);
  }, [deleteBucket]);

  const hasProcessedFile = !!latestProcessedFileReference;
  const hasStagedFileReferences = stagedFileReferences.length > 0;

  return (
    <div className="flex w-full flex-col gap-6 py-2">
      <motion.div
        variants={workspaceContainerVariants}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-1 items-start gap-4 sm:gap-6 lg:grid-cols-2"
      >
        <motion.div variants={workspaceCardVariants} className="w-full">
          <Card className="w-full overflow-hidden p-0">
            <Preview color={selectedColor} width={imageWidth} height={imageHeight} />
          </Card>
        </motion.div>

        <motion.div variants={workspaceCardVariants} className="w-full">
          <Card className="w-full overflow-hidden p-0">
            <Controls
              color={selectedColor}
              onColorChange={setSelectedColor}
              width={imageWidth}
              height={imageHeight}
              onWidthChange={setImageWidth}
              onHeightChange={setImageHeight}
              fileType={exportFormat}
              onFileTypeChange={setExportFormat}
              onGenerate={handleGenerate}
              isGenerating={isGenerating}
            />
          </Card>
        </motion.div>
      </motion.div>

      {hasProcessedFile && (
        <motion.div
          variants={workspaceContainerVariants}
          initial="hidden"
          animate="visible"
          className="mt-6 grid grid-cols-1 items-start gap-4 sm:gap-6 md:grid-cols-2"
        >
          <motion.div variants={workspaceCardVariants} className="col-span-1 w-full">
            <Card className="flex w-full flex-col overflow-hidden p-0">
              <FileCard fileReference={latestProcessedFileReference} />
            </Card>
          </motion.div>

          <motion.div variants={workspaceCardVariants} className="col-span-1 w-full">
            <Card className="w-full overflow-hidden p-0">
              <ExportPanel
                fileReference={latestProcessedFileReference}
                defaultFileName={`wallpaper_${imageWidth}x${imageHeight}`}
                handleClearFiles={handleClearWorkspace}
                handleStageFile={handleStageFile}
              />
            </Card>
          </motion.div>
        </motion.div>
      )}

      {hasStagedFileReferences && (
        <motion.div
          variants={workspaceCardVariants}
          initial="hidden"
          animate="visible"
          className="w-full"
        >
          <StagedGallery
            stagedFileReferences={stagedFileReferences}
            currentToolSlug={toolId}
            outputType="image"
            handleBatchMoveToTool={handleBatchMoveToTool}
          />
        </motion.div>
      )}
    </div>
  );
}