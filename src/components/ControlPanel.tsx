import { useState } from 'react';
import { motion } from 'framer-motion';
import { Download, CheckCircle, RotateCcw } from 'lucide-react';
import { downloadCanvas } from '../utils/imageProcessing';

interface ControlPanelProps {
  canvas: HTMLCanvasElement | null;
  originalWidth: number;
  originalHeight: number;
  onReset: () => void;
}

type ImageFormat = 'png' | 'jpeg';

export default function ControlPanel({
  canvas,
  originalWidth,
  originalHeight,
  onReset,
}: ControlPanelProps) {
  const [format, setFormat] = useState<ImageFormat>('png');

  if (!canvas) return null;

  const handleDownload = () => {
    downloadCanvas(canvas, format);
  };

  return (
    <motion.div
      className="control-panel"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.2 }}
    >
      <div className="control-info">
        <CheckCircle size={16} className="icon" />
        <span>
          {originalWidth} x {originalHeight} → 1280 x 670
        </span>
      </div>

      <div className="control-actions">
        <div className="format-selector">
          <button
            className={`format-option ${format === 'png' ? 'active' : ''}`}
            onClick={() => setFormat('png')}
          >
            PNG
          </button>
          <button
            className={`format-option ${format === 'jpeg' ? 'active' : ''}`}
            onClick={() => setFormat('jpeg')}
          >
            JPG
          </button>
        </div>

        <motion.button
          className="btn btn-primary"
          onClick={handleDownload}
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.96 }}
        >
          <Download size={16} />
          ダウンロード
        </motion.button>

        <motion.button
          className="btn btn-secondary"
          onClick={onReset}
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.96 }}
        >
          <RotateCcw size={14} />
          リセット
        </motion.button>
      </div>
    </motion.div>
  );
}
