// src/tools/media/precision-crop/PrecisionCrop.tsx
import { useState, useCallback, useEffect } from 'react';
import { motion, type Variants } from 'motion/react';
import { useFileStore } from '@/shared/store/file-store';
import type { FileReference } from '@/shared/store/file-store';
import { GalleryUploader, StagedGallery } from '@/shared/components/uploaders';
import { FileCard } from '@/shared/components/file-card';
import { DimensionInput } from './DimensionInput';
import { Cropper } from './Cropper';
import { ExportPanel } from '@/shared/components/export-panel';
import { IMAGE_CONFIG } from '@/shared/entities/image';
import { Card } from '@/core/components/ui';
import { spring, stagger } from '@/config/motion';
import type { Unit } from './DimensionInput';

const MASTER_BUCKET = 'original';
const PROCESS_BUCKET = 'process';
const STAGED_BUCKET = 'staged';
const MAXIMUM_TOOL_FILES = 15;

const workspaceContainerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: stagger.standard },
  },
};

const workspaceCardVariants: Variants = {
  hidden: { opacity: 0, scale: 0.95, y: 10 },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: spring.standard,
  },
};

interface PrecisionCropProps {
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

export function PrecisionCrop({ toolId }: PrecisionCropProps): React.JSX.Element {
  const {
    init,
    upload,
    save,
    selectAll,
    deleteFile,
    deleteBucket,
    moveToTool,
    getRawFile,
    activeFileId,
    setActiveFile,
  } = useFileStore();

  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    init(MAXIMUM_TOOL_FILES);
  }, [init]);

  const originalFileReferences = selectAll(MASTER_BUCKET);
  const activeOriginalFileReference =
    originalFileReferences.find((fileReference) => fileReference.id === activeFileId) ||
    originalFileReferences[0] ||
    null;

  const processedFileReferences = selectAll(PROCESS_BUCKET);
  const activeProcessedFileReference = activeOriginalFileReference
    ? processedFileReferences.find(
        (fileReference) => fileReference.parentId === activeOriginalFileReference.id
      ) || null
    : null;

  const stagedFileReferences = selectAll(STAGED_BUCKET);

  useEffect(() => {
    if (!activeFileId && originalFileReferences.length > 0) {
      setActiveFile(originalFileReferences[0].id);
    }
  }, [activeFileId, originalFileReferences, setActiveFile]);

  const [cropConfiguration, setCropConfiguration] = useState({
    rawWidth: 1,
    rawHeight: 1,
    unit: 'px' as Unit,
    dpi: 96,
    widthPixels: 1,
    heightPixels: 1,
  });

  const handleFileUpload = useCallback(
    async (uploadedFiles: File[]): Promise<void> => {
      setIsProcessing(true);
      try {
        await upload(uploadedFiles, MASTER_BUCKET, MAXIMUM_TOOL_FILES, undefined, 'image');
      } catch (caughtError) {
        console.warn('Upload failed:', caughtError);
      } finally {
        setIsProcessing(false);
      }
    },
    [upload]
  );

  const handleCropConfirm = useCallback(
    async (processedBlob: Blob, _outputFileName: string): Promise<void> => {
      if (!activeOriginalFileReference) return;

      setIsProcessing(true);
      try {
        if (activeProcessedFileReference) {
          const stagedChildren = stagedFileReferences.filter(
            (stagedFileReference) =>
              stagedFileReference.parentId === activeProcessedFileReference.id
          );
          for (const stagedChild of stagedChildren) {
            await deleteFile(STAGED_BUCKET, stagedChild.name);
          }
        }

        const resolvedMimeType = processedBlob.type || 'image/png';
        const fileExtension = resolvedMimeType.split('/')[1] || 'png';

        const processName = activeProcessedFileReference
          ? activeProcessedFileReference.name.replace(/\.[^.]+$/, '')
          : `process${getNextNumber(processedFileReferences, 'process')}`;

        const croppedFile = new File(
          [processedBlob],
          `${processName}.${fileExtension}`,
          { type: resolvedMimeType }
        );

        const existingProcessIndex = activeProcessedFileReference
          ? processedFileReferences.findIndex(
              (fileReference) => fileReference.id === activeProcessedFileReference.id
            )
          : -1;

        const saveSlotIndex =
          existingProcessIndex >= 0
            ? existingProcessIndex
            : processedFileReferences.length;

        await save(
          [croppedFile],
          PROCESS_BUCKET,
          MAXIMUM_TOOL_FILES,
          activeOriginalFileReference.id,
          saveSlotIndex,
          processName
        );
      } catch (caughtError) {
        console.warn('Save failed:', caughtError);
      } finally {
        setIsProcessing(false);
      }
    },
    [
      activeOriginalFileReference,
      activeProcessedFileReference,
      processedFileReferences,
      stagedFileReferences,
      save,
      deleteFile,
    ]
  );

  const handleStageFile = useCallback(async (): Promise<void> => {
    if (!activeProcessedFileReference) return;

    const alreadyStaged = stagedFileReferences.some(
      (stagedFileReference) =>
        stagedFileReference.parentId === activeProcessedFileReference.id
    );
    if (alreadyStaged) return;

    try {
      const rawFile = await getRawFile(activeProcessedFileReference.storageKey);
      if (!rawFile) return;

      const resolvedMimeType = activeProcessedFileReference.type || 'image/png';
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
        activeProcessedFileReference.id,
        stagedFileReferences.length,
        stagedName
      );
    } catch (caughtError) {
      console.warn('Stage failed:', caughtError);
    }
  }, [activeProcessedFileReference, stagedFileReferences, getRawFile, save]);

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
    await deleteBucket(MASTER_BUCKET);
    await deleteBucket(PROCESS_BUCKET);
    await deleteBucket(STAGED_BUCKET);
    setActiveFile(null);
  }, [deleteBucket, setActiveFile]);

  const handleDimensionChange = (
    updatedWidthPixels: number,
    updatedHeightPixels: number,
    updatedRawWidth: number,
    updatedRawHeight: number,
    updatedUnit: Unit,
    updatedDpi: number
  ): void => {
    setCropConfiguration({
      rawWidth: updatedRawWidth,
      rawHeight: updatedRawHeight,
      unit: updatedUnit,
      dpi: updatedDpi,
      widthPixels: updatedWidthPixels,
      heightPixels: updatedHeightPixels,
    });
  };

  const aspectRatio = cropConfiguration.widthPixels / cropConfiguration.heightPixels;
  const hasActiveOriginalFileReference = !!activeOriginalFileReference;
  const hasProcessedFileReference = !!activeProcessedFileReference;
  const hasStagedFileReferences = stagedFileReferences.length > 0;

  return (
    <div className="flex w-full flex-col gap-6 py-2">
      <div className="w-full">
        <GalleryUploader
          originalFileReferences={originalFileReferences}
          activeFileIdentifier={activeFileId}
          acceptedMimeTypes={IMAGE_CONFIG.accept}
          isUploading={isProcessing}
          handleFileUpload={handleFileUpload}
        />
      </div>

      {hasActiveOriginalFileReference && (
        <motion.div
          variants={workspaceContainerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 items-start gap-4 sm:gap-6 lg:grid-cols-12"
        >
          <motion.div variants={workspaceCardVariants} className="w-full lg:col-span-4">
            <Card className="w-full p-0">
              <DimensionInput
                initialWidth={cropConfiguration.rawWidth}
                initialHeight={cropConfiguration.rawHeight}
                onSizeChange={handleDimensionChange}
              />
            </Card>
          </motion.div>

          <motion.div variants={workspaceCardVariants} className="w-full lg:col-span-8">
            <Card className="w-full overflow-hidden p-0">
              <Cropper
                fileReference={activeOriginalFileReference}
                aspectRatio={aspectRatio}
                targetWidthPixels={cropConfiguration.widthPixels}
                targetHeightPixels={cropConfiguration.heightPixels}
                inputDpi={cropConfiguration.dpi}
                handleCropConfirm={handleCropConfirm}
              />
            </Card>
          </motion.div>
        </motion.div>
      )}

      {hasProcessedFileReference && (
        <motion.div
          variants={workspaceContainerVariants}
          initial="hidden"
          animate="visible"
          className="mt-6 grid grid-cols-1 items-start gap-4 sm:gap-6 md:grid-cols-2"
        >
          <motion.div variants={workspaceCardVariants} className="col-span-1 w-full">
            <Card className="flex h-full w-full flex-col overflow-hidden p-0">
              <FileCard fileReference={activeProcessedFileReference} />
            </Card>
          </motion.div>

          <motion.div variants={workspaceCardVariants} className="col-span-1 w-full">
            <Card className="w-full overflow-hidden p-0">
              <ExportPanel
                fileReference={activeProcessedFileReference}
                defaultFileName={`${cropConfiguration.rawWidth}x${cropConfiguration.rawHeight}`}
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