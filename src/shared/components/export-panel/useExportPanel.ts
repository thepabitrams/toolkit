// src/shared/components/export-panel/useExportPanel.ts
import { useCallback, useState } from 'react';
import { useFileStore } from '@/shared/store/file-store';
import type { FileReference } from '@/shared/store/file-store';

interface UseExportPanelOptions {
  fileReference: FileReference | null;
}

interface UseExportPanelReturn {
  handleDownload: (fileName: string) => Promise<void>;
  isDownloadingFile: boolean;
  downloadError: Error | null;
}

const resolveFileExtension = (fileReference: FileReference): string => {
  const nameExtension = fileReference.name.includes('.')
    ? fileReference.name.split('.').pop() || ''
    : '';

  if (nameExtension) return nameExtension.toLowerCase();

  const mimeType = fileReference.type || '';
  const mimeExtension = mimeType.split('/')[1] || '';
  if (mimeExtension === 'jpeg') return 'jpg';
  if (mimeExtension) return mimeExtension.toLowerCase();

  return 'png';
};

export const useExportPanel = ({
  fileReference,
}: UseExportPanelOptions): UseExportPanelReturn => {
  const [isDownloadingFile, setIsDownloadingFile] = useState(false);
  const [downloadError, setDownloadError] = useState<Error | null>(null);
  const { getRawFile } = useFileStore();

  const handleDownload = useCallback(
    async (fileName: string) => {
      if (!fileReference) {
        throw new Error('No file to download');
      }

      setIsDownloadingFile(true);
      setDownloadError(null);

      try {
        const rawFileObject = await getRawFile(fileReference.storageKey);
        if (!rawFileObject) throw new Error('Failed to read file from OPFS');

        const resolvedExtension = resolveFileExtension(fileReference);

        const completeFileName = fileName
          ? `${fileName}.${resolvedExtension}`
          : `${fileReference.name}.${resolvedExtension}`;

        const fileObjectUrl = URL.createObjectURL(rawFileObject);
        const downloadAnchorElement = document.createElement('a');
        downloadAnchorElement.href = fileObjectUrl;
        downloadAnchorElement.download = completeFileName;
        document.body.appendChild(downloadAnchorElement);
        downloadAnchorElement.click();
        document.body.removeChild(downloadAnchorElement);

        setTimeout(() => URL.revokeObjectURL(fileObjectUrl), 1000);
      } catch (caughtError) {
        const processedError =
          caughtError instanceof Error ? caughtError : new Error('Download failed');
        setDownloadError(processedError);
        throw processedError;
      } finally {
        setIsDownloadingFile(false);
      }
    },
    [fileReference, getRawFile]
  );

  return { handleDownload, isDownloadingFile, downloadError };
};