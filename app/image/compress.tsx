import { View, Text, StyleSheet, ScrollView, Image, TouchableOpacity } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { useState } from 'react';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { useImagePicker } from '../../hooks/useImagePicker';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../constants/colors';

export default function CompressScreen() {
  const router = useRouter();
  const { selectedImages, isSelecting, pickImages, clearSelectedImages } = useImagePicker();
  const [compressionQuality, setCompressionQuality] = useState(0.7);
  
  const handleSelectImages = async () => {
    await pickImages();
  };
  
  const handleCompress = () => {
    // We'll implement compression in the next step
    console.log('Compressing images with quality:', compressionQuality);
  };
  
  return (
    <View style={styles.container}>
      <Stack.Screen 
        options={{ 
          title: 'Compress Images',
          headerLeft: () => (
            <TouchableOpacity onPress={() => router.back()}>
              <Ionicons name="arrow-back" size={24} color={colors.primary} />
            </TouchableOpacity>
          ),
        }} 
      />
      
      {selectedImages.length === 0 ? (
        <View style={styles.emptyState}>
          <Ionicons name="images-outline" size={80} color={colors.primary} style={styles.icon} />
          <Text style={styles.title}>Select Images to Compress</Text>
          <Text style={styles.description}>
            Choose multiple images from your device to compress and reduce their file size.
          </Text>
          <Button 
            title="Select Images" 
            onPress={handleSelectImages} 
            variant="primary"
            style={styles.button}
            disabled={isSelecting}
          />
        </View>
      ) : (
        <View style={styles.content}>
          <Text style={styles.title}>Selected Images ({selectedImages.length})</Text>
          
          <ScrollView style={styles.imageList}>
            {selectedImages.map((image, index) => (
              <Card key={index} style={styles.imageCard}>
                <Image source={{ uri: image.uri }} style={styles.thumbnail} />
                <View style={styles.imageInfo}>
                  <Text style={styles.imageName} numberOfLines={1}>
                    {image.fileName || `Image ${index + 1}`}
                  </Text>
                  <Text style={styles.imageSize}>
                    {image.fileSize ? `${(image.fileSize / 1024 / 1024).toFixed(2)} MB` : 'Unknown size'}
                  </Text>
                  <Text style={styles.imageDimensions}>
                    {image.width} × {image.height}
                  </Text>
                </View>
              </Card>
            ))}
          </ScrollView>
          
          <View style={styles.actions}>
            <Button 
              title="Clear Selection" 
              onPress={clearSelectedImages} 
              variant="outline"
              style={styles.secondaryButton}
            />
            <Button 
              title="Compress Images" 
              onPress={handleCompress} 
              variant="primary"
              style={styles.primaryButton}
            />
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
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
    color: '#666',
    marginBottom: 30,
  },
  button: {
    minWidth: 200,
  },
  content: {
    flex: 1,
  },
  imageList: {
    flex: 1,
    marginVertical: 16,
  },
  imageCard: {
    flexDirection: 'row',
    marginBottom: 12,
    alignItems: 'center',
  },
  thumbnail: {
    width: 70,
    height: 70,
    borderRadius: 8,
    marginRight: 12,
  },
  imageInfo: {
    flex: 1,
  },
  imageName: {
    fontSize: 16,
    fontWeight: '500',
  },
  imageSize: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  imageDimensions: {
    fontSize: 14,
    color: '#666',
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 16,
    marginBottom: 20,
  },
  primaryButton: {
    flex: 1,
    marginLeft: 8,
  },
  secondaryButton: {
    flex: 1,
    marginRight: 8,
  },
}); 