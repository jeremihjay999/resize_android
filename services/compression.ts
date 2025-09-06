import * as ImageManipulator from 'expo-image-manipulator';
import * as FileSystem from 'expo-file-system';
import * as MediaLibrary from 'expo-media-library';
import { Platform } from 'react-native';
import { SelectedImage } from '../hooks/useImagePicker';
import { config } from '../constants/config';

export interface CompressedImage {
  uri: string;
  width: number;
  height: number;
  originalSize: number;
  compressedSize: number;
  fileName: string;
  compressionRatio: number;
  finalQuality: number;
}

export interface CompressionOptions {
  targetSizeKB?: number;
  quality?: number;
  maxWidth?: number;
  maxHeight?: number;
  format?: 'jpeg' | 'png';
}

// Helper function to get the save directory
async function getSaveDirectory() {
  // Use the app's document directory as the base
  const baseDir = FileSystem.documentDirectory;
  const saveDir = `${baseDir}${config.defaultSaveFolder}`;
  
  // Ensure the directory exists
  const dirInfo = await FileSystem.getInfoAsync(saveDir);
  if (!dirInfo.exists) {
    await FileSystem.makeDirectoryAsync(saveDir, { intermediates: true });
  }
  
  return saveDir;
}

export async function compressImage(
  image: SelectedImage,
  options: CompressionOptions,
  onProgress?: (progress: number) => void
): Promise<CompressedImage> {
  // Get original file size
  const fileInfo = await FileSystem.getInfoAsync(image.uri, { size: true });
  const originalSize = fileInfo.exists ? (fileInfo as any).size || 0 : 0;
  
  // Determine if resizing is needed
  let resize = undefined;
  const maxDimension = options.maxWidth || options.maxHeight || config.maxImageSize;
  
  if (image.width > maxDimension || image.height > maxDimension) {
    const aspectRatio = image.width / image.height;
    
    if (image.width > image.height) {
      resize = {
        width: maxDimension,
        height: Math.round(maxDimension / aspectRatio),
      };
    } else {
      resize = {
        width: Math.round(maxDimension * aspectRatio),
        height: maxDimension,
      };
    }
  }
  
  // If target size is specified, use binary search to find the optimal quality
  let finalQuality = options.quality || config.defaultCompressionQuality;
  let result;
  
  if (options.targetSizeKB) {
    const targetSizeBytes = options.targetSizeKB * 1024;
    
    // Only attempt target size compression if original is larger than target
    if (originalSize > targetSizeBytes) {
      let minQuality = 0.01; // Minimum quality to try
      let maxQuality = 1.0;  // Maximum quality to try
      let bestResult = null;
      let bestQuality = 0;
      let attempts = 0;
      const maxAttempts = 8; // Limit the number of attempts to avoid excessive processing
      
      while (attempts < maxAttempts) {
        attempts++;
        
        // Try the middle quality value
        const midQuality = (minQuality + maxQuality) / 2;
        
        // Update progress based on the current attempt
        if (onProgress) {
          onProgress(attempts / (maxAttempts + 1));
        }
        
        // Compress with current quality
        const currentResult = await ImageManipulator.manipulateAsync(
          image.uri,
          resize ? [{ resize }] : [],
          {
            compress: midQuality,
            format: options.format === 'png' ? ImageManipulator.SaveFormat.PNG : ImageManipulator.SaveFormat.JPEG,
          }
        );
        
        // Check the size of the compressed image
        const compressedInfo = await FileSystem.getInfoAsync(currentResult.uri, { size: true });
        const currentSize = compressedInfo.exists ? (compressedInfo as any).size || 0 : 0;
        
        // If this is the first valid result or it's closer to target than previous best, save it
        if (!bestResult || 
            (currentSize <= targetSizeBytes && (bestResult.size > targetSizeBytes || currentSize > bestResult.size)) ||
            (currentSize > targetSizeBytes && currentSize < bestResult.size)) {
          bestResult = { ...currentResult, size: currentSize };
          bestQuality = midQuality;
        }
        
        // Adjust the search range
        if (currentSize > targetSizeBytes) {
          maxQuality = midQuality;
        } else {
          minQuality = midQuality;
        }
        
        // If we're within 5% of the target or the range is very small, stop
        if (Math.abs(currentSize - targetSizeBytes) / targetSizeBytes < 0.05 || 
            (maxQuality - minQuality) < 0.01) {
          break;
        }
      }
      
      if (bestResult) {
        result = bestResult;
        finalQuality = bestQuality;
      } else {
        // Fallback to default quality if binary search failed
        result = await ImageManipulator.manipulateAsync(
          image.uri,
          resize ? [{ resize }] : [],
          {
            compress: finalQuality,
            format: options.format === 'png' ? ImageManipulator.SaveFormat.PNG : ImageManipulator.SaveFormat.JPEG,
          }
        );
      }
    } else {
      // If original is already smaller than target, just use high quality
      result = await ImageManipulator.manipulateAsync(
        image.uri,
        resize ? [{ resize }] : [],
        {
          compress: 0.9,
          format: options.format === 'png' ? ImageManipulator.SaveFormat.PNG : ImageManipulator.SaveFormat.JPEG,
        }
      );
      finalQuality = 0.9;
    }
  } else {
    // No target size, use specified quality
    result = await ImageManipulator.manipulateAsync(
      image.uri,
      resize ? [{ resize }] : [],
      {
        compress: finalQuality,
        format: options.format === 'png' ? ImageManipulator.SaveFormat.PNG : ImageManipulator.SaveFormat.JPEG,
      }
    );
  }
  
  // Get compressed file size
  const compressedFileInfo = await FileSystem.getInfoAsync(result.uri, { size: true });
  const compressedSize = compressedFileInfo.exists ? (compressedFileInfo as any).size || 0 : 0;
  
  // Extract filename from URI or use default
  const uriParts = image.uri.split('/');
  const originalFileName = image.fileName || uriParts[uriParts.length - 1];
  
  // Create a new filename with compression info
  const fileNameWithoutExt = originalFileName.replace(/\.[^/.]+$/, "");
  const extension = options.format === 'png' ? 'png' : 'jpg';
  const fileName = `${fileNameWithoutExt}_compressed.${extension}`;
  
  // Get the save directory
  const saveDir = await getSaveDirectory();
  
  // Save to the ResizeIt folder
  const timestamp = new Date().getTime();
  const destinationUri = `${saveDir}/${timestamp}_${fileName}`;
  
  // Copy the file to the destination
  await FileSystem.copyAsync({
    from: result.uri,
    to: destinationUri
  });
  
  // Calculate compression ratio
  const compressionRatio = originalSize > 0 ? (1 - (compressedSize / originalSize)) * 100 : 0;
  
  if (onProgress) {
    onProgress(1);
  }
  
  // Save to media library (gallery)
  try {
    // Request permission
    const { status } = await MediaLibrary.requestPermissionsAsync();
    
    if (status === 'granted') {
      // Save the image to media library
      const asset = await MediaLibrary.createAssetAsync(destinationUri);
      
      // Create or add to ResizeIt album
      const albums = await MediaLibrary.getAlbumsAsync();
      const resizeItAlbum = albums.find(album => album.title === 'ResizeIt');
      
      if (resizeItAlbum) {
        await MediaLibrary.addAssetsToAlbumAsync([asset], resizeItAlbum.id);
      } else {
        await MediaLibrary.createAlbumAsync('ResizeIt', asset, false);
      }
    }
  } catch (error) {
    console.error('Error saving to gallery:', error);
    // Continue even if gallery save fails
  }
  
  return {
    uri: destinationUri,
    width: result.width,
    height: result.height,
    originalSize,
    compressedSize,
    fileName,
    compressionRatio,
    finalQuality
  };
}

export async function compressImages(
  images: SelectedImage[],
  options: CompressionOptions,
  onProgress?: (progress: number) => void
): Promise<CompressedImage[]> {
  const results: CompressedImage[] = [];
  
  for (let i = 0; i < images.length; i++) {
    const image = images[i];
    const compressedImage = await compressImage(image, options, 
      (imageProgress) => {
        if (onProgress) {
          // Calculate overall progress
          const overallProgress = (i + imageProgress) / images.length;
          onProgress(overallProgress);
        }
      }
    );
    
    results.push(compressedImage);
  }
  
  return results;
} 