import * as FileSystem from 'expo-file-system';
import { manipulateAsync, SaveFormat } from 'expo-image-manipulator';

export async function createPlaceholderIcons() {
  // Create a simple blue square image
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  
  if (ctx) {
    // Fill with blue color
    ctx.fillStyle = '#007AFF';
    ctx.fillRect(0, 0, size, size);
    
    // Add text
    ctx.fillStyle = 'white';
    ctx.font = 'bold 120px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Resize It', size/2, size/2);
    
    // Convert to base64
    const base64 = canvas.toDataURL('image/png').split(',')[1];
    
    // Save as icon.png
    await FileSystem.writeAsStringAsync(
      FileSystem.documentDirectory + 'icon.png',
      base64,
      { encoding: FileSystem.EncodingType.Base64 }
    );
    
    // Copy to assets folder
    await FileSystem.copyAsync({
      from: FileSystem.documentDirectory + 'icon.png',
      to: FileSystem.documentDirectory + 'assets/icon.png'
    });
    
    // Create adaptive icon
    await FileSystem.copyAsync({
      from: FileSystem.documentDirectory + 'icon.png',
      to: FileSystem.documentDirectory + 'assets/adaptive-icon.png'
    });
    
    // Create splash
    await FileSystem.copyAsync({
      from: FileSystem.documentDirectory + 'icon.png',
      to: FileSystem.documentDirectory + 'assets/splash.png'
    });
    
    console.log('Created placeholder icons successfully');
  }
} 