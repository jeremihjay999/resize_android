import React, { useEffect, useRef } from 'react';
import { View, Image, StyleSheet, Animated, useColorScheme } from 'react-native';

interface SplashScreenProps {
  onFinish: () => void;
}

export function SplashScreen({ onFinish }: SplashScreenProps) {
  const colorScheme = useColorScheme();
  const isDarkMode = colorScheme === 'dark';
  
  const opacity = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.8)).current;
  
  useEffect(() => {
    // Start the animation sequence
    const animation = Animated.sequence([
      Animated.parallel([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(scale, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
      ]),
      Animated.delay(500),
      Animated.timing(opacity, {
        toValue: 0,
        duration: 500,
        useNativeDriver: true,
      }),
    ]);
    
    // Start the animation and call onFinish when complete
    animation.start(() => {
      // Add a small delay before calling onFinish to ensure smooth transition
      setTimeout(() => {
        onFinish();
      }, 100);
    });
    
    // Clean up function
    return () => {
      animation.stop();
    };
  }, []);
  
  return (
    <View style={[
      styles.container, 
      { backgroundColor: isDarkMode ? '#121212' : '#ffffff' }
    ]}>
      <Animated.Image
        source={isDarkMode ? 
          require('../assets/splash-dark.png') : 
          require('../assets/splash.png')
        }
        style={[
          styles.logo,
          {
            opacity,
            transform: [{ scale }],
          },
        ]}
        resizeMode="contain"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logo: {
    width: 200,
    height: 200,
  },
}); 