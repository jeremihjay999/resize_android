import { View, Text, StyleSheet, FlatList, Image, TouchableOpacity, RefreshControl, Alert, Platform, Dimensions } from 'react-native';
import { useState, useEffect, useCallback } from 'react';
import * as FileSystem from 'expo-file-system';
import { Card } from '../../components/ui/Card';
import { Ionicons } from '@expo/vector-icons';
import { config } from '../../constants/config';
import { useRouter } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';
import { Button } from '../../components/ui/Button';
import * as Sharing from 'expo-sharing';
import { useAppContext } from '../../context/AppContext';
import * as ImageManipulator from 'expo-image-manipulator';
import { AnimatedView } from '../../components/ui/AnimatedView';

const { width } = Dimensions.get('window');
const COLUMN_COUNT = 2;
const ITEM_MARGIN = 8;
const ITEM_WIDTH = (width - 32 - (COLUMN_COUNT - 1) * ITEM_MARGIN) / COLUMN_COUNT;

interface GalleryImage {
  id: string;
  uri: string;
  fileName: string;
  fileSize: number;
  modificationTime: number;
  thumbnailUri?: string;
}

export default function GalleryScreen() {
  const router = useRouter();
  const { theme } = useAppContext();
  const [images, setImages] = useState<GalleryImage[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedImages, setSelectedImages] = useState<string[]>([]);
  const [isSelectionMode, setIsSelectionMode] = useState(false);
  
  // Load images when the screen comes into focus
  useFocusEffect(
    useCallback(() => {
      loadImages();
      // Reset selection when screen comes into focus
      setSelectedImages([]);
      setIsSelectionMode(false);
    }, [])
  );
  
  const loadImages = async () => {
    setIsLoading(true);
    
    try {
      // Use the same directory as the compression service
      const dirUri = `${FileSystem.documentDirectory}${config.defaultSaveFolder}`;
      const dirInfo = await FileSystem.getInfoAsync(dirUri);
      
      if (!dirInfo.exists) {
        await FileSystem.makeDirectoryAsync(dirUri, { intermediates: true });
        setImages([]);
        setIsLoading(false);
        return;
      }
      
      const files = await FileSystem.readDirectoryAsync(dirUri);
      const imageFiles = files.filter(file => 
        file.endsWith('.jpg') || file.endsWith('.jpeg') || file.endsWith('.png')
      );
      
      if (imageFiles.length === 0) {
        setImages([]);
        setIsLoading(false);
        return;
      }
      
      const imagePromises = imageFiles.map(async (file) => {
        const fileUri = `${dirUri}/${file}`;
        const fileInfo = await FileSystem.getInfoAsync(fileUri, { size: true });
        
        // Create a thumbnail cache directory if it doesn't exist
        const thumbnailDir = `${FileSystem.cacheDirectory}thumbnails/`;
        const thumbnailDirInfo = await FileSystem.getInfoAsync(thumbnailDir);
        if (!thumbnailDirInfo.exists) {
          await FileSystem.makeDirectoryAsync(thumbnailDir, { intermediates: true });
        }
        
        // Generate a thumbnail filename
        const thumbnailUri = `${thumbnailDir}${file.replace(/\.[^/.]+$/, "")}_thumb.jpg`;
        
        // Generate thumbnail if it doesn't exist
        try {
          const thumbnailExists = await FileSystem.getInfoAsync(thumbnailUri);
          if (!thumbnailExists.exists) {
            const result = await ImageManipulator.manipulateAsync(
              fileUri,
              [{ resize: { width: config.thumbnailSize } }],
              { compress: 0.7, format: ImageManipulator.SaveFormat.JPEG }
            );
            
            await FileSystem.moveAsync({
              from: result.uri,
              to: thumbnailUri
            });
          }
        } catch (error) {
          console.error('Error generating thumbnail:', error);
          // Continue without thumbnail
        }
        
        return {
          id: file,
          uri: fileUri,
          fileName: file.replace(/^\d+_/, ''), // Remove timestamp prefix
          fileSize: fileInfo.size || 0,
          modificationTime: fileInfo.modificationTime || Date.now(),
          thumbnailUri: thumbnailUri,
        };
      });
      
      const loadedImages = await Promise.all(imagePromises);
      
      // Sort by modification time (newest first)
      loadedImages.sort((a, b) => b.modificationTime - a.modificationTime);
      
      setImages(loadedImages);
    } catch (error) {
      console.error('Error loading images:', error);
      Alert.alert('Error', 'Failed to load images');
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  };
  
  const onRefresh = useCallback(() => {
    setRefreshing(true);
    loadImages().then(() => setRefreshing(false));
  }, []);
  
  const handleImagePress = (imageId: string) => {
    if (isSelectionMode) {
      // In selection mode, toggle selection
      if (selectedImages.includes(imageId)) {
        setSelectedImages(prev => prev.filter(id => id !== imageId));
      } else {
        setSelectedImages(prev => [...prev, imageId]);
      }
    } else {
      // Navigate to image detail
      router.push(`/image/${encodeURIComponent(imageId)}`);
    }
  };
  
  const handleImageLongPress = (imageId: string) => {
    if (!isSelectionMode) {
      setIsSelectionMode(true);
      setSelectedImages([imageId]);
    }
  };
  
  const handleSelectAll = () => {
    if (selectedImages.length === images.length) {
      // If all are selected, deselect all
      setSelectedImages([]);
    } else {
      // Select all
      setSelectedImages(images.map(img => img.id));
    }
  };
  
  const handleShare = async () => {
    if (selectedImages.length === 0) return;
    
    try {
      if (selectedImages.length === 1) {
        // Share a single image
        const imageToShare = images.find(img => img.id === selectedImages[0]);
        if (imageToShare) {
          await Sharing.shareAsync(imageToShare.uri);
        }
      } else {
        // For multiple images, we need to use the system share dialog
        // Some platforms may not support sharing multiple files
        Alert.alert(
          'Share Images',
          'Sharing multiple images at once may not be supported on all devices. Would you like to continue?',
          [
            { text: 'Cancel', style: 'cancel' },
            { 
              text: 'Continue', 
              onPress: async () => {
                try {
                  // Get the URIs of selected images
                  const imagesToShare = images
                    .filter(img => selectedImages.includes(img.id))
                    .map(img => img.uri);
                  
                  // On iOS, we can share multiple files
                  if (Platform.OS === 'ios') {
                    await Sharing.shareAsync(imagesToShare[0], {
                      UTI: 'public.image',
                      dialogTitle: 'Share Compressed Images'
                    });
                  } else {
                    // On Android, share the first image and mention there are more
                    await Sharing.shareAsync(imagesToShare[0], {
                      dialogTitle: `Sharing 1 of ${imagesToShare.length} images`
                    });
                  }
                } catch (error) {
                  console.error('Error sharing images:', error);
                  Alert.alert('Error', 'Failed to share images');
                }
              }
            }
          ]
        );
      }
    } catch (error) {
      console.error('Error sharing image:', error);
      Alert.alert('Error', 'Failed to share image');
    }
  };
  
  const handleDelete = () => {
    if (selectedImages.length === 0) return;
    
    Alert.alert(
      'Delete Images',
      `Are you sure you want to delete ${selectedImages.length} image(s)?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: async () => {
            try {
              // Delete selected images
              for (const imageId of selectedImages) {
                const image = images.find(img => img.id === imageId);
                if (image) {
                  // Delete the image file
                  await FileSystem.deleteAsync(image.uri, { idempotent: true });
                  
                  // Delete the thumbnail if it exists
                  if (image.thumbnailUri) {
                    const thumbnailExists = await FileSystem.getInfoAsync(image.thumbnailUri);
                    if (thumbnailExists.exists) {
                      await FileSystem.deleteAsync(image.thumbnailUri, { idempotent: true });
                    }
                  }
                }
              }
              
              // Exit selection mode
              setSelectedImages([]);
              setIsSelectionMode(false);
              
              // Refresh the gallery
              loadImages();
              
            } catch (error) {
              console.error('Error deleting images:', error);
              Alert.alert('Error', 'Failed to delete images');
            }
          }
        }
      ]
    );
  };
  
  const renderItem = ({ item, index }: { item: GalleryImage; index: number }) => {
    const isSelected = selectedImages.includes(item.id);
    
    return (
      <View style={styles.itemContainer}>
        <TouchableOpacity
          style={[
            styles.imageContainer, 
            { backgroundColor: theme.card, shadowColor: theme.text },
            isSelected && [styles.selectedImageContainer, { borderColor: theme.primary }]
          ]}
          onPress={() => handleImagePress(item.id)}
          onLongPress={() => handleImageLongPress(item.id)}
          activeOpacity={0.7}
        >
          <Image 
            source={{ uri: item.thumbnailUri || item.uri }} 
            style={styles.image}
            resizeMode="cover"
          />
          
          <View style={[styles.imageInfo, { backgroundColor: theme.card }]}>
            <Text 
              style={[styles.fileName, { color: theme.text }]} 
              numberOfLines={1}
            >
              {item.fileName}
            </Text>
            <Text style={[styles.fileSize, { color: theme.text + '99' }]}>
              {(item.fileSize / 1024).toFixed(1)} KB
            </Text>
          </View>
          
          {isSelected && (
            <View style={[styles.checkmarkOverlay, { backgroundColor: theme.primary + '33' }]}>
              <Ionicons name="checkmark-circle" size={24} color={theme.primary} />
            </View>
          )}
        </TouchableOpacity>
      </View>
    );
  };
  
  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      {isLoading && images.length === 0 ? (
        <View style={styles.loadingContainer}>
          <Ionicons name="images-outline" size={64} color={theme.primary} />
          <Text style={[styles.loadingText, { color: theme.text }]}>Loading your gallery...</Text>
        </View>
      ) : images.length === 0 ? (
        <View style={styles.emptyState}>
          <Ionicons name="images-outline" size={80} color={theme.text + '33'} style={styles.icon} />
          <Text style={[styles.title, { color: theme.text }]}>No Images Yet</Text>
          <Text style={[styles.description, { color: theme.text + '99' }]}>
            Compressed images will appear here
          </Text>
        </View>
      ) : (
        <>
          {isSelectionMode && (
            <View style={[styles.selectionToolbar, { backgroundColor: theme.card, borderBottomColor: theme.border }]}>
              <Button 
                title={selectedImages.length === images.length ? "Deselect All" : "Select All"}
                onPress={handleSelectAll}
                variant="outline"
                style={styles.selectionButton}
              />
              
              <View style={styles.selectionActions}>
                <TouchableOpacity 
                  style={styles.actionIcon} 
                  onPress={handleShare}
                  disabled={selectedImages.length === 0}
                >
                  <Ionicons name="share-outline" size={24} color={selectedImages.length > 0 ? theme.primary : theme.text + '33'} />
                </TouchableOpacity>
                <TouchableOpacity 
                  style={styles.actionIcon} 
                  onPress={handleDelete}
                  disabled={selectedImages.length === 0}
                >
                  <Ionicons name="trash-outline" size={24} color={selectedImages.length > 0 ? theme.danger : theme.text + '33'} />
                </TouchableOpacity>
                <TouchableOpacity 
                  style={styles.actionIcon} 
                  onPress={() => {
                    setIsSelectionMode(false);
                    setSelectedImages([]);
                  }}
                >
                  <Ionicons name="close-outline" size={24} color={theme.text} />
                </TouchableOpacity>
              </View>
            </View>
          )}
          
          <FlatList
            data={images}
            renderItem={renderItem}
            keyExtractor={(item) => item.id}
            numColumns={COLUMN_COUNT}
            contentContainerStyle={styles.gridContainer}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                colors={[theme.primary]}
                tintColor={theme.primary}
              />
            }
          />
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 18,
    fontWeight: '500',
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  icon: {
    marginBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 10,
    textAlign: 'center',
  },
  description: {
    fontSize: 16,
    textAlign: 'center',
  },
  gridContainer: {
    padding: 16,
  },
  itemContainer: {
    width: ITEM_WIDTH,
    margin: ITEM_MARGIN / 2,
  },
  imageContainer: {
    borderRadius: 16,
    overflow: 'hidden',
    elevation: 4,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
  },
  image: {
    width: '100%',
    aspectRatio: 1,
    backgroundColor: '#f0f0f0',
  },
  imageInfo: {
    padding: 12,
  },
  fileName: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
  },
  fileSize: {
    fontSize: 12,
  },
  selectedImageContainer: {
    borderWidth: 3,
  },
  checkmarkOverlay: {
    position: 'absolute',
    top: 8,
    right: 8,
    borderRadius: 12,
    padding: 4,
  },
  selectionToolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
  },
  selectionButton: {
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  selectionCount: {
    fontSize: 16,
    fontWeight: '500',
  },
  selectionActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionIcon: {
    padding: 8,
    marginLeft: 12,
  },
}); 