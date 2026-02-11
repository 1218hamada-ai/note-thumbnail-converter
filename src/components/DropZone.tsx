import { useCallback, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ImagePlus, Upload } from 'lucide-react';

interface DropZoneProps {
  onFileSelect: (file: File) => void;
  hasImage: boolean;
}

export default function DropZone({ onFileSelect, hasImage }: DropZoneProps) {
  const [isDragOver, setIsDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragOver(false);
      const file = e.dataTransfer.files[0];
      if (file && file.type.startsWith('image/')) {
        onFileSelect(file);
      }
    },
    [onFileSelect],
  );

  const handleClick = () => inputRef.current?.click();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onFileSelect(file);
      e.target.value = '';
    }
  };

  return (
    <motion.div
      className={`dropzone ${isDragOver ? 'drag-over' : ''}`}
      onClick={handleClick}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      whileHover={{ scale: 1.01 }}
      whileTap={{ scale: 0.99 }}
      animate={isDragOver ? { scale: 1.03 } : { scale: 1 }}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
    >
      <motion.div
        className="dropzone-icon"
        animate={isDragOver ? { y: -8, scale: 1.2 } : { y: 0, scale: 1 }}
        transition={{ type: 'spring', stiffness: 300, damping: 15 }}
      >
        {hasImage ? <Upload size={48} /> : <ImagePlus size={48} />}
      </motion.div>

      <p className="dropzone-text">
        {hasImage ? '別の画像をアップロード' : '画像をドラッグ＆ドロップ'}
      </p>
      <p className="dropzone-hint">
        {hasImage
          ? 'クリックまたはドロップで画像を差し替えられます'
          : 'またはクリックしてファイルを選択（PNG, JPG対応）'}
      </p>

      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        onChange={handleChange}
      />
    </motion.div>
  );
}
