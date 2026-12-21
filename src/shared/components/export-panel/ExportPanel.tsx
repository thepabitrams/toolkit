// src/shared/components/export-panel/ExportPanel.tsx
import React, { useState, useEffect } from 'react';
import { Button } from '@/core/components/ui/Button';
import { Input } from '@/core/components/ui/Input';
import { useExportPanel } from './useExportPanel';
import type { FileReference } from '@/shared/store/file-store';

interface ExportPanelProperties {
  fileReference: FileReference | null;
  defaultFileName?: string;
  handleClearFiles?: () => Promise<void>;
  handleStageFile: () => Promise<void>;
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

export const ExportPanel: React.FC<ExportPanelProperties> = ({
  fileReference,
  defaultFileName = 'download',
  handleStageFile,
}): React.JSX.Element | null => {
  const [fileNameInput, setFileNameInput] = useState('');
  const [isStagingFile, setIsStagingFile] = useState(false);
  const { handleDownload, isDownloadingFile } = useExportPanel({ fileReference });

  useEffect(() => {
    if (fileReference) {
      const nameWithoutExtension = fileReference.name.replace(/\.[^.]+$/, '');
      setFileNameInput(nameWithoutExtension);
    } else {
      setFileNameInput(defaultFileName);
    }
  }, [fileReference, defaultFileName]);

  const handleDownloadClick = async (): Promise<void> => {
    await handleDownload(fileNameInput);
  };

  const handleStageClick = async (): Promise<void> => {
    if (!fileReference || isStagingFile) return;
    setIsStagingFile(true);
    try {
      await handleStageFile();
    } finally {
      setIsStagingFile(false);
    }
  };

  if (!fileReference) return null;

  const resolvedExtension = resolveFileExtension(fileReference);

  return (
    <div className="flex w-full flex-col p-4 sm:p-6">
      <h3 className="mb-3 text-sm font-medium text-gray-900 dark:text-white">
        Download
      </h3>

      <div className="mb-4">
        <Input
          type="text"
          value={fileNameInput}
          onChange={(changeEvent) => setFileNameInput(changeEvent.target.value)}
          placeholder="Enter file name..."
          disabled={isDownloadingFile}
          suffix={resolvedExtension ? `.${resolvedExtension}` : undefined}
          fullWidth
        />
      </div>

      <div className="mt-2 border-t border-gray-200/60 pt-4 dark:border-gray-700/60">
        <div className="flex items-center justify-between gap-3">
          <Button
            onClick={handleStageClick}
            variant="ghost"
            disabled={!fileReference || isStagingFile}
            className="flex-1 rounded-lg px-5 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50 hover:text-blue-600 active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50 dark:text-gray-300 dark:hover:bg-gray-700/50 dark:hover:text-blue-400"
          >
            {isStagingFile ? 'Staging...' : 'Stage file'}
          </Button>
          <Button
            onClick={handleDownloadClick}
            variant="primary"
            disabled={!fileReference || isDownloadingFile}
            className="flex-1 px-5 py-2 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isDownloadingFile ? 'Downloading...' : 'Download'}
          </Button>
        </div>
      </div>
    </div>
  );
};