import * as ImagePicker from 'expo-image-picker';
import { useState } from 'react';

export interface SelectedImage {
  uri: string;
  width: number;
  height: number;
  fileSize?: number;
  fileName?: string;
  type?: string;
}

export function useImagePicker() {
  const [selectedImages, setSelectedImages] = useState<SelectedImage[]>([]);
  const [isSelecting, setIsSelecting] = useState(false);

  const requestPermission = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    return status === 'granted';
  };

  const pickImages = async () => {
    setIsSelecting(true);
    
    try {
      const hasPermission = await requestPermission();
      
      if (!hasPermission) {
        console.log('Permission to access media library was denied');
        return false;
      }
      
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsMultipleSelection: true,
        quality: 1,
        exif: false,
      });
      
      if (!result.canceled && result.assets.length > 0) {
        const images: SelectedImage[] = result.assets.map(asset => ({
          uri: asset.uri,
          width: asset.width,
          height: asset.height,
          fileSize: asset.fileSize,
          fileName: asset.fileName,
          type: asset.mimeType,
        }));
        
        setSelectedImages(images);
        return true;
      }
      
      return false;
    } catch (error) {
      console.error('Error picking images:', error);
      return false;
    } finally {
      setIsSelecting(false);
    }
  };

  const clearSelectedImages = () => {
    setSelectedImages([]);
  };

  return {
    selectedImages,
    isSelecting,
    pickImages,
    clearSelectedImages,
  };
} 