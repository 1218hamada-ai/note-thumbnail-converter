import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';

interface CanvasPreviewProps {
  canvas: HTMLCanvasElement | null;
}

export default function CanvasPreview({ canvas }: CanvasPreviewProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!canvas || !wrapperRef.current) return;

    // 既存の canvas があれば削除
    const existing = wrapperRef.current.querySelector('canvas');
    if (existing) existing.remove();

    wrapperRef.current.appendChild(canvas);
  }, [canvas]);

  if (!canvas) return null;

  return (
    <motion.div
      className="preview-section"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
    >
      <p className="preview-label">プレビュー</p>
      <div className="preview-wrapper" ref={wrapperRef}>
        <span className="preview-badge">1280 x 670</span>
      </div>
    </motion.div>
  );
}
