// src/tools/media/precision-crop/Controls.tsx
import React from "react";
import { FiZoomIn, FiZoomOut, FiRefreshCw } from "react-icons/fi";
import { Button, IconButton } from "@/core/components/ui";
import { Spinner } from "@/core/components/ui/Spinner";

interface CropControlsProps {
  currentZoom: number;
  isAtMinZoom: boolean;
  isAtMaxZoom: boolean;
  handleZoomIn: () => void;
  handleZoomOut: () => void;
  handleReset: () => void;
  handleApplyCrop: () => void;
  isProcessing?: boolean;
}

export const CropControls: React.FC<CropControlsProps> = ({
  currentZoom,
  isAtMinZoom,
  isAtMaxZoom,
  handleZoomIn,
  handleZoomOut,
  handleReset,
  handleApplyCrop,
  isProcessing = false,
}): React.JSX.Element => {
  return (
    <div className="flex flex-col w-full gap-4 p-4 bg-transparent border-t border-slate-200 dark:border-gray-800">
      <div className="flex items-center justify-center gap-1.5 flex-wrap">
        <IconButton
          onClick={handleZoomOut}
          disabled={isAtMinZoom || isProcessing}
          variant="standard"
          size="sm"
          ariaLabel="Zoom out"
          className={
            isAtMinZoom
              ? 'text-gray-300 dark:text-gray-600 cursor-not-allowed'
              : 'hover:text-blue-600 dark:hover:text-blue-400'
          }
        >
          <FiZoomOut className="w-5 h-5" />
        </IconButton>

        <IconButton
          onClick={handleZoomIn}
          disabled={isAtMaxZoom || isProcessing}
          variant="standard"
          size="sm"
          ariaLabel="Zoom in"
          className={
            isAtMaxZoom
              ? 'text-gray-300 dark:text-gray-600 cursor-not-allowed'
              : 'hover:text-blue-600 dark:hover:text-blue-400'
          }
        >
          <FiZoomIn className="w-5 h-5" />
        </IconButton>

        <span className="w-px h-6 bg-slate-300 dark:bg-gray-700 mx-1" />

        <IconButton
          onClick={handleReset}
          disabled={isProcessing}
          variant="standard"
          size="sm"
          ariaLabel="Reset crop"
          className="hover:text-red-600 dark:hover:text-red-400"
        >
          <FiRefreshCw className="w-5 h-5" />
        </IconButton>
      </div>

      <div className="text-center">
        <span className="text-xs font-medium text-slate-500 dark:text-gray-400">
          {Math.round(currentZoom * 100)}%
        </span>
      </div>

      <Button
        onClick={handleApplyCrop}
        disabled={isProcessing}
        variant="primary"
        className="flex w-full items-center justify-center gap-2 rounded-full px-8 py-2.5 text-sm font-medium shadow-sm disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isProcessing && <Spinner className="w-4 h-4" />}
        <span>{isProcessing ? 'Processing...' : 'Apply Crop'}</span>
      </Button>
    </div>
  );
};