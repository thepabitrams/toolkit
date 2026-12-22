
import React from 'react';
import { motion, useMotionValue, useTransform } from 'motion/react';
import type { ToastType } from './useToast';
import { spring, duration } from '@/config/motion';

interface ToastProps {
  id: number;
  type: ToastType;
  icon: React.ReactNode;
  title: string;
  message: string;
  onDismiss: (id: number) => void;
}

const TYPE_STYLES: Record<ToastType, string> = {
  info: 'bg-blue-50 text-blue-500 dark:bg-blue-900/20 dark:text-blue-400',
  success: 'bg-green-50 text-green-500 dark:bg-green-900/20 dark:text-green-400',
  warning: 'bg-yellow-50 text-yellow-500 dark:bg-yellow-900/20 dark:text-yellow-400',
  error: 'bg-red-50 text-red-500 dark:bg-red-900/20 dark:text-red-400',
};

const DISMISS_DISTANCE_X = 90;
const DISMISS_DISTANCE_Y = 65;
const DISMISS_VELOCITY_X = 650;
const DISMISS_VELOCITY_Y = 500;

export const Toast: React.FC<ToastProps> = ({
  id,
  type,
  icon,
  title,
  message,
  onDismiss,
}) => {
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const opacity = useTransform(
    [x, y],
    ([latestX, latestY]) => {
      const horizontalFade = Math.abs(latestX as number) / 400;
      const verticalFade = Math.abs(latestY as number) / 220;

      return Math.max(0, 1 - Math.max(horizontalFade, verticalFade));
    }
  );

  const handleDragEnd = (
    _event: MouseEvent | TouchEvent | PointerEvent,
    info: {
      offset: { x: number; y: number };
      velocity: { x: number; y: number };
    }
  ): void => {
    const { x: offsetX, y: offsetY } = info.offset;
    const { x: velocityX, y: velocityY } = info.velocity;

    const dismissHorizontally =
      Math.abs(offsetX) > DISMISS_DISTANCE_X ||
      Math.abs(velocityX) > DISMISS_VELOCITY_X;

    const dismissUp =
      offsetY < -DISMISS_DISTANCE_Y ||
      velocityY < -DISMISS_VELOCITY_Y;

    if (dismissHorizontally || dismissUp) {
      onDismiss(id);
      return;
    }

    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: -20, scale: 0.96 }}
      animate={{ opacity: 1, x: 0, y: 0, scale: 1 }}
      exit={{
        opacity: 0,
        scale: 0.92,
        transition: { duration: duration.fast },
      }}
      transition={spring.standard}
      drag
      dragDirectionLock
      dragMomentum={false}
      dragConstraints={{
        left: -500,
        right: 500,
        top: -300,
        bottom: 0,
      }}
      dragElastic={{
        left: 0.7,
        right: 0.7,
        top: 0.65,
        bottom: 0,
      }}
      style={{
        x,
        y,
        opacity,
        touchAction: 'none',
      }}
      onDragEnd={handleDragEnd}
      className={`
        relative flex items-start gap-3 px-4 py-3.5
        bg-white dark:bg-[#171b22] rounded-xl
        border border-gray-100 dark:border-[rgba(255,255,255,0.08)]
        shadow-lg dark:shadow-[0_0_15px_rgba(186,230,253,0.10)]
        select-none cursor-grab active:cursor-grabbing
        pointer-events-auto
        transition-shadow duration-300
      `}
    >
      <div
        className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 text-xl ${TYPE_STYLES[type]}`}
      >
        {icon}
      </div>

      <div className="flex-1 min-w-0 pt-0.5">
        <div className="text-[13px] font-semibold text-slate-900 dark:text-slate-100">
          {title}
        </div>

        <div className="text-[12.5px] text-slate-600 dark:text-slate-400 leading-snug">
          {message}
        </div>

        <span className="text-[10px] text-slate-400 dark:text-slate-500 mt-1 block">
          {new Date().toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
          })}
        </span>
      </div>

      <span className="text-xs text-slate-300 dark:text-slate-600 opacity-40 shrink-0 pointer-events-none select-none pt-1">
        ↕
      </span>
    </motion.div>
  );
};
