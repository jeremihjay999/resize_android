import { View, Text, StyleSheet, ScrollView, Image, Alert } from 'react-native';
import { useState, useEffect } from 'react';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Ionicons } from '@expo/vector-icons';
import { useAppContext } from '../../context/AppContext';
import { useImagePicker } from '../../hooks/useImagePicker';
import { useCompression } from '../../hooks/useCompression';
import { ProgressBar } from '../../components/ui/ProgressBar';
import { TargetSizeInput } from '../../components/ui/TargetSizeInput';
import { useRouter } from 'expo-router';
import { config } from '../../constants/config';
import { AnimatedView } from '../../components/ui/AnimatedView';
import { useFocusEffect } from '@react-navigation/native';
import { useCallback } from 'react';

export default function HomeScreen() {
  const router = useRouter();
  const { theme } = useAppContext();
  const { selectedImages, isSelecting, pickImages, clearSelectedImages } = useImagePicker();
  const { 
    compressedImages, 
    isCompressing, 
    progress, 
    error, 
    compress, 
    clearCompressedImages 
  } = useCompression();
  const [targetSizeKB, setTargetSizeKB] = useState(config.defaultTargetSizeKB);
  const [animationKey, setAnimationKey] = useState(0);
  
  // Add this to ensure the screen resets properly when coming back into focus
  useFocusEffect(
    useCallback(() => {
      // This will run when the screen comes into focus
      console.log('Home screen in focus');
      
      // Reset animation key to force re-render of animated components
      setAnimationKey(prev => prev + 1);
      
      // Clean up function that runs when screen goes out of focus
      return () => {
        console.log('Home screen out of focus');
      };
    }, [])
  );
  
  const handleSelectImages = async () => {
    await pickImages();
  };
  
  const handleCompress = async () => {
    if (selectedImages.length === 0) {
      Alert.alert('No Images Selected', 'Please select at least one image to compress');
      return;
    }
    
    const results = await compress(selectedImages, {
      targetSizeKB: targetSizeKB,
      maxWidth: config.maxImageSize,
      maxHeight: config.maxImageSize,
      format: 'jpeg'
    });
    
    if (results) {
      // Show success message
      Alert.alert(
        "Compression Complete",
        `Successfully compressed ${results.length} images. View them in the Gallery tab.`,
        [
          { 
            text: "View Gallery", 
            onPress: () => router.push('/gallery') 
          },
          { 
            text: "OK", 
            onPress: () => clearSelectedImages() 
          }
        ]
      );
    }
  };

  // Calculate total size of selected images
  const totalOriginalSize = selectedImages.reduce((sum, img) => sum + (img.fileSize || 0), 0);
  const totalOriginalSizeMB = (totalOriginalSize / (1024 * 1024)).toFixed(2);
  const estimatedTotalSizeKB = selectedImages.length * targetSizeKB;
  const estimatedSavings = totalOriginalSize > 0 
    ? ((1 - (estimatedTotalSizeKB * 1024 / totalOriginalSize)) * 100).toFixed(0)
    : 0;

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      {selectedImages.length === 0 ? (
        <View style={styles.emptyState}>
          <AnimatedView key={`icon-${animationKey}`} animation="fadeIn" duration={600}>
            <Ionicons name="resize-outline" size={80} color={theme.primary} style={styles.icon} />
          </AnimatedView>
          <AnimatedView key={`title-${animationKey}`} animation="slideUp" duration={800} delay={200}>
            <Text style={[styles.title, { color: theme.text }]}>Resize It</Text>
          </AnimatedView>
          <AnimatedView key={`desc-${animationKey}`} animation="slideUp" duration={800} delay={400}>
            <Text style={[styles.description, { color: theme.text + '99' }]}>
              Select and compress multiple images to reduce file size while maintaining quality
            </Text>
          </AnimatedView>
          <AnimatedView key={`button-${animationKey}`} animation="scale" duration={600} delay={600}>
            <Button 
              title="Select Images" 
              onPress={handleSelectImages} 
              style={styles.button}
              disabled={isSelecting}
            />
          </AnimatedView>
        </View>
      ) : (
        <>
          <ScrollView style={styles.imageList}>
            {selectedImages.map((image, index) => (
              <AnimatedView 
                key={`image-${index}-${animationKey}`}
                animation="slideIn" 
                duration={300} 
                delay={index * 100}
              >
                <Card style={styles.imageCard}>
                  <View style={styles.imageContainer}>
                    <Image source={{ uri: image.uri }} style={styles.image} />
                    <View style={styles.imageInfo}>
                      <Text style={[styles.imageName, { color: theme.text }]}>
                        {image.fileName || `Image ${index + 1}`}
                      </Text>
                      <Text style={[styles.imageSize, { color: theme.text + '99' }]}>
                        {image.fileSize ? ` ${(image.fileSize / 1024 / 1024).toFixed(2)} MB` : ''}
                      </Text>
                    </View>
                  </View>
                </Card>
              </AnimatedView>
            ))}
            
            <Card style={styles.optionsCard}>
              <Text style={[styles.optionsTitle, { color: theme.text }]}>Compression Options</Text>
              
              <View style={styles.optionRow}>
                <Text style={[styles.optionLabel, { color: theme.text }]}>Target Size (KB)</Text>
                <TargetSizeInput 
                  value={targetSizeKB}
                  onChange={setTargetSizeKB}
                  minValue={50}
                  maxValue={2000}
                />
              </View>
              
              <View style={styles.buttonContainer}>
                <Button 
                  title="Clear" 
                  onPress={clearSelectedImages} 
                  style={styles.clearButton}
                  variant="outline"
                />
                <Button 
                  title="Compress" 
                  onPress={handleCompress} 
                  style={styles.compressButton}
                  disabled={isCompressing}
                />
              </View>
              
              {totalOriginalSize > 0 && (
                <View style={{ marginTop: 16 }}>
                  <Text style={[styles.optionLabel, { color: theme.text }]}>
                    Original: {totalOriginalSizeMB} MB • Estimated: {(estimatedTotalSizeKB / 1024).toFixed(2)} MB
                  </Text>
                  <Text style={[styles.optionLabel, { color: theme.success }]}>
                    Estimated space saved: {estimatedSavings}%
                  </Text>
                </View>
              )}
            </Card>
          </ScrollView>
            
          {isCompressing && (
            <View style={[styles.overlay, { backgroundColor: theme.background + 'E6' }]}>
              <Card style={styles.progressCard}>
                <Text style={[styles.progressTitle, { color: theme.text }]}>
                  Compressing Images
                </Text>
                <ProgressBar 
                  progress={progress} 
                  color={theme.primary}
                  trackColor={theme.border}
                />
                <Text style={[styles.progressText, { color: theme.text + '99' }]}>
                  {Math.round(progress * 100)}% Complete
                </Text>
              </Card>
            </View>
          )}
            
          {compressedImages.length > 0 && !isCompressing && (
            <View style={[styles.overlay, { backgroundColor: theme.background + 'E6' }]}>
              <AnimatedView key={`results-${animationKey}`} animation="scale" duration={400}>
                <Card style={styles.resultsCard}>
                  <Text style={[styles.resultsTitle, { color: theme.text }]}>
                    Compression Complete
                  </Text>
                  
                  <View style={styles.resultRow}>
                    <Text style={[styles.resultLabel, { color: theme.text + '99' }]}>Images Compressed</Text>
                    <Text style={[styles.resultValue, { color: theme.text }]}>{compressedImages.length}</Text>
                  </View>
                  
                  <View style={styles.resultRow}>
                    <Text style={[styles.resultLabel, { color: theme.text + '99' }]}>Original Size</Text>
                    <Text style={[styles.resultValue, { color: theme.text }]}>{totalOriginalSizeMB} MB</Text>
                  </View>
                  
                  <View style={styles.resultRow}>
                    <Text style={[styles.resultLabel, { color: theme.text + '99' }]}>Compressed Size</Text>
                    <Text style={[styles.resultValue, { color: theme.text }]}>
                      {(compressedImages.reduce((sum, img) => sum + img.fileSize, 0) / 1024 / 1024).toFixed(2)} MB
                    </Text>
                  </View>
                  
                  <View style={styles.resultRow}>
                    <Text style={[styles.resultLabel, { color: theme.text + '99' }]}>Space Saved</Text>
                    <Text style={[styles.resultValue, { color: theme.success }]}>
                      {Math.round((1 - compressedImages.reduce((sum, img) => sum + img.fileSize, 0) / totalOriginalSize) * 100)}%
                    </Text>
                  </View>
                  
                  <View style={{ marginTop: 20, flexDirection: 'row' }}>
                    <Button 
                      title="View in Gallery" 
                      onPress={() => {
                        clearCompressedImages();
                        router.push('/gallery');
                      }}
                      style={{ flex: 1, marginRight: 8 }}
                    />
                    <Button 
                      title="Done" 
                      onPress={() => {
                        clearCompressedImages();
                        clearSelectedImages();
                      }}
                      style={{ flex: 1, marginLeft: 8 }}
                      variant="outline"
                    />
                  </View>
                </Card>
              </AnimatedView>
            </View>
          )}
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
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
    marginBottom: 30,
  },
  button: {
    minWidth: 200,
  },
  imageList: {
    flex: 1,
    padding: 16,
  },
  imageCard: {
    marginBottom: 16,
  },
  imageContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  image: {
    width: 80,
    height: 80,
    borderRadius: 8,
  },
  imageInfo: {
    flex: 1,
    marginLeft: 16,
  },
  imageName: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 4,
  },
  imageSize: {
    fontSize: 14,
  },
  optionsCard: {
    marginBottom: 100,
  },
  optionsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  optionRow: {
    marginBottom: 16,
  },
  optionLabel: {
    fontSize: 16,
    marginBottom: 8,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 16,
  },
  clearButton: {
    flex: 1,
    marginRight: 8,
  },
  compressButton: {
    flex: 1,
    marginLeft: 8,
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  progressCard: {
    width: '100%',
    padding: 20,
  },
  progressTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  progressText: {
    fontSize: 14,
    marginTop: 10,
    textAlign: 'center',
  },
  resultsCard: {
    width: '100%',
    padding: 20,
  },
  resultsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  resultRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  resultLabel: {
    fontSize: 16,
  },
  resultValue: {
    fontSize: 16,
    fontWeight: '500',
  },
}); 