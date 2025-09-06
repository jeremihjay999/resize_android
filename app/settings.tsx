import { View, Text, StyleSheet, Switch, ScrollView, Alert } from 'react-native';
import { Stack } from 'expo-router';
import { useState, useEffect } from 'react';
import { Card } from '../components/ui/Card';
import { Ionicons } from '@expo/vector-icons';
import { useAppContext } from '../context/AppContext';
import { Button } from '../components/ui/Button';
import * as FileSystem from 'expo-file-system';
import { config } from '../constants/config';

export default function SettingsScreen() {
  const { isDarkMode, toggleDarkMode, theme, defaultQuality, setDefaultQuality } = useAppContext();
  const [isSaving, setIsSaving] = useState(false);
  const [cacheSize, setCacheSize] = useState<number | null>(null);
  
  useEffect(() => {
    calculateCacheSize();
  }, []);
  
  const calculateCacheSize = async () => {
    try {
      // Calculate size of compressed images
      const dirUri = `${FileSystem.documentDirectory}${config.defaultSaveFolder}`;
      const dirInfo = await FileSystem.getInfoAsync(dirUri);
      
      if (!dirInfo.exists) {
        setCacheSize(0);
        return;
      }
      
      // Calculate size of thumbnails
      const thumbnailDir = `${FileSystem.cacheDirectory}thumbnails/`;
      const thumbnailDirInfo = await FileSystem.getInfoAsync(thumbnailDir);
      
      let totalSize = 0;
      
      // Add app directory size if available
      if (dirInfo.exists && (dirInfo as any).size) {
        totalSize += (dirInfo as any).size;
      } else if (dirInfo.exists) {
        // If size isn't directly available, try to calculate from files
        const files = await FileSystem.readDirectoryAsync(dirUri);
        for (const file of files) {
          const fileInfo = await FileSystem.getInfoAsync(`${dirUri}/${file}`, { size: true });
          if (fileInfo.exists && (fileInfo as any).size) {
            totalSize += (fileInfo as any).size;
          }
        }
      }
      
      // Add thumbnail cache size if available
      if (thumbnailDirInfo.exists) {
        const thumbnailFiles = await FileSystem.readDirectoryAsync(thumbnailDir);
        for (const file of thumbnailFiles) {
          const fileInfo = await FileSystem.getInfoAsync(`${thumbnailDir}/${file}`, { size: true });
          if (fileInfo.exists && (fileInfo as any).size) {
            totalSize += (fileInfo as any).size;
          }
        }
      }
      
      setCacheSize(totalSize);
    } catch (error) {
      console.error('Error calculating cache size:', error);
      setCacheSize(null);
    }
  };
  
  const clearCache = async () => {
    Alert.alert(
      'Clear Cache',
      'This will delete all thumbnails but keep your compressed images. Continue?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: async () => {
            setIsSaving(true);
            try {
              // Clear thumbnail cache
              const thumbnailDir = `${FileSystem.cacheDirectory}thumbnails/`;
              const thumbnailDirInfo = await FileSystem.getInfoAsync(thumbnailDir);
              
              if (thumbnailDirInfo.exists) {
                await FileSystem.deleteAsync(thumbnailDir, { idempotent: true });
                await FileSystem.makeDirectoryAsync(thumbnailDir, { intermediates: true });
              }
              
              // Recalculate cache size
              await calculateCacheSize();
              
              Alert.alert('Success', 'Cache cleared successfully');
            } catch (error) {
              console.error('Error clearing cache:', error);
              Alert.alert('Error', 'Failed to clear cache');
            } finally {
              setIsSaving(false);
            }
          }
        }
      ]
    );
  };
  
  const formatSize = (bytes: number | null) => {
    if (bytes === null) return 'Calculating...';
    if (bytes === 0) return '0 B';
    
    const units = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return `${(bytes / Math.pow(1024, i)).toFixed(2)} ${units[i]}`;
  };
  
  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <Stack.Screen options={{ 
        title: 'Settings',
        headerStyle: { backgroundColor: theme.card },
        headerTintColor: theme.text,
      }} />
      
      <ScrollView showsVerticalScrollIndicator={false}>
        <Text style={[styles.sectionTitle, { color: theme.primary }]}>Appearance</Text>
        <Card style={[styles.card, { backgroundColor: theme.card }]}>
          <View style={styles.settingRow}>
            <View style={styles.settingLabelContainer}>
              <Ionicons 
                name={isDarkMode ? "moon" : "moon-outline"} 
                size={22} 
                color={isDarkMode ? theme.primary : theme.text} 
                style={styles.settingIcon} 
              />
              <Text style={[styles.settingLabel, { color: theme.text }]}>Dark Mode</Text>
            </View>
            <Switch
              value={isDarkMode}
              onValueChange={toggleDarkMode}
              trackColor={{ false: '#767577', true: theme.primary + '80' }}
              thumbColor={isDarkMode ? theme.primary : '#f4f3f4'}
              ios_backgroundColor="#3e3e3e"
            />
          </View>
        </Card>
        
        <Text style={[styles.sectionTitle, { color: theme.primary }]}>Compression</Text>
        <Card style={[styles.card, { backgroundColor: theme.card }]}>
          <Text style={[styles.settingLabel, { color: theme.text }]}>Default Target Size</Text>
          <Text style={[styles.settingDescription, { color: theme.text + '99' }]}>
            The default target size when compressing images.
          </Text>
          <Text style={[styles.settingValue, { color: theme.primary }]}>{config.defaultTargetSizeKB} KB</Text>
        </Card>
        
        <Text style={[styles.sectionTitle, { color: theme.primary }]}>Storage</Text>
        <Card style={[styles.card, { backgroundColor: theme.card }]}>
          <View style={styles.settingRow}>
            <View style={styles.settingLabelContainer}>
              <Ionicons name="folder-outline" size={22} color={theme.text} style={styles.settingIcon} />
              <Text style={[styles.settingLabel, { color: theme.text }]}>Save Location</Text>
            </View>
            <Text style={[styles.settingValue, { color: theme.primary }]}>Gallery/ResizeIt</Text>
          </View>
          
          <View style={[styles.divider, { backgroundColor: theme.border }]} />
          
          <View style={styles.settingRow}>
            <View style={styles.settingLabelContainer}>
              <Ionicons name="save-outline" size={22} color={theme.text} style={styles.settingIcon} />
              <Text style={[styles.settingLabel, { color: theme.text }]}>App Storage Used</Text>
            </View>
            <Text style={[styles.settingValue, { color: theme.primary }]}>{formatSize(cacheSize)}</Text>
          </View>
          
          <Button 
            title="Clear Cache" 
            onPress={clearCache}
            variant="outline"
            style={styles.clearButton}
            textStyle={{ color: theme.primary }}
            disabled={isSaving || cacheSize === 0}
          />
        </Card>
        
        <Text style={[styles.sectionTitle, { color: theme.primary }]}>About</Text>
        <Card style={[styles.card, { backgroundColor: theme.card }]}>
          <Text style={[styles.settingLabel, { color: theme.text }]}>Resize It</Text>
          <Text style={[styles.settingDescription, { color: theme.text + '99' }]}>
            Version 1.0.0
          </Text>
          <Text style={[styles.settingDescription, { color: theme.text + '99' }]}>
            A simple image compression app that helps you reduce the size of your images while maintaining quality.
          </Text>
          <View style={[styles.divider, { backgroundColor: theme.border }]} />
          <Text style={[styles.developerInfo, { color: theme.primary }]}>
            Developed by Professori
          </Text>
        </Card>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 16,
    marginBottom: 8,
  },
  card: {
    marginBottom: 16,
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  settingLabelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  settingIcon: {
    marginRight: 12,
  },
  settingLabel: {
    fontSize: 16,
    fontWeight: '500',
  },
  settingDescription: {
    fontSize: 14,
    marginTop: 4,
    marginBottom: 12,
  },
  settingValue: {
    fontSize: 16,
    fontWeight: '500',
  },
  divider: {
    height: 1,
    marginVertical: 16,
  },
  clearButton: {
    marginTop: 16,
  },
  developerInfo: {
    fontSize: 14,
    fontWeight: '500',
    textAlign: 'center',
  },
}); 