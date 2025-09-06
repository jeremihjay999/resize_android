import { View, Text, StyleSheet, Image, ScrollView, Share, Alert, ActivityIndicator, TouchableOpacity } from 'react-native';
import { useLocalSearchParams, Stack, useRouter } from 'expo-router';
import { useState, useEffect } from 'react';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Ionicons } from '@expo/vector-icons';
import { useAppContext } from '../../context/AppContext';
import { config } from '../../constants/config';
import { AnimatedView } from '../../components/ui/AnimatedView';

interface ImageDetails {
  uri: string;
  fileName: string;
  fileSize: number;
  dimensions?: { width: number; height: number };
  creationTime?: number;
}

export default function ImageDetailScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { theme } = useAppContext();
  const [imageDetails, setImageDetails] = useState<ImageDetails | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  
  useEffect(() => {
    loadImageDetails();
  }, [id]);
  
  const loadImageDetails = async () => {
    if (!id) return;
    
    setIsLoading(true);
    
    try {
      const decodedId = decodeURIComponent(id as string);
      const dirUri = `${FileSystem.documentDirectory}${config.defaultSaveFolder}`;
      const fileUri = `${dirUri}/${decodedId}`;
      
      const fileInfo = await FileSystem.getInfoAsync(fileUri, { size: true });
      
      if (!fileInfo.exists) {
        Alert.alert('Error', 'Image not found');
        router.back();
        return;
      }
      
      // Get image dimensions
      const imageAsset = await Image.getSize(fileUri, 
        (width, height) => {
          setImageDetails({
            uri: fileUri,
            fileName: decodedId.replace(/^\d+_/, ''), // Remove timestamp prefix
            fileSize: fileInfo.size || 0,
            dimensions: { width, height },
            creationTime: fileInfo.modificationTime,
          });
          setIsLoading(false);
        },
        (error) => {
          console.error('Error getting image dimensions:', error);
          setImageDetails({
            uri: fileUri,
            fileName: decodedId.replace(/^\d+_/, ''),
            fileSize: fileInfo.size || 0,
            creationTime: fileInfo.modificationTime,
          });
          setIsLoading(false);
        }
      );
      
    } catch (error) {
      console.error('Error loading image details:', error);
      Alert.alert('Error', 'Failed to load image details');
      setIsLoading(false);
    }
  };
  
  const handleShare = async () => {
    if (!imageDetails) return;
    
    try {
      await Sharing.shareAsync(imageDetails.uri);
    } catch (error) {
      console.error('Error sharing image:', error);
      Alert.alert('Error', 'Failed to share image');
    }
  };
  
  const handleDelete = () => {
    if (!imageDetails) return;
    
    Alert.alert(
      'Delete Image',
      'Are you sure you want to delete this image?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: async () => {
            try {
              // Delete the image file
              await FileSystem.deleteAsync(imageDetails.uri, { idempotent: true });
              
              // Also try to delete the thumbnail if it exists
              const thumbnailDir = `${FileSystem.cacheDirectory}thumbnails/`;
              const decodedId = decodeURIComponent(id as string);
              const thumbnailUri = `${thumbnailDir}${decodedId.replace(/\.[^/.]+$/, "")}_thumb.jpg`;
              
              const thumbnailExists = await FileSystem.getInfoAsync(thumbnailUri);
              if (thumbnailExists.exists) {
                await FileSystem.deleteAsync(thumbnailUri, { idempotent: true });
              }
              
              // Navigate back
              router.back();
            } catch (error) {
              console.error('Error deleting image:', error);
              Alert.alert('Error', 'Failed to delete image');
            }
          }
        }
      ]
    );
  };
  
  const formatDate = (timestamp?: number) => {
    if (!timestamp) return 'Unknown';
    
    const date = new Date(timestamp);
    return date.toLocaleString();
  };
  
  const formatSize = (bytes: number) => {
    if (bytes === 0) return '0 B';
    
    const units = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return `${(bytes / Math.pow(1024, i)).toFixed(2)} ${units[i]}`;
  };
  
  if (isLoading) {
    return (
      <View style={[styles.container, { backgroundColor: theme.background }]}>
        <Stack.Screen 
          options={{ 
            title: 'Image Details',
            headerStyle: { backgroundColor: theme.card },
            headerTintColor: theme.text,
          }} 
        />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.primary} />
          <Text style={[styles.loadingText, { color: theme.text }]}>Loading image details...</Text>
        </View>
      </View>
    );
  }
  
  if (!imageDetails) {
    return (
      <View style={[styles.container, { backgroundColor: theme.background }]}>
        <Stack.Screen 
          options={{ 
            title: 'Image Details',
            headerStyle: { backgroundColor: theme.card },
            headerTintColor: theme.text,
          }} 
        />
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle-outline" size={64} color={theme.danger} />
          <Text style={[styles.errorText, { color: theme.text }]}>Failed to load image details</Text>
          <Button title="Go Back" onPress={() => router.back()} style={{ marginTop: 20 }} />
        </View>
      </View>
    );
  }
  
  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <Stack.Screen 
        options={{ 
          title: imageDetails.fileName,
          headerStyle: { backgroundColor: theme.card },
          headerTintColor: theme.text,
        }} 
      />
      
      <ScrollView showsVerticalScrollIndicator={false}>
        <AnimatedView animation="fadeIn" duration={400}>
          <View style={[styles.imageContainer, { backgroundColor: theme.card }]}>
            <Image 
              source={{ uri: imageDetails.uri }} 
              style={styles.image}
              resizeMode="contain"
            />
          </View>
        </AnimatedView>
        
        <AnimatedView animation="slideUp" duration={500} delay={200}>
          <Card style={styles.detailsCard}>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>Image Details</Text>
            
            <View style={styles.detailRow}>
              <Text style={[styles.detailLabel, { color: theme.text + '99' }]}>File Name</Text>
              <Text style={[styles.detailValue, { color: theme.text }]}>{imageDetails.fileName}</Text>
            </View>
            
            <View style={styles.detailRow}>
              <Text style={[styles.detailLabel, { color: theme.text + '99' }]}>File Size</Text>
              <Text style={[styles.detailValue, { color: theme.text }]}>{formatSize(imageDetails.fileSize)}</Text>
            </View>
            
            {imageDetails.dimensions && (
              <View style={styles.detailRow}>
                <Text style={[styles.detailLabel, { color: theme.text + '99' }]}>Dimensions</Text>
                <Text style={[styles.detailValue, { color: theme.text }]}>
                  {imageDetails.dimensions.width} × {imageDetails.dimensions.height}
                </Text>
              </View>
            )}
            
            <View style={styles.detailRow}>
              <Text style={[styles.detailLabel, { color: theme.text + '99' }]}>Created</Text>
              <Text style={[styles.detailValue, { color: theme.text }]}>{formatDate(imageDetails.creationTime)}</Text>
            </View>
          </Card>
        </AnimatedView>
        
        <AnimatedView animation="slideUp" duration={500} delay={400}>
          <View style={styles.actions}>
            <Button 
              title="Share" 
              onPress={handleShare}
              style={styles.actionButton}
              variant="primary"
            />
            
            <Button 
              title="Delete" 
              onPress={handleDelete}
              style={[styles.actionButton, styles.deleteButton]}
              variant="outline"
            />
          </View>
        </AnimatedView>
      </ScrollView>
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
    fontSize: 16,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    fontSize: 18,
    marginTop: 16,
    textAlign: 'center',
  },
  imageContainer: {
    width: '100%',
    height: 350,
    marginBottom: 16,
    borderRadius: 16,
    overflow: 'hidden',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  image: {
    width: '100%',
    height: '100%',
    backgroundColor: '#f0f0f0',
  },
  detailsCard: {
    marginHorizontal: 16,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 8,
  },
  detailLabel: {
    fontSize: 16,
  },
  detailValue: {
    fontSize: 16,
    fontWeight: '500',
  },
  actions: {
    flexDirection: 'column',
    marginHorizontal: 16,
    marginTop: 8,
    marginBottom: 40,
  },
  actionButton: {
    marginBottom: 12,
  },
  deleteButton: {
    borderColor: '#FF3B30',
  },
}); 