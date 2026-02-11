import { useCallback, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import DropZone from './components/DropZone';
import CanvasPreview from './components/CanvasPreview';
import ControlPanel from './components/ControlPanel';
import { loadImage, processImage, type ProcessedImage } from './utils/imageProcessing';

const stagger = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.15 },
  },
};

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } },
};

export default function App() {
  const [result, setResult] = useState<ProcessedImage | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileSelect = useCallback(async (file: File) => {
    setError(null);
    try {
      const img = await loadImage(file);
      const processed = processImage(img);
      setResult(processed);
    } catch (e) {
      setError(e instanceof Error ? e.message : '処理中にエラーが発生しました');
    }
  }, []);

  const handleReset = useCallback(() => {
    setResult(null);
    setError(null);
  }, []);

  return (
    <div className="app">
      <motion.div
        className="app-main"
        variants={stagger}
        initial="hidden"
        animate="visible"
      >
        {/* Header */}
        <motion.header className="app-header" variants={fadeUp}>
          <h1 className="app-title">Note サムネイル変換</h1>
          <p className="app-subtitle">
            YouTubeサムネイル（16:9）を Note ヘッダー画像（1280×670）に美しく変換
          </p>
        </motion.header>

        {/* Drop Zone */}
        <motion.div className="glass-card" variants={fadeUp}>
          <DropZone onFileSelect={handleFileSelect} hasImage={!!result} />
        </motion.div>

        {/* Error */}
        <AnimatePresence>
          {error && (
            <motion.div
              style={{
                background: 'var(--color-error-bg)',
                color: 'var(--color-error)',
                padding: 'var(--space-md) var(--space-lg)',
                borderRadius: 'var(--radius-md)',
                fontSize: 'var(--font-size-sm)',
                fontWeight: 500,
                width: '100%',
                textAlign: 'center',
              }}
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
            >
              {error}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Preview & Controls */}
        <AnimatePresence>
          {result && (
            <motion.div
              className="glass-card"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.5, ease: 'easeOut' }}
            >
              <CanvasPreview canvas={result.canvas} />
              <div style={{ marginTop: 'var(--space-lg)' }}>
                <ControlPanel
                  canvas={result.canvas}
                  originalWidth={result.originalWidth}
                  originalHeight={result.originalHeight}
                  onReset={handleReset}
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Footer */}
        <motion.footer className="app-footer" variants={fadeUp}>
          <p>YouTube → Note ヘッダー画像変換ツール</p>
        </motion.footer>
      </motion.div>
    </div>
  );
}
