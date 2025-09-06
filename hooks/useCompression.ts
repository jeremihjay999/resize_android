import { useState } from 'react';
import { SelectedImage } from './useImagePicker';
import { compressImages, CompressedImage, CompressionOptions } from '../services/compression';

export function useCompression() {
  const [compressedImages, setCompressedImages] = useState<CompressedImage[]>([]);
  const [isCompressing, setIsCompressing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const compress = async (images: SelectedImage[], options: CompressionOptions) => {
    if (images.length === 0) return;
    
    setIsCompressing(true);
    setProgress(0);
    setError(null);
    
    try {
      const results = await compressImages(
        images,
        options,
        (progressValue) => setProgress(progressValue)
      );
      
      setCompressedImages(results);
      return results;
    } catch (err) {
      console.error('Compression error:', err);
      setError(err instanceof Error ? err.message : 'An unknown error occurred');
      return null;
    } finally {
      setIsCompressing(false);
    }
  };

  const clearCompressedImages = () => {
    setCompressedImages([]);
  };

  return {
    compressedImages,
    isCompressing,
    progress,
    error,
    compress,
    clearCompressedImages
  };
} 